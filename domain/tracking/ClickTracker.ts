/**
 * Click Tracker
 * Affiliate click tracking business logic.
 */

import * as ClickRepository from '../../infra/db/repositories/ClickRepository';
import type { ClickEvent, ClickStats } from './types';

/**
 * Track an affiliate click.
 */
export async function trackClick(event: ClickEvent): Promise<number> {
    return ClickRepository.trackClick({
        partner: event.partner,
        clickType: event.clickType,
        destination: event.destination,
        affiliateUrl: event.affiliateUrl,
        tripId: event.tripId,
        sessionId: event.sessionId,
        userId: event.userId,
        userCountry: event.userCountry,
        deviceType: event.deviceType,
        utmSource: event.utmSource,
        utmMedium: event.utmMedium,
        utmCampaign: event.utmCampaign,
    });
}

/**
 * Get click statistics by destination.
 */
export async function getClicksByDestination(
    destination: string,
    limit = 100
): Promise<ClickStats[]> {
    const results = await ClickRepository.getClicksByDestination(destination, limit);
    return results.map(r => ({
        clickType: r.click_type,
        count: r.count,
    }));
}
