
interface BudgetBreakdown {
    flights?: number;
    hotel?: number;
    food?: number;
    activities?: number;
    budgetTightness?: string;
}

interface TripSummaryProps {
    totalBudget: number;
    days: number;
    budgetBreakdown?: BudgetBreakdown;
    flightMinPrice: number;
    flightMinPerTraveler: number;
    hotelMinPrice: number;
    hotelMinPerNight: number;
    foodBudget: number;
    activitiesBudget: number;
}

function formatCurrency(value: number | undefined) {
    if (!value || Number.isNaN(value)) return "$0";
    return `$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export default function TripSummary({
    totalBudget,
    days,
    budgetBreakdown,
    flightMinPrice,
    flightMinPerTraveler,
    hotelMinPrice,
    hotelMinPerNight,
    foodBudget,
    activitiesBudget,
}: TripSummaryProps) {
    return (
        <section className="mb-12">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-fuchsia-100 flex items-center justify-center text-fuchsia-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Estimated Budget</h2>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-8 border-b border-gray-50">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <p className="text-sm text-gray-500 font-medium uppercase tracking-wider mb-1">Total Estimated Cost</p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-bold text-gray-900">{formatCurrency(totalBudget)}</span>
                                <span className="text-gray-400 font-medium">for {days} days</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-fuchsia-50 text-fuchsia-700 rounded-full text-sm font-medium">
                            <span>🎯</span>
                            <span>{budgetBreakdown?.budgetTightness === 'tight' ? 'Tight Budget' : 'Comfortable Budget'}</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-gray-100">
                    <div className="p-6 hover:bg-gray-50 transition-colors group">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                                ✈️
                            </div>
                            <span className="font-semibold text-gray-900">Flights</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-900 mb-1">{formatCurrency(flightMinPrice)}</p>
                        <p className="text-xs text-gray-500">Est. {formatCurrency(flightMinPerTraveler)}/person</p>
                    </div>

                    <div className="p-6 hover:bg-gray-50 transition-colors group">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                                🏨
                            </div>
                            <span className="font-semibold text-gray-900">Hotels</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-900 mb-1">{formatCurrency(hotelMinPrice)}</p>
                        <p className="text-xs text-gray-500">Est. {formatCurrency(hotelMinPerNight)}/night</p>
                    </div>

                    <div className="p-6 hover:bg-gray-50 transition-colors group">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform">
                                🍽️
                            </div>
                            <span className="font-semibold text-gray-900">Food</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-900 mb-1">~{formatCurrency(foodBudget)}</p>
                        <p className="text-xs text-gray-500">Dining & Snacks</p>
                    </div>

                    <div className="p-6 hover:bg-gray-50 transition-colors group">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
                                🎟️
                            </div>
                            <span className="font-semibold text-gray-900">Activities</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-900 mb-1">~{formatCurrency(activitiesBudget)}</p>
                        <p className="text-xs text-gray-500">Tours & Entry Fees</p>
                    </div>
                </div>
            </div>
        </section>
    );
}
