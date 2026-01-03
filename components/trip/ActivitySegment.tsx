
import TrackedAffiliateLink from "../TrackedAffiliateLink";
import { ActivitySegmentData } from "../../types/trip";
import { generateGoogleMapsLink, generateGoogleMapsEmbed } from "../../lib/tripUtils";
import { getTimeColors } from "./utils";

interface ActivitySegmentProps {
    segment: ActivitySegmentData;
    dayIndex: number;
    isLastDay: boolean;
    toCity: string;
    muslimFriendly: boolean;
    veganFriendly: boolean;
}

export default function ActivitySegment({
    segment,
    dayIndex,
    isLastDay,
    toCity,
    muslimFriendly,
    veganFriendly,
}: ActivitySegmentProps) {
    const colors = getTimeColors(segment.timeOfDay);
    const {
        category, bookingType, location, description, title, dietaryNote, travelTip, estimatedCost,
        bookingUrl, latitude, longitude, mapEmbedUrl, rating, reviewCount, duration, productCode
    } = segment;

    const showMap = bookingType === "map" || bookingType === "restaurant";
    const showViator = bookingType === "viator";
    const isArrivalOrDeparture = category === "arrival" || category === "departure";
    const isHotel = category === "hotel";
    const isFood = category === "food" || bookingType === "restaurant";

    const dietaryPrefix = muslimFriendly ? "halal " : veganFriendly ? "vegan " : "";
    const mapQuery = location?.mapsQuery || location?.name || title;
    const foodMapQuery = isFood && location
        ? `${dietaryPrefix}${location.name}, ${location.neighborhood}, ${toCity}`
        : `${dietaryPrefix}${mapQuery}, ${toCity}`;
    const fullMapQuery = isFood ? foodMapQuery : (location ? `${location.name}, ${location.neighborhood}, ${toCity}` : `${mapQuery}, ${toCity}`);

    const getAirportImage = (cityName: string) => {
        const city = cityName.toLowerCase();
        if (city.includes("paris")) return "https://images.unsplash.com/photo-1555559318-e8e4e8b4b9d9?w=800&q=80";
        if (city.includes("london")) return "https://images.unsplash.com/photo-1583407723467-9b2d22504831?w=800&q=80";
        if (city.includes("tokyo") || city.includes("japan")) return "https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=800&q=80";
        if (city.includes("dubai")) return "https://images.unsplash.com/photo-1597659840241-37e2b9c2f55f?w=800&q=80";
        if (city.includes("new york") || city.includes("nyc")) return "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&q=80";
        if (city.includes("singapore")) return "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80";
        if (city.includes("barcelona") || city.includes("spain")) return "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&q=80";
        if (city.includes("istanbul") || city.includes("turkey")) return "https://images.unsplash.com/photo-1527838832700-5059252407fa?w=800&q=80";
        if (city.includes("bangkok") || city.includes("thailand")) return "https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=800&q=80";
        if (city.includes("rome") || city.includes("italy")) return "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&q=80";
        if (city.includes("amsterdam")) return "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=800&q=80";
        if (city.includes("seoul") || city.includes("korea")) return "https://images.unsplash.com/photo-1517154421773-0529f29ea451?w=800&q=80";
        if (city.includes("kuala lumpur") || city.includes("malaysia")) return "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=800&q=80";
        if (city.includes("hong kong")) return "https://images.unsplash.com/photo-1536599018102-9f803c979b5d?w=800&q=80";
        if (city.includes("marrakech") || city.includes("morocco")) return "https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800&q=80";
        return "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80";
    };

    const airportImage = isArrivalOrDeparture ? getAirportImage(toCity) : null;

    return (
        <div className="relative">
            <div className={`absolute -left-[33px] w-3 h-3 rounded-full ${colors.dot} border-2 border-white`} />
            <div className={`${colors.bg} rounded-xl overflow-hidden`}>
                {isArrivalOrDeparture && airportImage && (
                    <div className="relative h-32 overflow-hidden">
                        <img
                            src={airportImage}
                            alt={category === "arrival" ? `${toCity} Airport - Arrival` : `${toCity} Airport - Departure`}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                        <div className="absolute bottom-2 left-3 right-3">
                            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/90 text-xs font-medium text-gray-800">
                                {category === "arrival" ? "✈️ Arrival" : "🛫 Departure"}
                                <span className="text-gray-500">•</span>
                                <span>{toCity} Airport</span>
                            </span>
                        </div>
                    </div>
                )}
                <div className="p-4">
                    <h4 className="font-medium text-gray-900 text-sm mb-1">{title}</h4>
                    <p className="text-gray-700 text-sm leading-relaxed mb-3">{description}</p>

                    {dietaryNote && (
                        <div className="mb-3 flex items-center gap-1.5 text-xs">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                                {muslimFriendly && "🥩"}
                                {veganFriendly && "🌱"}
                                {dietaryNote}
                            </span>
                        </div>
                    )}

                    {travelTip && (
                        <div className="mb-3 p-2 bg-white/50 rounded-lg border border-gray-200">
                            <p className="text-xs text-gray-600 flex items-start gap-1.5">
                                <span className="text-amber-500">💡</span>
                                <span>{travelTip}</span>
                            </p>
                        </div>
                    )}

                    {showMap && !isArrivalOrDeparture && (location || title) && (
                        <div className="mb-3">
                            <a
                                href={latitude && longitude
                                    ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
                                    : generateGoogleMapsLink(fullMapQuery, "")}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block rounded-lg overflow-hidden border border-gray-200 hover:border-gray-300 transition"
                            >
                                <div className="relative h-32 bg-gray-100">
                                    <iframe
                                        src={mapEmbedUrl || (latitude && longitude
                                            ? `https://maps.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`
                                            : generateGoogleMapsEmbed(fullMapQuery))}
                                        className="w-full h-full border-0 pointer-events-none"
                                        loading="lazy"
                                        title={`Map of ${location?.name || title}`}
                                    />
                                    <div className="absolute inset-0 bg-transparent" />
                                </div>
                                <div className="px-3 py-2 bg-white flex items-center justify-between">
                                    <div className="flex-1 min-w-0">
                                        <span className="text-xs font-medium text-gray-900 block truncate">{location?.name || title}</span>
                                        {location?.neighborhood && (
                                            <span className="text-xs text-gray-500 block truncate">{location.neighborhood}</span>
                                        )}
                                        {rating && (
                                            <span className="text-xs text-amber-600 flex items-center gap-1">
                                                <span>⭐</span>
                                                <span>{rating.toFixed(1)}</span>
                                                {reviewCount && <span className="text-gray-400">({reviewCount.toLocaleString()} reviews)</span>}
                                            </span>
                                        )}
                                    </div>
                                    <span className={`text-xs font-medium ${colors.text} whitespace-nowrap ml-2`}>Open in Maps →</span>
                                </div>
                            </a>
                        </div>
                    )}

                    {showViator && !isArrivalOrDeparture && (
                        <div className="flex flex-wrap items-center gap-2">
                            <TrackedAffiliateLink
                                href={bookingUrl || `https://www.viator.com/searchResults/all?text=${encodeURIComponent((location?.name || title) + " " + toCity)}`}
                                partner="viator"
                                clickType="activity"
                                destination={toCity}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${colors.text} bg-white/50 hover:bg-white transition`}
                            >
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                                </svg>
                                {bookingUrl ? "Book Now" : "Find Tickets"}
                            </TrackedAffiliateLink>
                            {rating && (
                                <span className="text-xs text-amber-600 flex items-center gap-1">
                                    <span>⭐</span>
                                    <span>{rating.toFixed(1)}</span>
                                    {reviewCount && <span className="text-gray-400">({reviewCount.toLocaleString()})</span>}
                                </span>
                            )}
                            {duration && (
                                <span className="text-xs text-gray-500 flex items-center gap-1">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    {duration}
                                </span>
                            )}
                        </div>
                    )}

                    {bookingType === "restaurant" && (
                        <a
                            href={generateGoogleMapsLink(dietaryPrefix + (location?.name || title) + " restaurant", toCity)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${colors.text} bg-white/50 hover:bg-white transition`}
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {muslimFriendly ? "View Halal Restaurant" : veganFriendly ? "View Vegan Restaurant" : "View Restaurant"}
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
}
