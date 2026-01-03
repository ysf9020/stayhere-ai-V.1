
import { useState } from "react";

const FAQS = [
    { q: "How does stayhere.ai help me plan my trip?", a: "Our AI creates a complete day-by-day itinerary with flights, hotels, activities, and restaurants - all tailored to your budget and preferences." },
    { q: "How accurate are the budget estimates?", a: "Our AI uses real-time pricing data from trusted sources. Estimates are typically within 10-15% of actual costs." },
    { q: "Can I get halal/vegan food recommendations?", a: "Absolutely! Just check the Muslim-friendly or Vegan-friendly option, and all food recommendations will match your dietary needs." },
    { q: "How long does it take to generate a trip?", a: "Usually under 60 seconds. Our AI analyzes thousands of options to create your personalized itinerary." },
];

export default function FAQSection() {
    const [openFaq, setOpenFaq] = useState<number | null>(null);

    return (
        <section className="py-20">
            <div className="mx-auto max-w-3xl px-6">
                <div className="text-center mb-12">
                    <span className="inline-block px-4 py-1.5 bg-gray-100 text-gray-600 text-sm font-medium rounded-full mb-4">
                        FAQ
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                        Frequently Asked Questions
                    </h2>
                </div>

                <div className="space-y-4">
                    {FAQS.map((faq, i) => (
                        <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
                            <button
                                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                className="w-full px-6 py-4 flex items-center justify-between text-left bg-gray-50 hover:bg-gray-100 transition"
                            >
                                <span className="font-medium text-gray-900">{faq.q}</span>
                                <svg
                                    className={`w-5 h-5 text-gray-500 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {openFaq === i && (
                                <div className="px-6 py-4 bg-white">
                                    <p className="text-gray-600">{faq.a}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
