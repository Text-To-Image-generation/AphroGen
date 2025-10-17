import { existsSync, readFileSync } from "fs";
import { resolve } from "path";

export const parseJsonInput = <T>(input?: string): T | undefined => {
  if (!input) {
    return undefined;
  }

  const trimmed = input.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    return JSON.parse(trimmed) as T;
  }

  const potentialPath = resolve(trimmed);
  if (!existsSync(potentialPath)) {
    throw new Error(`Unable to parse JSON input. File not found: ${potentialPath}`);
  }

  const raw = readFileSync(potentialPath, "utf8").trim();
  return JSON.parse(raw) as T;
};
