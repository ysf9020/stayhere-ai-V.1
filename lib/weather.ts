// lib/weather.ts
// Open-Meteo API - Free, no registration needed
import { geocodeCity as googleGeocodeCity } from './googlePlaces';

interface WeatherData {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  precipitation: number;
  windSpeed: number;
}

interface WeatherResponse {
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weathercode: number[];
    precipitation_sum: number[];
    windspeed_10m_max: number[];
  };
}

const weatherDescriptions: Record<number, { description: string; icon: string }> = {
  0: { description: "Clear sky", icon: "☀️" },
  1: { description: "Mainly clear", icon: "🌤️" },
  2: { description: "Partly cloudy", icon: "⛅" },
  3: { description: "Overcast", icon: "☁️" },
  45: { description: "Foggy", icon: "🌫️" },
  48: { description: "Depositing rime fog", icon: "🌫️" },
  51: { description: "Light drizzle", icon: "🌦️" },
  53: { description: "Moderate drizzle", icon: "🌦️" },
  55: { description: "Dense drizzle", icon: "🌧️" },
  61: { description: "Slight rain", icon: "🌧️" },
  63: { description: "Moderate rain", icon: "🌧️" },
  65: { description: "Heavy rain", icon: "🌧️" },
  71: { description: "Slight snow", icon: "🌨️" },
  73: { description: "Moderate snow", icon: "🌨️" },
  75: { description: "Heavy snow", icon: "❄️" },
  80: { description: "Slight showers", icon: "🌦️" },
  81: { description: "Moderate showers", icon: "🌧️" },
  82: { description: "Violent showers", icon: "⛈️" },
  95: { description: "Thunderstorm", icon: "⛈️" },
  96: { description: "Thunderstorm with hail", icon: "⛈️" },
  99: { description: "Thunderstorm with heavy hail", icon: "⛈️" },
};

export function getWeatherInfo(code: number): { description: string; icon: string } {
  return weatherDescriptions[code] || { description: "Unknown", icon: "🌡️" };
}

export async function fetchWeatherForecast(
  latitude: number,
  longitude: number,
  days: number = 7
): Promise<WeatherData[]> {
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum,windspeed_10m_max&timezone=auto&forecast_days=${Math.min(days, 16)}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch weather data");
    }

    const data: WeatherResponse = await response.json();

    return data.daily.time.map((date, index) => ({
      date,
      tempMax: Math.round(data.daily.temperature_2m_max[index]),
      tempMin: Math.round(data.daily.temperature_2m_min[index]),
      weatherCode: data.daily.weathercode[index],
      precipitation: data.daily.precipitation_sum[index],
      windSpeed: Math.round(data.daily.windspeed_10m_max[index]),
    }));
  } catch (error) {
    console.error("Weather API error:", error);
    return [];
  }
}

// City coordinates database (common destinations)
const cityCoordinates: Record<string, { lat: number; lon: number }> = {
  "paris": { lat: 48.8566, lon: 2.3522 },
  "london": { lat: 51.5074, lon: -0.1278 },
  "new york": { lat: 40.7128, lon: -74.0060 },
  "tokyo": { lat: 35.6762, lon: 139.6503 },
  "dubai": { lat: 25.2048, lon: 55.2708 },
  "bangkok": { lat: 13.7563, lon: 100.5018 },
  "singapore": { lat: 1.3521, lon: 103.8198 },
  "rome": { lat: 41.9028, lon: 12.4964 },
  "barcelona": { lat: 41.3851, lon: 2.1734 },
  "amsterdam": { lat: 52.3676, lon: 4.9041 },
  "berlin": { lat: 52.5200, lon: 13.4050 },
  "madrid": { lat: 40.4168, lon: -3.7038 },
  "lisbon": { lat: 38.7223, lon: -9.1393 },
  "vienna": { lat: 48.2082, lon: 16.3738 },
  "prague": { lat: 50.0755, lon: 14.4378 },
  "istanbul": { lat: 41.0082, lon: 28.9784 },
  "cairo": { lat: 30.0444, lon: 31.2357 },
  "marrakech": { lat: 31.6295, lon: -7.9811 },
  "casablanca": { lat: 33.5731, lon: -7.5898 },
  "los angeles": { lat: 34.0522, lon: -118.2437 },
  "miami": { lat: 25.7617, lon: -80.1918 },
  "san francisco": { lat: 37.7749, lon: -122.4194 },
  "sydney": { lat: -33.8688, lon: 151.2093 },
  "melbourne": { lat: -37.8136, lon: 144.9631 },
  "toronto": { lat: 43.6532, lon: -79.3832 },
  "vancouver": { lat: 49.2827, lon: -123.1207 },
  "hong kong": { lat: 22.3193, lon: 114.1694 },
  "seoul": { lat: 37.5665, lon: 126.9780 },
  "kuala lumpur": { lat: 3.1390, lon: 101.6869 },
  "bali": { lat: -8.3405, lon: 115.0920 },
  "phuket": { lat: 7.8804, lon: 98.3923 },
  "maldives": { lat: 3.2028, lon: 73.2207 },
  "athens": { lat: 37.9838, lon: 23.7275 },
  "santorini": { lat: 36.3932, lon: 25.4615 },
  "venice": { lat: 45.4408, lon: 12.3155 },
  "florence": { lat: 43.7696, lon: 11.2558 },
  "milan": { lat: 45.4642, lon: 9.1900 },
  "munich": { lat: 48.1351, lon: 11.5820 },
  "zurich": { lat: 47.3769, lon: 8.5417 },
  "geneva": { lat: 46.2044, lon: 6.1432 },
  "brussels": { lat: 50.8503, lon: 4.3517 },
  "dublin": { lat: 53.3498, lon: -6.2603 },
  "edinburgh": { lat: 55.9533, lon: -3.1883 },
  "reykjavik": { lat: 64.1466, lon: -21.9426 },
  "oslo": { lat: 59.9139, lon: 10.7522 },
  "stockholm": { lat: 59.3293, lon: 18.0686 },
  "copenhagen": { lat: 55.6761, lon: 12.5683 },
  "helsinki": { lat: 60.1699, lon: 24.9384 },
  "moscow": { lat: 55.7558, lon: 37.6173 },
  "st petersburg": { lat: 59.9311, lon: 30.3609 },
  "beijing": { lat: 39.9042, lon: 116.4074 },
  "shanghai": { lat: 31.2304, lon: 121.4737 },
  "mumbai": { lat: 19.0760, lon: 72.8777 },
  "delhi": { lat: 28.7041, lon: 77.1025 },
  "jaipur": { lat: 26.9124, lon: 75.7873 },
  "agra": { lat: 27.1767, lon: 78.0081 },
  "cape town": { lat: -33.9249, lon: 18.4241 },
  "johannesburg": { lat: -26.2041, lon: 28.0473 },
  "rio de janeiro": { lat: -22.9068, lon: -43.1729 },
  "buenos aires": { lat: -34.6037, lon: -58.3816 },
  "mexico city": { lat: 19.4326, lon: -99.1332 },
  "cancun": { lat: 21.1619, lon: -86.8515 },
  "havana": { lat: 23.1136, lon: -82.3666 },
  "lima": { lat: -12.0464, lon: -77.0428 },
  "bogota": { lat: 4.7110, lon: -74.0721 },
  "rabat": { lat: 34.0209, lon: -6.8416 },
  "fes": { lat: 34.0181, lon: -5.0078 },
  "tangier": { lat: 35.7595, lon: -5.8340 },
  "tunis": { lat: 36.8065, lon: 10.1815 },
  "algiers": { lat: 36.7538, lon: 3.0588 },
};

export function getCityCoordinatesFromCache(cityName: string): { lat: number; lon: number } | null {
  const normalized = cityName.toLowerCase().trim();
  
  // Direct match
  if (cityCoordinates[normalized]) {
    return cityCoordinates[normalized];
  }
  
  // Partial match
  for (const [city, coords] of Object.entries(cityCoordinates)) {
    if (normalized.includes(city) || city.includes(normalized)) {
      return coords;
    }
  }
  
  return null;
}

export async function geocodeCity(cityName: string): Promise<{ lat: number; lon: number } | null> {
  // First check cache for common cities
  const cached = getCityCoordinatesFromCache(cityName);
  if (cached) {
    return cached;
  }
  
  // Use Open-Meteo geocoding API (free, no key needed)
  try {
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
    );
    
    if (!response.ok) {
      console.error("Geocoding API error:", response.status);
      return null;
    }
    
    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      return {
        lat: result.latitude,
        lon: result.longitude
      };
    }
    
    return null;
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
}

/**
 * Clean city name by removing airport codes like (new), (bkk), etc.
 */
function cleanCityNameForWeather(cityName: string): string {
  if (!cityName) return "";
  return cityName.replace(/\s*\([a-zA-Z]{2,4}\)\s*$/i, "").trim();
}

export async function getWeatherForCity(
  cityName: string,
  days: number = 7
): Promise<WeatherData[]> {
  // Clean city name before geocoding (removes airport codes)
  const cleanedCity = cleanCityNameForWeather(cityName);
  
  // Try Google Places first for best accuracy
  let coords: { lat: number; lon: number } | null = null;
  
  try {
    const googleCoords = await googleGeocodeCity(cleanedCity);
    if (googleCoords) {
      coords = { lat: googleCoords.latitude, lon: googleCoords.longitude };
    }
  } catch (e) {
    console.warn("Google geocoding failed, falling back to internal cache/Open-Meteo", e);
  }

  // Fallback to existing logic if Google fails
  if (!coords) {
    coords = await geocodeCity(cleanedCity);
  }
  
  if (!coords) {
    console.warn(`Could not geocode city: ${cleanedCity} (original: ${cityName})`);
    return [];
  }
  
  return fetchWeatherForecast(coords.lat, coords.lon, days);
}
