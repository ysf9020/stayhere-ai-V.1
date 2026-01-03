/**
 * Trip Repository
 * Data access layer for user_trips table.
 */

import { query } from '../pool';

// Types
export interface SavedTrip {
    id: number;
    user_id: string;
    trip_name: string | null;
    from_city: string | null;
    to_city: string | null;
    start_date: string | null;
    end_date: string | null;
    budget: number | null;
    travellers: Record<string, unknown> | null;
    styles: string[] | null;
    preferences: Record<string, unknown> | null;
    trip_data: Record<string, unknown> | null;
    created_at: Date;
}

export interface CreateTripInput {
    user_id: string;
    trip_name?: string;
    from_city?: string;
    to_city?: string;
    start_date?: string;
    end_date?: string;
    budget?: number;
    travellers?: Record<string, unknown>;
    styles?: string[];
    preferences?: Record<string, unknown>;
    trip_data?: Record<string, unknown>;
}

// Queries

export async function findByUserId(userId: string): Promise<SavedTrip[]> {
    const result = await query<SavedTrip>(
        `SELECT * FROM user_trips 
     WHERE user_id = $1 
     ORDER BY created_at DESC`,
        [userId]
    );
    return result.rows;
}

export async function findById(tripId: number, userId: string): Promise<SavedTrip | null> {
    const result = await query<SavedTrip>(
        'SELECT * FROM user_trips WHERE id = $1 AND user_id = $2',
        [tripId, userId]
    );
    return result.rows[0] || null;
}

export async function create(input: CreateTripInput): Promise<SavedTrip> {
    const result = await query<SavedTrip>(
        `INSERT INTO user_trips 
     (user_id, trip_name, from_city, to_city, start_date, end_date, 
      budget, travellers, styles, preferences, trip_data, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
     RETURNING *`,
        [
            input.user_id,
            input.trip_name || null,
            input.from_city || null,
            input.to_city || null,
            input.start_date || null,
            input.end_date || null,
            input.budget || null,
            input.travellers ? JSON.stringify(input.travellers) : null,
            input.styles || null,
            input.preferences ? JSON.stringify(input.preferences) : null,
            input.trip_data ? JSON.stringify(input.trip_data) : null,
        ]
    );
    return result.rows[0];
}

export async function deleteById(tripId: number, userId: string): Promise<boolean> {
    const result = await query(
        'DELETE FROM user_trips WHERE id = $1 AND user_id = $2',
        [tripId, userId]
    );
    return result.rowCount > 0;
}

export async function countByUserId(userId: string): Promise<number> {
    const result = await query<{ count: string }>(
        'SELECT COUNT(*) as count FROM user_trips WHERE user_id = $1',
        [userId]
    );
    return parseInt(result.rows[0]?.count || '0', 10);
}
