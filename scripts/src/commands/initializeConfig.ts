import type { CommandModule } from "yargs";
import { BN } from "bn.js";
import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import {
  PublicKey,
  SystemProgram,
  SYSVAR_RENT_PUBKEY,
} from "@solana/web3.js";
import { getProgram } from "../utils/program";
import { getPayer, getProvider } from "../utils/provider";
import { DRUN_DECIMALS, toBaseUnits } from "../utils/token";
import { getEnv, requireEnv } from "../utils/env";
import { normalizeName, toCamelCase } from "../utils/names";
import { deriveAtaForOwner } from "../helpers/accounts";
import { parseSeedStrings } from "../helpers/seeds";
import { buildInstructionAccounts, buildInstructionArgs, buildNormalizedMap } from "../helpers/idl";

interface InitializeConfigArgs {
  config?: string;
  configSeed?: string[];
  mint?: string;
  vault?: string;
  vaultOwner?: string;
  treasury?: string;
  claimFee: string;
  rewardAmount: string;
  referralShareBps: number;
  cooldownSeconds: number;
  decimals?: number;
  args?: string;
  accounts?: string;
}

const REQUIRED_FIELDS = ["claimFee", "rewardAmount", "referralShareBps", "cooldownSeconds"] as const;

const command: CommandModule<{}, InitializeConfigArgs> = {
  command: "initialize-config",
  describe: "Initialize the Doge Run program configuration account and ensure the vault token account exists.",
  builder: (yargs) =>
    yargs
      .option("config", {
        type: "string",
        describe: "Precomputed configuration account public key",
      })
      .option("config-seed", {
        type: "string",
        array: true,
        describe: "Seeds (utf8) used to derive the configuration PDA when --config is not provided",
      })
      .option("mint", {
        type: "string",
        describe: "Token mint public key (defaults to DOGERUN_MINT)",
      })
      .option("vault", {
        type: "string",
        describe: "Existing vault token account (ATA) to reuse",
      })
      .option("vault-owner", {
        type: "string",
        describe: "Vault authority owner public key (defaults to DOGERUN_VAULT_OWNER)",
      })
      .option("treasury", {
        type: "string",
        describe: "Treasury account public key (defaults to DOGERUN_TREASURY)",
      })
      .option("claim-fee", {
        type: "string",
        demandOption: true,
        describe: "Claim fee denominated in lamports",
      })
      .option("reward-amount", {
        type: "string",
        demandOption: true,
        describe: "Reward amount expressed in DRUN token units",
      })
      .option("referral-share-bps", {
        type: "number",
        demandOption: true,
        describe: "Referral share expressed in basis points",
      })
      .option("cooldown-seconds", {
        type: "number",
        demandOption: true,
        describe: "Cooldown period in seconds",
      })
      .option("decimals", {
        type: "number",
        describe: "Token decimals to use for reward amount conversions",
        default: DRUN_DECIMALS,
      })
      .option("args", {
        type: "string",
        describe: "JSON string or path for additional instruction argument overrides",
      })
      .option("accounts", {
        type: "string",
        describe: "JSON string or path for instruction account overrides",
      })
      .check((argv) => {
        REQUIRED_FIELDS.forEach((field) => {
          if (argv[field] === undefined) {
            throw new Error(`Missing required option --${field.replace(/([A-Z])/g, "-$1").toLowerCase()}`);
          }
        });

        if (!argv.treasury && !getEnv("DOGERUN_TREASURY")) {
          throw new Error("Provide --treasury or set DOGERUN_TREASURY in the environment");
        }

        if (!argv.mint && !getEnv("DOGERUN_MINT")) {
          throw new Error("Provide --mint or set DOGERUN_MINT in the environment");
        }

        return true;
      }),
  handler: async (argv) => {
    const provider = getProvider();
    const program = await getProgram();
    const connection = provider.connection;
    const payer = getPayer();

    const mintPubkey = new PublicKey(argv.mint ?? requireEnv("DOGERUN_MINT"));
    const vaultOwner = new PublicKey(argv.vaultOwner ?? requireEnv("DOGERUN_VAULT_OWNER"));
    const treasuryPubkey = new PublicKey(argv.treasury ?? requireEnv("DOGERUN_TREASURY"));

    const configSeeds = parseSeedStrings(argv.configSeed, {
      mint: mintPubkey,
      treasury: treasuryPubkey,
      vaultOwner,
      programId: program.programId,
    });
    const configPubkey = argv.config
      ? new PublicKey(argv.config)
      : PublicKey.findProgramAddressSync(configSeeds, program.programId)[0];

    const envVaultAta = getEnv("DOGERUN_VAULT_TOKEN_ACCOUNT");
    const vaultAta = argv.vault
      ? new PublicKey(argv.vault)
      : envVaultAta
        ? new PublicKey(envVaultAta)
        : await deriveAtaForOwner(connection, mintPubkey, vaultOwner, payer);

    const instruction = program.idl.instructions.find(
      (ix) => normalizeName(ix.name) === "initializeconfig",
    );
    if (!instruction) {
      throw new Error("IDL does not define an initialize_config instruction");
    }

    const methodName = toCamelCase(instruction.name);
    const method = (program.methods as Record<string, (...args: unknown[]) => any>)[methodName];
    if (!method) {
      throw new Error(`Program methods do not expose ${methodName}`);
    }

    const claimFeeLamports = new BN(argv.claimFee, 10);
    const rewardAmountBaseUnits = toBaseUnits(argv.rewardAmount, argv.decimals ?? DRUN_DECIMALS);
    const rewardAmountBn = new BN(rewardAmountBaseUnits.toString());
    const cooldownBn = new BN(argv.cooldownSeconds.toString());
    const referralShare = argv.referralShareBps;

    const extraArgs = buildNormalizedMap(argv.args);
    const extraAccounts = buildNormalizedMap(argv.accounts);

    const typeDefs = program.idl.types ?? [];

    const getArgumentValue = (field: string): unknown => {
      const normalized = normalizeName(field);
      if (extraArgs.has(normalized)) {
        return extraArgs.get(normalized);
      }

      switch (normalized) {
        case "treasury":
        case "treasurywallet":
          return treasuryPubkey;
        case "claimfee":
        case "claimfeelamports":
          return claimFeeLamports;
        case "rewardamount":
        case "rewardamountbaseunits":
          return rewardAmountBn;
        case "referralshare":
        case "referralsharebps":
          return referralShare;
        case "cooldown":
        case "cooldownseconds":
          return cooldownBn;
        case "vault":
        case "vaultaccount":
        case "vaulttokenaccount":
          return vaultAta;
        case "vaultauthority":
        case "vaultowner":
          return vaultOwner;
        case "mint":
        case "tokenmint":
          return mintPubkey;
        case "config":
          return configPubkey;
        default:
          return extraArgs.get(normalized);
      }
    };

    const args = buildInstructionArgs(instruction, typeDefs, getArgumentValue);

    const accountResolvers: Record<string, () => PublicKey> = {
      authority: () => provider.wallet.publicKey,
      admin: () => provider.wallet.publicKey,
      payer: () => provider.wallet.publicKey,
      config: () => configPubkey,
      treasury: () => treasuryPubkey,
      treasurywallet: () => treasuryPubkey,
      treasuryauthority: () => treasuryPubkey,
      mint: () => mintPubkey,
      tokenmint: () => mintPubkey,
      vault: () => vaultAta,
      vaultaccount: () => vaultAta,
      vaulttokenaccount: () => vaultAta,
      vaultauthority: () => vaultOwner,
      vaultowner: () => vaultOwner,
      vaultsigner: () => vaultOwner,
      systemprogram: () => SystemProgram.programId,
      sysvarrent: () => SYSVAR_RENT_PUBKEY,
      rent: () => SYSVAR_RENT_PUBKEY,
      tokenprogram: () => TOKEN_PROGRAM_ID,
      associatedtokenprogram: () => ASSOCIATED_TOKEN_PROGRAM_ID,
    };

    const getAccountValue = (name: string): PublicKey => {
      const normalized = normalizeName(name);
      if (extraAccounts.has(normalized)) {
        const value = extraAccounts.get(normalized);
        if (value instanceof PublicKey) {
          return value;
        }
        return new PublicKey(String(value));
      }

      const resolver = accountResolvers[normalized];
      if (!resolver) {
        throw new Error(`No resolver defined for account ${name}. Provide an override via --accounts.`);
      }

      return resolver();
    };

    const accounts = buildInstructionAccounts(instruction.accounts, getAccountValue);

    console.log("Initializing Doge Run config with the following parameters:");
    console.table({
      config: configPubkey.toBase58(),
      treasury: treasuryPubkey.toBase58(),
      mint: mintPubkey.toBase58(),
      vaultAta: vaultAta.toBase58(),
      vaultOwner: vaultOwner.toBase58(),
      claimFeeLamports: claimFeeLamports.toString(),
      rewardAmountBaseUnits: rewardAmountBn.toString(),
      referralShareBps: referralShare,
      cooldownSeconds: cooldownBn.toString(),
    });

    const signature = await method(...args).accounts(accounts).rpc();
    console.log(`initialize_config transaction submitted: ${signature}`);
  },
};

export default command;
