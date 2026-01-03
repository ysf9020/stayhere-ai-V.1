
import { useRouter } from "next/router";
import Link from "next/link";
import { FormEvent, useState } from "react";
import CityAutocomplete from "../CityAutocomplete";
import { useAuth } from "../../lib/AuthContext";
import UserDropdown from "../UserDropdown";
import BudgetWarningModal from "../BudgetWarningModal";

const TRAVEL_STYLES = [
    { name: "Culture", icon: "🏛️" },
    { name: "Nightlife", icon: "🌙" },
    { name: "Nature", icon: "🌿" },
    { name: "Food", icon: "🍜" },
    { name: "Shopping", icon: "🛍️" },
    { name: "Adventure", icon: "🎯" },
];

export default function HeroSection() {
    const router = useRouter();
    const { user } = useAuth();

    const [fromCity, setFromCity] = useState("");
    const [toCity, setToCity] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [budget, setBudget] = useState("");
    const [adults, setAdults] = useState("");
    const [kids, setKids] = useState("");
    const [styles, setStyles] = useState<string[]>([]);
    const [muslimFriendly, setMuslimFriendly] = useState(false);
    const [veganFriendly, setVeganFriendly] = useState(false);
    const [noAlcohol, setNoAlcohol] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const [budgetWarning, setBudgetWarning] = useState<{
        isOpen: boolean;
        data: {
            suggestedBudget: number;
            recommendations: string[];
        } | null;
    }>({ isOpen: false, data: null });

    function toggleStyle(style: string) {
        setStyles((prev) =>
            prev.includes(style)
                ? prev.filter((s) => s !== style)
                : [...prev, style],
        );
    }

    async function handleSubmit(e: FormEvent, overrideBudget?: number) {
        e.preventDefault();
        setErrorMsg("");

        if (!user) {
            router.push('/login?redirect=/');
            return;
        }

        if (!fromCity || !toCity) {
            setErrorMsg("Please enter both departure and destination cities.");
            return;
        }

        setIsLoading(true);
        try {
            const res = await fetch("/api/generate-trip-v2", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    fromCity,
                    toCity,
                    startDate: startDate || null,
                    endDate: endDate || null,
                    budget: overrideBudget || Number(budget) || 0,
                    adults: Number(adults) || 1,
                    kids: Number(kids) || 0,
                    styles,
                    muslimFriendly,
                    veganFriendly,
                    noAlcohol,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                if (data.requiresSubscription) {
                    router.push('/pricing?upgrade=true');
                    return;
                }
                if (data.requiresAuth) {
                    router.push('/login?redirect=/');
                    return;
                }

                if (data.budgetInsufficient) {
                    throw new Error(data.error || "Failed to generate trip");
                }

                throw new Error(data.error || "Failed to generate trip");
            }

            // Map V2 response to Legacy format for trip.tsx compatibility
            const v2Trip = data.trip;
            const v2Insights = data.insights;

            const legacyFormat = {
                summary: {
                    destination: v2Trip.destination,
                    days: v2Trip.days,
                    totalEstimated: v2Trip.totalBudget,
                    budgetBreakdown: v2Trip.budgetBreakdown,
                    request: {
                        fromCity,
                        toCity,
                        startDate,
                        endDate,
                        adults: Number(adults),
                        kids: Number(kids),
                        styles,
                        muslimFriendly,
                        veganFriendly,
                        noAlcohol,
                        budget: Number(budget)
                    },
                    realDataInfo: {
                        bookingDates: {
                            startDateISO: v2Trip.startDate,
                            endDateISO: v2Trip.endDate
                        },
                        flights: v2Trip.flights ? {
                            isRealData: v2Trip.flights.isRealData,
                            source: 'amadeus',
                            cheapestPrice: v2Trip.flights.totalCost,
                            originAirportCode: v2Trip.flights.airportCodes?.originCode,
                            destinationAirportCode: v2Trip.flights.airportCodes?.destinationCode
                        } : undefined
                    }
                },
                itinerary: v2Trip.dayPlans.map((day: any) => ({
                    day_number: day.dayNumber,
                    date: day.date,
                    segments: {
                        morning: { title: "Morning", activities: day.schedule.morning },
                        afternoon: { title: "Afternoon", activities: day.schedule.afternoon },
                        evening: { title: "Evening", activities: day.schedule.evening }
                    }
                })),
                meta: {
                    totalSpent: v2Trip.totalBudget,
                    budgetRemaining: 0 // Calculated in trip.tsx usually
                },
                insights: v2Insights,
                weather: v2Trip.weather
            };

            localStorage.setItem('generatedTripData', JSON.stringify(legacyFormat));
            router.push('/trip');
        } catch (err) {
            console.error(err);
            const errorMessage = err instanceof Error ? err.message : "Something went wrong. Please try again in a moment.";
            setErrorMsg(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <section className="relative overflow-hidden min-h-[90vh] flex flex-col">
            {/* HEADER - Now inside hero with transparent background */}
            <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
                <Link href="/" className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-1">
                    stayhere<span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-600 to-purple-600">.ai</span>
                </Link>

                <nav className="hidden items-center gap-4 text-sm md:flex font-medium">
                    <Link href="/deals" className="rounded-full px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-white/50 transition">
                        Deals
                    </Link>
                    <Link href="/pricing" className="rounded-full px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-white/50 transition">
                        Pricing
                    </Link>
                    {user ? (
                        <>
                            <Link href="/my-trips" className="rounded-full px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-white/50 transition">
                                My Trips
                            </Link>
                            <UserDropdown />
                        </>
                    ) : (
                        <Link href="/login" className="rounded-full bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
                            Login
                        </Link>
                    )}
                </nav>

                <button
                    type="button"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/60 backdrop-blur-md text-gray-700 hover:bg-white/80 transition md:hidden shadow-sm"
                    aria-label="Open menu"
                    onClick={() => {
                        const sheet = document.getElementById("mobile-menu-sheet");
                        sheet?.classList.remove("hidden");
                    }}
                >
                    <span className="flex flex-col gap-[4px]">
                        <span className="block h-[2px] w-5 rounded-full bg-gray-800" />
                        <span className="block h-[2px] w-5 rounded-full bg-gray-800" />
                        <span className="block h-[2px] w-5 rounded-full bg-gray-800" />
                    </span>
                </button>
            </header>

            <div className="mx-auto max-w-6xl px-6 pt-12 pb-20 relative z-10 flex-grow flex flex-col justify-center">
                {/* Hero Text */}
                <div className="text-center max-w-4xl mx-auto mb-12">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/60 backdrop-blur-md border border-fuchsia-100 shadow-sm mb-6 animate-fade-in-up">
                        <span className="flex h-2 w-2 rounded-full bg-fuchsia-500 animate-pulse"></span>
                        <span className="text-sm font-medium text-gray-600">AI-Powered Travel Agent</span>
                    </div>

                    <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold leading-[1.1] tracking-tight text-gray-900 mb-6 animate-fade-in-up delay-100">
                        Plan Your Dream Trip
                        <br />
                        <span className="bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                            in Seconds
                        </span>
                    </h1>

                    <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200">
                        Stop opening 20 tabs. Get a complete day-by-day itinerary with flights, hotels, and activities that match your style and budget.
                    </p>

                    {/* Feature Pills */}
                    <div className="mt-8 flex flex-wrap justify-center gap-3 animate-fade-in-up delay-300">
                        <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/70 backdrop-blur-md rounded-full text-sm font-medium text-gray-700 shadow-sm border border-white/50 hover:scale-105 transition-transform duration-300 cursor-default">
                            <span className="text-lg">💰</span> Budget-Smart
                        </span>
                        <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/70 backdrop-blur-md rounded-full text-sm font-medium text-gray-700 shadow-sm border border-white/50 hover:scale-105 transition-transform duration-300 cursor-default">
                            <span className="text-lg">⚡️</span> Real-time Prices
                        </span>
                        <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/70 backdrop-blur-md rounded-full text-sm font-medium text-gray-700 shadow-sm border border-white/50 hover:scale-105 transition-transform duration-300 cursor-default">
                            <span className="text-lg">🥗</span> Halal & Vegan
                        </span>
                    </div>
                </div>

                {/* FORM CARD */}
                <div className="max-w-4xl mx-auto w-full animate-fade-in-up delay-500">
                    <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-fuchsia-500/10 border border-white/50 p-6 sm:p-10 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-fuchsia-500 via-purple-500 to-indigo-500 opacity-50"></div>

                        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                            {/* Cities */}
                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="group">
                                    <label className="mb-2 block text-sm font-semibold text-gray-700 ml-1">
                                        From
                                    </label>
                                    <div className="relative transition-transform duration-300 group-focus-within:-translate-y-1">
                                        <CityAutocomplete value={fromCity} onChange={setFromCity} placeholder="Where are you flying from?" label="" disabled={isLoading} />
                                    </div>
                                </div>
                                <div className="group">
                                    <label className="mb-2 block text-sm font-semibold text-gray-700 ml-1">
                                        To
                                    </label>
                                    <div className="relative transition-transform duration-300 group-focus-within:-translate-y-1">
                                        <CityAutocomplete value={toCity} onChange={setToCity} placeholder="Where do you want to go?" label="" disabled={isLoading} />
                                    </div>
                                </div>
                            </div>

                            {/* Dates */}
                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="group">
                                    <label className="mb-2 block text-sm font-semibold text-gray-700 ml-1">
                                        Start date
                                    </label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        required
                                        disabled={isLoading}
                                        className="w-full rounded-2xl border border-gray-200 bg-white/50 px-5 py-4 text-sm text-gray-900 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 transition-all shadow-sm hover:bg-white disabled:bg-gray-50 disabled:text-gray-500"
                                    />
                                </div>
                                <div className="group">
                                    <label className="mb-2 block text-sm font-semibold text-gray-700 ml-1">
                                        End date
                                    </label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        required
                                        disabled={isLoading}
                                        className="w-full rounded-2xl border border-gray-200 bg-white/50 px-5 py-4 text-sm text-gray-900 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 transition-all shadow-sm hover:bg-white disabled:bg-gray-50 disabled:text-gray-500"
                                    />
                                </div>
                            </div>

                            {/* Budget */}
                            <div className="group">
                                <label className="mb-2 block text-sm font-semibold text-gray-700 ml-1">
                                    Total budget (USD)
                                </label>
                                <div className="relative">
                                    <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 font-medium">$</span>
                                    <input
                                        type="number"
                                        min={0}
                                        value={budget}
                                        onChange={(e) => setBudget(e.target.value)}
                                        placeholder="e.g., 2000"
                                        disabled={isLoading}
                                        className="w-full rounded-2xl border border-gray-200 bg-white/50 pl-10 pr-5 py-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 transition-all shadow-sm hover:bg-white disabled:bg-gray-50 disabled:text-gray-500"
                                    />
                                </div>
                            </div>

                            {/* Travellers: Adults + Kids */}
                            <div className="grid gap-6 grid-cols-2">
                                <div className="group">
                                    <label className="mb-2 block text-sm font-semibold text-gray-700 ml-1">
                                        Adults
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        max={10}
                                        value={adults}
                                        onChange={(e) => setAdults(e.target.value)}
                                        placeholder="2"
                                        required
                                        disabled={isLoading}
                                        className="w-full rounded-2xl border border-gray-200 bg-white/50 px-5 py-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 transition-all shadow-sm hover:bg-white disabled:bg-gray-50 disabled:text-gray-500"
                                    />
                                </div>
                                <div className="group">
                                    <label className="mb-2 block text-sm font-semibold text-gray-700 ml-1">
                                        Kids
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        max={10}
                                        value={kids}
                                        onChange={(e) => setKids(e.target.value)}
                                        placeholder="0"
                                        disabled={isLoading}
                                        className="w-full rounded-2xl border border-gray-200 bg-white/50 px-5 py-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 transition-all shadow-sm hover:bg-white disabled:bg-gray-50 disabled:text-gray-500"
                                    />
                                </div>
                            </div>

                            {/* Travel Style */}
                            <div className="pt-2">
                                <label className="mb-4 block text-sm font-semibold text-gray-700 text-center">
                                    What&apos;s your travel style?
                                </label>
                                <div className="flex flex-wrap justify-center gap-3">
                                    {TRAVEL_STYLES.map((styleObj) => {
                                        const active = styles.includes(styleObj.name);
                                        return (
                                            <button
                                                key={styleObj.name}
                                                type="button"
                                                onClick={() => toggleStyle(styleObj.name)}
                                                disabled={isLoading}
                                                className={`rounded-xl border px-5 py-3 text-sm transition-all duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${active
                                                    ? "border-fuchsia-500 bg-fuchsia-50 text-fuchsia-700 font-semibold shadow-md scale-105"
                                                    : "border-gray-200 bg-white text-gray-600 hover:border-fuchsia-300 hover:bg-gray-50 hover:scale-105"
                                                    }`}
                                            >
                                                <span>{styleObj.icon}</span>
                                                {styleObj.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Dietary Preferences */}
                            <div>
                                <label className="mb-4 block text-sm font-semibold text-gray-700 text-center">
                                    Dietary preferences <span className="text-gray-400 font-normal">(optional)</span>
                                </label>
                                <div className="flex flex-wrap justify-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setMuslimFriendly(!muslimFriendly)}
                                        disabled={isLoading}
                                        className={`rounded-xl border px-5 py-3 text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${muslimFriendly
                                            ? "border-emerald-500 bg-emerald-50 text-emerald-700 font-semibold shadow-md scale-105"
                                            : "border-gray-200 bg-white text-gray-600 hover:border-emerald-300 hover:bg-gray-50 hover:scale-105"
                                            }`}
                                    >
                                        🕌 Muslim-friendly
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setVeganFriendly(!veganFriendly)}
                                        disabled={isLoading}
                                        className={`rounded-xl border px-5 py-3 text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${veganFriendly
                                            ? "border-green-500 bg-green-50 text-green-700 font-semibold shadow-md scale-105"
                                            : "border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:bg-gray-50 hover:scale-105"
                                            }`}
                                    >
                                        🥗 Vegan-friendly
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setNoAlcohol(!noAlcohol)}
                                        disabled={isLoading}
                                        className={`rounded-xl border px-5 py-3 text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${noAlcohol
                                            ? "border-blue-500 bg-blue-50 text-blue-700 font-semibold shadow-md scale-105"
                                            : "border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:bg-gray-50 hover:scale-105"
                                            }`}
                                    >
                                        🚫 No alcohol
                                    </button>
                                </div>
                            </div>

                            {/* Error */}
                            {errorMsg && (
                                <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600 text-center animate-shake">
                                    {errorMsg}
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-5 bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 text-white font-bold text-lg rounded-2xl shadow-xl shadow-fuchsia-500/30 hover:shadow-2xl hover:shadow-fuchsia-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 mt-4"
                            >
                                {isLoading ? (
                                    <span className="flex items-center justify-center gap-3">
                                        <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        Generating your perfect trip...
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-2">
                                        Generate My Trip
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                        </svg>
                                    </span>
                                )}
                            </button>

                            <p className="text-xs text-gray-500 text-center font-medium">
                                Takes less than 60 seconds. Signup required.
                            </p>
                        </form>
                    </div>
                </div>
            </div>

            {budgetWarning.data && (
                <BudgetWarningModal
                    isOpen={budgetWarning.isOpen}
                    onClose={() => setBudgetWarning({ ...budgetWarning, isOpen: false })}
                    data={budgetWarning.data}
                    onUpdateBudget={(newBudget) => {
                        setBudget(newBudget.toString());
                        setBudgetWarning({ ...budgetWarning, isOpen: false });
                        handleSubmit({ preventDefault: () => { } } as FormEvent, newBudget);
                    }}
                    onProceedAnyway={() => {
                        setBudgetWarning({ ...budgetWarning, isOpen: false });
                    }}
                />
            )}
        </section>
    );
}
