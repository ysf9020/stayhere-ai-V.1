
import Link from 'next/link';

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

interface TripCardProps {
    trip: SavedTrip;
    onDelete: (id: number) => void;
}

export default function TripCard({ trip, onDelete }: TripCardProps) {
    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition">
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h3 className="font-semibold text-gray-900 text-lg">
                        {trip.trip_name || `${trip.from_city} → ${trip.to_city}`}
                    </h3>
                    <p className="text-sm text-gray-500">
                        {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
                    </p>
                </div>
                <button
                    onClick={() => onDelete(trip.id)}
                    className="p-2 text-gray-400 hover:text-red-500 transition"
                    aria-label="Delete trip"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {trip.travellers} travelers
                </span>
                <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    ${trip.budget}
                </span>
            </div>

            {trip.styles && trip.styles.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                    {trip.styles.map((style, i) => (
                        <span
                            key={i}
                            className="px-2 py-1 bg-fuchsia-100 text-fuchsia-600 text-xs rounded-full"
                        >
                            {style}
                        </span>
                    ))}
                </div>
            )}

            <Link
                href={`/trip?saved=${trip.id}`}
                className="block w-full py-2 text-center bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition"
            >
                View Trip
            </Link>
        </div>
    );
}
