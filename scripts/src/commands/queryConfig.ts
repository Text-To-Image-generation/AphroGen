import type { CommandModule } from "yargs";
import BN from "bn.js";
import { PublicKey } from "@solana/web3.js";
import { getProgram } from "../utils/program";
import { getEnv, requireEnv } from "../utils/env";
import { normalizeName, toCamelCase } from "../utils/names";
import { parseSeedStrings } from "../helpers/seeds";

interface QueryArgs {
  config?: string;
  configSeed?: string[];
  mint?: string;
  treasury?: string;
  vaultOwner?: string;
  format?: "json" | "table";
}

const toSerializable = (value: unknown): unknown => {
  if (value instanceof PublicKey) {
    return value.toBase58();
  }

  if (BN.isBN(value as BN)) {
    return (value as BN).toString(10);
  }

  if (typeof value === "bigint") {
    return value.toString();
  }

  if (Array.isArray(value)) {
    return value.map((item) => toSerializable(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, val]) => [key, toSerializable(val)]),
    );
  }

  return value;
};

const command: CommandModule<{}, QueryArgs> = {
  command: "query-config",
  describe: "Fetch and display the current Doge Run program configuration state.",
  builder: (yargs) =>
    yargs
      .option("config", {
        type: "string",
        describe: "Configuration account public key to fetch",
      })
      .option("config-seed", {
        type: "string",
        array: true,
        describe: "Seeds used to derive the configuration PDA when --config is omitted",
      })
      .option("mint", {
        type: "string",
        describe: "Mint public key used in PDA derivation (defaults to DOGERUN_MINT)",
      })
      .option("treasury", {
        type: "string",
        describe: "Treasury public key used in PDA derivation (defaults to DOGERUN_TREASURY)",
      })
      .option("vault-owner", {
        type: "string",
        describe: "Vault owner public key used in PDA derivation (defaults to DOGERUN_VAULT_OWNER)",
      })
      .option("format", {
        choices: ["json", "table"] as const,
        describe: "Output format",
        default: "json" as const,
      })
      .check((argv) => {
        if (!argv.config && !argv.configSeed && !getEnv("DOGERUN_MINT")) {
          throw new Error("Provide --mint (or set DOGERUN_MINT) when deriving the config PDA");
        }
        return true;
      }),
  handler: async (argv) => {
    const program = await getProgram();

    const mintPubkey = new PublicKey(argv.mint ?? requireEnv("DOGERUN_MINT"));
    const treasuryPubkey = argv.treasury ? new PublicKey(argv.treasury) : new PublicKey(requireEnv("DOGERUN_TREASURY"));
    const vaultOwner = argv.vaultOwner
      ? new PublicKey(argv.vaultOwner)
      : new PublicKey(requireEnv("DOGERUN_VAULT_OWNER"));

    const configPubkey = argv.config
      ? new PublicKey(argv.config)
      : PublicKey.findProgramAddressSync(
          parseSeedStrings(argv.configSeed, {
            mint: mintPubkey,
            treasury: treasuryPubkey,
            vaultOwner,
            programId: program.programId,
          }),
          program.programId,
        )[0];

    const configDefinition = program.idl.accounts?.find(
      (account) => normalizeName(account.name) === "config",
    );
    if (!configDefinition) {
      throw new Error("IDL does not define a configuration account");
    }

    const accountProperty = toCamelCase(configDefinition.name);
    const accountClient = (program.account as Record<string, { fetch: (pubkey: PublicKey) => Promise<unknown> }>)[
      accountProperty
    ];
    if (!accountClient) {
      throw new Error(`Program account client not found for ${configDefinition.name}`);
    }

    const accountData = await accountClient.fetch(configPubkey);
    const serializable = toSerializable(accountData);

    console.log(`Config account: ${configPubkey.toBase58()}`);

    if (argv.format === "table" && typeof serializable === "object" && serializable !== null) {
      console.table(serializable as Record<string, unknown>);
    } else {
      console.log(JSON.stringify(serializable, null, 2));
    }
  },
};

export default command;
