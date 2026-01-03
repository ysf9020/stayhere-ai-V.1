import type { NextApiRequest, NextApiResponse } from 'next';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { period = '7d', partner } = req.query;

    let dateFilter = '';
    if (period === '7d') {
      dateFilter = "AND clicked_at >= NOW() - INTERVAL '7 days'";
    } else if (period === '30d') {
      dateFilter = "AND clicked_at >= NOW() - INTERVAL '30 days'";
    } else if (period === '90d') {
      dateFilter = "AND clicked_at >= NOW() - INTERVAL '90 days'";
    }

    let partnerFilter = '';
    if (partner) {
      partnerFilter = `AND p.slug = '${partner}'`;
    }

    const clicksResult = await pool.query(`
      SELECT 
        p.name as partner_name,
        p.slug as partner_slug,
        p.category,
        COUNT(*) as total_clicks,
        COUNT(DISTINCT session_id) as unique_sessions,
        COUNT(DISTINCT destination) as destinations_clicked
      FROM affiliate_clicks ac
      LEFT JOIN partners p ON ac.partner_id = p.id
      WHERE 1=1 ${dateFilter} ${partnerFilter}
      GROUP BY p.id, p.name, p.slug, p.category
      ORDER BY total_clicks DESC
    `);

    const topDestinationsResult = await pool.query(`
      SELECT 
        destination,
        COUNT(*) as clicks
      FROM affiliate_clicks
      WHERE destination IS NOT NULL ${dateFilter}
      GROUP BY destination
      ORDER BY clicks DESC
      LIMIT 10
    `);

    const dailyClicksResult = await pool.query(`
      SELECT 
        DATE(clicked_at) as date,
        COUNT(*) as clicks
      FROM affiliate_clicks
      WHERE 1=1 ${dateFilter}
      GROUP BY DATE(clicked_at)
      ORDER BY date DESC
      LIMIT 30
    `);

    return res.status(200).json({
      success: true,
      data: {
        byPartner: clicksResult.rows,
        topDestinations: topDestinationsResult.rows,
        dailyClicks: dailyClicksResult.rows,
        period
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return res.status(500).json({ error: 'Failed to fetch analytics' });
  }
}
