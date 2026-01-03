export function generateSessionId(): string {
  if (typeof window === 'undefined') return '';

  let sessionId = sessionStorage.getItem('stayhere_session_id');
  if (!sessionId) {
    sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2, 15);
    sessionStorage.setItem('stayhere_session_id', sessionId);
  }
  return sessionId;
}

export function getDeviceType(): string {
  if (typeof window === 'undefined') return 'unknown';

  const ua = navigator.userAgent;
  if (/mobile/i.test(ua)) return 'mobile';
  if (/tablet/i.test(ua)) return 'tablet';
  return 'desktop';
}

export function getUserCountry(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const countryMap: Record<string, string> = {
      'America/New_York': 'US',
      'America/Los_Angeles': 'US',
      'America/Chicago': 'US',
      'Europe/London': 'GB',
      'Europe/Paris': 'FR',
      'Europe/Berlin': 'DE',
      'Asia/Tokyo': 'JP',
      'Asia/Dubai': 'AE',
      'Asia/Singapore': 'SG',
      'Australia/Sydney': 'AU',
      'Africa/Casablanca': 'MA',
    };
    return countryMap[timezone] || null;
  } catch {
    return null;
  }
}

export function getUtmParams(): { source?: string; medium?: string; campaign?: string } {
  if (typeof window === 'undefined') return {};

  const params = new URLSearchParams(window.location.search);
  return {
    source: params.get('utm_source') || undefined,
    medium: params.get('utm_medium') || undefined,
    campaign: params.get('utm_campaign') || undefined,
  };
}

interface TrackClickParams {
  partner: string;
  clickType: string;
  destination: string;
  affiliateUrl: string;
  tripId?: string;
  userId?: string;
}

export function trackAffiliateClick(params: TrackClickParams): void {
  try {
    const sessionId = generateSessionId();
    const deviceType = getDeviceType();
    const userCountry = getUserCountry();
    const utmParams = getUtmParams();

    const data = JSON.stringify({
      ...params,
      sessionId,
      deviceType,
      userCountry,
      utmSource: utmParams.source,
      utmMedium: utmParams.medium,
      utmCampaign: utmParams.campaign,
    });

    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/track-click-v2', new Blob([data], { type: 'application/json' }));
    } else {
      fetch('/api/track-click-v2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: data,
        keepalive: true,
      });
    }
  } catch (error) {
    console.error('Failed to track click:', error);
  }
}
