import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyAuth } from '../../../lib/auth';
import { getUserSubscriptionStatus, getGuestTripCount, FREE_TRIP_LIMIT } from '../../../lib/subscription';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = await verifyAuth(req);
  
  if (user) {
    const status = await getUserSubscriptionStatus(user.sub);
    return res.status(200).json(status);
  }
  
  const guestId = req.cookies?.guest_id;
  if (guestId) {
    const guestTripsUsed = await getGuestTripCount(guestId);
    return res.status(200).json({
      hasActiveSubscription: false,
      subscription: null,
      freeTripsUsed: guestTripsUsed,
      freeTripsRemaining: Math.max(0, FREE_TRIP_LIMIT - guestTripsUsed),
      canGenerateTrip: guestTripsUsed < FREE_TRIP_LIMIT,
      isGuest: true
    });
  }
  
  return res.status(200).json({
    hasActiveSubscription: false,
    subscription: null,
    freeTripsUsed: 0,
    freeTripsRemaining: FREE_TRIP_LIMIT,
    canGenerateTrip: true,
    isGuest: true
  });
}
