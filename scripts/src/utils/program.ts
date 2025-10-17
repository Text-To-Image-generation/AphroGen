import { Idl, Program } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";
import { getEnv, requireEnv } from "./env";
import { getProvider } from "./provider";

let cachedProgram: Program<Idl> | null = null;
let cachedIdl: Idl | null = null;

const defaultIdlPath = resolve(__dirname, "..", "..", "idl", "doge_run.json");

const loadIdlFromDisk = (idlPath: string): Idl => {
  const resolved = resolve(idlPath);
  if (!existsSync(resolved)) {
    throw new Error(`Unable to locate IDL file at ${resolved}. Provide DOGERUN_IDL_PATH to override.`);
  }

  const raw = readFileSync(resolved, "utf8");
  return JSON.parse(raw) as Idl;
};

export const getIdl = (): Idl => {
  if (!cachedIdl) {
    const idlPath = getEnv("DOGERUN_IDL_PATH", defaultIdlPath);
    cachedIdl = loadIdlFromDisk(idlPath);
  }

  return cachedIdl;
};

export const getProgram = async (): Promise<Program<Idl>> => {
  if (!cachedProgram) {
    const provider = getProvider();
    const programId = new PublicKey(requireEnv("DOGERUN_PROGRAM_ID"));
    const idl = getIdl();
    cachedProgram = new Program<Idl>(idl, programId, provider);
  }

  return cachedProgram;
};
