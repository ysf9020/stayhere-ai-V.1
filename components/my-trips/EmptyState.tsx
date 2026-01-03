
import Link from 'next/link';

export default function EmptyState() {
    return (
        <div className="text-center py-16 bg-white rounded-3xl border border-gray-100">
            <div className="w-20 h-20 bg-fuchsia-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-fuchsia-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No trips yet</h2>
            <p className="text-gray-600 mb-6">Plan your first trip and save it here</p>
            <Link
                href="/"
                className="inline-block px-6 py-3 bg-fuchsia-500 text-white font-medium rounded-xl hover:bg-fuchsia-600 transition"
            >
                Plan Your First Trip
            </Link>
        </div>
    );
}
