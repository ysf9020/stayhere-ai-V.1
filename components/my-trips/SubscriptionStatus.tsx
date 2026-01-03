
import Link from 'next/link';

interface SubscriptionStatusProps {
    hasActiveSubscription: boolean;
    subscription: {
        planType: string;
        endsAt: string;
    } | null;
    freeTripsRemaining: number;
}

export default function SubscriptionStatus({
    hasActiveSubscription,
    subscription,
    freeTripsRemaining,
}: SubscriptionStatusProps) {
    return (
        <div className={`mb-8 p-6 rounded-2xl border ${hasActiveSubscription
            ? 'bg-gradient-to-r from-fuchsia-50 to-purple-50 border-fuchsia-200'
            : 'bg-amber-50 border-amber-200'
            }`}>
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    {hasActiveSubscription ? (
                        <>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-fuchsia-500 text-white">
                                    {subscription?.planType.toUpperCase()}
                                </span>
                                <span className="text-green-600 font-medium">Active</span>
                            </div>
                            <p className="text-gray-600 text-sm">
                                Your subscription is active until{' '}
                                <span className="font-medium">
                                    {new Date(subscription?.endsAt || '').toLocaleDateString()}
                                </span>
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-500 text-white">
                                    FREE TIER
                                </span>
                            </div>
                            <p className="text-gray-600 text-sm">
                                {freeTripsRemaining > 0 ? (
                                    <>You have <span className="font-semibold text-fuchsia-600">{freeTripsRemaining} free trip</span> remaining</>
                                ) : (
                                    <>You&apos;ve used your free trip. Upgrade to plan unlimited trips!</>
                                )}
                            </p>
                        </>
                    )}
                </div>
                {!hasActiveSubscription && (
                    <Link
                        href="/pricing"
                        className="px-5 py-2.5 bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white font-medium rounded-xl hover:shadow-lg transition text-sm"
                    >
                        Upgrade Now
                    </Link>
                )}
            </div>
        </div>
    );
}
