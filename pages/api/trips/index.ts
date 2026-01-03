import type { NextApiRequest, NextApiResponse } from 'next';
import { Pool } from 'pg';
import { verifyAuth as verifyAuthToken } from '../../../lib/auth';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function verifyAuth(req: NextApiRequest): Promise<string | null> {
  const payload = await verifyAuthToken(req);
  return payload?.sub || null;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const authenticatedUserId = await verifyAuth(req);

  if (req.method === 'GET') {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ error: 'User ID required' });
    }

    if (!authenticatedUserId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
      const result = await pool.query(
        `SELECT id, trip_name, from_city, to_city, start_date, end_date, 
                budget, travellers, styles, created_at
         FROM user_trips 
         WHERE user_id = $1 
         ORDER BY created_at DESC`,
        [authenticatedUserId]
      );

      return res.status(200).json({
        success: true,
        trips: result.rows
      });
    } catch (error) {
      console.error('Error fetching trips:', error);
      return res.status(500).json({ error: 'Failed to fetch trips' });
    }
  }

  if (req.method === 'POST') {
    if (!authenticatedUserId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const {
      tripName,
      fromCity,
      toCity,
      startDate,
      endDate,
      budget,
      travellers,
      styles,
      preferences,
      tripData
    } = req.body;

    if (!tripData) {
      return res.status(400).json({ error: 'Trip data required' });
    }

    try {
      const result = await pool.query(
        `INSERT INTO user_trips 
          (user_id, trip_name, from_city, to_city, start_date, end_date, 
           budget, travellers, styles, preferences, trip_data)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING id`,
        [
          authenticatedUserId,
          tripName || `${fromCity} to ${toCity}`,
          fromCity,
          toCity,
          startDate,
          endDate,
          budget,
          travellers,
          styles || [],
          JSON.stringify(preferences || {}),
          JSON.stringify(tripData)
        ]
      );

      return res.status(200).json({
        success: true,
        tripId: result.rows[0].id
      });
    } catch (error) {
      console.error('Error saving trip:', error);
      return res.status(500).json({ error: 'Failed to save trip' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
