/**
 * Trip Service
 * Orchestrates trip generation by delegating to existing lib/ adapters.
 * 
 * NOTE: This is an incremental refactor. The actual business logic lives in:
 * - lib/tripDataBuilder.ts (main orchestration)
 * - lib/amadeus.ts (flights)
 * - lib/googlePlaces.ts (activities, restaurants, hotels)
 * - lib/viator.ts (activities)
 * - lib/weather.ts (weather forecasts)
 * - lib/itineraryEngine.ts (daily scheduling)
 * 
 * This service provides a clean interface that will be the migration target
 * as we gradually move logic from lib/ to domain/ and infra/.
 */

import type { TripRequest, TripData, TripInsights, TripGenerationResult } from './types';

// Temporary adapters - these will be replaced incrementally
import { buildTripData as legacyBuildTripData } from '../../lib/tripDataBuilder';
import { getWeatherForCity } from '../../lib/weather';
import { generateInsights } from '../../infra/clients/OpenAIClient';
import { validateBudget } from './BudgetValidator';

/**
 * Generate a complete trip.
 * Main entry point for trip generation.
 */
export async function generateTrip(request: TripRequest): Promise<TripGenerationResult> {
    try {
        // 1. Validate budget
        const budgetValidation = validateBudget(request);
        if (!budgetValidation.isValid) {
            return {
                success: false,
                trip: null,
                insights: null,
                error: `Budget insufficient: ${budgetValidation.recommendations.join('. ')}`,
            };
        }

        // 2. Parse dates
        const startDate = request.startDate || getDefaultStartDate();
        const endDate = request.endDate || getDefaultEndDate(startDate);
        const days = calculateDays(startDate, endDate);

        // 3. Build trip data using legacy adapter
        const legacyTripData = await legacyBuildTripData({
            destination: request.toCity,
            origin: request.fromCity,
            startDate,
            endDate,
            budget: budgetValidation.adjustedBudget,
            adults: request.adults,
            kids: request.kids,
            styles: request.styles,
            muslimFriendly: request.muslimFriendly,
            veganFriendly: request.veganFriendly,
            noAlcohol: request.noAlcohol,
        });

        // 4. Fetch weather (using new client via legacy adapter)
        const weatherData = await getWeatherForCity(request.toCity, days);

        // 5. Generate AI insights (using new OpenAI client)
        const insights = await generateInsights(request.toCity, request.styles);

        // 6. Map legacy data to new domain types
        const trip = mapLegacyToTripData(legacyTripData, weatherData);

        return {
            success: true,
            trip,
            insights,
        };
    } catch (error) {
        console.error('Trip generation failed:', error);
        return {
            success: false,
            trip: null,
            insights: null,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

// ==================== HELPERS ====================

function getDefaultStartDate(): string {
    const date = new Date();
    date.setDate(date.getDate() + 14); // 2 weeks from now
    return date.toISOString().split('T')[0];
}

function getDefaultEndDate(startDate: string): string {
    const date = new Date(startDate);
    date.setDate(date.getDate() + 5); // 5 days by default
    return date.toISOString().split('T')[0];
}

function calculateDays(startDate: string, endDate: string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff) + 1;
}

/**
 * Map legacy TripData to new domain TripData.
 * This is a temporary bridge during migration.
 */
function mapLegacyToTripData(legacy: any, weatherData: any[]): TripData {
    // Map weather
    const weather = weatherData.map(w => ({
        date: w.date,
        tempMax: w.tempMax,
        tempMin: w.tempMin,
        weatherCode: w.weatherCode,
        description: getWeatherDescription(w.weatherCode),
        icon: getWeatherIcon(w.weatherCode),
    }));

    // Map daily plans
    const dayPlans = legacy.dailyPlans.map((day: any) => ({
        dayNumber: day.dayNumber,
        date: day.date,
        totalBudget: day.totalBudget || 0,
        spentBudget: day.spentBudget || 0,
        activities: day.activities || [],
        schedule: day.schedule || { morning: [], afternoon: [], evening: [] },
        meals: day.meals || [],
        isWithinBudget: day.isWithinBudget ?? true,
        theme: day.theme || 'Explore',
    }));

    return {
        destination: legacy.destination,
        origin: legacy.origin,
        startDate: legacy.startDate,
        endDate: legacy.endDate,
        days: legacy.days,
        totalBudget: legacy.totalBudget,
        budgetPerDay: legacy.budgetPerDay,
        travellers: legacy.travellers,
        adults: legacy.adults,
        kids: legacy.kids,

        flights: {
            outbound: legacy.flights?.outbound || null,
            return: legacy.flights?.return || null,
            totalCost: legacy.flights?.totalCost || 0,
            bookingUrl: legacy.flights?.outbound?.bookingUrl || '',
            isRealData: legacy.flights?.isRealData || false,
            priceRange: {
                minTotal: legacy.flights?.totalCost * 0.8 || 0,
                maxTotal: legacy.flights?.totalCost * 1.2 || 0,
                minPerPerson: (legacy.flights?.totalCost * 0.8 / legacy.travellers) || 0,
                maxPerPerson: (legacy.flights?.totalCost * 1.2 / legacy.travellers) || 0,
            },
            airportCodes: {
                originCode: null,
                destinationCode: null,
            },
        },

        hotel: legacy.hotelEstimate?.topHotels?.[0] || null,
        hotelCost: legacy.hotelEstimate?.totalCost || 0,
        hotelNights: Math.max(1, legacy.days - 1),

        dayPlans,

        budgetBreakdown: {
            flights: legacy.budgetBreakdown?.flights || 0,
            hotel: legacy.budgetBreakdown?.hotels || 0,
            food: legacy.budgetBreakdown?.food || 0,
            activities: legacy.budgetBreakdown?.activities || 0,
            other: legacy.budgetBreakdown?.remaining || 0,
            total: (legacy.budgetBreakdown?.flights || 0) +
                (legacy.budgetBreakdown?.hotels || 0) +
                (legacy.budgetBreakdown?.food || 0) +
                (legacy.budgetBreakdown?.activities || 0),
        },

        weather,

        emergencyInfo: legacy.emergencyInfo || {
            police: '112',
            ambulance: '112',
            fire: '112',
            general: '112',
        },
    };
}

// Weather helpers (duplicated temporarily, will be in WeatherClient)
const weatherDescriptions: Record<number, string> = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    51: "Light drizzle",
    61: "Slight rain",
    65: "Heavy rain",
    71: "Slight snow",
    75: "Heavy snow",
    95: "Thunderstorm",
};

const weatherIcons: Record<number, string> = {
    0: "☀️",
    1: "🌤️",
    2: "⛅",
    3: "☁️",
    45: "🌫️",
    51: "🌦️",
    61: "🌧️",
    65: "🌧️",
    71: "🌨️",
    75: "❄️",
    95: "⛈️",
};

function getWeatherDescription(code: number): string {
    return weatherDescriptions[code] || "Unknown";
}

function getWeatherIcon(code: number): string {
    return weatherIcons[code] || "🌡️";
}
