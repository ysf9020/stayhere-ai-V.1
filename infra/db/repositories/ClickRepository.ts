/**
 * Click Repository
 * Data access layer for affiliate click tracking.
 */

import { query } from '../pool';

// Types
export interface ClickEvent {
    id?: number;
    partner_id: number | null;
    session_id: string | null;
    user_id: string | null;
    trip_id: string | null;
    destination: string;
    click_type: string;
    affiliate_url: string;
    user_country: string | null;
    device_type: string | null;
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
    created_at?: Date;
}

export interface TrackClickInput {
    partner: string;
    clickType: string;
    destination: string;
    affiliateUrl: string;
    tripId?: string;
    sessionId?: string;
    userId?: string;
    userCountry?: string;
    deviceType?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
}

// Queries

export async function getPartnerIdBySlug(slug: string): Promise<number | null> {
    const result = await query<{ id: number }>(
        'SELECT id FROM partners WHERE slug = $1',
        [slug]
    );
    return result.rows[0]?.id || null;
}

export async function trackClick(input: TrackClickInput): Promise<number> {
    // Get partner ID if exists
    const partnerId = await getPartnerIdBySlug(input.partner);

    const result = await query<{ id: number }>(
        `INSERT INTO affiliate_clicks 
     (partner_id, session_id, user_id, trip_id, destination, click_type, 
      affiliate_url, user_country, device_type, utm_source, utm_medium, utm_campaign)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     RETURNING id`,
        [
            partnerId,
            input.sessionId || null,
            input.userId || null,
            input.tripId || null,
            input.destination,
            input.clickType,
            input.affiliateUrl,
            input.userCountry || null,
            input.deviceType || null,
            input.utmSource || null,
            input.utmMedium || null,
            input.utmCampaign || null,
        ]
    );
    return result.rows[0].id;
}

export async function getClicksByDestination(
    destination: string,
    limit = 100
): Promise<{ click_type: string; count: number }[]> {
    const result = await query<{ click_type: string; count: string }>(
        `SELECT click_type, COUNT(*) as count 
     FROM affiliate_clicks 
     WHERE destination = $1 
     GROUP BY click_type 
     ORDER BY count DESC 
     LIMIT $2`,
        [destination, limit]
    );
    return result.rows.map(row => ({
        click_type: row.click_type,
        count: parseInt(row.count, 10),
    }));
}
