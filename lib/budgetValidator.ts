import { estimateFlightCost, getEstimatedFlightPrice } from "./amadeus";
import { getActivityRecommendations } from "./viator";
import { getRestaurantRecommendations } from "./googlePlaces";
import { estimateHotelCost as getHotelEstimate, HotelPriceRange } from "./hotels";

interface FlightPriceRange {
  minTotal: number;
  maxTotal: number;
  minPerPerson: number;
  maxPerPerson: number;
}

interface BudgetValidationResult {
  isValid: boolean;
  totalEstimatedCost: number;
  userBudget: number;
  difference: number;
  breakdown: {
    flights: { cost: number; isRealData: boolean; source: string; priceRange?: FlightPriceRange };
    hotels: { cost: number; isRealData: boolean; source: string; priceRange?: HotelPriceRange; nights?: number; rooms?: number };
    food: { cost: number; isRealData: boolean; source: string };
    activities: { cost: number; isRealData: boolean; source: string };
    other: { cost: number; source: string };
  };
  recommendations: string[];
  suggestedBudget: number | null;
  budgetTightness: "comfortable" | "tight" | "insufficient";
}

interface BudgetValidationInput {
  fromCity: string;
  toCity: string;
  startDate: string;
  endDate: string;
  budget: number;
  adults: number;
  kids: number;
  styles?: string[];
  muslimFriendly?: boolean;
  veganFriendly?: boolean;
}

interface TravelStyleMultipliers {
  flights: number;
  hotels: number;
  food: number;
  activities: number;
  other: number;
}

/**
 * Get budget allocation multipliers based on travel style
 * These percentages apply to the REMAINING budget after flights are deducted.
 * Ratios are normalized to ensure they sum to 1.0
 */
export function getTravelStyleMultipliers(styles: string[]): TravelStyleMultipliers {
  // Adventure: Hotels 30%, Food 25%, Activities 30%, Buffer 5% (Sum 90 -> Normalize)
  if (styles.includes('Adventure') || styles.includes('Fast-paced') || styles.includes('Nature')) {
    return normalizeRatios({
      flights: 0, // Handled separately
      hotels: 0.30,
      food: 0.25,
      activities: 0.30,
      other: 0.05,
    });
  }

  // Luxury: Hotels 50%, Food 25%, Activities 15%, Buffer 5% (Sum 95 -> Normalize)
  if (styles.includes('Luxury') || styles.includes('Shopping')) {
    return normalizeRatios({
      flights: 0,
      hotels: 0.50,
      food: 0.25,
      activities: 0.15,
      other: 0.05,
    });
  }

  // Food: Food 40%, Hotels 30%, Activities 15%, Buffer 5% (Sum 90 -> Normalize)
  if (styles.includes('Food') || styles.includes('Culinary')) {
    return normalizeRatios({
      flights: 0,
      hotels: 0.30,
      food: 0.40,
      activities: 0.15,
      other: 0.05,
    });
  }

  // Nightlife: Activities 35%, Hotels 35%, Food 20%, Buffer 5% (Sum 95 -> Normalize)
  if (styles.includes('Nightlife') || styles.includes('Party')) {
    return normalizeRatios({
      flights: 0,
      hotels: 0.35,
      food: 0.20,
      activities: 0.35,
      other: 0.05,
    });
  }

  // Balanced (Default): Hotels 35%, Food 30%, Activities 20%, Buffer 5% (Sum 90 -> Normalize)
  return normalizeRatios({
    flights: 0,
    hotels: 0.35,
    food: 0.30,
    activities: 0.20,
    other: 0.05,
  });
}

function normalizeRatios(ratios: TravelStyleMultipliers): TravelStyleMultipliers {
  const sum = ratios.hotels + ratios.food + ratios.activities + ratios.other;
  if (sum === 0) return ratios;
  return {
    flights: 0,
    hotels: Number((ratios.hotels / sum).toFixed(2)),
    food: Number((ratios.food / sum).toFixed(2)),
    activities: Number((ratios.activities / sum).toFixed(2)),
    other: Number((ratios.other / sum).toFixed(2)),
  };
}

/**
 * Adjust multipliers dynamically based on trip duration, cost index, and travelers
 */
export function adjustMultipliers(
  baseMultipliers: TravelStyleMultipliers,
  days: number,
  travellers: number,
  costIndex: 'cheap' | 'medium' | 'expensive' = 'medium'
): TravelStyleMultipliers {
  let { flights, hotels, food, activities, other } = baseMultipliers;

  // 1. Trip Duration Adjustment
  // Short trips (< 4 days): Flight cost is a larger % of total
  if (days < 4) {
    flights += 0.05;
    hotels -= 0.02;
    food -= 0.02;
    activities -= 0.01;
  }
  // Long trips (> 10 days): Flight cost is a smaller % of total
  else if (days > 10) {
    flights -= 0.05;
    hotels += 0.02;
    food += 0.02;
    activities += 0.01;
  }

  // 2. Destination Cost Index Adjustment
  // Expensive destinations: Food and Hotels take up more
  if (costIndex === 'expensive') {
    hotels += 0.05;
    food += 0.03;
    flights -= 0.04;
    activities -= 0.04;
  }
  // Cheap destinations: Activities and Flights might be relatively more
  else if (costIndex === 'cheap') {
    hotels -= 0.05;
    food -= 0.03;
    activities += 0.05;
    flights += 0.03;
  }

  // 3. Travelers Adjustment
  // More travelers = shared hotel rooms = lower hotel % per person (relative to total)
  // But usually budget is total. If budget is total, shared hotel is cheaper.
  if (travellers >= 2) {
    hotels -= 0.03; // Shared room savings
    food += 0.01;
    activities += 0.02;
  }

  // Normalize to ensure sum is 1.00
  const total = flights + hotels + food + activities + other;
  return {
    flights: Number((flights / total).toFixed(2)),
    hotels: Number((hotels / total).toFixed(2)),
    food: Number((food / total).toFixed(2)),
    activities: Number((activities / total).toFixed(2)),
    other: Number((other / total).toFixed(2)),
  };
}

export async function validateBudget(input: BudgetValidationInput): Promise<BudgetValidationResult> {
  const {
    fromCity,
    toCity,
    startDate,
    endDate,
    budget,
    adults,
    kids,
    styles = [],
    muslimFriendly = false,
    veganFriendly = false,
  } = input;

  const totalTravellers = adults + kids;
  const days = calculateDays(startDate, endDate);

  // Determine cost index (simplified logic, can be expanded)
  const expensiveCities = ['paris', 'london', 'new york', 'tokyo', 'zurich', 'singapore', 'dubai', 'san francisco'];
  const cheapCities = ['bali', 'bangkok', 'hanoi', 'cairo', 'istanbul', 'mumbai', 'mexico city'];
  let costIndex: 'cheap' | 'medium' | 'expensive' = 'medium';
  const cityLower = toCity.toLowerCase();

  if (expensiveCities.some(c => cityLower.includes(c))) costIndex = 'expensive';
  else if (cheapCities.some(c => cityLower.includes(c))) costIndex = 'cheap';

  // Get base multipliers and adjust dynamically
  const baseMultipliers = getTravelStyleMultipliers(styles);
  const styleMultipliers = adjustMultipliers(baseMultipliers, days, totalTravellers, costIndex);

  // Calculate target budgets for each category based on travel style
  const targetBudgets = {
    flights: Math.round(budget * styleMultipliers.flights),
    hotels: Math.round(budget * styleMultipliers.hotels),
    food: Math.round(budget * styleMultipliers.food),
    activities: Math.round(budget * styleMultipliers.activities),
    other: Math.round(budget * styleMultipliers.other),
  };

  // Use style-based budgets for API calls
  const [flightEstimate, activityEstimate, restaurantEstimate] = await Promise.all([
    estimateFlightCost(fromCity, toCity, startDate, endDate, totalTravellers),
    getActivityRecommendations(toCity, targetBudgets.activities, days, totalTravellers, {
      familyFriendly: kids > 0,
      styles,
    }),
    getRestaurantRecommendations(toCity, targetBudgets.food, days, totalTravellers, {
      halal: muslimFriendly,
      vegan: veganFriendly,
    }),
  ]);

  const hotelEstimate = await getHotelEstimate(toCity, days, totalTravellers, targetBudgets.hotels);
  const otherCosts = targetBudgets.other;

  const totalEstimatedCost =
    flightEstimate.estimatedTotal +
    hotelEstimate.cost +
    restaurantEstimate.totalEstimatedCost +
    activityEstimate.totalEstimatedCost +
    otherCosts;

  const difference = budget - totalEstimatedCost;
  const percentageDiff = (difference / budget) * 100;

  let budgetTightness: "comfortable" | "tight" | "insufficient";
  if (percentageDiff >= 10) {
    budgetTightness = "comfortable";
  } else if (percentageDiff >= -10) {
    budgetTightness = "tight";
  } else {
    budgetTightness = "insufficient";
  }

  const isValid = budgetTightness !== "insufficient";

  const recommendations: string[] = [];
  let suggestedBudget: number | null = null;

  if (!isValid) {
    suggestedBudget = Math.ceil(totalEstimatedCost * 1.1 / 100) * 100;
    recommendations.push(`Your budget of $${budget} may not be enough for this trip.`);
    recommendations.push(`We recommend a minimum budget of $${suggestedBudget} for ${days} days in ${toCity}.`);

    if (flightEstimate.estimatedTotal > budget * 0.4) {
      recommendations.push("Flights are taking up a large portion of your budget. Consider flexible dates or nearby airports.");
    }
  } else if (budgetTightness === "tight") {
    recommendations.push("Your budget is tight but manageable. Consider:");
    recommendations.push("- Booking accommodations in advance for better rates");
    recommendations.push("- Using public transportation instead of taxis");
    recommendations.push("- Eating at local restaurants rather than tourist spots");
  } else {
    recommendations.push("Your budget is comfortable for this trip!");
    recommendations.push("You have room for premium experiences or unexpected expenses.");
  }

  return {
    isValid,
    totalEstimatedCost,
    userBudget: budget,
    difference,
    breakdown: {
      flights: {
        cost: flightEstimate.estimatedTotal,
        isRealData: flightEstimate.isRealData,
        source: flightEstimate.source,
        priceRange: flightEstimate.priceRange,
      },
      hotels: {
        cost: hotelEstimate.cost,
        isRealData: hotelEstimate.isRealData,
        source: hotelEstimate.source,
        priceRange: hotelEstimate.priceRange,
        nights: hotelEstimate.nights,
        rooms: hotelEstimate.rooms,
      },
      food: {
        cost: restaurantEstimate.totalEstimatedCost,
        isRealData: restaurantEstimate.isRealData,
        source: "Google Places API",
      },
      activities: {
        cost: activityEstimate.totalEstimatedCost,
        isRealData: activityEstimate.isRealData,
        source: "Viator API",
      },
      other: {
        cost: otherCosts,
        source: "Estimated (transportation, tips, misc)",
      },
    },
    recommendations,
    suggestedBudget,
    budgetTightness,
  };
}

function calculateDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 5;

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 5;

  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1;

  if (diffDays < 1) return 3;
  if (diffDays > 14) return 14;

  return diffDays;
}

export async function quickBudgetCheck(
  fromCity: string,
  toCity: string,
  days: number,
  travellers: number
): Promise<{
  minimumBudget: number;
  comfortableBudget: number;
  luxuryBudget: number;
}> {
  const flightCost = getEstimatedFlightPrice(fromCity, toCity) * travellers;

  const cityLower = toCity.toLowerCase();
  const expensiveCities = ["paris", "london", "tokyo", "new york", "dubai", "singapore", "sydney", "zurich", "geneva"];
  const moderateCities = ["barcelona", "rome", "berlin", "amsterdam", "toronto", "los angeles"];

  let dailyCostMultiplier = 1;
  if (expensiveCities.some(c => cityLower.includes(c))) {
    dailyCostMultiplier = 1.5;
  } else if (moderateCities.some(c => cityLower.includes(c))) {
    dailyCostMultiplier = 1.2;
  }

  const baseDailyCost = 100 * dailyCostMultiplier * travellers;

  const minimumBudget = Math.ceil((flightCost + baseDailyCost * 0.6 * days) / 100) * 100;
  const comfortableBudget = Math.ceil((flightCost + baseDailyCost * days) / 100) * 100;
  const luxuryBudget = Math.ceil((flightCost * 1.5 + baseDailyCost * 1.8 * days) / 100) * 100;

  return {
    minimumBudget,
    comfortableBudget,
    luxuryBudget,
  };
}

export function formatBudgetValidation(result: BudgetValidationResult): string {
  const lines: string[] = [];

  lines.push(`Budget Analysis for your trip:`);
  lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  lines.push(`Your Budget: $${result.userBudget}`);
  lines.push(`Estimated Cost: $${result.totalEstimatedCost}`);
  lines.push(`Difference: ${result.difference >= 0 ? '+' : ''}$${result.difference}`);
  lines.push(``);
  lines.push(`Breakdown:`);
  lines.push(`  ✈️ Flights: $${result.breakdown.flights.cost} ${result.breakdown.flights.isRealData ? '(real prices)' : '(estimated)'}`);
  lines.push(`  🏨 Hotels: $${result.breakdown.hotels.cost} ${result.breakdown.hotels.isRealData ? '(real prices)' : '(estimated)'}`);
  lines.push(`  🍽️ Food: $${result.breakdown.food.cost} ${result.breakdown.food.isRealData ? '(real prices)' : '(estimated)'}`);
  lines.push(`  🎯 Activities: $${result.breakdown.activities.cost} ${result.breakdown.activities.isRealData ? '(real prices)' : '(estimated)'}`);
  lines.push(`  📦 Other: $${result.breakdown.other.cost}`);
  lines.push(``);
  lines.push(`Status: ${result.budgetTightness.toUpperCase()}`);

  if (result.recommendations.length > 0) {
    lines.push(``);
    lines.push(`Recommendations:`);
    result.recommendations.forEach(rec => {
      lines.push(`  • ${rec}`);
    });
  }

  if (result.suggestedBudget) {
    lines.push(``);
    lines.push(`💡 Suggested Budget: $${result.suggestedBudget}`);
  }

  return lines.join('\n');
}
