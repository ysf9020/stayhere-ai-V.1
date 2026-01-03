import { getPool } from '../infra/db/pool';

const pool = getPool();

export const PLANS = {
  monthly: {
    id: 'monthly',
    name: 'Monthly',
    price: 9.99,
    period: '1 month',
    durationDays: 30,
    features: ['Unlimited trip generations', 'Save & manage trips', 'PDF downloads', 'Priority support'],
    savings: null,
    popular: false
  },
  quarterly: {
    id: 'quarterly',
    name: '3 Months',
    price: 23.97,
    period: '3 months',
    durationDays: 90,
    features: ['Unlimited trip generations', 'Save & manage trips', 'PDF downloads', 'Priority support'],
    savings: { amount: 6.00, percent: 20 },
    popular: true
  },
  yearly: {
    id: 'yearly',
    name: 'Yearly',
    price: 71.88,
    period: '1 year',
    durationDays: 365,
    features: ['Unlimited trip generations', 'Save & manage trips', 'PDF downloads', 'Priority support', 'Early access to new features'],
    savings: { amount: 48.00, percent: 40 },
    popular: false
  }
} as const;

export type PlanType = keyof typeof PLANS;

export const FREE_TRIP_LIMIT = 1;

export interface SubscriptionStatus {
  hasActiveSubscription: boolean;
  subscription: {
    planType: PlanType | null;
    status: string;
    endsAt: Date | null;
  } | null;
  freeTripsUsed: number;
  freeTripsRemaining: number;
  canGenerateTrip: boolean;
}

export async function getUserSubscriptionStatus(userId: string): Promise<SubscriptionStatus> {
  try {
    const userResult = await pool.query(
      'SELECT free_trips_used FROM users WHERE id = $1',
      [userId]
    );

    const freeTripsUsed = userResult.rows[0]?.free_trips_used || 0;

    const subResult = await pool.query(
      `SELECT plan_type, status, ends_at 
       FROM user_subscriptions 
       WHERE user_id = $1 AND status = 'active' AND ends_at > NOW()
       ORDER BY ends_at DESC LIMIT 1`,
      [userId]
    );

    const subscription = subResult.rows[0];
    const hasActiveSubscription = !!subscription;
    const freeTripsRemaining = Math.max(0, FREE_TRIP_LIMIT - freeTripsUsed);

    return {
      hasActiveSubscription,
      subscription: subscription ? {
        planType: subscription.plan_type as PlanType,
        status: subscription.status,
        endsAt: new Date(subscription.ends_at)
      } : null,
      freeTripsUsed,
      freeTripsRemaining,
      canGenerateTrip: hasActiveSubscription || freeTripsRemaining > 0
    };
  } catch (error) {
    console.error('Error getting subscription status:', error);
    return {
      hasActiveSubscription: false,
      subscription: null,
      freeTripsUsed: 0,
      freeTripsRemaining: FREE_TRIP_LIMIT,
      canGenerateTrip: true
    };
  }
}

export async function incrementFreeTripsUsed(userId: string): Promise<void> {
  await pool.query(
    'UPDATE users SET free_trips_used = COALESCE(free_trips_used, 0) + 1 WHERE id = $1',
    [userId]
  );
}

export async function createSubscription(
  userId: string,
  planType: PlanType,
  stripeSubscriptionId?: string,
  stripeCustomerId?: string
): Promise<{ success: boolean; subscriptionId?: number; error?: string }> {
  try {
    const plan = PLANS[planType];
    const endsAt = new Date();
    endsAt.setDate(endsAt.getDate() + plan.durationDays);

    await pool.query(
      `INSERT INTO user_subscriptions (user_id, plan_type, status, starts_at, ends_at, stripe_subscription_id, stripe_customer_id)
       VALUES ($1, $2, 'active', NOW(), $3, $4, $5)
       ON CONFLICT (user_id) 
       DO UPDATE SET 
         plan_type = $2,
         status = 'active',
         starts_at = NOW(),
         ends_at = $3,
         stripe_subscription_id = $4,
         stripe_customer_id = $5,
         updated_at = NOW()
       RETURNING id`,
      [userId, planType, endsAt, stripeSubscriptionId || null, stripeCustomerId || null]
    );

    return { success: true };
  } catch (error) {
    console.error('Error creating subscription:', error);
    return { success: false, error: 'Failed to create subscription' };
  }
}

export async function cancelSubscription(userId: string): Promise<{ success: boolean; error?: string }> {
  try {
    await pool.query(
      `UPDATE user_subscriptions 
       SET status = 'cancelled', updated_at = NOW() 
       WHERE user_id = $1`,
      [userId]
    );
    return { success: true };
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    return { success: false, error: 'Failed to cancel subscription' };
  }
}

export async function getGuestTripCount(guestId: string): Promise<number> {
  try {
    const result = await pool.query(
      'SELECT COUNT(*) FROM guest_trips WHERE guest_id = $1',
      [guestId]
    );
    return parseInt(result.rows[0]?.count || '0', 10);
  } catch {
    return 0;
  }
}

export async function recordGuestTrip(guestId: string): Promise<void> {
  try {
    await pool.query(
      'INSERT INTO guest_trips (guest_id, created_at) VALUES ($1, NOW())',
      [guestId]
    );
  } catch (error) {
    console.error('Error recording guest trip:', error);
  }
}
