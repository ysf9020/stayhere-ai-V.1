import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../lib/AuthContext';

const PLANS = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: 9.99,
    period: '/month',
    description: 'Perfect for occasional travelers',
    features: [
      'Unlimited trip generations',
      'Save & manage trips',
      'PDF downloads',
      'Priority support'
    ],
    savings: null,
    popular: false
  },
  {
    id: 'quarterly',
    name: '3 Months',
    price: 23.97,
    pricePerMonth: 7.99,
    period: '/3 months',
    description: 'Best for regular travelers',
    features: [
      'Unlimited trip generations',
      'Save & manage trips',
      'PDF downloads',
      'Priority support'
    ],
    savings: { amount: 6.00, percent: 20 },
    popular: true
  },
  {
    id: 'yearly',
    name: 'Yearly',
    price: 71.88,
    pricePerMonth: 5.99,
    period: '/year',
    description: 'Best value for frequent travelers',
    features: [
      'Unlimited trip generations',
      'Save & manage trips',
      'PDF downloads',
      'Priority support',
      'Early access to new features'
    ],
    savings: { amount: 48.00, percent: 40 },
    popular: false
  }
];

export default function PricingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<any>(null);

  useEffect(() => {
    fetchSubscriptionStatus();
  }, [user]);

  const fetchSubscriptionStatus = async () => {
    try {
      const res = await fetch('/api/subscription/status');
      const data = await res.json();
      setSubscriptionStatus(data);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const handleSubscribe = async (planId: string) => {
    if (!user) {
      router.push('/login?redirect=/pricing');
      return;
    }

    setSelectedPlan(planId);
    setIsProcessing(true);

    try {
      const res = await fetch('/api/subscription/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planType: planId })
      });

      const data = await res.json();

      if (data.success) {
        router.push('/?subscribed=true');
      } else {
        alert(data.error || 'Failed to subscribe');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setIsProcessing(false);
      setSelectedPlan(null);
    }
  };

  const hasActiveSubscription = subscriptionStatus?.hasActiveSubscription;

  return (
    <div className="min-h-screen bg-gradient-to-b from-fuchsia-50/50 to-white">
      <Head>
        <title>Pricing - stayhere.ai</title>
        <meta name="description" content="Choose a plan that fits your travel needs. Start with a free trip, then unlock unlimited AI-powered itineraries." />
      </Head>

      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="text-xl font-bold text-gray-900">
            stayhere<span className="text-fuchsia-500">.ai</span>
          </Link>
          <div className="flex items-center gap-4">
            {user ? (
              <Link href="/my-trips" className="text-sm text-gray-600 hover:text-fuchsia-600">
                My Trips
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 transition"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16">
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 bg-fuchsia-100 text-fuchsia-600 text-sm font-medium rounded-full mb-4">
            Pricing
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Simple, transparent pricing
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Start with a free trip to try our AI. Then choose a plan for unlimited trip planning.
          </p>
        </div>

        <div className="bg-fuchsia-50 border border-fuchsia-200 rounded-2xl p-6 mb-12 text-center max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="text-2xl">🎁</span>
            <span className="text-lg font-semibold text-gray-900">Free Trial</span>
          </div>
          <p className="text-gray-600">
            Get <span className="font-semibold text-fuchsia-600">1 free trip</span> to experience the magic of AI-powered travel planning. No credit card required!
          </p>
        </div>

        {hasActiveSubscription && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-12 text-center max-w-2xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-2">
              <span className="text-2xl">✅</span>
              <span className="text-lg font-semibold text-green-800">You have an active subscription!</span>
            </div>
            <p className="text-green-700">
              Your {subscriptionStatus?.subscription?.planType} plan is active until{' '}
              {new Date(subscriptionStatus?.subscription?.endsAt).toLocaleDateString()}.
            </p>
            <Link href="/" className="inline-block mt-4 text-fuchsia-600 font-medium hover:underline">
              Start planning your next trip →
            </Link>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3 max-w-5xl mx-auto">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-2xl p-8 transition ${
                plan.popular
                  ? 'bg-gradient-to-b from-fuchsia-500 to-purple-600 text-white shadow-xl shadow-fuchsia-500/25 scale-105'
                  : 'bg-white border border-gray-200 shadow-sm hover:shadow-lg hover:border-fuchsia-200'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-amber-400 text-amber-900 text-xs font-bold px-4 py-1.5 rounded-full shadow-lg">
                    MOST POPULAR
                  </span>
                </div>
              )}

              {plan.savings && (
                <div className={`absolute -top-3 right-4 ${plan.popular ? 'hidden' : ''}`}>
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">
                    SAVE {plan.savings.percent}%
                  </span>
                </div>
              )}

              <div className="mb-6">
                <h3 className={`text-xl font-bold mb-1 ${plan.popular ? 'text-white' : 'text-gray-900'}`}>
                  {plan.name}
                </h3>
                <p className={`text-sm ${plan.popular ? 'text-fuchsia-100' : 'text-gray-500'}`}>
                  {plan.description}
                </p>
              </div>

              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className={`text-4xl font-bold ${plan.popular ? 'text-white' : 'text-gray-900'}`}>
                    ${plan.price}
                  </span>
                  <span className={`text-sm ${plan.popular ? 'text-fuchsia-100' : 'text-gray-500'}`}>
                    {plan.period}
                  </span>
                </div>
                {plan.pricePerMonth && (
                  <p className={`text-sm mt-1 ${plan.popular ? 'text-fuchsia-100' : 'text-gray-500'}`}>
                    (${plan.pricePerMonth}/month)
                  </p>
                )}
                {plan.savings && (
                  <p className={`text-sm mt-2 font-medium ${plan.popular ? 'text-green-300' : 'text-green-600'}`}>
                    Save ${plan.savings.amount.toFixed(2)} compared to monthly
                  </p>
                )}
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <svg
                      className={`w-5 h-5 flex-shrink-0 ${plan.popular ? 'text-green-300' : 'text-green-500'}`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className={`text-sm ${plan.popular ? 'text-white' : 'text-gray-600'}`}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscribe(plan.id)}
                disabled={isProcessing || hasActiveSubscription}
                className={`w-full py-3 rounded-xl font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${
                  plan.popular
                    ? 'bg-white text-fuchsia-600 hover:bg-fuchsia-50'
                    : 'bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white hover:shadow-lg'
                }`}
              >
                {isProcessing && selectedPlan === plan.id ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing...
                  </span>
                ) : hasActiveSubscription ? (
                  'Current Plan'
                ) : (
                  'Get Started'
                )}
              </button>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-gray-500 text-sm">
            Questions about our plans?{' '}
            <a href="mailto:support@stayhere.ai" className="text-fuchsia-600 hover:underline">
              Contact us
            </a>
          </p>
        </div>
      </main>

      <footer className="border-t border-gray-200 py-8">
        <div className="mx-auto max-w-6xl px-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} stayhere.ai. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
