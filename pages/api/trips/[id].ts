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
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const result = await pool.query(
        'SELECT * FROM user_trips WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Trip not found' });
      }

      return res.status(200).json({
        success: true,
        trip: result.rows[0]
      });
    } catch (error) {
      console.error('Error fetching trip:', error);
      return res.status(500).json({ error: 'Failed to fetch trip' });
    }
  }

  if (req.method === 'DELETE') {
    const authenticatedUserId = await verifyAuth(req);
    
    if (!authenticatedUserId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
      const result = await pool.query(
        'DELETE FROM user_trips WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, authenticatedUserId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Trip not found or unauthorized' });
      }

      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('Error deleting trip:', error);
      return res.status(500).json({ error: 'Failed to delete trip' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
