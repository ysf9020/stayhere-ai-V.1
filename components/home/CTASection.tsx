
export default function CTASection() {
    return (
        <section className="py-20">
            <div className="mx-auto max-w-4xl px-6 text-center">
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                    Ready to Plan Your Dream Trip?
                </h2>
                <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                    Your perfect itinerary is just seconds away. Budget-friendly, personalized, and tailored to your style.
                </p>
                <button
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="inline-flex items-center gap-2 px-8 py-4 bg-purple-600 text-white font-semibold rounded-full shadow-lg hover:bg-purple-700 hover:shadow-xl transition"
                >
                    Start Planning Now
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                    </svg>
                </button>
            </div>
        </section>
    );
}
