/**
 * Affiliate Link Generator
 * URL generators for travel services (no API keys needed).
 */

// Types
export interface FlightParams {
    fromCity: string;
    toCity: string;
    fromAirportCode?: string;
    toAirportCode?: string;
    startDate?: string | null;
    endDate?: string | null;
    adults?: number;
    children?: number;
}

export interface HotelParams {
    city: string;
    checkIn?: string | null;
    checkOut?: string | null;
    adults?: number;
    children?: number;
    rooms?: number;
}

export interface ActivityParams {
    city: string;
    category?: string;
}

export interface RestaurantParams {
    city: string;
    cuisine?: string;
    preferences?: string[];
    placeId?: string;
}

// Format date to YYYY-MM-DD
function formatDate(dateStr?: string | null): string {
    if (!dateStr) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return '';
        return d.toISOString().split('T')[0];
    } catch {
        return '';
    }
}

/**
 * Skyscanner flight search link.
 */
export function generateFlightLink(params: FlightParams): string {
    const { toCity, startDate, endDate, adults = 1 } = params;
    const destEncoded = encodeURIComponent(toCity);
    const start = formatDate(startDate);
    const end = formatDate(endDate);

    let url = `https://www.skyscanner.com/transport/flights/everywhere/${destEncoded}`;
    if (start) {
        url += `/${start}`;
        if (end) url += `/${end}`;
    }
    url += `/?adults=${adults}`;
    return url;
}

/**
 * Booking.com hotel search link.
 */
export function generateHotelLink(params: HotelParams): string {
    const { city, checkIn, checkOut, adults = 2 } = params;
    const cityEncoded = encodeURIComponent(city);
    const start = formatDate(checkIn);
    const end = formatDate(checkOut);
    return `https://www.booking.com/searchresults.html?ss=${cityEncoded}&checkin=${start}&checkout=${end}&group_adults=${adults}&no_rooms=1`;
}

/**
 * Viator activities link.
 */
export function generateActivityLink(params: ActivityParams): string {
    const { city, category } = params;
    const cityEncoded = encodeURIComponent(city);
    let url = `https://www.viator.com/searchResults/all?text=${cityEncoded}`;
    if (category) url += `+${encodeURIComponent(category)}`;
    return url;
}

/**
 * Google Maps restaurant link.
 */
export function generateRestaurantLink(params: RestaurantParams): string {
    const { city, cuisine, preferences = [], placeId } = params;
    if (placeId) {
        return `https://www.google.com/maps/place/?q=place_id:${placeId}`;
    }
    let searchQuery = `restaurants in ${city}`;
    if (cuisine) searchQuery = `${cuisine} restaurants in ${city}`;
    if (preferences.length > 0) searchQuery = `${preferences.join(' ')} ${searchQuery}`;
    return `https://www.google.com/maps/search/${encodeURIComponent(searchQuery)}`;
}

/**
 * Google Maps exact place link.
 */
export function generateExactPlaceLink(placeId: string): string {
    return `https://www.google.com/maps/place/?q=place_id:${placeId}`;
}

/**
 * Google Maps coordinates link.
 */
export function generateCoordinatesLink(lat: number, lng: number, placeName?: string): string {
    if (placeName) {
        return `https://www.google.com/maps/search/${encodeURIComponent(placeName)}/@${lat},${lng},17z`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

/**
 * Airalo eSIM link.
 */
export function generateEsimLink(country: string): string {
    return `https://www.airalo.com/search?query=${encodeURIComponent(country.toLowerCase())}`;
}

/**
 * GetYourGuide activities link.
 */
export function generateGetYourGuideLink(city: string): string {
    return `https://www.getyourguide.com/s/?q=${encodeURIComponent(city)}`;
}

/**
 * Rome2Rio transport link.
 */
export function generateTransportLink(fromCity: string, toCity: string): string {
    return `https://www.rome2rio.com/map/${encodeURIComponent(fromCity)}/${encodeURIComponent(toCity)}`;
}

/**
 * Google Flights link.
 */
export function generateGoogleFlightsLink(params: FlightParams): string {
    const { fromCity, toCity, startDate, endDate, adults = 1, children = 0 } = params;
    const o = params.fromAirportCode || fromCity.split(',')[0].trim();
    const d = params.toAirportCode || toCity.split(',')[0].trim();
    return `https://www.google.com/travel/flights?hl=en#flt=${o}.${d}.${startDate}*${d}.${o}.${endDate};c:USD;px=${adults + (children || 0)}`;
}

/**
 * Google Hotels link.
 */
export function generateGoogleHotelsLink(params: HotelParams): string {
    const { city, checkIn, checkOut, adults = 2, children = 0 } = params;
    const cityEncoded = encodeURIComponent(city);
    let url = `https://www.google.com/travel/hotels/${cityEncoded}`;
    const paramsList: string[] = [];
    if (checkIn) paramsList.push(`checkin=${checkIn}`);
    if (checkOut) paramsList.push(`checkout=${checkOut}`);
    if (adults) paramsList.push(`adults=${adults}`);
    if (children) paramsList.push(`kids=${children}`);
    if (paramsList.length > 0) url += `?${paramsList.join('&')}`;
    return url;
}
