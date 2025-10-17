import type { CommandModule } from "yargs";
import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from "@solana/web3.js";
import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  TOKEN_PROGRAM_ID,
  getAssociatedTokenAddressSync,
} from "@solana/spl-token";
import { getProgram } from "../utils/program";
import { getProvider } from "../utils/provider";
import { getEnv, requireEnv } from "../utils/env";
import { normalizeName, toCamelCase } from "../utils/names";
import { parseSeedStrings } from "../helpers/seeds";
import { buildInstructionAccounts, buildInstructionArgs, buildNormalizedMap } from "../helpers/idl";

interface SimulateArgs {
  instruction?: string;
  config?: string;
  configSeed?: string[];
  mint?: string;
  treasury?: string;
  vaultOwner?: string;
  vault?: string;
  claimer?: string;
  claimerTokenAccount?: string;
  referrer?: string;
  args?: string;
  accounts?: string;
}

const command: CommandModule<{}, SimulateArgs> = {
  command: "simulate-claim",
  describe: "Simulate the claim instruction to verify account wiring and state transitions without sending a transaction.",
  builder: (yargs) =>
    yargs
      .option("instruction", {
        type: "string",
        describe: "Instruction name to invoke (defaults to claim)",
        default: "claim",
      })
      .option("config", {
        type: "string",
        describe: "Configuration account override",
      })
      .option("config-seed", {
        type: "string",
        array: true,
        describe: "Seeds used to derive the configuration PDA when --config is omitted",
      })
      .option("mint", {
        type: "string",
        describe: "Doge Run mint public key (defaults to DOGERUN_MINT)",
      })
      .option("treasury", {
        type: "string",
        describe: "Treasury public key (defaults to DOGERUN_TREASURY)",
      })
      .option("vault-owner", {
        type: "string",
        describe: "Vault owner PDA (defaults to DOGERUN_VAULT_OWNER)",
      })
      .option("vault", {
        type: "string",
        describe: "Vault token account override",
      })
      .option("claimer", {
        type: "string",
        describe: "Public key of the claimer (defaults to provider wallet)",
      })
      .option("claimer-token-account", {
        type: "string",
        describe: "Existing claimer token account. If omitted, the associated token account is derived.",
      })
      .option("referrer", {
        type: "string",
        describe: "Optional referrer public key",
      })
      .option("args", {
        type: "string",
        describe: "JSON string or path providing additional instruction argument values",
      })
      .option("accounts", {
        type: "string",
        describe: "JSON string or path providing additional instruction account overrides",
      })
      .check((argv) => {
        if (!argv.mint && !getEnv("DOGERUN_MINT")) {
          throw new Error("Provide --mint or set DOGERUN_MINT in the environment");
        }
        return true;
      }),
  handler: async (argv) => {
    const provider = getProvider();
    const program = await getProgram();

    const instructionName = argv.instruction ?? "claim";
    const normalizedInstruction = normalizeName(instructionName);

    const instruction = program.idl.instructions.find(
      (ix) => normalizeName(ix.name) === normalizedInstruction,
    );
    if (!instruction) {
      throw new Error(`Instruction ${instructionName} not found in IDL`);
    }

    const methodName = toCamelCase(instruction.name);
    const method = (program.methods as Record<string, (...args: unknown[]) => any>)[methodName];
    if (!method) {
      throw new Error(`Program methods do not expose ${methodName}`);
    }

    const mintPubkey = new PublicKey(argv.mint ?? requireEnv("DOGERUN_MINT"));
    const treasuryPubkey = argv.treasury ? new PublicKey(argv.treasury) : new PublicKey(requireEnv("DOGERUN_TREASURY"));
    const vaultOwner = argv.vaultOwner
      ? new PublicKey(argv.vaultOwner)
      : new PublicKey(requireEnv("DOGERUN_VAULT_OWNER"));

    const configSeeds = parseSeedStrings(argv.configSeed, {
      mint: mintPubkey,
      treasury: treasuryPubkey,
      vaultOwner,
      programId: program.programId,
    });

    const configPubkey = argv.config
      ? new PublicKey(argv.config)
      : PublicKey.findProgramAddressSync(configSeeds, program.programId)[0];

    const claimerPubkey = argv.claimer ? new PublicKey(argv.claimer) : provider.wallet.publicKey;
    const claimerAllowOffCurve = !PublicKey.isOnCurve(claimerPubkey.toBuffer());
    const claimerTokenAccount = argv.claimerTokenAccount
      ? new PublicKey(argv.claimerTokenAccount)
      : getAssociatedTokenAddressSync(
          mintPubkey,
          claimerPubkey,
          claimerAllowOffCurve,
          TOKEN_PROGRAM_ID,
          ASSOCIATED_TOKEN_PROGRAM_ID,
        );

    const envVaultAta = getEnv("DOGERUN_VAULT_TOKEN_ACCOUNT");
    const vaultTokenAccount = argv.vault
      ? new PublicKey(argv.vault)
      : envVaultAta
        ? new PublicKey(envVaultAta)
        : getAssociatedTokenAddressSync(
            mintPubkey,
            vaultOwner,
            true,
            TOKEN_PROGRAM_ID,
            ASSOCIATED_TOKEN_PROGRAM_ID,
          );

    const referrerPubkey = argv.referrer ? new PublicKey(argv.referrer) : null;

    const extraArgs = buildNormalizedMap(argv.args);
    const extraAccounts = buildNormalizedMap(argv.accounts);
    const typeDefs = program.idl.types ?? [];

    const getArgumentValue = (field: string): unknown => {
      const normalized = normalizeName(field);
      if (extraArgs.has(normalized)) {
        return extraArgs.get(normalized);
      }

      switch (normalized) {
        case "claimer":
        case "user":
        case "player":
        case "authority":
          return claimerPubkey;
        case "referrer":
          return referrerPubkey ?? null;
        case "config":
          return configPubkey;
        case "vault":
        case "vaultaccount":
        case "vaulttokenaccount":
          return vaultTokenAccount;
        case "mint":
        case "tokenmint":
          return mintPubkey;
        default:
          if (extraArgs.has(normalized)) {
            return extraArgs.get(normalized);
          }
          return undefined;
      }
    };

    const args = buildInstructionArgs(instruction, typeDefs, (field) => {
      const value = getArgumentValue(field);
      if (value === undefined) {
        throw new Error(`No value resolved for instruction argument '${field}'. Provide it via --args`);
      }
      return value;
    });

    const accountResolvers: Record<string, () => PublicKey> = {
      authority: () => claimerPubkey,
      claimer: () => claimerPubkey,
      user: () => claimerPubkey,
      player: () => claimerPubkey,
      payer: () => provider.wallet.publicKey,
      signer: () => claimerPubkey,
      config: () => configPubkey,
      state: () => configPubkey,
      mint: () => mintPubkey,
      tokenmint: () => mintPubkey,
      treasury: () => treasuryPubkey,
      treasurywallet: () => treasuryPubkey,
      vault: () => vaultTokenAccount,
      vaultaccount: () => vaultTokenAccount,
      vaulttokenaccount: () => vaultTokenAccount,
      vaultauthority: () => vaultOwner,
      vaultowner: () => vaultOwner,
      rewardvault: () => vaultTokenAccount,
      usertokenaccount: () => claimerTokenAccount,
      playerata: () => claimerTokenAccount,
      claimerata: () => claimerTokenAccount,
      associatedtokenaccount: () => claimerTokenAccount,
      referrer: () => {
        if (!referrerPubkey) {
          throw new Error("Referrer account requested but --referrer was not provided");
        }
        return referrerPubkey;
      },
      systemprogram: () => SystemProgram.programId,
      tokenprogram: () => TOKEN_PROGRAM_ID,
      associatedtokenprogram: () => ASSOCIATED_TOKEN_PROGRAM_ID,
      rent: () => SYSVAR_RENT_PUBKEY,
      sysvarrent: () => SYSVAR_RENT_PUBKEY,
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
        throw new Error(`No resolver defined for account '${name}'. Provide an override via --accounts.`);
      }

      return resolver();
    };

    const accounts = buildInstructionAccounts(instruction.accounts, getAccountValue);

    console.log(`Simulating instruction '${instruction.name}' with claimer ${claimerPubkey.toBase58()}`);

    const simulation = await method(...args).accounts(accounts).simulate();

    if (simulation.logs?.length) {
      console.log("--- Logs ---");
      simulation.logs.forEach((log) => console.log(log));
    } else {
      console.log("Simulation completed without logs");
    }

    if (simulation.events && simulation.events.length > 0) {
      console.log("--- Events ---");
      simulation.events.forEach((event) => {
        console.log(`${event.name}: ${JSON.stringify(event.data)}`);
      });
    }

    if (simulation.unitsConsumed !== undefined) {
      console.log(`Units consumed: ${simulation.unitsConsumed}`);
    }

    if (simulation.returnData) {
      console.log("--- Return Data ---");
      console.log(simulation.returnData);
    }
  },
};

export default command;
