import { AnchorProvider, setProvider, Wallet } from "@coral-xyz/anchor";
import type { AnchorProviderOpts } from "@coral-xyz/anchor";
import { Connection, Keypair } from "@solana/web3.js";
import { getEnv, requireEnv } from "./env";
import { loadKeypairFromFile } from "./keypair";

let provider: AnchorProvider | null = null;

const createProvider = (): AnchorProvider => {
  const rpcUrl = getEnv("ANCHOR_PROVIDER_URL", "http://127.0.0.1:8899");
  const walletPath = requireEnv("ANCHOR_WALLET");
  const payer = loadKeypairFromFile(walletPath);

  const connection = new Connection(rpcUrl, "confirmed");
  const wallet = new Wallet(payer);
  const opts: AnchorProviderOpts = {
    commitment: "confirmed",
    preflightCommitment: "confirmed",
  };

  const anchorProvider = new AnchorProvider(connection, wallet, opts);
  setProvider(anchorProvider);
  return anchorProvider;
};

export const getProvider = (): AnchorProvider => {
  if (!provider) {
    provider = createProvider();
  }

  return provider;
};

export const getConnection = (): Connection => getProvider().connection;

export const getWallet = (): Wallet => getProvider().wallet;

const getNodeWallet = (): Wallet & { payer: Keypair } => getWallet() as Wallet & { payer: Keypair };

export const getPayer = (): Keypair => getNodeWallet().payer;
