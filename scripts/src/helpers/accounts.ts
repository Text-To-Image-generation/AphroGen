import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  TOKEN_PROGRAM_ID,
  getOrCreateAssociatedTokenAccount,
} from "@solana/spl-token";

export const deriveAtaForOwner = async (
  connection: Connection,
  mint: PublicKey,
  owner: PublicKey,
  payer: Keypair,
): Promise<PublicKey> => {
  const allowOwnerOffCurve = !PublicKey.isOnCurve(owner.toBuffer());
  const account = await getOrCreateAssociatedTokenAccount(
    connection,
    payer,
    mint,
    owner,
    allowOwnerOffCurve,
    "confirmed",
    TOKEN_PROGRAM_ID,
    ASSOCIATED_TOKEN_PROGRAM_ID,
  );

  return account.address;
};
