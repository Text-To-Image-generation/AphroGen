import { getEnvNumber } from "./env";

export const DRUN_SYMBOL = "DRUN";
export const DRUN_DECIMALS = getEnvNumber("DRUN_DECIMALS", 9) ?? 9;
export const DRUN_TOTAL_SUPPLY = BigInt(getEnvNumber("DRUN_TOTAL_SUPPLY", 100_000_000_000) ?? 100_000_000_000);

const pow10 = (decimals: number): bigint => {
  let result = BigInt(1);
  for (let i = 0; i < decimals; i += 1) {
    result *= BigInt(10);
  }

  return result;
};

export const toBaseUnits = (amount: string, decimals = DRUN_DECIMALS): bigint => {
  const normalized = amount.replace(/_/g, "").trim();
  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    throw new Error(`Invalid token amount: ${amount}`);
  }

  const [whole, fractional = ""] = normalized.split(".");
  if (fractional.length > decimals) {
    throw new Error(`Amount ${amount} exceeds token precision of ${decimals} decimals`);
  }

  const wholePart = BigInt(whole);
  const fractionalPart = BigInt(
    (fractional.padEnd(decimals, "0").slice(0, decimals) || "0")
  );

  return wholePart * pow10(decimals) + fractionalPart;
};

export const fromBaseUnits = (amount: bigint, decimals = DRUN_DECIMALS): string => {
  const divisor = pow10(decimals);
  const whole = amount / divisor;
  const fractional = amount % divisor;
  const fractionalStr = fractional.toString().padStart(decimals, "0").replace(/0+$/, "");

  return fractionalStr.length > 0 ? `${whole.toString()}.${fractionalStr}` : whole.toString();
};
