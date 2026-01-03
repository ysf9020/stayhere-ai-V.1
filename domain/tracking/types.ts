/**
 * Tracking Domain Types
 */

export interface ClickEvent {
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

export interface ClickStats {
    clickType: string;
    count: number;
}
