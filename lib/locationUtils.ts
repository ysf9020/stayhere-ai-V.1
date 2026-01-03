// lib/locationUtils.ts
// Centralized location/city name utilities

/**
 * Cleans a city name by removing airport codes and normalizing format
 * Examples:
 *   "New Orleans (new)" -> "New Orleans"
 *   "Bangkok (bkk)" -> "Bangkok"
 *   "Paris, France" -> "Paris, France"
 *   "New York (JFK)" -> "New York"
 */
export function cleanCityName(cityString: string): string {
  if (!cityString) return "";
  
  // Remove airport codes in parentheses like (new), (bkk), (jfk), etc.
  let cleaned = cityString.replace(/\s*\([a-zA-Z]{2,4}\)\s*$/i, "").trim();
  
  // Also handle formats like "City - Airport Code" or "City, Airport Code"
  cleaned = cleaned.replace(/\s*[-,]\s*[A-Z]{2,4}\s*$/i, "").trim();
  
  return cleaned;
}

/**
 * Extracts airport code from city string if present
 * Examples:
 *   "New Orleans (new)" -> "NEW"
 *   "Bangkok (bkk)" -> "BKK"
 *   "Paris" -> null
 */
export function extractAirportCode(cityString: string): string | null {
  if (!cityString) return null;
  
  const match = cityString.match(/\(([a-zA-Z]{2,4})\)\s*$/i);
  if (match) {
    return match[1].toUpperCase();
  }
  
  return null;
}

/**
 * Formats city name with airport code for display
 * Examples:
 *   ("New Orleans", "MSY") -> "New Orleans (MSY)"
 *   ("Paris", null) -> "Paris"
 */
export function formatCityWithCode(cityName: string, airportCode: string | null): string {
  if (!cityName) return "";
  if (!airportCode) return cityName;
  
  return `${cityName} (${airportCode.toUpperCase()})`;
}

/**
 * Normalizes city name for API queries and cache keys
 * Removes special characters, converts to lowercase
 */
export function normalizeCityForQuery(cityName: string): string {
  return cleanCityName(cityName)
    .toLowerCase()
    .replace(/[^\w\s,]/g, "")
    .trim();
}

/**
 * Checks if two city names refer to the same location
 * Handles variations like "NYC" vs "New York" vs "New York City"
 */
export function isSameCity(city1: string, city2: string): boolean {
  const norm1 = normalizeCityForQuery(city1);
  const norm2 = normalizeCityForQuery(city2);
  
  if (norm1 === norm2) return true;
  
  // Common city name variations
  const cityAliases: Record<string, string[]> = {
    "new york": ["nyc", "new york city", "manhattan"],
    "los angeles": ["la", "l.a."],
    "san francisco": ["sf", "san fran"],
    "washington": ["washington dc", "dc", "washington d.c."],
    "bangkok": ["bkk", "krung thep"],
  };
  
  for (const [canonical, aliases] of Object.entries(cityAliases)) {
    const allNames = [canonical, ...aliases];
    if (allNames.includes(norm1) && allNames.includes(norm2)) {
      return true;
    }
  }
  
  return false;
}

/**
 * Extracts just the city name without country/region
 * "Paris, France" -> "Paris"
 * "New York, NY, USA" -> "New York"
 */
export function extractCityOnly(fullLocation: string): string {
  if (!fullLocation) return "";
  
  const cleaned = cleanCityName(fullLocation);
  const parts = cleaned.split(",");
  
  return parts[0].trim();
}
