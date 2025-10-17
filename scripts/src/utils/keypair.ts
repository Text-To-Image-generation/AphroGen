import { Keypair } from "@solana/web3.js";
import bs58 from "bs58";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, isAbsolute, join, resolve } from "path";
import { homedir } from "os";

const expandHome = (inputPath: string): string => {
  if (inputPath.startsWith("~")) {
    return join(homedir(), inputPath.slice(1));
  }

  return inputPath;
};

const resolvePath = (filePath: string): string => {
  const expanded = expandHome(filePath);
  return isAbsolute(expanded) ? expanded : resolve(expanded);
};

const decodeSecret = (raw: string): Uint8Array => {
  const trimmed = raw.trim();

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    const arr = JSON.parse(trimmed) as number[];
    return Uint8Array.from(arr);
  }

  try {
    return bs58.decode(trimmed);
  } catch (error) {
    throw new Error("Failed to decode keypair secret, expected JSON array or base58 string");
  }
};

export const loadKeypairFromFile = (filePath: string): Keypair => {
  const absolutePath = resolvePath(filePath);
  const secret = readFileSync(absolutePath, "utf8");
  return Keypair.fromSecretKey(decodeSecret(secret));
};

export const loadKeypair = (input: string): Keypair => {
  try {
    return loadKeypairFromFile(input);
  } catch (fileError) {
    try {
      return Keypair.fromSecretKey(decodeSecret(input));
    } catch (decodeError) {
      throw new Error(`Unable to load keypair from input: ${(fileError as Error).message}`);
    }
  }
};

export const saveKeypair = (keypair: Keypair, filePath: string): string => {
  const absolutePath = resolvePath(filePath);
  mkdirSync(dirname(absolutePath), { recursive: true });
  writeFileSync(absolutePath, `${JSON.stringify(Array.from(keypair.secretKey))}\n`);
  return absolutePath;
};

export const ensureKeypair = (filePath: string): { keypair: Keypair; path: string } => {
  try {
    const keypair = loadKeypairFromFile(filePath);
    return { keypair, path: resolvePath(filePath) };
  } catch (error) {
    const keypair = Keypair.generate();
    const path = saveKeypair(keypair, filePath);
    return { keypair, path };
  }
};
