import dotenv from 'dotenv';

dotenv.config({ quiet: true });

/**
 * Reads environment variables once, in one place, and fails fast
 * if something required is missing. The rest of the app imports `env`
 * instead of touching process.env directly.
 */
function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT) || 4000,
  databaseUrl: required('DATABASE_URL'),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
};
