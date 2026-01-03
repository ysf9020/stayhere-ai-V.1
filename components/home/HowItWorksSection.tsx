
export default function HowItWorksSection() {
    return (
        <section className="py-20">
            <div className="mx-auto max-w-6xl px-6">
                <div className="text-center mb-12">
                    <span className="inline-block px-4 py-1.5 bg-fuchsia-100 text-fuchsia-600 text-sm font-medium rounded-full mb-4">
                        Simple & Fast
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                        How It Works
                    </h2>
                    <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
                        From idea to itinerary in three simple steps
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    <div className="relative text-center p-6">
                        <div className="w-16 h-16 mx-auto mb-6 bg-fuchsia-100 rounded-2xl flex items-center justify-center">
                            <span className="text-3xl">📝</span>
                        </div>

                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Enter Your Details</h3>
                        <p className="text-gray-600 text-sm">
                            Tell us where you&apos;re going, when, your budget, and travel preferences. Muslim-friendly? Vegan? We&apos;ve got you.
                        </p>
                    </div>

                    <div className="relative text-center p-6">
                        <div className="w-16 h-16 mx-auto mb-6 bg-fuchsia-100 rounded-2xl flex items-center justify-center">
                            <span className="text-3xl">🤖</span>
                        </div>

                        <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Creates Your Plan</h3>
                        <p className="text-gray-600 text-sm">
                            Our AI analyzes thousands of options to create a personalized day-by-day itinerary within your budget.
                        </p>
                    </div>

                    <div className="relative text-center p-6">
                        <div className="w-16 h-16 mx-auto mb-6 bg-fuchsia-100 rounded-2xl flex items-center justify-center">
                            <span className="text-3xl">✈️</span>
                        </div>

                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Book & Travel</h3>
                        <p className="text-gray-600 text-sm">
                            Review your itinerary, book flights, hotels and activities through our trusted partners, and start packing!
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
