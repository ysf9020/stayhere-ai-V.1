import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyAuth } from '../../../lib/auth';
import { createSubscription, PLANS, PlanType } from '../../../lib/subscription';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = await verifyAuth(req);
  
  if (!user) {
    return res.status(401).json({ error: 'Please login to subscribe' });
  }

  const { planType } = req.body;
  
  if (!planType || !PLANS[planType as PlanType]) {
    return res.status(400).json({ error: 'Invalid plan type' });
  }

  const result = await createSubscription(user.sub, planType as PlanType);
  
  if (result.success) {
    return res.status(200).json({ success: true, message: 'Subscription activated!' });
  }
  
  return res.status(500).json({ error: result.error || 'Failed to create subscription' });
}
