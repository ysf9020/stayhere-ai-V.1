
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../lib/AuthContext';
import UserDropdown from '../components/UserDropdown';
import Footer from '../components/Footer';
import SubscriptionStatus from '../components/my-trips/SubscriptionStatus';
import TripCard from '../components/my-trips/TripCard';
import EmptyState from '../components/my-trips/EmptyState';

interface SavedTrip {
  id: number;
  trip_name: string;
  from_city: string;
  to_city: string;
  start_date: string;
  end_date: string;
  budget: number;
  travellers: number;
  styles: string[];
  created_at: string;
}

interface SubscriptionStatusData {
  hasActiveSubscription: boolean;
  subscription: {
    planType: string;
    endsAt: string;
  } | null;
  freeTripsRemaining: number;
  freeTripsUsed: number;
}

export default function MyTripsPage() {
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();
  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatusData | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const fetchSubscriptionStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/subscription/status', {
        credentials: 'include'
      });
      const data = await res.json();
      setSubscriptionStatus(data);
    } catch (err) {
      console.error('Failed to fetch subscription status');
    }
  }, []);

  const fetchTrips = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await fetch(`/api/trips?userId=${user.id}`, {
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success) {
        setTrips(data.trips);
      } else {
        setError('Failed to load trips');
      }
    } catch (err) {
      setError('Failed to load trips');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user) {
      fetchTrips();
      fetchSubscriptionStatus();
    }
  }, [user, fetchTrips, fetchSubscriptionStatus]);

  const deleteTrip = async (tripId: number) => {
    if (!confirm('Are you sure you want to delete this trip?')) return;

    try {
      const res = await fetch(`/api/trips/${tripId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (res.ok) {
        setTrips(trips.filter(t => t.id !== tripId));
      }
    } catch (err) {
      console.error('Failed to delete trip');
    }
  };

  if (authLoading || (!user && typeof window !== 'undefined')) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-fuchsia-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-fuchsia-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-fuchsia-50 via-white to-purple-50 flex flex-col">
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-xl font-semibold tracking-tight text-gray-900">
            stayhere<span className="text-fuchsia-500">.ai</span>
          </Link>

          <nav className="hidden md:flex items-center gap-4 text-sm">
            <Link href="/deals" className="text-gray-600 hover:text-fuchsia-600 transition">
              Deals
            </Link>
            <UserDropdown />
          </nav>

          <button
            type="button"
            aria-label="Open menu"
            className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-300"
            onClick={() => {
              const sheet = document.getElementById("mytrips-mobile-menu");
              sheet?.classList.remove("hidden");
              sheet?.classList.add("flex");
            }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </header>

      <div
        id="mytrips-mobile-menu"
        className="fixed inset-0 z-40 hidden justify-end md:hidden"
      >
        <div
          className="absolute inset-0 bg-black/40"
          onClick={() => {
            const sheet = document.getElementById("mytrips-mobile-menu");
            sheet?.classList.add("hidden");
            sheet?.classList.remove("flex");
          }}
        />
        <div className="relative z-50 flex h-full w-[78vw] flex-col border-l border-gray-300 bg-gray-200">
          <div className="flex items-center justify-end px-4 py-4">
            <button
              type="button"
              aria-label="Close menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-400 text-gray-700"
              onClick={() => {
                const sheet = document.getElementById("mytrips-mobile-menu");
                sheet?.classList.add("hidden");
                sheet?.classList.remove("flex");
              }}
            >
              ×
            </button>
          </div>

          <div className="flex flex-col gap-4 px-6 pt-8">
            <div className="text-center mb-4">
              <span className="text-lg font-medium text-gray-900 block">{user?.name || user?.email}</span>
              {user?.name && user?.email && (
                <span className="text-sm text-gray-500">{user.email}</span>
              )}
            </div>
            <Link
              href="/deals"
              onClick={() => {
                const sheet = document.getElementById("mytrips-mobile-menu");
                sheet?.classList.add("hidden");
                sheet?.classList.remove("flex");
              }}
              className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition"
            >
              Deals
            </Link>
            <Link
              href="/my-trips"
              onClick={() => {
                const sheet = document.getElementById("mytrips-mobile-menu");
                sheet?.classList.add("hidden");
                sheet?.classList.remove("flex");
              }}
              className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition"
            >
              My Trips
            </Link>
            <button
              onClick={async () => {
                const sheet = document.getElementById("mytrips-mobile-menu");
                sheet?.classList.add("hidden");
                sheet?.classList.remove("flex");
                await signOut();
                router.push('/');
              }}
              className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition"
            >
              Sign Out
            </button>
          </div>

          <button
            type="button"
            className="pb-6 pt-2 text-center text-xs text-gray-400"
            onClick={() => {
              const sheet = document.getElementById("mytrips-mobile-menu");
              sheet?.classList.add("hidden");
              sheet?.classList.remove("flex");
            }}
          >
            Close
          </button>
        </div>
      </div>

      <main className="flex-1 py-12 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">My Trips</h1>
              <p className="text-gray-600">Your saved trip itineraries</p>
            </div>
            <Link
              href="/"
              className="px-6 py-3 bg-fuchsia-500 text-white font-medium rounded-xl hover:bg-fuchsia-600 transition"
            >
              + Plan New Trip
            </Link>
          </div>

          {subscriptionStatus && (
            <SubscriptionStatus
              hasActiveSubscription={subscriptionStatus.hasActiveSubscription}
              subscription={subscriptionStatus.subscription}
              freeTripsRemaining={subscriptionStatus.freeTripsRemaining}
            />
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-fuchsia-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Loading your trips...</p>
            </div>
          ) : trips.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {trips.map((trip) => (
                <TripCard key={trip.id} trip={trip} onDelete={deleteTrip} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
