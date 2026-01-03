/**
 * User Repository
 * Data access layer for users table.
 */

import { query, withTransaction } from '../pool';

// Types
export interface User {
    id: string;
    email: string;
    name: string | null;
    password_hash: string;
    free_trips_used: number;
    partner_id?: string | null;
    referred_at?: Date | null;
    created_at: Date;
    updated_at: Date;
}

export interface CreateUserInput {
    id: string;
    email: string;
    password_hash: string;
    name?: string;
    partner_id?: string;
    referred_at?: Date;
}

// Queries

export async function findByEmail(email: string): Promise<User | null> {
    const result = await query<User>(
        'SELECT * FROM users WHERE email = $1',
        [email.toLowerCase()]
    );
    return result.rows[0] || null;
}

export async function findById(id: string): Promise<User | null> {
    const result = await query<User>(
        'SELECT * FROM users WHERE id = $1',
        [id]
    );
    return result.rows[0] || null;
}

export async function create(input: CreateUserInput): Promise<User> {
    const result = await query<User>(
        `INSERT INTO users (id, email, password_hash, name, free_trips_used, partner_id, referred_at, created_at, updated_at)
     VALUES ($1, $2, $3, $4, 0, $5, $6, NOW(), NOW())
     RETURNING *`,
        [input.id, input.email.toLowerCase(), input.password_hash, input.name || null, input.partner_id || null, input.referred_at || null]
    );
    return result.rows[0];
}

export async function incrementFreeTripsUsed(userId: string): Promise<number> {
    const result = await query<{ free_trips_used: number }>(
        `UPDATE users 
     SET free_trips_used = free_trips_used + 1, updated_at = NOW()
     WHERE id = $1
     RETURNING free_trips_used`,
        [userId]
    );
    return result.rows[0]?.free_trips_used ?? 0;
}

export async function getFreeTripsUsed(userId: string): Promise<number> {
    const result = await query<{ free_trips_used: number }>(
        'SELECT free_trips_used FROM users WHERE id = $1',
        [userId]
    );
    return result.rows[0]?.free_trips_used ?? 0;
}
