/**
 * Track Click API v2 - Uses domain ClickTracker
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import * as ClickTracker from '../../domain/tracking/ClickTracker';
import type { ClickEvent } from '../../domain/tracking/types';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const event: ClickEvent = {
            partner: req.body.partner || 'unknown',
            clickType: req.body.clickType || 'unknown',
            destination: req.body.destination || '',
            affiliateUrl: req.body.affiliateUrl || '',
            tripId: req.body.tripId,
            sessionId: req.body.sessionId,
            userId: req.body.userId,
            userCountry: req.body.userCountry,
            deviceType: req.body.deviceType,
            utmSource: req.body.utmSource,
            utmMedium: req.body.utmMedium,
            utmCampaign: req.body.utmCampaign,
        };

        const clickId = await ClickTracker.trackClick(event);

        return res.status(200).json({ success: true, clickId });
    } catch (error) {
        console.error('Click tracking error:', error);
        return res.status(500).json({ error: 'Failed to track click' });
    }
}
