
import TrackedAffiliateLink from "../TrackedAffiliateLink";

interface TripBookingProps {
    fromCity: string;
    toCity: string;
    dateRange: string | null;
    totalTravellers: number;
    adults: number;
    kids: number;
    flightMinPrice: number;
    hotelMinPrice: number;
    startDateISO: string;
    calculatedNights: number;
    destination: string;
    googleFlightsLink: string;
    googleHotelsLink: string;
}

function formatCurrency(value: number | undefined) {
    if (!value || Number.isNaN(value)) return "$0";
    return `$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export default function TripBooking({
    fromCity,
    toCity,
    dateRange,
    totalTravellers,
    adults,
    kids,
    flightMinPrice,
    hotelMinPrice,
    startDateISO,
    calculatedNights,
    destination,
    googleFlightsLink,
    googleHotelsLink,
}: TripBookingProps) {
    return (
        <section className="mb-12">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-fuchsia-100 flex items-center justify-center text-fuchsia-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Book Your Trip</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Flight Booking Card */}
                <div className="group relative bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <svg className="w-32 h-32 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0 0 11.5 2 1.5 1.5 0 0 0 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                        </svg>
                    </div>

                    <div className="p-8 relative z-10">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Flights</h3>
                                <p className="text-sm text-gray-500">{fromCity} ➝ {toCity}</p>
                            </div>
                        </div>

                        <div className="space-y-4 mb-8">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500">Dates</span>
                                <span className="font-medium text-gray-900">{dateRange}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500">Travelers</span>
                                <span className="font-medium text-gray-900">{totalTravellers} Person{totalTravellers > 1 ? 's' : ''}</span>
                            </div>
                            <div className="pt-4 border-t border-gray-50">
                                <div className="flex items-baseline justify-between">
                                    <span className="text-sm text-gray-500">Est. Price</span>
                                    <span className="text-2xl font-bold text-blue-600">{formatCurrency(flightMinPrice)}</span>
                                </div>
                            </div>
                        </div>

                        <TrackedAffiliateLink
                            href={googleFlightsLink}
                            partner="google_flights"
                            clickType="flight"
                            destination={destination}
                            className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-blue-200"
                        >
                            <span>Search Flights</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                        </TrackedAffiliateLink>
                    </div>
                </div>

                {/* Hotel Booking Card */}
                <div className="group relative bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <svg className="w-32 h-32 text-emerald-600" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </div>

                    <div className="p-8 relative z-10">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Hotels</h3>
                                <p className="text-sm text-gray-500">{toCity} • {calculatedNights} Nights</p>
                            </div>
                        </div>

                        <div className="space-y-4 mb-8">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500">Check-in</span>
                                <span className="font-medium text-gray-900">{startDateISO}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500">Guests</span>
                                <span className="font-medium text-gray-900">{adults} Adults, {kids} Kids</span>
                            </div>
                            <div className="pt-4 border-t border-gray-50">
                                <div className="flex items-baseline justify-between">
                                    <span className="text-sm text-gray-500">Est. Price</span>
                                    <span className="text-2xl font-bold text-emerald-600">{formatCurrency(hotelMinPrice)}</span>
                                </div>
                            </div>
                        </div>

                        <TrackedAffiliateLink
                            href={googleHotelsLink}
                            partner="google_hotels"
                            clickType="hotel"
                            destination={destination}
                            className="w-full flex items-center justify-center gap-2 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-emerald-200"
                        >
                            <span>Find Hotels</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </TrackedAffiliateLink>
                    </div>
                </div>
            </div>
        </section>
    );
}
