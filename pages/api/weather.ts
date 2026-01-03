// pages/api/weather.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { getWeatherForCity, getWeatherInfo } from "../../lib/weather";

interface WeatherDay {
  date: string;
  tempMax: number;
  tempMin: number;
  description: string;
  icon: string;
  precipitation: number;
  windSpeed: number;
}

interface WeatherApiResponse {
  city: string;
  forecast: WeatherDay[];
  message?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<WeatherApiResponse | { error: string }>
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { city, days } = req.query;

  if (!city || typeof city !== "string") {
    return res.status(400).json({ error: "City parameter is required" });
  }

  const numDays = typeof days === "string" ? parseInt(days, 10) : 7;

  try {
    const weatherData = await getWeatherForCity(city, numDays);

    if (weatherData.length === 0) {
      // Return empty forecast instead of 404 - weather is nice-to-have, not required
      return res.status(200).json({
        city,
        forecast: [],
        message: "Weather data unavailable for this location"
      });
    }

    const forecast: WeatherDay[] = weatherData.map((day) => {
      const info = getWeatherInfo(day.weatherCode);
      return {
        date: day.date,
        tempMax: day.tempMax,
        tempMin: day.tempMin,
        description: info.description,
        icon: info.icon,
        precipitation: day.precipitation,
        windSpeed: day.windSpeed,
      };
    });

    return res.status(200).json({
      city,
      forecast,
    });
  } catch (error) {
    console.error("Weather API error:", error);
    return res.status(500).json({ error: "Failed to fetch weather data" });
  }
}
