import type { CommandModule } from "yargs";
import { PublicKey } from "@solana/web3.js";
import { getMint, getAccount, transferChecked } from "@solana/spl-token";
import { getPayer, getProvider } from "../utils/provider";
import { deriveAtaForOwner } from "../helpers/accounts";
import { getEnv, requireEnv } from "../utils/env";
import { loadKeypair } from "../utils/keypair";
import { DRUN_DECIMALS, toBaseUnits } from "../utils/token";

interface TopUpArgs {
  amount: string;
  mint?: string;
  vault?: string;
  vaultOwner?: string;
  fromOwner?: string;
  fromKeypair?: string;
  decimals?: number;
}

const command: CommandModule<{}, TopUpArgs> = {
  command: "top-up-vault",
  describe: "Transfer DRUN tokens from the provider wallet (or a specified owner) into the program vault.",
  builder: (yargs) =>
    yargs
      .option("amount", {
        type: "string",
        demandOption: true,
        describe: "Amount of DRUN tokens to transfer into the vault (token units)",
      })
      .option("mint", {
        type: "string",
        describe: "Mint public key (defaults to DOGERUN_MINT)",
      })
      .option("vault", {
        type: "string",
        describe: "Existing vault token account address",
      })
      .option("vault-owner", {
        type: "string",
        describe: "Vault authority owner public key (defaults to DOGERUN_VAULT_OWNER)",
      })
      .option("from-owner", {
        type: "string",
        describe: "Source token owner public key (defaults to the provider wallet)",
      })
      .option("from-keypair", {
        type: "string",
        describe: "Keypair (path or base58) for the source token owner",
      })
      .option("decimals", {
        type: "number",
        describe: "Override token decimals when parsing the amount",
        default: DRUN_DECIMALS,
      })
      .check((argv) => {
        if (!argv.mint && !getEnv("DOGERUN_MINT")) {
          throw new Error("Provide --mint or set DOGERUN_MINT in the environment");
        }
        return true;
      }),
  handler: async (argv) => {
    const provider = getProvider();
    const connection = provider.connection;
    const payer = getPayer();

    const mintPubkey = new PublicKey(argv.mint ?? requireEnv("DOGERUN_MINT"));
    const vaultOwner = new PublicKey(argv.vaultOwner ?? requireEnv("DOGERUN_VAULT_OWNER"));

    const mintAccount = await getMint(connection, mintPubkey);
    const decimals = mintAccount.decimals;

    const amountBaseUnits = toBaseUnits(argv.amount, argv.decimals ?? decimals);

    const sourceOwner = argv.fromOwner ? new PublicKey(argv.fromOwner) : provider.wallet.publicKey;
    const sourceSigner = argv.fromKeypair ? loadKeypair(argv.fromKeypair) : payer;
    if (!sourceSigner.publicKey.equals(sourceOwner)) {
      throw new Error("Source signer does not match --from-owner public key");
    }

    const sourceAta = await deriveAtaForOwner(connection, mintPubkey, sourceOwner, payer);
    const sourceAccount = await getAccount(connection, sourceAta);
    if (sourceAccount.amount < amountBaseUnits) {
      throw new Error(
        `Source account ${sourceAta.toBase58()} has insufficient balance (${sourceAccount.amount.toString()} base units)`,
      );
    }

    const envVaultAta = getEnv("DOGERUN_VAULT_TOKEN_ACCOUNT");
    const vaultAta = argv.vault
      ? new PublicKey(argv.vault)
      : envVaultAta
        ? new PublicKey(envVaultAta)
        : await deriveAtaForOwner(connection, mintPubkey, vaultOwner, payer);

    const signature = await transferChecked(
      connection,
      payer,
      sourceAta,
      mintPubkey,
      vaultAta,
      sourceSigner,
      amountBaseUnits,
      mintAccount.decimals,
    );

    console.log(`Transferred ${amountBaseUnits.toString()} base units to vault (${vaultAta.toBase58()})`);
    console.log(`Transaction signature: ${signature}`);
  },
};

export default command;
