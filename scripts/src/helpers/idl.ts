import BN from "bn.js";
import type { Idl, IdlField, IdlInstruction } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";
import { parseJsonInput } from "../utils/io";
import { normalizeName } from "../utils/names";

export type IdlTypes = NonNullable<Idl["types"]>;
export type ArgumentResolver = (field: string) => unknown;
export type AccountResolver = (name: string) => PublicKey;

export const buildNormalizedMap = (raw?: string): Map<string, unknown> => {
  const parsed = parseJsonInput<Record<string, unknown>>(raw);
  const map = new Map<string, unknown>();
  if (parsed) {
    Object.entries(parsed).forEach(([key, value]) => {
      map.set(normalizeName(key), value);
    });
  }

  return map;
};

const resolvePrimitive = (name: string, type: string, resolver: ArgumentResolver): unknown => {
  const rawValue = resolver(name);
  if (rawValue === undefined || rawValue === null) {
    return rawValue ?? undefined;
  }

  switch (type) {
    case "u8":
    case "u16":
    case "u32":
      return Number(rawValue);
    case "u64":
    case "i64":
    case "u128":
    case "i128":
      if (BN.isBN(rawValue as BN)) {
        return rawValue;
      }
      if (typeof rawValue === "bigint") {
        return new BN(rawValue.toString());
      }
      return new BN(String(rawValue));
    case "bool":
      return Boolean(rawValue);
    case "publicKey":
      if (rawValue instanceof PublicKey) {
        return rawValue;
      }
      return new PublicKey(String(rawValue));
    default:
      return rawValue;
  }
};

const buildStructValue = (
  typeName: string,
  typeDefs: IdlTypes,
  resolver: ArgumentResolver,
): Record<string, unknown> => {
  const definition = typeDefs?.find((def) => def.name === typeName);
  if (!definition || definition.type.kind !== "struct") {
    throw new Error(`Unable to resolve struct definition for ${typeName}`);
  }

  const result: Record<string, unknown> = {};
  definition.type.fields.forEach((field) => {
    result[field.name] = resolveField(field, typeDefs, resolver);
  });

  return result;
};

const resolveField = (
  field: IdlField,
  typeDefs: IdlTypes,
  resolver: ArgumentResolver,
): unknown => {
  const { name, type } = field;

  if (typeof type === "string") {
    return resolvePrimitive(name, type, resolver);
  }

  if ("option" in type) {
    const inner = resolveField({ name, type: type.option }, typeDefs, resolver);
    return inner ?? null;
  }

  if ("vec" in type) {
    const raw = resolver(name);
    if (!Array.isArray(raw)) {
      throw new Error(`Expected an array for vector field ${name}`);
    }
    return raw.map((item) => {
      const syntheticField: IdlField = { name, type: type.vec };
      return resolveField(syntheticField, typeDefs, () => item);
    });
  }

  if ("defined" in type) {
    return buildStructValue(type.defined, typeDefs, resolver);
  }

  throw new Error(`Unsupported IDL type for field ${name}`);
};

export const buildInstructionArgs = (
  instruction: IdlInstruction,
  typeDefs: IdlTypes,
  resolver: ArgumentResolver,
): unknown[] => instruction.args.map((arg) => resolveField(arg, typeDefs, resolver));

export const buildInstructionAccounts = (
  accounts: IdlInstruction["accounts"],
  resolver: AccountResolver,
): Record<string, PublicKey | Record<string, PublicKey>> => {
  const result: Record<string, PublicKey | Record<string, PublicKey>> = {};

  accounts.forEach((account) => {
    if ("accounts" in account && account.accounts) {
      result[account.name] = buildInstructionAccounts(account.accounts, resolver);
      return;
    }

    result[account.name] = resolver(account.name);
  });

  return result;
};
