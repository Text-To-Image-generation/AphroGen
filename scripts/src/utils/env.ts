import { config } from "dotenv";

let isLoaded = false;

export const loadEnvironment = (): void => {
  if (!isLoaded) {
    config();
    isLoaded = true;
  }
};

export const getEnv = (key: string, defaultValue?: string): string | undefined => {
  loadEnvironment();
  const value = process.env[key];
  if (value === undefined || value === "") {
    return defaultValue;
  }

  return value;
};

export const requireEnv = (key: string): string => {
  const value = getEnv(key);
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
};

export const getEnvNumber = (key: string, defaultValue?: number): number | undefined => {
  const value = getEnv(key);
  if (value === undefined) {
    return defaultValue;
  }

  const parsed = Number(value);
  if (Number.isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a valid number`);
  }

  return parsed;
};
