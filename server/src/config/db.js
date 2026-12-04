import pg from 'pg';
import { env } from './env.js';

/**
 * A single connection pool shared by the whole app.
 * A pool reuses connections instead of opening one per request.
 */
export const pool = new pg.Pool({ connectionString: env.databaseUrl });
