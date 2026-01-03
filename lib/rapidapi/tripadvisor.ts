import { getCached, setCache, generateCacheKey } from './cache';

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const RAPIDAPI_HOST = 'tripadvisor16.p.rapidapi.com';

const LOCATION_CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours
const DATA_CACHE_TTL = 30 * 60 * 1000; // 30 minutes

interface TripAdvisorHotel {
  id: string;
  title: string;
  primaryInfo?: string;
  secondaryInfo?: string;
  badge?: {
    size: string;
    type: string;
    year: string;
  };
  bubbleRating?: {
    count: string;
    rating: number;
  };
  isSponsored?: boolean;
  accentedLabel?: boolean;
  provider?: string;
  priceForDisplay?: string;
  strikethroughPrice?: string;
  priceDetails?: string;
  priceSummary?: string;
  cardPhotos?: Array<{
    sizes: {
      urlTemplate: string;
      maxHeight: number;
      maxWidth: number;
    };
  }>;
}

interface TripAdvisorFlight {
  id: string;
  legs: Array<{
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    durationInMinutes: number;
    carriers: Array<{
      name: string;
      code: string;
      logoUrl?: string;
    }>;
    stops: number;
  }>;
  price: {
    amount: number;
    currency: string;
    formatted: string;
  };
  deepLink?: string;
}

interface TripAdvisorRestaurant {
  restaurantsId: string;
  name: string;
  averageRating: number;
  userReviewCount: number;
  currentOpenStatusCategory?: string;
  currentOpenStatusText?: string;
  priceTag?: string;
  establishmentTypeAndCuisineTags?: string[];
  heroImgUrl?: string;
  heroImgRawHeight?: number;
  heroImgRawWidth?: number;
}

interface TripAdvisorLocation {
  geoId: number;
  locationId: number;
  localizedName: string;
  localizedAdditionalNames?: {
    longOnlyHierarchy?: string;
  };
}

export interface HotelSearchResult {
  hotels: Array<{
    id: string;
    name: string;
    rating: number;
    reviewCount: number;
    pricePerNight: number | null;
    priceDisplay: string | null;
    imageUrl: string | null;
    badge: string | null;
  }>;
  totalFound: number;
  isRealData: boolean;
  source: string;
}

export interface FlightSearchResult {
  flights: Array<{
    id: string;
    price: number;
    priceFormatted: string;
    currency: string;
    airline: string;
    airlineLogo: string | null;
    departureTime: string;
    arrivalTime: string;
    duration: number;
    stops: number;
    origin: string;
    destination: string;
    deepLink: string | null;
  }>;
  cheapestPrice: number | null;
  averagePrice: number | null;
  isRealData: boolean;
  source: string;
}

export interface RestaurantSearchResult {
  restaurants: Array<{
    id: string;
    name: string;
    rating: number;
    reviewCount: number;
    priceLevel: string | null;
    cuisineTypes: string[];
    imageUrl: string | null;
    isOpen: boolean;
    openStatus: string | null;
  }>;
  totalFound: number;
  isRealData: boolean;
  source: string;
}

async function makeRapidAPIRequest<T>(endpoint: string, params: Record<string, string>): Promise<T | null> {
  if (!RAPIDAPI_KEY) {
    console.error('[TripAdvisor] RAPIDAPI_KEY not configured');
    return null;
  }

  const queryString = new URLSearchParams(params).toString();
  const url = `https://${RAPIDAPI_HOST}${endpoint}?${queryString}`;

  try {
    // console.log(`[TripAdvisor] Fetching: ${endpoint}`);
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': RAPIDAPI_KEY,
        'x-rapidapi-host': RAPIDAPI_HOST,
      },
    });

    if (!response.ok) {
      console.error(`[TripAdvisor] API error: ${response.status} ${response.statusText}`);
      return null;
    }

    const data = await response.json();
    return data as T;
  } catch (error) {
    console.error('[TripAdvisor] Request failed:', error);
    return null;
  }
}

export async function searchLocationId(query: string): Promise<number | null> {
  const cacheKey = generateCacheKey('tripadvisor:location', { query: query.toLowerCase() });
  const cached = getCached<number>(cacheKey);
  if (cached !== null) {
    // console.log(`[TripAdvisor] Using cached location for: ${query}`);
    return cached;
  }

  const data = await makeRapidAPIRequest<{ data: TripAdvisorLocation[] }>(
    '/api/v1/hotels/searchLocation',
    { query }
  );

  if (data?.data && data.data.length > 0) {
    const locationId = data.data[0].geoId || data.data[0].locationId;
    setCache(cacheKey, locationId, LOCATION_CACHE_TTL);
    return locationId;
  }
  return null;
}

export async function searchHotels(
  city: string,
  checkInDate: string,
  checkOutDate: string,
  adults: number = 2,
  rooms: number = 1
): Promise<HotelSearchResult> {
  const locationId = await searchLocationId(city);

  if (!locationId) {
    // console.log(`[TripAdvisor] Could not find location ID for: ${city}`);
    return {
      hotels: [],
      totalFound: 0,
      isRealData: false,
      source: 'TripAdvisor API',
    };
  }

  const data = await makeRapidAPIRequest<{ data: { data: TripAdvisorHotel[] } }>(
    '/api/v1/hotels/searchHotels',
    {
      geoId: locationId.toString(),
      checkIn: checkInDate,
      checkOut: checkOutDate,
      adults: adults.toString(),
      rooms: rooms.toString(),
      currencyCode: 'USD',
    }
  );

  if (!data?.data?.data) {
    return {
      hotels: [],
      totalFound: 0,
      isRealData: false,
      source: 'TripAdvisor API',
    };
  }

  const hotels = data.data.data.map((hotel: TripAdvisorHotel) => {
    let pricePerNight: number | null = null;
    if (hotel.priceForDisplay) {
      const priceMatch = hotel.priceForDisplay.match(/[\d,]+/);
      if (priceMatch) {
        pricePerNight = parseInt(priceMatch[0].replace(/,/g, ''), 10);
      }
    }

    return {
      id: hotel.id,
      name: hotel.title,
      rating: hotel.bubbleRating?.rating || 0,
      reviewCount: parseInt(hotel.bubbleRating?.count?.replace(/,/g, '') || '0', 10),
      pricePerNight,
      priceDisplay: hotel.priceForDisplay || null,
      imageUrl: hotel.cardPhotos?.[0]?.sizes?.urlTemplate?.replace('{width}', '400').replace('{height}', '300') || null,
      badge: hotel.badge?.type || null,
    };
  });

  return {
    hotels,
    totalFound: hotels.length,
    isRealData: true,
    source: 'TripAdvisor API',
  };
}

export async function searchFlights(
  originCity: string,
  destinationCity: string,
  departureDate: string,
  returnDate?: string,
  adults: number = 1,
  classOfService: string = 'ECONOMY'
): Promise<FlightSearchResult> {
  const [originId, destId] = await Promise.all([
    searchAirportCode(originCity),
    searchAirportCode(destinationCity),
  ]);

  if (!originId || !destId) {
    // console.log(`[TripAdvisor] Could not find airport codes for: ${originCity} or ${destinationCity}`);
    return {
      flights: [],
      cheapestPrice: null,
      averagePrice: null,
      isRealData: false,
      source: 'TripAdvisor API',
    };
  }

  const params: Record<string, string> = {
    sourceAirportCode: originId,
    destinationAirportCode: destId,
    date: departureDate,
    itineraryType: returnDate ? 'ROUND_TRIP' : 'ONE_WAY',
    sortOrder: 'PRICE',
    numAdults: adults.toString(),
    numSeniors: '0',
    classOfService,
    currencyCode: 'USD',
  };

  if (returnDate) {
    params.returnDate = returnDate;
  }

  const data = await makeRapidAPIRequest<{ data: { flights: TripAdvisorFlight[] } }>(
    '/api/v1/flights/searchFlights',
    params
  );

  if (!data?.data?.flights) {
    return {
      flights: [],
      cheapestPrice: null,
      averagePrice: null,
      isRealData: false,
      source: 'TripAdvisor API',
    };
  }

  const flights = data.data.flights.map((flight: TripAdvisorFlight) => ({
    id: flight.id,
    price: flight.price.amount,
    priceFormatted: flight.price.formatted,
    currency: flight.price.currency,
    airline: flight.legs[0]?.carriers[0]?.name || 'Unknown',
    airlineLogo: flight.legs[0]?.carriers[0]?.logoUrl || null,
    departureTime: flight.legs[0]?.departureTime || '',
    arrivalTime: flight.legs[0]?.arrivalTime || '',
    duration: flight.legs[0]?.durationInMinutes || 0,
    stops: flight.legs[0]?.stops || 0,
    origin: flight.legs[0]?.origin || originCity,
    destination: flight.legs[0]?.destination || destinationCity,
    deepLink: flight.deepLink || null,
  }));

  const prices = flights.map(f => f.price).filter(p => p > 0);
  const cheapestPrice = prices.length > 0 ? Math.min(...prices) : null;
  const averagePrice = prices.length > 0 ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : null;

  return {
    flights,
    cheapestPrice,
    averagePrice,
    isRealData: true,
    source: 'TripAdvisor API',
  };
}

async function searchAirportCode(city: string): Promise<string | null> {
  const data = await makeRapidAPIRequest<{ data: Array<{ airportCode: string; name: string }> }>(
    '/api/v1/flights/searchAirport',
    { query: city }
  );

  if (data?.data && data.data.length > 0) {
    return data.data[0].airportCode;
  }
  return null;
}

export async function searchRestaurants(
  city: string,
  page: number = 1
): Promise<RestaurantSearchResult> {
  const locationId = await searchLocationId(city);

  if (!locationId) {
    // console.log(`[TripAdvisor] Could not find location ID for restaurants in: ${city}`);
    return {
      restaurants: [],
      totalFound: 0,
      isRealData: false,
      source: 'TripAdvisor API',
    };
  }

  const data = await makeRapidAPIRequest<{ data: { data: TripAdvisorRestaurant[] } }>(
    '/api/v1/restaurant/searchRestaurants',
    {
      locationId: locationId.toString(),
      page: page.toString(),
    }
  );

  if (!data?.data?.data) {
    return {
      restaurants: [],
      totalFound: 0,
      isRealData: false,
      source: 'TripAdvisor API',
    };
  }

  const restaurants = data.data.data.map((restaurant: TripAdvisorRestaurant) => ({
    id: restaurant.restaurantsId,
    name: restaurant.name,
    rating: restaurant.averageRating || 0,
    reviewCount: restaurant.userReviewCount || 0,
    priceLevel: restaurant.priceTag || null,
    cuisineTypes: restaurant.establishmentTypeAndCuisineTags || [],
    imageUrl: restaurant.heroImgUrl || null,
    isOpen: restaurant.currentOpenStatusCategory === 'OPEN',
    openStatus: restaurant.currentOpenStatusText || null,
  }));

  return {
    restaurants,
    totalFound: restaurants.length,
    isRealData: true,
    source: 'TripAdvisor API',
  };
}

export async function getHotelDetails(hotelId: string): Promise<any> {
  const data = await makeRapidAPIRequest<{ data: any }>(
    '/api/v1/hotels/getHotelDetails',
    { id: hotelId, currencyCode: 'USD' }
  );
  return data?.data || null;
}

export async function getRestaurantDetails(restaurantId: string): Promise<any> {
  const data = await makeRapidAPIRequest<{ data: any }>(
    '/api/v1/restaurant/getRestaurantDetails',
    { restaurantsId: restaurantId }
  );
  return data?.data || null;
}
