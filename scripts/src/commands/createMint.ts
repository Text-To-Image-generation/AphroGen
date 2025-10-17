import type { CommandModule } from "yargs";
import { PublicKey } from "@solana/web3.js";
import {
  createMint,
  getMint,
  getAccount,
  mintToChecked,
  transferChecked,
} from "@solana/spl-token";
import { ensureKeypair, loadKeypair } from "../utils/keypair";
import { getPayer, getProvider } from "../utils/provider";
import { DRUN_DECIMALS, DRUN_TOTAL_SUPPLY, toBaseUnits } from "../utils/token";
import { getEnv } from "../utils/env";
import { deriveAtaForOwner } from "../helpers/accounts";
import type { Keypair } from "@solana/web3.js";

interface CreateMintArgs {
  mintKeypair: string;
  vaultOwner?: string;
  vault?: string;
  mintAuthority?: string;
  mintAuthorityKeypair?: string;
  freezeAuthority?: string;
  intermediaryOwner?: string;
  intermediaryKeypair?: string;
  decimals: number;
  supply: string;
  skipTransfer?: boolean;
}

const resolvePublicKey = (value: string | undefined, fallbackEnvKey?: string): PublicKey | null => {
  if (value) {
    return new PublicKey(value);
  }

  if (fallbackEnvKey) {
    const envValue = getEnv(fallbackEnvKey);
    if (envValue) {
      return new PublicKey(envValue);
    }
  }

  return null;
};

const resolveKeypair = (pathOrSecret: string | undefined, fallback: Keypair): Keypair => {
  if (!pathOrSecret) {
    return fallback;
  }

  const keypair = loadKeypair(pathOrSecret);
  if (!keypair.publicKey.equals(fallback.publicKey)) {
    return keypair;
  }

  return keypair;
};


const command: CommandModule<{}, CreateMintArgs> = {
  command: "create-mint",
  describe: "Create the DRUN mint and mint the total supply into the Doge Run vault.",
  builder: (yargs) =>
    yargs
      .option("mint-keypair", {
        type: "string",
        describe: "Path to store or read the DRUN mint keypair",
        default: "target/drun-mint.json",
      })
      .option("vault-owner", {
        type: "string",
        describe: "Program vault authority public key (defaults to DOGERUN_VAULT_OWNER)",
      })
      .option("vault", {
        type: "string",
        describe: "Existing vault token account address (associated token account)",
      })
      .option("mint-authority", {
        type: "string",
        describe: "Override mint authority public key (defaults to the deployer wallet)",
      })
      .option("mint-authority-keypair", {
        type: "string",
        describe: "Path or secret for the mint authority signer",
      })
      .option("freeze-authority", {
        type: "string",
        describe: "Override freeze authority public key (defaults to mint authority)",
      })
      .option("intermediary-owner", {
        type: "string",
        describe: "Optional intermediary owner for initial minting before transferring to the vault",
      })
      .option("intermediary-keypair", {
        type: "string",
        describe: "Signer for the intermediary owner (defaults to deployer wallet)",
      })
      .option("decimals", {
        type: "number",
        describe: "Number of decimals for the DRUN mint",
        default: DRUN_DECIMALS,
      })
      .option("supply", {
        type: "string",
        describe: "Total token supply to mint (in token units)",
        default: DRUN_TOTAL_SUPPLY.toString(),
      })
      .option("skip-transfer", {
        type: "boolean",
        describe: "Skip transferring from intermediary to vault",
        default: false,
      })
      .check((argv) => {
        if (!argv["vault-owner"] && !getEnv("DOGERUN_VAULT_OWNER")) {
          throw new Error("Either provide --vault-owner or set DOGERUN_VAULT_OWNER");
        }
        return true;
      }),
  handler: async (argv) => {
    const provider = getProvider();
    const connection = provider.connection;
    const payer = getPayer();

    const { keypair: mintKeypair, path: mintPath } = ensureKeypair(argv.mintKeypair);

    const decimals = argv.decimals ?? DRUN_DECIMALS;
    const totalSupplyTokens = argv.supply ?? DRUN_TOTAL_SUPPLY.toString();
    const totalSupplyBaseUnits = toBaseUnits(totalSupplyTokens, decimals);

    const mintAuthorityFallback = payer;
    const mintAuthoritySigner = resolveKeypair(argv.mintAuthorityKeypair, mintAuthorityFallback);
    const mintAuthorityPubkey = resolvePublicKey(argv.mintAuthority, undefined) ?? mintAuthoritySigner.publicKey;
    const freezeAuthorityPubkey = resolvePublicKey(argv.freezeAuthority, undefined) ?? mintAuthorityPubkey;

    const vaultOwner = resolvePublicKey(argv.vaultOwner, "DOGERUN_VAULT_OWNER");
    if (!vaultOwner) {
      throw new Error("Vault owner is required to create the vault token account");
    }

    const mintAccountInfo = await connection.getAccountInfo(mintKeypair.publicKey);
    if (!mintAccountInfo) {
      await createMint(connection, payer, mintAuthorityPubkey, freezeAuthorityPubkey, decimals, mintKeypair);
      console.log(`Mint created at ${mintKeypair.publicKey.toBase58()} (keypair saved to ${mintPath})`);
    } else {
      console.log(`Mint already exists at ${mintKeypair.publicKey.toBase58()}, skipping creation`);
    }

    const mintState = await getMint(connection, mintKeypair.publicKey);
    if (mintState.decimals !== decimals) {
      console.warn(
        `Warning: mint decimals (${mintState.decimals}) do not match requested decimals (${decimals}). Using on-chain value.`,
      );
    }

    const envVault = getEnv("DOGERUN_VAULT_TOKEN_ACCOUNT");
    const vaultAta = argv.vault
      ? new PublicKey(argv.vault)
      : envVault
        ? new PublicKey(envVault)
        : await deriveAtaForOwner(connection, mintKeypair.publicKey, vaultOwner, payer);

    const intermediaryOwner = argv.intermediaryOwner ? new PublicKey(argv.intermediaryOwner) : null;
    const intermediarySigner = intermediaryOwner
      ? resolveKeypair(argv.intermediaryKeypair, payer)
      : null;

    const mintDestination = intermediaryOwner ? intermediaryOwner : vaultOwner;
    const mintDestinationAta = intermediaryOwner
      ? await deriveAtaForOwner(connection, mintKeypair.publicKey, mintDestination, payer)
      : vaultAta;

    const mintedSupply = mintState.supply;
    const remainingToMint = totalSupplyBaseUnits - mintedSupply;

    if (remainingToMint > 0n) {
      const mintAuthorityOnChain = mintState.mintAuthority;
      if (!mintAuthorityOnChain) {
        throw new Error("Mint authority has been revoked; cannot mint additional supply");
      }
      if (!mintAuthoritySigner.publicKey.equals(mintAuthorityOnChain)) {
        throw new Error(
          `Mint authority mismatch: on-chain authority is ${mintAuthorityOnChain.toBase58()} but signer is ${mintAuthoritySigner.publicKey.toBase58()}`,
        );
      }
    }

    if (remainingToMint < 0n) {
      console.warn(
        `On-chain supply (${mintedSupply.toString()}) exceeds configured target (${totalSupplyBaseUnits.toString()}).`,
      );
    }

    if (remainingToMint > 0n) {
      await mintToChecked(
        connection,
        payer,
        mintKeypair.publicKey,
        mintDestinationAta,
        mintAuthoritySigner,
        remainingToMint,
        mintState.decimals,
      );
      console.log(
        `Minted ${remainingToMint.toString()} base units to ${mintDestinationAta.toBase58()} (${mintDestination.toBase58()})`,
      );
    } else {
      console.log("Mint already at or above requested supply; skipping mintToChecked");
    }

    if (intermediaryOwner && !argv.skipTransfer) {
      if (!intermediarySigner) {
        throw new Error("Intermediary signer keypair is required to transfer tokens to the vault");
      }

      const intermediaryAta = mintDestinationAta;
      const intermediaryAccount = await getAccount(connection, intermediaryAta);
      if (intermediaryAccount.amount === 0n) {
        console.warn(
          `Intermediary ATA ${intermediaryAta.toBase58()} holds zero tokens; skipping transfer to vault.`,
        );
      } else {
        await transferChecked(
          connection,
          payer,
          intermediaryAta,
          mintKeypair.publicKey,
          vaultAta,
          intermediarySigner,
          intermediaryAccount.amount,
          mintState.decimals,
        );
        console.log(
          `Transferred ${intermediaryAccount.amount.toString()} base units to vault ATA ${vaultAta.toBase58()}`,
        );
      }
    }

    console.log("Mint setup complete.");
  },
};

export default command;
