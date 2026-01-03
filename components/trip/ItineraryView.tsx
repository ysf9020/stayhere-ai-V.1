
import Link from "next/link";
import { DayPlan, WeatherDay, TripMeta } from "../../types/trip";
import ActivitySegment from "./ActivitySegment";
import { getTimeColors } from "./utils";

interface ItineraryViewProps {
    itinerary: DayPlan[];
    weather: WeatherDay[];
    meta?: TripMeta;
    toCity: string;
    muslimFriendly: boolean;
    veganFriendly: boolean;
}

export default function ItineraryView({
    itinerary,
    weather,
    meta,
    toCity,
    muslimFriendly,
    veganFriendly,
}: ItineraryViewProps) {
    return (
        <section>
            <h2 className="font-semibold text-gray-900 mb-6">Your day-by-day itinerary</h2>

            {meta?.airportReminder && (
                <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                    <p className="text-sm text-amber-800 flex items-start gap-2">
                        <span className="text-lg">✈️</span>
                        <span>{meta.airportReminder}</span>
                    </p>
                </div>
            )}

            {itinerary.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                    No itinerary was generated. Please try again.
                </div>
            ) : (
                <div className="space-y-8">
                    {itinerary.map((day, dayIndex) => (
                        <div key={day.day_number} className="relative">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-full bg-fuchsia-500 text-white flex items-center justify-center text-sm font-semibold">
                                    {day.day_number}
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-gray-900">Day {day.day_number}</h3>
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                        <span>{day.date}</span>
                                        {weather[dayIndex] && (
                                            <>
                                                <span>•</span>
                                                <span className="flex items-center gap-1">
                                                    <span>{weather[dayIndex].icon}</span>
                                                    <span>{weather[dayIndex].tempMin}° - {weather[dayIndex].tempMax}°C</span>
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* STRICT CHRONOLOGICAL ORDER: Morning → Afternoon → Evening */}
                            <div className="ml-5 pl-7 border-l-2 border-gray-100 space-y-6">
                                {/* MORNING SEGMENT - Always displayed */}
                                {(() => {
                                    const morningColors = getTimeColors("morning");
                                    return (
                                        <div>
                                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                                <span>🌅</span>
                                                <span>{day.segments.morning.title}</span>
                                                <span className="text-xs font-normal normal-case text-gray-400">({morningColors.timeRange})</span>
                                            </h4>
                                            {day.segments.morning.activities.length > 0 ? (
                                                <div className="space-y-4">
                                                    {day.segments.morning.activities.map((segment, idx) => (
                                                        <ActivitySegment
                                                            key={`morning-${idx}`}
                                                            segment={segment}
                                                            dayIndex={dayIndex}
                                                            isLastDay={false}
                                                            toCity={toCity}
                                                            muslimFriendly={muslimFriendly}
                                                            veganFriendly={veganFriendly}
                                                        />
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                                                    <p className="text-sm text-amber-600 italic">Free time to explore at your leisure</p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })()}

                                {/* AFTERNOON SEGMENT - Always displayed */}
                                {(() => {
                                    const afternoonColors = getTimeColors("afternoon");
                                    return (
                                        <div>
                                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                                <span>☀️</span>
                                                <span>{day.segments.afternoon.title}</span>
                                                <span className="text-xs font-normal normal-case text-gray-400">({afternoonColors.timeRange})</span>
                                            </h4>
                                            {day.segments.afternoon.activities.length > 0 ? (
                                                <div className="space-y-4">
                                                    {day.segments.afternoon.activities.map((segment, idx) => (
                                                        <ActivitySegment
                                                            key={`afternoon-${idx}`}
                                                            segment={segment}
                                                            dayIndex={dayIndex}
                                                            isLastDay={false}
                                                            toCity={toCity}
                                                            muslimFriendly={muslimFriendly}
                                                            veganFriendly={veganFriendly}
                                                        />
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="p-4 bg-sky-50 rounded-xl border border-sky-100">
                                                    <p className="text-sm text-sky-600 italic">Free time to explore at your leisure</p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })()}

                                {/* EVENING SEGMENT - Always displayed */}
                                {(() => {
                                    const eveningColors = getTimeColors("evening");
                                    return (
                                        <div>
                                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                                <span>🌙</span>
                                                <span>{day.segments.evening.title}</span>
                                                <span className="text-xs font-normal normal-case text-gray-400">({eveningColors.timeRange})</span>
                                            </h4>
                                            {day.segments.evening.activities.length > 0 ? (
                                                <div className="space-y-4">
                                                    {day.segments.evening.activities.map((segment, idx) => (
                                                        <ActivitySegment
                                                            key={`evening-${idx}`}
                                                            segment={segment}
                                                            dayIndex={dayIndex}
                                                            isLastDay={false}
                                                            toCity={toCity}
                                                            muslimFriendly={muslimFriendly}
                                                            veganFriendly={veganFriendly}
                                                        />
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                                                    <p className="text-sm text-indigo-600 italic">Free time to relax and enjoy the evening</p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })()}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <section className="mt-12 mb-8">
                <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center">
                    <div className="flex items-center justify-center gap-3 mb-3">
                        <span className="text-2xl">✈️</span>
                        <h3 className="text-lg font-semibold text-gray-900">Ready for your next adventure?</h3>
                    </div>
                    <p className="text-gray-600 text-sm mb-5 max-w-sm mx-auto">
                        Plan another personalized trip with AI-powered recommendations.
                    </p>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 bg-fuchsia-500 text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-fuchsia-600 transition"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Plan a New Trip
                    </Link>
                </div>
            </section>
        </section>
    );
}
