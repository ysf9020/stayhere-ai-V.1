import { getCached, setCache, generateCacheKey } from './cache';

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const RAPIDAPI_HOST = 'booking-com15.p.rapidapi.com';

const LOCATION_CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours
const DATA_CACHE_TTL = 30 * 60 * 1000; // 30 minutes

const KNOWN_DESTINATIONS: Record<string, { dest_id: string; dest_type: string }> = {
  'paris': { dest_id: '-1456928', dest_type: 'city' },
  'london': { dest_id: '-2601889', dest_type: 'city' },
  'new york': { dest_id: '20088325', dest_type: 'city' },
  'tokyo': { dest_id: '-246227', dest_type: 'city' },
  'barcelona': { dest_id: '-372490', dest_type: 'city' },
  'rome': { dest_id: '-126693', dest_type: 'city' },
  'dubai': { dest_id: '-782831', dest_type: 'city' },
  'amsterdam': { dest_id: '-2140479', dest_type: 'city' },
  'istanbul': { dest_id: '-755070', dest_type: 'city' },
  'bangkok': { dest_id: '-3414440', dest_type: 'city' },
  'singapore': { dest_id: '-73635', dest_type: 'city' },
  'hong kong': { dest_id: '-1353149', dest_type: 'city' },
  'los angeles': { dest_id: '20014181', dest_type: 'city' },
  'miami': { dest_id: '20023181', dest_type: 'city' },
  'berlin': { dest_id: '-1746443', dest_type: 'city' },
  'madrid': { dest_id: '-390625', dest_type: 'city' },
  'marrakech': { dest_id: '-38833', dest_type: 'city' },
  'casablanca': { dest_id: '-35344', dest_type: 'city' },
};

interface BookingHotel {
  hotel_id: number;
  accessibilityLabel: string;
  property: {
    name: string;
    reviewScore: number;
    reviewCount: number;
    reviewScoreWord: string;
    accuratePropertyClass: number;
    photoUrls: string[];
    priceBreakdown?: {
      grossPrice?: {
        value: number;
        currency: string;
      };
      strikethroughPrice?: {
        value: number;
        currency: string;
      };
    };
    checkin?: {
      fromTime: string;
      untilTime: string;
    };
    checkout?: {
      fromTime: string;
      untilTime: string;
    };
  };
}

interface BookingLocation {
  dest_id: string;
  dest_type: string;
  city_name: string;
  label: string;
  region: string;
  country: string;
  hotels: number;
  type: string;
}

interface BookingFlightLeg {
  departureAirport: { code: string; name: string; city: string };
  arrivalAirport: { code: string; name: string; city: string };
  departureTime: string;
  arrivalTime: string;
  durationInMinutes: number;
  stopCount: number;
  marketingCarrier: { code: string; name: string; logo: string };
}

interface BookingFlight {
  token: string;
  legs: BookingFlightLeg[];
  totalDuration: number;
  priceBreakdown: {
    total: { units: number; currencyCode: string };
  };
  brandedFareInfo?: { fareName: string };
}

export interface BookingHotelSearchResult {
  hotels: Array<{
    id: number;
    name: string;
    rating: number;
    reviewScore: number;
    reviewCount: number;
    starRating: number;
    pricePerNight: number | null;
    currency: string;
    originalPrice: number | null;
    imageUrl: string | null;
    checkinTime: string | null;
    checkoutTime: string | null;
  }>;
  totalFound: number;
  isRealData: boolean;
  source: string;
  priceRange: {
    min: number | null;
    max: number | null;
    avg: number | null;
  };
}

export interface BookingFlightSearchResult {
  flights: Array<{
    id: string;
    price: number;
    currency: string;
    airline: string;
    airlineCode: string;
    airlineLogo: string | null;
    departureTime: string;
    arrivalTime: string;
    duration: number;
    stops: number;
    originCode: string;
    originCity: string;
    destinationCode: string;
    destinationCity: string;
    fareType: string | null;
  }>;
  cheapestPrice: number | null;
  averagePrice: number | null;
  isRealData: boolean;
  source: string;
  priceRange: {
    min: number | null;
    max: number | null;
  };
}

async function makeRapidAPIRequest<T>(endpoint: string, params: Record<string, string>): Promise<T | null> {
  if (!RAPIDAPI_KEY) {
    console.error('[BookingCom] RAPIDAPI_KEY not configured');
    return null;
  }

  const queryString = new URLSearchParams(params).toString();
  const url = `https://${RAPIDAPI_HOST}${endpoint}?${queryString}`;

  try {
    // console.log(`[BookingCom] Fetching: ${endpoint}`);
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': RAPIDAPI_KEY,
        'x-rapidapi-host': RAPIDAPI_HOST,
      },
    });

    if (!response.ok) {
      console.error(`[BookingCom] API error: ${response.status} ${response.statusText}`);
      return null;
    }

    const data = await response.json();
    return data as T;
  } catch (error) {
    console.error('[BookingCom] Request failed:', error);
    return null;
  }
}

export async function searchDestination(query: string): Promise<BookingLocation | null> {
  const normalizedQuery = query.toLowerCase().trim();

  const knownDest = KNOWN_DESTINATIONS[normalizedQuery];
  if (knownDest) {
    // console.log(`[BookingCom] Using known destination for: ${query}`);
    return {
      dest_id: knownDest.dest_id,
      dest_type: knownDest.dest_type,
      city_name: query,
      label: query,
      region: '',
      country: '',
      hotels: 0,
      type: 'city',
    };
  }

  const cacheKey = generateCacheKey('booking:destination', { query: normalizedQuery });
  const cached = getCached<BookingLocation>(cacheKey);
  if (cached) {
    // console.log(`[BookingCom] Using cached destination for: ${query}`);
    return cached;
  }

  const data = await makeRapidAPIRequest<{ data: BookingLocation[] }>(
    '/api/v1/hotels/searchDestination',
    { query }
  );

  if (data?.data && data.data.length > 0) {
    setCache(cacheKey, data.data[0], LOCATION_CACHE_TTL);
    return data.data[0];
  }
  return null;
}

export async function searchHotels(
  city: string,
  checkInDate: string,
  checkOutDate: string,
  adults: number = 2,
  rooms: number = 1,
  childrenAges: number[] = []
): Promise<BookingHotelSearchResult> {
  const destination = await searchDestination(city);

  if (!destination) {
    // console.log(`[BookingCom] Could not find destination for: ${city}`);
    return {
      hotels: [],
      totalFound: 0,
      isRealData: false,
      source: 'Booking.com API',
      priceRange: { min: null, max: null, avg: null },
    };
  }

  const params: Record<string, string> = {
    dest_id: destination.dest_id,
    search_type: destination.dest_type || 'CITY',
    arrival_date: checkInDate,
    departure_date: checkOutDate,
    adults: adults.toString(),
    room_qty: rooms.toString(),
    currency_code: 'USD',
    languagecode: 'en-us',
    page_number: '1',
  };

  if (childrenAges.length > 0) {
    params.children_qty = childrenAges.length.toString();
    params.children_age = childrenAges.join(',');
  }

  const data = await makeRapidAPIRequest<{ data: { hotels: BookingHotel[] } }>(
    '/api/v1/hotels/searchHotels',
    params
  );

  if (!data?.data?.hotels) {
    return {
      hotels: [],
      totalFound: 0,
      isRealData: false,
      source: 'Booking.com API',
      priceRange: { min: null, max: null, avg: null },
    };
  }

  const hotels = data.data.hotels.map((hotel: BookingHotel) => ({
    id: hotel.hotel_id,
    name: hotel.property.name,
    rating: hotel.property.reviewScore || 0,
    reviewScore: hotel.property.reviewScore || 0,
    reviewCount: hotel.property.reviewCount || 0,
    starRating: hotel.property.accuratePropertyClass || 0,
    pricePerNight: hotel.property.priceBreakdown?.grossPrice?.value || null,
    currency: hotel.property.priceBreakdown?.grossPrice?.currency || 'USD',
    originalPrice: hotel.property.priceBreakdown?.strikethroughPrice?.value || null,
    imageUrl: hotel.property.photoUrls?.[0] || null,
    checkinTime: hotel.property.checkin?.fromTime || null,
    checkoutTime: hotel.property.checkout?.untilTime || null,
  }));

  const prices = hotels.map(h => h.pricePerNight).filter((p): p is number => p !== null && p > 0);
  const priceRange = {
    min: prices.length > 0 ? Math.min(...prices) : null,
    max: prices.length > 0 ? Math.max(...prices) : null,
    avg: prices.length > 0 ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : null,
  };

  return {
    hotels,
    totalFound: hotels.length,
    isRealData: true,
    source: 'Booking.com API',
    priceRange,
  };
}

export async function searchFlights(
  originCity: string,
  destinationCity: string,
  departureDate: string,
  returnDate?: string,
  adults: number = 1,
  cabinClass: string = 'ECONOMY'
): Promise<BookingFlightSearchResult> {
  const [originData, destData] = await Promise.all([
    searchAirport(originCity),
    searchAirport(destinationCity),
  ]);

  if (!originData || !destData) {
    // console.log(`[BookingCom] Could not find airports for: ${originCity} or ${destinationCity}`);
    return {
      flights: [],
      cheapestPrice: null,
      averagePrice: null,
      isRealData: false,
      source: 'Booking.com Flights API',
      priceRange: { min: null, max: null },
    };
  }

  const params: Record<string, string> = {
    fromId: originData.id,
    toId: destData.id,
    departDate: departureDate,
    adults: adults.toString(),
    cabinClass,
    currency_code: 'USD',
  };

  if (returnDate) {
    params.returnDate = returnDate;
  }

  const data = await makeRapidAPIRequest<{ data: { flightOffers: BookingFlight[] } }>(
    '/api/v1/flights/searchFlights',
    params
  );

  if (!data?.data?.flightOffers) {
    return {
      flights: [],
      cheapestPrice: null,
      averagePrice: null,
      isRealData: false,
      source: 'Booking.com Flights API',
      priceRange: { min: null, max: null },
    };
  }

  const flights = data.data.flightOffers.map((flight: BookingFlight) => {
    const firstLeg = flight.legs[0];
    return {
      id: flight.token,
      price: flight.priceBreakdown.total.units,
      currency: flight.priceBreakdown.total.currencyCode,
      airline: firstLeg?.marketingCarrier?.name || 'Unknown',
      airlineCode: firstLeg?.marketingCarrier?.code || '',
      airlineLogo: firstLeg?.marketingCarrier?.logo || null,
      departureTime: firstLeg?.departureTime || '',
      arrivalTime: firstLeg?.arrivalTime || '',
      duration: flight.totalDuration || firstLeg?.durationInMinutes || 0,
      stops: firstLeg?.stopCount || 0,
      originCode: firstLeg?.departureAirport?.code || '',
      originCity: firstLeg?.departureAirport?.city || originCity,
      destinationCode: firstLeg?.arrivalAirport?.code || '',
      destinationCity: firstLeg?.arrivalAirport?.city || destinationCity,
      fareType: flight.brandedFareInfo?.fareName || null,
    };
  });

  const prices = flights.map(f => f.price).filter(p => p > 0);
  const cheapestPrice = prices.length > 0 ? Math.min(...prices) : null;
  const averagePrice = prices.length > 0 ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : null;

  return {
    flights,
    cheapestPrice,
    averagePrice,
    isRealData: true,
    source: 'Booking.com Flights API',
    priceRange: {
      min: cheapestPrice,
      max: prices.length > 0 ? Math.max(...prices) : null,
    },
  };
}

async function searchAirport(city: string): Promise<{ id: string; code: string; name: string } | null> {
  const data = await makeRapidAPIRequest<{ data: Array<{ id: string; code: string; name: string; cityName: string }> }>(
    '/api/v1/flights/searchDestination',
    { query: city }
  );

  if (data?.data && data.data.length > 0) {
    const airport = data.data.find(d => d.code) || data.data[0];
    return {
      id: airport.id,
      code: airport.code || '',
      name: airport.name,
    };
  }
  return null;
}

export async function getHotelDetails(hotelId: number, checkInDate: string, checkOutDate: string): Promise<any> {
  const data = await makeRapidAPIRequest<{ data: any }>(
    '/api/v1/hotels/getHotelDetails',
    {
      hotel_id: hotelId.toString(),
      arrival_date: checkInDate,
      departure_date: checkOutDate,
      currency_code: 'USD',
    }
  );
  return data?.data || null;
}

export async function getHotelPhotos(hotelId: number): Promise<string[]> {
  const data = await makeRapidAPIRequest<{ data: { photos: Array<{ url_max: string }> } }>(
    '/api/v1/hotels/getHotelPhotos',
    { hotel_id: hotelId.toString() }
  );
  return data?.data?.photos?.map(p => p.url_max) || [];
}

export async function getHotelReviews(hotelId: number): Promise<any[]> {
  const data = await makeRapidAPIRequest<{ data: { result: any[] } }>(
    '/api/v1/hotels/getHotelReviews',
    {
      hotel_id: hotelId.toString(),
      languagecode: 'en-us',
    }
  );
  return data?.data?.result || [];
}

export async function getMetaData(): Promise<{ languages: any[]; currencies: any[] }> {
  const [languages, currencies] = await Promise.all([
    makeRapidAPIRequest<{ data: any[] }>('/api/v1/meta/getLanguages', {}),
    makeRapidAPIRequest<{ data: any[] }>('/api/v1/meta/getCurrency', {}),
  ]);

  return {
    languages: languages?.data || [],
    currencies: currencies?.data || [],
  };
}
