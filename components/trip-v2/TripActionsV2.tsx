
import React from 'react';

interface TripActionsV2Props {
    googleFlightsLink: string;
    googleHotelsLink: string;
    esimLink: string;
}

export default function TripActionsV2({
    googleFlightsLink,
    googleHotelsLink,
    esimLink
}: TripActionsV2Props) {
    return (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {/* Flights Card */}
            <a
                href={googleFlightsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 flex flex-col items-start"
            >
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Book Flights</h3>
                <p className="text-gray-500 text-sm mb-6">Find the best deals on Google Flights</p>
                <span className="mt-auto text-blue-600 font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                    Search Flights <span aria-hidden="true">→</span>
                </span>
            </a>

            {/* Hotels Card */}
            <a
                href={googleHotelsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 flex flex-col items-start"
            >
                <div className="w-12 h-12 bg-fuchsia-50 rounded-xl flex items-center justify-center text-fuchsia-600 mb-4 group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Find Hotels</h3>
                <p className="text-gray-500 text-sm mb-6">Compare prices on Google Hotels</p>
                <span className="mt-auto text-fuchsia-600 font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                    View Hotels <span aria-hidden="true">→</span>
                </span>
            </a>

            {/* Connectivity Card */}
            <a
                href={esimLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 flex flex-col items-start"
            >
                <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-green-600 mb-4 group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Get Connected</h3>
                <p className="text-gray-500 text-sm mb-6">Get an eSIM for instant data</p>
                <span className="mt-auto text-green-600 font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                    Get eSIM <span aria-hidden="true">→</span>
                </span>
            </a>
        </section>
    );
}
