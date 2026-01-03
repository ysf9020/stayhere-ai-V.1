/**
 * Trip Domain Types
 * Core data structures for trip planning.
 */

// Activity
export interface Activity {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    duration: string;
    durationMinutes: number;
    rating: number;
    reviewCount: number;
    imageUrl: string | null;
    bookingUrl: string;
    category: string;
    latitude: number | null;
    longitude: number | null;
    address: string;
    tags: string[];
    timeOfDay: 'morning' | 'afternoon' | 'evening';
    isBookable: boolean;
    source: 'google_places' | 'viator';
}

// Restaurant
export interface Restaurant {
    id: string;
    name: string;
    cuisine: string;
    priceLevel: string;
    priceLevelNumeric: number;
    averageCost: number;
    rating: number;
    reviewCount: number;
    address: string;
    latitude: number;
    longitude: number;
    googleMapsUrl: string;
    photoUrl: string | null;
    isOpen: boolean;
    dietaryOptions: string[];
}

// Hotel
export interface Hotel {
    id: string;
    name: string;
    address: string;
    rating: number;
    priceLevel: string;
    description: string;
    imageUrl: string | null;
    bookingUrl: string;
    googleMapsUrl: string;
}

// Flight
export interface Flight {
    price: number;
    currency: string;
    airline: string;
    duration: string;
    stops: number;
    departureTime: string;
    arrivalTime: string;
    bookingUrl: string;
    isRealData: boolean;
    rating?: number;
    flightNumber?: string;
}

// Day schedule
export interface DaySchedule {
    morning: Activity[];
    afternoon: Activity[];
    evening: Activity[];
}

// Day plan
export interface DayPlan {
    dayNumber: number;
    date: string;
    totalBudget: number;
    spentBudget: number;
    activities: Activity[];
    schedule: DaySchedule;
    meals: Restaurant[];
    isWithinBudget: boolean;
    theme: string;
}

// Budget breakdown
export interface BudgetBreakdown {
    flights: number;
    hotel: number;
    food: number;
    activities: number;
    other: number;
    total: number;
}

// Weather
export interface WeatherDay {
    date: string;
    tempMax: number;
    tempMin: number;
    weatherCode: number;
    description: string;
    icon: string;
}

// Trip request input
export interface TripRequest {
    fromCity: string;
    toCity: string;
    startDate: string | null;
    endDate: string | null;
    budget: number;
    adults: number;
    kids: number;
    styles: string[];
    muslimFriendly: boolean;
    veganFriendly: boolean;
    noAlcohol: boolean;
}

// Complete trip data
export interface TripData {
    destination: string;
    origin: string;
    startDate: string;
    endDate: string;
    days: number;
    totalBudget: number;
    budgetPerDay: number;
    travellers: number;
    adults: number;
    kids: number;

    // Flight info
    flights: {
        outbound: Flight | null;
        return: Flight | null;
        totalCost: number;
        bookingUrl: string;
        isRealData: boolean;
        priceRange: {
            minTotal: number;
            maxTotal: number;
            minPerPerson: number;
            maxPerPerson: number;
        };
        airportCodes: {
            originCode: string | null;
            destinationCode: string | null;
        };
    };

    // Hotel
    hotel: Hotel | null;
    hotelCost: number;
    hotelNights: number;

    // Daily plans
    dayPlans: DayPlan[];

    // Budget
    budgetBreakdown: BudgetBreakdown;

    // Weather
    weather: WeatherDay[];

    // Emergency info
    emergencyInfo: {
        police: string;
        ambulance: string;
        fire: string;
        general: string;
    };
}

// Trip generation result
export interface TripGenerationResult {
    success: boolean;
    trip: TripData | null;
    insights: TripInsights | null;
    error?: string;
}

// Trip insights (from AI)
export interface TripInsights {
    safety: {
        overallSafetyRating: "very_safe" | "safe" | "moderate" | "caution";
        areasToAvoid: string[];
        safeAreas: string[];
        dontWorryAbout: string[];
        emergencyNumbers: { police: string; ambulance: string; tourist_police?: string };
        safetyTips: string[];
    };
    travelWindow: {
        bestMonths: string[];
        avoidMonths: string[];
        peakSeason: { months: string; priceLevel: "expensive" | "moderate" | "cheap" };
        lowSeason: { months: string; priceLevel: "expensive" | "moderate" | "cheap" };
        currentTiming: "great" | "good" | "okay" | "not_ideal";
        pricingNote: string;
    };
    tripConfidence: {
        tripRating: number;
        confidenceScore: number;
        strengths: string[];
        risks: string[];
        mitigationTips: string[];
        betterAlternatives: string[];
    };
    weatherAdvisory: {
        expectedConditions: string;
        packingTips: string[];
        weatherWarnings: string[];
        bestTimeOfDay: string;
    };
    neighborhoodGuide: {
        busyAreas: { name: string; description: string; bestFor: string }[];
        calmAreas: { name: string; description: string; bestFor: string }[];
        stayRecommendation: string;
        avoidStaying: string[];
    };
}
