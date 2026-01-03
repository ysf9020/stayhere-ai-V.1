import { ReactNode, MouseEvent } from 'react';
import { trackAffiliateClick } from '../lib/trackingUtils';

interface TrackedAffiliateLinkProps {
  href: string;
  partner: 'skyscanner' | 'booking' | 'viator' | 'airalo' | 'getyourguide' | 'hostelworld' | 'google_flights' | 'google_hotels';
  clickType: 'flight' | 'hotel' | 'activity' | 'esim' | 'restaurant';
  destination: string;
  tripId?: string;
  userId?: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}

export default function TrackedAffiliateLink({
  href,
  partner,
  clickType,
  destination,
  tripId,
  userId,
  className = '',
  children,
  onClick
}: TrackedAffiliateLinkProps) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    trackAffiliateClick({
      partner,
      clickType,
      destination,
      affiliateUrl: href,
      tripId,
      userId,
    });

    if (onClick) {
      onClick();
    }
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
