
import TrackedAffiliateLink from "../TrackedAffiliateLink";

interface TripEssentialsProps {
    esimLink: string;
    destination: string;
}

export default function TripEssentials({ esimLink, destination }: TripEssentialsProps) {
    return (
        <section className="mb-12">
            <TrackedAffiliateLink
                href={esimLink}
                partner="airalo"
                clickType="esim"
                destination={destination}
                className="flex items-center p-4 bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl border border-violet-100 hover:shadow-md transition group"
            >
                <div className="w-10 h-10 rounded-full bg-violet-500 flex items-center justify-center flex-shrink-0 mr-4">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                </div>
                <div className="flex-grow">
                    <h3 className="font-semibold text-gray-900 text-sm">Need mobile data?</h3>
                    <p className="text-xs text-gray-600">Get an eSIM for {destination} instantly</p>
                </div>
                <div className="px-4 py-2 bg-white text-violet-600 text-xs font-bold rounded-lg shadow-sm group-hover:bg-violet-600 group-hover:text-white transition">
                    Get eSIM
                </div>
            </TrackedAffiliateLink>
        </section>
    );
}
