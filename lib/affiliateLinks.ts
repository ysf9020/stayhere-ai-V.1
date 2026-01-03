// lib/affiliateLinks.ts
// Affiliate deep link generators for travel services
// These work without API keys - just URL parameters

interface FlightParams {
  fromCity: string;
  toCity: string;
  fromAirportCode?: string;
  toAirportCode?: string;
  startDate?: string | null;
  endDate?: string | null;
  adults?: number;
  children?: number;
}

interface HotelParams {
  city: string;
  checkIn?: string | null;
  checkOut?: string | null;
  adults?: number;
  children?: number;
  rooms?: number;
}

interface ActivityParams {
  city: string;
  category?: string;
}

interface RestaurantParams {
  city: string;
  cuisine?: string;
  preferences?: string[];
  placeId?: string;
}

// City to major airport code mapping for better deep links
const CITY_AIRPORT_CODES: Record<string, string> = {
  'paris': 'CDG',
  'london': 'LHR',
  'new york': 'JFK',
  'tokyo': 'NRT',
  'dubai': 'DXB',
  'singapore': 'SIN',
  'barcelona': 'BCN',
  'rome': 'FCO',
  'amsterdam': 'AMS',
  'bangkok': 'BKK',
  'istanbul': 'IST',
  'hong kong': 'HKG',
  'kuala lumpur': 'KUL',
  'seoul': 'ICN',
  'sydney': 'SYD',
  'melbourne': 'MEL',
  'los angeles': 'LAX',
  'chicago': 'ORD',
  'san francisco': 'SFO',
  'miami': 'MIA',
  'toronto': 'YYZ',
  'berlin': 'BER',
  'munich': 'MUC',
  'madrid': 'MAD',
  'lisbon': 'LIS',
  'vienna': 'VIE',
  'zurich': 'ZRH',
  'dublin': 'DUB',
  'athens': 'ATH',
  'cairo': 'CAI',
  'marrakech': 'RAK',
  'cape town': 'CPT',
  'johannesburg': 'JNB',
  'mumbai': 'BOM',
  'delhi': 'DEL',
  'bali': 'DPS',
  'jakarta': 'CGK',
  'manila': 'MNL',
  'taipei': 'TPE',
  'osaka': 'KIX',
  'hanoi': 'HAN',
  'ho chi minh': 'SGN',
  'phuket': 'HKT',
  'maldives': 'MLE',
  'mauritius': 'MRU',
  'casablanca': 'CMN',
  'doha': 'DOH',
  'abu dhabi': 'AUH',
  'riyadh': 'RUH',
  'jeddah': 'JED',
};

function getAirportCode(city: string, providedCode?: string): string {
  if (providedCode && providedCode.length === 3) {
    return providedCode.toLowerCase();
  }
  const cityLower = city.toLowerCase().trim();
  for (const [cityName, code] of Object.entries(CITY_AIRPORT_CODES)) {
    if (cityLower.includes(cityName) || cityName.includes(cityLower)) {
      return code.toLowerCase();
    }
  }
  return encodeURIComponent(city.toLowerCase().replace(/\s+/g, '-'));
}

// Helper to ensure YYYY-MM-DD format
function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '';
  // If already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;

  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return d.toISOString().split('T')[0];
  } catch (e) {
    return '';
  }
}

// Skyscanner Flight Search Deep Link
export function generateFlightLink(params: FlightParams): string {
  const { toCity, startDate, endDate, adults = 1 } = params;
  const destEncoded = encodeURIComponent(toCity);
  const start = formatDate(startDate);
  const end = formatDate(endDate);

  // Format: https://www.skyscanner.com/transport/flights/everywhere/${encode(destination)}/${startDate}/${endDate}/?adults=${travelers}
  let url = `https://www.skyscanner.com/transport/flights/everywhere/${destEncoded}`;

  if (start) {
    // Skyscanner often prefers YYMMDD for some deep links but the user spec says ${startDate} (YYYY-MM-DD implied or just date string)
    // However, the user spec example: .../${startDate}/${endDate}/...
    // Let's use the YYYY-MM-DD format if that's what the user implies by "startDate", or standard Skyscanner format.
    // Standard Skyscanner path format is usually YYMMDD. 
    // BUT the user explicitly said: "startDate & endDate -> MUST BE FORMATTED AS 'YYYY-MM-DD' (Critical)."
    // And then: "Construct this URL: .../${startDate}/${endDate}/..."
    // So I will use YYYY-MM-DD.
    url += `/${start}`;
    if (end) {
      url += `/${end}`;
    }
  }

  url += `/?adults=${adults}`;

  return url;
}

// Booking.com Hotel Search Deep Link
export function generateHotelLink(params: HotelParams): string {
  const { city, checkIn, checkOut, adults = 2 } = params;
  const cityEncoded = encodeURIComponent(city);
  const start = formatDate(checkIn);
  const end = formatDate(checkOut);

  // Format: https://www.booking.com/searchresults.html?ss=${encode(destination)}&checkin=${startDate}&checkout=${endDate}&group_adults=${travelers}&no_rooms=1
  let url = `https://www.booking.com/searchresults.html?ss=${cityEncoded}&checkin=${start}&checkout=${end}&group_adults=${adults}&no_rooms=1`;

  return url;
}

// Viator Activities Deep Link
export function generateActivityLink(params: ActivityParams): string {
  const { city, category } = params;
  const cityEncoded = encodeURIComponent(city);
  let url = `https://www.viator.com/searchResults/all?text=${cityEncoded}`;
  if (category) {
    url += `+${encodeURIComponent(category)}`;
  }
  return url;
}

// Google Maps Restaurant Link - Uses placeId for exact location when available
export function generateRestaurantLink(params: RestaurantParams): string {
  const { city, cuisine, preferences = [], placeId } = params;
  if (placeId) {
    return `https://www.google.com/maps/place/?q=place_id:${placeId}`;
  }
  let searchQuery = `restaurants in ${city}`;
  if (cuisine) {
    searchQuery = `${cuisine} restaurants in ${city}`;
  }
  if (preferences.length > 0) {
    searchQuery = `${preferences.join(' ')} ${searchQuery}`;
  }
  return `https://www.google.com/maps/search/${encodeURIComponent(searchQuery)}`;
}

// Generate exact Google Maps link using placeId
export function generateExactPlaceLink(placeId: string): string {
  return `https://www.google.com/maps/place/?q=place_id:${placeId}`;
}

// Generate Google Maps link using coordinates
export function generateCoordinatesLink(lat: number, lng: number, placeName?: string): string {
  if (placeName) {
    return `https://www.google.com/maps/search/${encodeURIComponent(placeName)}/@${lat},${lng},17z`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

// Airalo eSIM Deep Link
export function generateEsimLink(country: string): string {
  const countryEncoded = encodeURIComponent(country.toLowerCase());
  return `https://www.airalo.com/search?query=${countryEncoded}`;
}

// GetYourGuide Activities (alternative to Viator)
export function generateGetYourGuideLink(city: string): string {
  const cityEncoded = encodeURIComponent(city);
  return `https://www.getyourguide.com/s/?q=${cityEncoded}`;
}

// Hostelworld Budget Accommodation
export function generateHostelLink(city: string, checkIn?: string | null, checkOut?: string | null): string {
  const cityEncoded = encodeURIComponent(city);
  let url = `https://www.hostelworld.com/s?q=${cityEncoded}`;
  if (checkIn) {
    url += `&dateFrom=${checkIn}`;
  }
  if (checkOut) {
    url += `&dateTo=${checkOut}`;
  }
  return url;
}

// Rome2Rio Transport Options
export function generateTransportLink(fromCity: string, toCity: string): string {
  const from = encodeURIComponent(fromCity);
  const to = encodeURIComponent(toCity);
  return `https://www.rome2rio.com/map/${from}/${to}`;
}

// Google Flights Deep Link
export function generateGoogleFlightsLink(params: FlightParams): string {
  const { fromCity, toCity, startDate, endDate, adults = 1, children = 0 } = params;

  // Format: https://www.google.com/travel/flights?hl=en#flt={ORIGIN}.{DEST}.{DEPART}*{DEST}.{ORIGIN}.{RETURN};c:USD

  const origin = fromCity.split(',')[0].trim(); // Try to get city name or code
  const dest = toCity.split(',')[0].trim();

  // Note: The hash format usually requires Airport Codes (IATA). 
  // If we only have city names, this might be flaky, but we'll try to use what we have.
  // If we have airport codes in params, use them.
  const o = params.fromAirportCode || origin;
  const d = params.toAirportCode || dest;

  const start = startDate; // YYYY-MM-DD
  const end = endDate; // YYYY-MM-DD

  return `https://www.google.com/travel/flights?hl=en#flt=${o}.${d}.${start}*${d}.${o}.${end};c:USD;px=${adults + (children || 0)}`;
}

// Google Hotels Deep Link
export function generateGoogleHotelsLink(params: HotelParams): string {
  const { city, checkIn, checkOut, adults = 2, children = 0 } = params;
  const cityEncoded = encodeURIComponent(city);

  // Format: https://www.google.com/travel/hotels/{CITY}?checkin={CHECKIN}&checkout={CHECKOUT}&adults={ADULTS}&kids={KIDS}

  let url = `https://www.google.com/travel/hotels/${cityEncoded}`;
  const paramsList: string[] = [];

  if (checkIn) paramsList.push(`checkin=${checkIn}`);
  if (checkOut) paramsList.push(`checkout=${checkOut}`);
  if (adults) paramsList.push(`adults=${adults}`);
  if (children) paramsList.push(`kids=${children}`);

  if (paramsList.length > 0) {
    url += `?${paramsList.join('&')}`;
  }

  return url;
}
