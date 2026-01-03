/**
 * Budget Validator
 * Validates and adjusts trip budgets.
 */

import type { TripRequest } from './types';

export interface BudgetValidationResult {
    isValid: boolean;
    budgetTightness: 'generous' | 'comfortable' | 'tight' | 'very_tight' | 'insufficient';
    recommendations: string[];
    suggestedBudget: number | null;
    adjustedBudget: number;
}

// Base costs per region (USD/day/person)
const REGIONAL_COSTS: Record<string, number> = {
    europe: 150,
    asia: 80,
    northAmerica: 180,
    middleEast: 120,
    oceania: 200,
    africa: 100,
    southAmerica: 90,
    default: 120,
};

/**
 * Estimate region from city name.
 */
function getRegion(city: string): string {
    const cityLower = city.toLowerCase();

    const europeCities = ['paris', 'london', 'rome', 'barcelona', 'amsterdam', 'berlin', 'madrid', 'lisbon', 'prague', 'vienna'];
    const asiaCities = ['tokyo', 'bangkok', 'singapore', 'hong kong', 'seoul', 'bali', 'phuket', 'kuala lumpur'];
    const naCities = ['new york', 'los angeles', 'miami', 'chicago', 'toronto', 'vancouver', 'cancun'];
    const meCities = ['dubai', 'istanbul', 'marrakech', 'cairo', 'casablanca'];

    if (europeCities.some(c => cityLower.includes(c))) return 'europe';
    if (asiaCities.some(c => cityLower.includes(c))) return 'asia';
    if (naCities.some(c => cityLower.includes(c))) return 'northAmerica';
    if (meCities.some(c => cityLower.includes(c))) return 'middleEast';

    return 'default';
}

/**
 * Calculate number of days from dates.
 */
function calculateDays(startDate: string | null, endDate: string | null): number {
    if (!startDate || !endDate) return 5; // Default
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
}

/**
 * Validate budget for a trip.
 */
export function validateBudget(request: TripRequest): BudgetValidationResult {
    const days = calculateDays(request.startDate, request.endDate);
    const totalTravellers = request.adults + request.kids;
    const region = getRegion(request.toCity);
    const baseCostPerDay = REGIONAL_COSTS[region];

    // Minimum viable budget (accommodation + food only)
    const minimumBudget = baseCostPerDay * 0.5 * days * totalTravellers;

    // Comfortable budget (includes activities)
    const comfortableBudget = baseCostPerDay * days * totalTravellers;

    // Generous budget (flights + premium options)
    const generousBudget = baseCostPerDay * 1.5 * days * totalTravellers + 500 * totalTravellers;

    const budget = request.budget;
    const recommendations: string[] = [];

    let tightness: BudgetValidationResult['budgetTightness'];
    let isValid = true;
    let suggestedBudget: number | null = null;

    if (budget >= generousBudget) {
        tightness = 'generous';
        recommendations.push('Your budget allows for premium experiences and comfortable travel.');
    } else if (budget >= comfortableBudget) {
        tightness = 'comfortable';
        recommendations.push('Good budget for a balanced trip with activities and dining.');
    } else if (budget >= minimumBudget) {
        tightness = 'tight';
        recommendations.push('Budget is tight. Consider prioritizing must-see attractions.');
        recommendations.push('Look for budget accommodations like hostels or Airbnb.');
    } else if (budget >= minimumBudget * 0.7) {
        tightness = 'very_tight';
        recommendations.push('Very limited budget. Focus on free activities and street food.');
        suggestedBudget = Math.round(minimumBudget);
    } else {
        tightness = 'insufficient';
        isValid = false;
        recommendations.push(`Budget may be insufficient for ${days} days in ${request.toCity}.`);
        suggestedBudget = Math.round(minimumBudget);
    }

    // Adjust budget to minimum if too low
    const adjustedBudget = Math.max(budget, minimumBudget);

    return {
        isValid,
        budgetTightness: tightness,
        recommendations,
        suggestedBudget,
        adjustedBudget,
    };
}

/**
 * Estimate budget breakdown.
 */
export function estimateBudgetBreakdown(
    totalBudget: number,
    days: number,
    includesFlights: boolean
): { flights: number; hotel: number; food: number; activities: number; other: number } {
    if (includesFlights) {
        // Flights typically 30-40% of total
        const flights = Math.round(totalBudget * 0.35);
        const remaining = totalBudget - flights;
        return {
            flights,
            hotel: Math.round(remaining * 0.45),
            food: Math.round(remaining * 0.25),
            activities: Math.round(remaining * 0.20),
            other: Math.round(remaining * 0.10),
        };
    } else {
        return {
            flights: 0,
            hotel: Math.round(totalBudget * 0.45),
            food: Math.round(totalBudget * 0.25),
            activities: Math.round(totalBudget * 0.20),
            other: Math.round(totalBudget * 0.10),
        };
    }
}
