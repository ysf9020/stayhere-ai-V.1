
import React, { useState } from 'react';
import { DayPlan, WeatherDay } from '../../types/trip';
import { formatCurrency } from '../../lib/tripUtils';

interface TripItineraryV2Props {
    itinerary: DayPlan[];
    weather: WeatherDay[];
}

export default function TripItineraryV2({ itinerary, weather }: TripItineraryV2Props) {
    const [expandedDay, setExpandedDay] = useState<number>(1);

    const toggleDay = (dayNum: number) => {
        setExpandedDay(expandedDay === dayNum ? 0 : dayNum);
    };

    return (
        <section className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Itinerary</h2>
            <div className="space-y-4">
                {itinerary.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-100">
                        <p className="text-gray-500">No itinerary details available for this trip.</p>
                    </div>
                ) : (
                    itinerary.map((day) => {
                        const isExpanded = expandedDay === day.day_number;
                        const dayWeather = weather.find(w => w.date === day.date);

                        return (
                            <div
                                key={day.day_number}
                                className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${isExpanded ? 'border-fuchsia-200 shadow-lg ring-1 ring-fuchsia-100' : 'border-gray-100 hover:border-gray-200'
                                    }`}
                            >
                                <button
                                    onClick={() => toggleDay(day.day_number)}
                                    className="w-full flex items-center justify-between p-6 text-left"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold transition-colors ${isExpanded ? 'bg-fuchsia-600 text-white' : 'bg-gray-100 text-gray-500'
                                            }`}>
                                            {day.day_number}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">Day {day.day_number}</h3>
                                            <p className="text-sm text-gray-500">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        {dayWeather && (
                                            <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-1.5 rounded-full">
                                                <span className="text-xl">{dayWeather.icon}</span>
                                                <span>{Math.round(dayWeather.tempMax)}° / {Math.round(dayWeather.tempMin)}°</span>
                                            </div>
                                        )}
                                        <svg
                                            className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </button>

                                {/* Expanded Content */}
                                <div className={`grid transition-all duration-300 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                                    }`}>
                                    <div className="overflow-hidden">
                                        <div className="p-6 pt-0 border-t border-gray-100">
                                            <div className="relative pl-8 pt-8 space-y-12 before:absolute before:left-[11px] before:top-8 before:bottom-8 before:w-[2px] before:bg-gray-100">

                                                {/* Morning */}
                                                <div className="relative">
                                                    <span className="absolute -left-[29px] top-0 w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs ring-4 ring-white">
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                                        </svg>
                                                    </span>
                                                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Morning</h4>
                                                    <div className="space-y-4">
                                                        {day.segments.morning.activities.map((activity, idx) => (
                                                            <ActivityCard key={idx} activity={activity} />
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Afternoon */}
                                                <div className="relative">
                                                    <span className="absolute -left-[29px] top-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs ring-4 ring-white">
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                    </span>
                                                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Afternoon</h4>
                                                    <div className="space-y-4">
                                                        {day.segments.afternoon.activities.map((activity, idx) => (
                                                            <ActivityCard key={idx} activity={activity} />
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Evening */}
                                                <div className="relative">
                                                    <span className="absolute -left-[29px] top-0 w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-xs ring-4 ring-white">
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                                                        </svg>
                                                    </span>
                                                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Evening</h4>
                                                    <div className="space-y-4">
                                                        {day.segments.evening.activities.map((activity, idx) => (
                                                            <ActivityCard key={idx} activity={activity} />
                                                        ))}
                                                    </div>
                                                </div>

                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </section>
    );
}

function ActivityCard({ activity }: { activity: any }) {
    return (
        <div className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
            <div className="flex justify-between items-start gap-4">
                <div>
                    <h5 className="font-bold text-gray-900 mb-1">{activity.title}</h5>
                    <p className="text-sm text-gray-600 leading-relaxed mb-2">{activity.description}</p>
                    {activity.location && (
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {activity.location.name}
                        </div>
                    )}
                </div>
                {activity.estimatedCost > 0 && (
                    <span className="shrink-0 text-xs font-medium bg-white border border-gray-200 text-gray-700 px-2 py-1 rounded-lg">
                        {formatCurrency(activity.estimatedCost)}
                    </span>
                )}
            </div>
        </div>
    );
}
