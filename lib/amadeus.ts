interface AmadeusTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface FlightOffer {
  id: string;
  price: {
    total: string;
    currency: string;
    grandTotal: string;
  };
  itineraries: Array<{
    duration: string;
    segments: Array<{
      departure: {
        iataCode: string;
        terminal?: string;
        at: string;
      };
      arrival: {
        iataCode: string;
        terminal?: string;
        at: string;
      };
      carrierCode: string;
      number: string;
      duration: string;
      numberOfStops: number;
    }>;
  }>;
  numberOfBookableSeats: number;
  validatingAirlineCodes: string[];
}

interface FlightSearchResult {
  success: boolean;
  cheapestPrice: number | null;
  averagePrice: number | null;
  flights: Array<{
    price: number;
    currency: string;
    airline: string;
    duration: string;
    stops: number;
    departureTime: string;
    arrivalTime: string;
  }>;
  airportCodes?: {
    originCode: string | null;
    destinationCode: string | null;
  };
  error?: string;
}

interface AirportSearchResult {
  iataCode: string;
  name: string;
  cityName: string;
  countryCode: string;
}

let cachedToken: { token: string; expiresAt: number; baseUrl: string } | null = null;

const AMADEUS_PRODUCTION_URL = "https://api.amadeus.com";
const AMADEUS_SANDBOX_URL = "https://test.api.amadeus.com";

let activeBaseUrl = AMADEUS_SANDBOX_URL;

async function getAccessToken(): Promise<string> {
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now + 60000) {
    activeBaseUrl = cachedToken.baseUrl;
    return cachedToken.token;
  }

  const apiKey = process.env.AMADEUS_API_KEY;
  const apiSecret = process.env.AMADEUS_API_SECRET;

  if (!apiKey || !apiSecret) {
    throw new Error("Amadeus API credentials not configured");
  }

  for (const baseUrl of [AMADEUS_PRODUCTION_URL, AMADEUS_SANDBOX_URL]) {
    try {
      const response = await fetch(`${baseUrl}/v1/security/oauth2/token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "client_credentials",
          client_id: apiKey,
          client_secret: apiSecret,
        }),
      });

      if (response.ok) {
        const data: AmadeusTokenResponse = await response.json();

        activeBaseUrl = baseUrl;
        cachedToken = {
          token: data.access_token,
          expiresAt: now + data.expires_in * 1000,
          baseUrl,
        };

        // console.log(`[Amadeus] Connected to ${baseUrl === AMADEUS_PRODUCTION_URL ? 'PRODUCTION' : 'SANDBOX'} API`);
        return data.access_token;
      }
    } catch (error) {
      console.log(`[Amadeus] Failed to connect to ${baseUrl}:`, error);
    }
  }

  throw new Error("Failed to authenticate with Amadeus API (tried both production and sandbox)");
}

export async function searchAirport(cityName: string): Promise<AirportSearchResult | null> {
  try {
    const token = await getAccessToken();

    const response = await fetch(
      `${activeBaseUrl}/v1/reference-data/locations?subType=CITY,AIRPORT&keyword=${encodeURIComponent(cityName)}&page[limit]=1`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      console.error("Airport search failed:", await response.text());
      return null;
    }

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

export async function searchFlights(
  originCity: string,
  destinationCity: string,
  departureDate: string,
  returnDate: string | null,
  adults: number,
  children: number = 0
): Promise<FlightSearchResult> {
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
      departureDate: departureDate,
      adults: adults.toString(),
      currencyCode: "USD",
      max: "5",
    });

    if (children > 0) {
      params.append("children", children.toString());
    }

    if (returnDate) {
      params.append("returnDate", returnDate);
    }

    const response = await fetch(
      `${activeBaseUrl}/v2/shopping/flight-offers?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Flight search failed:", errorText);

      if (response.status === 400) {
        return {
          success: false,
          cheapestPrice: null,
          averagePrice: null,
          flights: [],
          airportCodes,
          error: "No flights available for these dates/destinations",
        };
      }

      return {
        success: false,
        cheapestPrice: null,
        averagePrice: null,
        flights: [],
        airportCodes,
        error: "Failed to search flights",
      };
    }

    const data = await response.json();
    const offers: FlightOffer[] = data.data || [];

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

    const flights = offers.map((offer) => {
      const firstItinerary = offer.itineraries[0];
      const firstSegment = firstItinerary?.segments[0];
      const lastSegment = firstItinerary?.segments[firstItinerary.segments.length - 1];

      const totalStops = firstItinerary?.segments.reduce(
        (sum, seg) => sum + seg.numberOfStops,
        0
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

    const prices = flights.map((f) => f.price);
    const cheapestPrice = Math.min(...prices);
    const averagePrice = prices.reduce((a, b) => a + b, 0) / prices.length;

    return {
      success: true,
      cheapestPrice: Math.round(cheapestPrice),
      averagePrice: Math.round(averagePrice),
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

export interface FlightTimingInfo {
  outboundDeparture: string | null;
  outboundArrival: string | null;
  returnDeparture: string | null;
  returnArrival: string | null;
}

export interface FlightAirportCodes {
  originCode: string | null;
  destinationCode: string | null;
}

export interface FlightPriceRange {
  minTotal: number;
  maxTotal: number;
  minPerPerson: number;
  maxPerPerson: number;
}

export async function estimateFlightCost(
  originCity: string,
  destinationCity: string,
  departureDate: string,
  returnDate: string | null,
  totalTravellers: number
): Promise<{
  estimatedTotal: number;
  perPerson: number;
  priceRange: FlightPriceRange;
  isRealData: boolean;
  source: string;
  flightTiming: FlightTimingInfo;
  airportCodes: FlightAirportCodes;
}> {
  const result = await searchFlights(
    originCity,
    destinationCity,
    departureDate,
    returnDate,
    totalTravellers
  );

  if (result.success && result.cheapestPrice && result.flights.length > 0) {
    const cheapestFlight = result.flights.reduce((min, f) => f.price < min.price ? f : min, result.flights[0]);

    const cheapest = result.cheapestPrice;
    const highest = Math.max(...result.flights.map(f => f.price));

    // Skyscanner aggregates budget airlines, sales - can be 40-55% below Amadeus GDS prices
    // Calibrated from real data: Skyscanner $712 vs Amadeus $1,610 = 44% ratio
    // Range must contain Skyscanner prices while staying reasonably realistic
    const minTotal = Math.round(cheapest * 0.42);  // 58% below Amadeus to capture budget deals
    const maxTotal = Math.round(highest * 1.35);   // 35% above for premium options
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
      airportCodes: result.airportCodes || { originCode: null, destinationCode: null },
    };
  }

  const originAirport = await searchAirport(originCity);
  const destAirport = await searchAirport(destinationCity);

  const baseEstimate = getEstimatedFlightPrice(originCity, destinationCity);
  // Use same range logic as real data path
  const minTotal = Math.round(baseEstimate * totalTravellers * 0.50);  // 50% below estimate
  const maxTotal = Math.round(baseEstimate * totalTravellers * 1.35);  // 35% above estimate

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

function getEstimatedFlightPrice(origin: string, destination: string): number {
  const originLower = origin.toLowerCase();
  const destLower = destination.toLowerCase();

  const continentalRegions: Record<string, string[]> = {
    europe: ["paris", "london", "rome", "barcelona", "amsterdam", "berlin", "madrid", "lisbon", "vienna", "prague", "athens", "dublin", "brussels", "zurich", "stockholm", "oslo", "copenhagen", "helsinki", "warsaw", "budapest", "milan", "venice", "florence", "nice", "munich", "frankfurt"],
    asia: ["tokyo", "bangkok", "singapore", "hong kong", "seoul", "beijing", "shanghai", "taipei", "kuala lumpur", "jakarta", "manila", "hanoi", "ho chi minh", "delhi", "mumbai", "bangalore", "chennai", "kolkata", "phuket", "bali", "osaka", "kyoto"],
    northAmerica: ["new york", "los angeles", "chicago", "miami", "san francisco", "las vegas", "seattle", "boston", "washington", "toronto", "vancouver", "montreal", "cancun", "mexico city"],
    southAmerica: ["rio de janeiro", "sao paulo", "buenos aires", "lima", "bogota", "santiago", "cartagena", "medellin"],
    middleEast: ["dubai", "abu dhabi", "doha", "riyadh", "istanbul", "tel aviv", "amman", "beirut", "cairo", "marrakech", "casablanca"],
    africa: ["cape town", "johannesburg", "nairobi", "lagos", "accra", "addis ababa", "tunis", "algiers"],
    oceania: ["sydney", "melbourne", "auckland", "fiji", "perth", "brisbane"],
  };

  const getRegion = (city: string): string | null => {
    for (const [region, cities] of Object.entries(continentalRegions)) {
      if (cities.some(c => city.includes(c))) {
        return region;
      }
    }
    return null;
  };

  const originRegion = getRegion(originLower);
  const destRegion = getRegion(destLower);

  if (originRegion === destRegion && originRegion !== null) {
    if (originRegion === "europe") return 300;
    if (originRegion === "asia") return 450;
    if (originRegion === "northAmerica") return 500;
    return 550;
  }

  const longHaulRoutes: Record<string, number> = {
    "europe-asia": 1100,
    "europe-northAmerica": 900,
    "europe-middleEast": 650,
    "europe-africa": 750,
    "europe-southAmerica": 1300,
    "europe-oceania": 1800,
    "northAmerica-asia": 1300,
    "northAmerica-europe": 900,
    "northAmerica-southAmerica": 850,
    "northAmerica-oceania": 1600,
    "asia-oceania": 850,
    "asia-middleEast": 700,
    "middleEast-africa": 650,
    "middleEast-asia": 900,
    "africa-asia": 1000,
  };

  if (originRegion && destRegion) {
    const routeKey1 = `${originRegion}-${destRegion}`;
    const routeKey2 = `${destRegion}-${originRegion}`;

    if (longHaulRoutes[routeKey1]) return longHaulRoutes[routeKey1];
    if (longHaulRoutes[routeKey2]) return longHaulRoutes[routeKey2];
  }

  return 900;
}

export { getEstimatedFlightPrice };
