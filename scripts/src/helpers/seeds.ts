import { PublicKey } from "@solana/web3.js";

export interface SeedContext {
  mint?: PublicKey;
  treasury?: PublicKey;
  vaultOwner?: PublicKey;
  programId: PublicKey;
  [key: string]: PublicKey | undefined;
}

const namedSeeds: Record<string, keyof SeedContext> = {
  mint: "mint",
  treasury: "treasury",
  vault: "vaultOwner",
  vaultauthority: "vaultOwner",
  vault_owner: "vaultOwner",
  vaultowner: "vaultOwner",
  program: "programId",
};

const parseSingleSeed = (seed: string, context: SeedContext): Buffer => {
  const trimmed = seed.trim();
  const normalized = trimmed.toLowerCase();

  if (normalized in namedSeeds) {
    const key = namedSeeds[normalized];
    const value = context[key];
    if (!value) {
      throw new Error(`Missing context value for seed '${trimmed}'`);
    }

    return value.toBuffer();
  }

  if (trimmed.startsWith("pubkey:")) {
    return new PublicKey(trimmed.slice(7)).toBuffer();
  }

  if (trimmed.startsWith("hex:")) {
    return Buffer.from(trimmed.slice(4), "hex");
  }

  if (trimmed.startsWith("utf8:")) {
    return Buffer.from(trimmed.slice(5), "utf8");
  }

  if (trimmed.startsWith("u8:")) {
    const value = Number(trimmed.slice(3));
    if (!Number.isInteger(value) || value < 0 || value > 255) {
      throw new Error(`Invalid u8 seed value: ${trimmed}`);
    }
    return Buffer.from([value]);
  }

  return Buffer.from(trimmed, "utf8");
};

export const parseSeedStrings = (
  seeds: string[] | undefined,
  context: SeedContext,
  defaultSeed = "config",
): Buffer[] => {
  const list = seeds && seeds.length > 0 ? seeds : [defaultSeed];
  return list.map((seed) => parseSingleSeed(seed, context));
};
