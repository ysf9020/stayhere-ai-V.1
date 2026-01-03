/**
 * Shared PostgreSQL database pool.
 * Singleton pattern prevents connection exhaustion in serverless environments.
 */

import { Pool, PoolClient } from 'pg';
import { getEnv } from '../../config/env';

let pool: Pool | null = null;

/**
 * Get the shared database pool instance.
 * Creates the pool on first call and reuses it for subsequent calls.
 */
export function getPool(): Pool {
    if (!pool) {
        const env = getEnv();

        const isRemote = env.DATABASE_URL.includes('supabase.co') || env.DATABASE_URL.includes('neon.tech');
        const sslConfig = (env.IS_PRODUCTION || isRemote) ? { rejectUnauthorized: false } : false;

        console.log(`Initializing DB pool. Remote: ${isRemote}, SSL: ${!!sslConfig}`);

        pool = new Pool({
            connectionString: env.DATABASE_URL,
            ssl: sslConfig,
            max: 10,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 10000,
        });

        pool.on('error', (err) => {
            console.error('Unexpected database pool error:', err);
        });
    }

    return pool;
}

/**
 * Execute a query using the shared pool.
 * Convenience wrapper for simple queries.
 */
export async function query<T>(
    text: string,
    params?: unknown[]
): Promise<{ rows: T[]; rowCount: number }> {
    const result = await getPool().query(text, params);
    return {
        rows: result.rows as T[],
        rowCount: result.rowCount ?? 0,
    };
}

/**
 * Get a client from the pool for transaction support.
 * Remember to call client.release() when done!
 */
export async function getClient(): Promise<PoolClient> {
    return getPool().connect();
}

/**
 * Execute a function within a transaction.
 * Automatically handles commit/rollback.
 */
export async function withTransaction<T>(
    fn: (client: PoolClient) => Promise<T>
): Promise<T> {
    const client = await getClient();
    try {
        await client.query('BEGIN');
        const result = await fn(client);
        await client.query('COMMIT');
        return result;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}
