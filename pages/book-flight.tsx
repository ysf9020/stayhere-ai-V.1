import { useRouter } from "next/router";
import Link from "next/link";
import { useState, useEffect } from "react";
import Footer from "../components/Footer";
import { generateGoogleFlightsLink } from "../lib/affiliateLinks";
import TrackedAffiliateLink from "../components/TrackedAffiliateLink";
import { useAuth } from "../lib/AuthContext";
import UserDropdown from "../components/UserDropdown";

export default function BookFlightPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Parse query parameters
  const {
    fromCity: queryFromCity,
    toCity: queryToCity,
    startDate: queryStartDate,
    endDate: queryEndDate,
    adults: queryAdults,
    kids: queryKids,
  } = router.query;

  // Form state
  const [fromCity, setFromCity] = useState("");
  const [toCity, setToCity] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [kids, setKids] = useState(0);

  // Populate form from query parameters
  useEffect(() => {
    if (router.isReady) {
      if (queryFromCity && typeof queryFromCity === "string") setFromCity(queryFromCity);
      if (queryToCity && typeof queryToCity === "string") setToCity(queryToCity);
      if (queryStartDate && typeof queryStartDate === "string") setStartDate(queryStartDate);
      if (queryEndDate && typeof queryEndDate === "string") setEndDate(queryEndDate);
      if (queryAdults && typeof queryAdults === "string") setAdults(parseInt(queryAdults) || 1);
      if (queryKids && typeof queryKids === "string") setKids(parseInt(queryKids) || 0);
    }
  }, [router.isReady, queryFromCity, queryToCity, queryStartDate, queryEndDate, queryAdults, queryKids]);

  const handleSearch = () => {
    const flightLink = generateGoogleFlightsLink({
      fromCity: fromCity || "Your City",
      toCity: toCity || "Destination",
      startDate: startDate || new Date().toISOString().split('T')[0],
      endDate: endDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      adults: adults || 1,
      children: kids || 0,
    });

    window.open(flightLink, "_blank");
  };

  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const getMinEndDate = () => {
    if (!startDate) return getTodayDate();
    const start = new Date(startDate);
    start.setDate(start.getDate() + 1);
    return start.toISOString().split('T')[0];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 text-gray-900 flex flex-col">
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-xl font-semibold tracking-tight text-gray-900">
            stayhere<span className="text-fuchsia-500">.ai</span>
          </Link>

          <nav className="hidden items-center gap-4 text-sm md:flex">
            <Link href="/deals" className="text-gray-600 hover:text-fuchsia-600 transition">
              Deals
            </Link>
            {user ? (
              <>
                <Link href="/my-trips" className="text-gray-600 hover:text-fuchsia-600 transition">
                  My Trips
                </Link>
                <UserDropdown />
              </>
            ) : (
              <Link href="/login" className="rounded-full bg-gray-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-gray-800 transition">
                Login
              </Link>
            )}
          </nav>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 md:hidden"
            aria-label="Open menu"
          >
            <span className="flex flex-col gap-[3px]">
              <span className="block h-[2px] w-4 rounded-full bg-gray-700" />
              <span className="block h-[2px] w-4 rounded-full bg-gray-700" />
              <span className="block h-[2px] w-4 rounded-full bg-gray-700" />
            </span>
          </button>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex justify-end md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="relative w-64 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <span className="text-sm font-semibold">Menu</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-gray-600">
                ✕
              </button>
            </div>
            <nav className="flex flex-col gap-1 p-4">
              <Link href="/" className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                Home
              </Link>
              <Link href="/deals" className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                Deals
              </Link>
              {user ? (
                <>
                  <Link href="/my-trips" className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    My Trips
                  </Link>
                  <Link href="/pricing" className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    Pricing
                  </Link>
                </>
              ) : (
                <Link href="/login" className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  Login
                </Link>
              )}
            </nav>
          </div>
        </div>
      )}

      <main className="mx-auto flex max-w-4xl flex-col px-6 pb-16 pt-10 flex-1 w-full">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link href="/trip" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-fuchsia-600 transition">
            ← Back to trip
          </Link>
        </div>

        {/* Header */}
        <div className="mb-10 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 mb-4 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Book Your Flight</h1>
          <p className="text-gray-600 text-lg">Find the best flight options for your journey</p>
        </div>

        {/* Flight Search Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 mb-8">
          {/* Route Visualization */}
          {fromCity && toCity && (
            <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
              <div className="flex items-center justify-center gap-4">
                <div className="text-center flex-1">
                  <div className="text-xs text-gray-500 mb-1 uppercase tracking-wide">From</div>
                  <div className="text-xl font-bold text-gray-900">{fromCity}</div>
                </div>
                <div className="flex-shrink-0">
                  <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
                <div className="text-center flex-1">
                  <div className="text-xs text-gray-500 mb-1 uppercase tracking-wide">To</div>
                  <div className="text-xl font-bold text-gray-900">{toCity}</div>
                </div>
              </div>
            </div>
          )}

          {/* Search Form */}
          <div className="space-y-6">
            {/* Origin & Destination */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fromCity" className="block text-sm font-medium text-gray-700 mb-2">
                  From (Origin City)
                </label>
                <input
                  type="text"
                  id="fromCity"
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  placeholder="e.g., New York"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition outline-none"
                />
              </div>
              <div>
                <label htmlFor="toCity" className="block text-sm font-medium text-gray-700 mb-2">
                  To (Destination City)
                </label>
                <input
                  type="text"
                  id="toCity"
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  placeholder="e.g., Paris"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition outline-none"
                />
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Departure Date
                </label>
                <input
                  type="date"
                  id="startDate"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  min={getTodayDate()}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition outline-none"
                />
              </div>
              <div>
                <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Return Date
                </label>
                <input
                  type="date"
                  id="endDate"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={getMinEndDate()}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition outline-none"
                />
              </div>
            </div>

            {/* Travelers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="adults" className="block text-sm font-medium text-gray-700 mb-2">
                  Adults (12+)
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAdults(Math.max(1, adults - 1))}
                    className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition flex items-center justify-center"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    id="adults"
                    value={adults}
                    onChange={(e) => setAdults(Math.max(1, parseInt(e.target.value) || 1))}
                    min="1"
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition outline-none text-center font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => setAdults(adults + 1)}
                    className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="kids" className="block text-sm font-medium text-gray-700 mb-2">
                  Children (0-11)
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setKids(Math.max(0, kids - 1))}
                    className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition flex items-center justify-center"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    id="kids"
                    value={kids}
                    onChange={(e) => setKids(Math.max(0, parseInt(e.target.value) || 0))}
                    min="0"
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition outline-none text-center font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => setKids(kids + 1)}
                    className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Traveler Summary */}
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 font-medium">Total Travelers</span>
                <span className="text-lg font-bold text-blue-600">
                  {adults + kids} {adults + kids === 1 ? 'person' : 'people'}
                </span>
              </div>
            </div>

            {/* Search Button */}
            <button
              onClick={handleSearch}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Search Flights on Google
            </button>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Best Prices</h3>
            <p className="text-sm text-gray-600">Compare prices from hundreds of airlines instantly</p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Flexible Dates</h3>
            <p className="text-sm text-gray-600">Easily adjust your travel dates to find better deals</p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Instant Results</h3>
            <p className="text-sm text-gray-600">Get real-time flight availability and pricing</p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
