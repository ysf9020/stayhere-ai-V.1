/**
 * Amadeus Client
 * Flight search API integration.
 */

import { getEnv, hasApiKey } from '../../config/env';

// Types
export interface FlightSearchResult {
    success: boolean;
    cheapestPrice: number | null;
    averagePrice: number | null;
    flights: FlightInfo[];
    airportCodes: {
        originCode: string | null;
        destinationCode: string | null;
    };
    error?: string;
}

export interface FlightInfo {
    price: number;
    currency: string;
    airline: string;
    duration: string;
    stops: number;
    departureTime: string;
    arrivalTime: string;
}

export interface FlightCostEstimate {
    estimatedTotal: number;
    perPerson: number;
    priceRange: {
        minTotal: number;
        maxTotal: number;
        minPerPerson: number;
        maxPerPerson: number;
    };
    isRealData: boolean;
    source: string;
    flightTiming: {
        outboundDeparture: string | null;
        outboundArrival: string | null;
        returnDeparture: string | null;
        returnArrival: string | null;
    };
    airportCodes: {
        originCode: string | null;
        destinationCode: string | null;
    };
}

interface AirportSearchResult {
    iataCode: string;
    name: string;
    cityName: string;
    countryCode: string;
}

// Token cache
let cachedToken: { token: string; expiresAt: number; baseUrl: string } | null = null;
const AMADEUS_PRODUCTION_URL = "https://api.amadeus.com";
const AMADEUS_SANDBOX_URL = "https://test.api.amadeus.com";
let activeBaseUrl = AMADEUS_SANDBOX_URL;

/**
 * Get OAuth access token (cached).
 */
async function getAccessToken(): Promise<string> {
    const now = Date.now();
    if (cachedToken && cachedToken.expiresAt > now + 60000) {
        activeBaseUrl = cachedToken.baseUrl;
        return cachedToken.token;
    }

    const env = getEnv();
    if (!env.AMADEUS_API_KEY || !env.AMADEUS_API_SECRET) {
        throw new Error("Amadeus API credentials not configured");
    }

    // Try production first, then sandbox
    for (const baseUrl of [AMADEUS_PRODUCTION_URL, AMADEUS_SANDBOX_URL]) {
        try {
            const response = await fetch(`${baseUrl}/v1/security/oauth2/token`, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({
                    grant_type: "client_credentials",
                    client_id: env.AMADEUS_API_KEY,
                    client_secret: env.AMADEUS_API_SECRET,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                activeBaseUrl = baseUrl;
                cachedToken = {
                    token: data.access_token,
                    expiresAt: now + data.expires_in * 1000,
                    baseUrl,
                };
                return data.access_token;
            }
        } catch (error) {
            console.warn(`[Amadeus] Failed to connect to ${baseUrl}`);
        }
    }

    throw new Error("Failed to authenticate with Amadeus API");
}

/**
 * Search for airport by city name.
 */
export async function searchAirport(cityName: string): Promise<AirportSearchResult | null> {
    if (!hasApiKey('amadeus')) return null;

    try {
        const token = await getAccessToken();
        const response = await fetch(
            `${activeBaseUrl}/v1/reference-data/locations?subType=CITY,AIRPORT&keyword=${encodeURIComponent(cityName)}&page[limit]=1`,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!response.ok) return null;

        const data = await response.json();
        if (data.data && data.data.length > 0) {
            const location = data.data[0];
            return {
                iataCode: location.iataCode,
                name: location.name,
                cityName: location.address?.cityName || cityName,
                countryCode: location.address?.countryCode || "",
            };
        }
        return null;
    } catch (error) {
        console.error("Error searching airport:", error);
        return null;
    }
}

/**
 * Search for flights between cities.
 */
export async function searchFlights(
    originCity: string,
    destinationCity: string,
    departureDate: string,
    returnDate: string | null,
    adults: number,
    children: number = 0
): Promise<FlightSearchResult> {
    if (!hasApiKey('amadeus')) {
        return {
            success: false,
            cheapestPrice: null,
            averagePrice: null,
            flights: [],
            airportCodes: { originCode: null, destinationCode: null },
            error: "Amadeus API not configured",
        };
    }

    try {
        const token = await getAccessToken();
        const originAirport = await searchAirport(originCity);
        const destAirport = await searchAirport(destinationCity);

        if (!originAirport || !destAirport) {
            return {
                success: false,
                cheapestPrice: null,
                averagePrice: null,
                flights: [],
                airportCodes: { originCode: null, destinationCode: null },
                error: "Could not find airports for the specified cities",
            };
        }

        const airportCodes = {
            originCode: originAirport.iataCode,
            destinationCode: destAirport.iataCode,
        };

        const params = new URLSearchParams({
            originLocationCode: originAirport.iataCode,
            destinationLocationCode: destAirport.iataCode,
            departureDate,
            adults: adults.toString(),
            currencyCode: "USD",
            max: "5",
        });

        if (children > 0) params.append("children", children.toString());
        if (returnDate) params.append("returnDate", returnDate);

        const response = await fetch(
            `${activeBaseUrl}/v2/shopping/flight-offers?${params.toString()}`,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!response.ok) {
            return {
                success: false,
                cheapestPrice: null,
                averagePrice: null,
                flights: [],
                airportCodes,
                error: response.status === 400
                    ? "No flights available for these dates/destinations"
                    : "Failed to search flights",
            };
        }

        const data = await response.json();
        const offers = data.data || [];

        if (offers.length === 0) {
            return {
                success: true,
                cheapestPrice: null,
                averagePrice: null,
                flights: [],
                airportCodes,
                error: "No flights found for these criteria",
            };
        }

        const flights: FlightInfo[] = offers.map((offer: any) => {
            const firstItinerary = offer.itineraries[0];
            const firstSegment = firstItinerary?.segments[0];
            const lastSegment = firstItinerary?.segments[firstItinerary.segments.length - 1];
            const totalStops = firstItinerary?.segments.reduce(
                (sum: number, seg: any) => sum + seg.numberOfStops, 0
            ) || 0;

            return {
                price: parseFloat(offer.price.grandTotal),
                currency: offer.price.currency,
                airline: offer.validatingAirlineCodes[0] || "Unknown",
                duration: firstItinerary?.duration || "Unknown",
                stops: totalStops + (firstItinerary?.segments.length || 1) - 1,
                departureTime: firstSegment?.departure.at || "",
                arrivalTime: lastSegment?.arrival.at || "",
            };
        });

        const prices = flights.map(f => f.price);
        return {
            success: true,
            cheapestPrice: Math.round(Math.min(...prices)),
            averagePrice: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
            flights,
            airportCodes,
        };
    } catch (error) {
        console.error("Error searching flights:", error);
        return {
            success: false,
            cheapestPrice: null,
            averagePrice: null,
            flights: [],
            airportCodes: { originCode: null, destinationCode: null },
            error: error instanceof Error ? error.message : "Unknown error",
        };
    }
}

/**
 * Estimate flight cost with fallback to route-based estimates.
 */
export async function estimateFlightCost(
    originCity: string,
    destinationCity: string,
    departureDate: string,
    returnDate: string | null,
    totalTravellers: number
): Promise<FlightCostEstimate> {
    const result = await searchFlights(
        originCity,
        destinationCity,
        departureDate,
        returnDate,
        totalTravellers
    );

    if (result.success && result.cheapestPrice && result.flights.length > 0) {
        const cheapestFlight = result.flights.reduce(
            (min, f) => f.price < min.price ? f : min,
            result.flights[0]
        );

        const cheapest = result.cheapestPrice;
        const highest = Math.max(...result.flights.map(f => f.price));

        // Account for external aggregator prices (can be lower)
        const minTotal = Math.round(cheapest * 0.42);
        const maxTotal = Math.round(highest * 1.35);
        const avgTotal = Math.round((minTotal + maxTotal) / 2);

        return {
            estimatedTotal: avgTotal,
            perPerson: Math.round(avgTotal / totalTravellers),
            priceRange: {
                minTotal,
                maxTotal,
                minPerPerson: Math.round(minTotal / totalTravellers),
                maxPerPerson: Math.round(maxTotal / totalTravellers),
            },
            isRealData: true,
            source: "Market estimate",
            flightTiming: {
                outboundDeparture: cheapestFlight.departureTime || null,
                outboundArrival: cheapestFlight.arrivalTime || null,
                returnDeparture: null,
                returnArrival: null,
            },
            airportCodes: result.airportCodes,
        };
    }

    // Fallback to route-based estimate
    const baseEstimate = getEstimatedFlightPrice(originCity, destinationCity);
    const minTotal = Math.round(baseEstimate * totalTravellers * 0.50);
    const maxTotal = Math.round(baseEstimate * totalTravellers * 1.35);

    const originAirport = await searchAirport(originCity);
    const destAirport = await searchAirport(destinationCity);

    return {
        estimatedTotal: baseEstimate * totalTravellers,
        perPerson: baseEstimate,
        priceRange: {
            minTotal,
            maxTotal,
            minPerPerson: Math.round(minTotal / totalTravellers),
            maxPerPerson: Math.round(maxTotal / totalTravellers),
        },
        isRealData: false,
        source: "Estimated based on route",
        flightTiming: {
            outboundDeparture: null,
            outboundArrival: null,
            returnDeparture: null,
            returnArrival: null,
        },
        airportCodes: {
            originCode: originAirport?.iataCode || null,
            destinationCode: destAirport?.iataCode || null,
        },
    };
}

/**
 * Route-based flight price estimation (fallback).
 */
export function getEstimatedFlightPrice(origin: string, destination: string): number {
    const originLower = origin.toLowerCase();
    const destLower = destination.toLowerCase();

    const regions: Record<string, string[]> = {
        europe: ["paris", "london", "rome", "barcelona", "amsterdam", "berlin", "madrid", "lisbon"],
        asia: ["tokyo", "bangkok", "singapore", "hong kong", "seoul", "beijing", "shanghai"],
        northAmerica: ["new york", "los angeles", "chicago", "miami", "san francisco", "toronto"],
        middleEast: ["dubai", "abu dhabi", "doha", "istanbul", "cairo", "marrakech"],
        oceania: ["sydney", "melbourne", "auckland"],
    };

    const getRegion = (city: string): string | null => {
        for (const [region, cities] of Object.entries(regions)) {
            if (cities.some(c => city.includes(c))) return region;
        }
        return null;
    };

    const originRegion = getRegion(originLower);
    const destRegion = getRegion(destLower);

    // Same region = cheaper
    if (originRegion === destRegion && originRegion !== null) {
        if (originRegion === "europe") return 300;
        if (originRegion === "asia") return 450;
        return 500;
    }

    // Cross-region routes
    const routes: Record<string, number> = {
        "europe-asia": 1100,
        "europe-northAmerica": 900,
        "europe-middleEast": 650,
        "northAmerica-asia": 1300,
        "asia-oceania": 850,
    };

    if (originRegion && destRegion) {
        const key1 = `${originRegion}-${destRegion}`;
        const key2 = `${destRegion}-${originRegion}`;
        if (routes[key1]) return routes[key1];
        if (routes[key2]) return routes[key2];
    }

    return 900; // Default intercontinental
}
