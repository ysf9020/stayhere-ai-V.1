
import React from 'react';
import { TripData, WeatherDay } from '../../types/trip';
import { formatCurrency } from '../../lib/tripUtils';

interface TripHeroV2Props {
    destination: string;
    days: number;
    dateRange: string;
    styles: string[];
    tripRating: number;
    totalBudget: number;
    budgetBreakdown: any;
    onSave: () => void;
    onDownload: () => void;
    isSaving: boolean;
    isSaved: boolean;
    isGeneratingPdf: boolean;
    user: any;
    weatherInfo?: any;
    safetyInfo?: any;
}

export default function TripHeroV2({
    destination,
    days,
    dateRange,
    styles,
    tripRating,
    totalBudget,
    budgetBreakdown,
    onSave,
    onDownload,
    isSaving,
    isSaved,
    isGeneratingPdf,
    user,
    weatherInfo,
    safetyInfo
}: TripHeroV2Props) {
    return (
        <section className="relative grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            {/* Left Content */}
            <div className="lg:col-span-2 space-y-6">
                <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                        <span className="bg-fuchsia-100 text-fuchsia-700 px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wide">
                            {days} Days Trip
                        </span>
                        <span>•</span>
                        <span>{dateRange}</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight mb-4">
                        Trip to {destination}
                    </h1>

                    <div className="flex flex-wrap gap-2 mb-6">
                        {styles?.map((style) => (
                            <span
                                key={style}
                                className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium capitalize"
                            >
                                {style}
                            </span>
                        ))}
                    </div>

                    <div className="flex items-center gap-6 text-sm">
                        <div className="flex items-center gap-1.5">
                            <div className="flex text-yellow-400">
                                {[...Array(5)].map((_, i) => (
                                    <svg key={i} className={`w-5 h-5 ${i < Math.round(tripRating) ? 'fill-current' : 'text-gray-200'}`} viewBox="0 0 20 20" fill="currentColor">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                ))}
                            </div>
                            <span className="font-medium text-gray-900">{tripRating}/5</span>
                            <span className="text-gray-500">Trip Rating</span>
                        </div>

                        {safetyInfo && (
                            <div className="flex items-center gap-1.5 text-gray-600">
                                <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="capitalize">{safetyInfo.status}</span>
                            </div>
                        )}

                        {weatherInfo && (
                            <div className="flex items-center gap-1.5 text-gray-600">
                                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                                </svg>
                                <span>{weatherInfo.condition}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Sticky Card */}
            <div className="lg:col-span-1">
                <div className="sticky top-6 bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-6">
                    <div className="mb-6">
                        <p className="text-sm text-gray-500 mb-1">Total Estimated Cost</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-bold text-gray-900">{formatCurrency(totalBudget)}</span>
                            <span className="text-gray-500 text-sm">/ total</span>
                        </div>
                    </div>

                    <div className="space-y-3 mb-8 border-t border-gray-100 pt-4">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600 flex items-center gap-2">
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                                Flights
                            </span>
                            <span className="font-medium text-gray-900">{formatCurrency(budgetBreakdown?.flights || 0)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600 flex items-center gap-2">
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                                Hotels
                            </span>
                            <span className="font-medium text-gray-900">{formatCurrency(budgetBreakdown?.hotel || 0)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600 flex items-center gap-2">
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Activities & Food
                            </span>
                            <span className="font-medium text-gray-900">{formatCurrency((budgetBreakdown?.activities || 0) + (budgetBreakdown?.food || 0))}</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {user && !isSaved && (
                            <button
                                onClick={onSave}
                                disabled={isSaving}
                                className="w-full flex items-center justify-center gap-2 py-3 bg-gray-900 text-white font-medium rounded-xl hover:bg-gray-800 transition disabled:opacity-50"
                            >
                                {isSaving ? 'Saving...' : 'Save Trip'}
                            </button>
                        )}
                        {isSaved && (
                            <button disabled className="w-full flex items-center justify-center gap-2 py-3 bg-green-100 text-green-700 font-medium rounded-xl cursor-default">
                                Saved!
                            </button>
                        )}

                        <button
                            onClick={onDownload}
                            disabled={isGeneratingPdf}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition disabled:opacity-50"
                        >
                            {isGeneratingPdf ? 'Generating...' : 'Download PDF'}
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
