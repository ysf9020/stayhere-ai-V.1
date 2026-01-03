/**
 * Weather Client
 * Open-Meteo API integration - Free, no API key required.
 */

// Types
export interface WeatherData {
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

// Weather code descriptions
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

// Common city coordinates cache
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
    "istanbul": { lat: 41.0082, lon: 28.9784 },
    "marrakech": { lat: 31.6295, lon: -7.9811 },
    "casablanca": { lat: 33.5731, lon: -7.5898 },
    "sydney": { lat: -33.8688, lon: 151.2093 },
};

/**
 * Get weather description and icon for a weather code.
 */
export function getWeatherInfo(code: number): { description: string; icon: string } {
    return weatherDescriptions[code] || { description: "Unknown", icon: "🌡️" };
}

/**
 * Look up city coordinates from cache.
 */
function getCityCoordinatesFromCache(cityName: string): { lat: number; lon: number } | null {
    const normalized = cityName.toLowerCase().trim();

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

/**
 * Geocode a city name using Open-Meteo's free geocoding API.
 */
export async function geocodeCity(cityName: string): Promise<{ lat: number; lon: number } | null> {
    // Check cache first
    const cached = getCityCoordinatesFromCache(cityName);
    if (cached) {
        return cached;
    }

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
            return {
                lat: data.results[0].latitude,
                lon: data.results[0].longitude
            };
        }

        return null;
    } catch (error) {
        console.error("Geocoding error:", error);
        return null;
    }
}

/**
 * Fetch weather forecast for given coordinates.
 */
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

/**
 * Clean city name by removing airport codes like (CDG), (BKK), etc.
 */
function cleanCityName(cityName: string): string {
    if (!cityName) return "";
    return cityName.replace(/\s*\([a-zA-Z]{2,4}\)\s*$/i, "").trim();
}

/**
 * Get weather forecast for a city by name.
 * Main entry point for weather data.
 */
export async function getWeatherForCity(
    cityName: string,
    days: number = 7
): Promise<WeatherData[]> {
    const cleanedCity = cleanCityName(cityName);

    const coords = await geocodeCity(cleanedCity);

    if (!coords) {
        console.warn(`Could not geocode city: ${cleanedCity}`);
        return [];
    }

    return fetchWeatherForecast(coords.lat, coords.lon, days);
}
