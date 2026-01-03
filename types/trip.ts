
export interface TripRequestMeta {
    fromCity?: string;
    toCity?: string;
    startDate?: string | null;
    endDate?: string | null;
    adults?: number;
    kids?: number;
    styles?: string[];
    muslimFriendly?: boolean;
    veganFriendly?: boolean;
    noAlcohol?: boolean;
    budget?: number;
}

export interface FlightPriceRange {
    minTotal: number;
    maxTotal: number;
    minPerPerson: number;
    maxPerPerson: number;
}

export interface HotelPriceRange {
    minTotal: number;
    maxTotal: number;
    minPerNight: number;
    maxPerNight: number;
    avgPerNight: number;
}

export interface BudgetBreakdown {
    flights?: number;
    hotel?: number;
    food?: number;
    activities?: number;
    other?: number;
    flightPriceRange?: FlightPriceRange;
    hotelPriceRange?: HotelPriceRange;
    hotelNights?: number;
    hotelRooms?: number;
    budgetTightness?: string;
}

export interface RealDataFlightInfo {
    isRealData: boolean;
    source: string;
    cheapestPrice?: number;
    originAirportCode?: string | null;
    destinationAirportCode?: string | null;
}

export interface BookingDates {
    startDateISO: string | null;
    endDateISO: string | null;
}

export interface RealDataInfo {
    flights?: RealDataFlightInfo;
    activities?: { isRealData: boolean; source: string; count: number };
    restaurants?: { isRealData: boolean; source: string; count: number };
    hotels?: { isRealData: boolean; source: string };
    budgetValidation?: {
        isValid: boolean;
        budgetTightness: string;
        recommendations: string[];
        suggestedBudget: number | null;
    };
    bookingDates?: BookingDates;
}

export interface TripSummary {
    destination?: string;
    days?: number;
    totalEstimated?: number;
    budgetBreakdown?: BudgetBreakdown;
    request?: TripRequestMeta;
    realDataInfo?: RealDataInfo;
}

export interface Location {
    name: string;
    neighborhood: string;
    address: string;
    mapsQuery: string;
}

export interface ActivitySegmentData {
    timeOfDay: "morning" | "afternoon" | "evening";
    title: string;
    description: string;
    category: "arrival" | "hotel" | "activity" | "food" | "shopping" | "sightseeing" | "departure";
    location: Location | null;
    bookingType: "none" | "viator" | "restaurant" | "map";
    estimatedCost: number;
    dietaryNote: string | null;
    travelTip: string | null;
    bookingUrl?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    mapEmbedUrl?: string | null;
    rating?: number | null;
    reviewCount?: number | null;
    duration?: string | null;
    productCode?: string | null;
}

export interface DayPlan {
    day_number: number;
    date: string;
    segments: {
        morning: {
            title: string;
            activities: ActivitySegmentData[];
        };
        afternoon: {
            title: string;
            activities: ActivitySegmentData[];
        };
        evening: {
            title: string;
            activities: ActivitySegmentData[];
        };
    };
}

export interface TripMeta {
    flightDeparture: string | null;
    flightReturn: string | null;
    hotelCheckIn: string | null;
    hotelCheckOut: string | null;
    airportReminder: string | null;
    totalSpent: number;
    budgetRemaining: number;
}

export interface SafetyGuidance {
    overallSafetyRating: "very_safe" | "safe" | "moderate" | "caution";
    areasToAvoid: string[];
    safeAreas: string[];
    dontWorryAbout: string[];
    emergencyNumbers: { police: string; ambulance: string; tourist_police?: string };
    safetyTips: string[];
}

export interface TravelWindowAdvice {
    bestMonths: string[];
    avoidMonths: string[];
    peakSeason: { months: string; priceLevel: "expensive" | "moderate" | "cheap" };
    lowSeason: { months: string; priceLevel: "expensive" | "moderate" | "cheap" };
    currentTiming: "great" | "good" | "okay" | "not_ideal";
    pricingNote: string;
}

export interface TripConfidence {
    tripRating: number;
    confidenceScore: number;
    strengths: string[];
    risks: string[];
    mitigationTips: string[];
    betterAlternatives: string[];
}

export interface WeatherAdvisory {
    expectedConditions: string;
    packingTips: string[];
    weatherWarnings: string[];
    bestTimeOfDay: string;
}

export interface NeighborhoodGuide {
    busyAreas: { name: string; description: string; bestFor: string }[];
    calmAreas: { name: string; description: string; bestFor: string }[];
    stayRecommendation: string;
    avoidStaying: string[];
}

export interface TripInsights {
    safety: SafetyGuidance;
    travelWindow: TravelWindowAdvice;
    confidence: TripConfidence;
    weather: WeatherAdvisory;
    neighborhoods: NeighborhoodGuide;
}

export interface WeatherDay {
    date: string;
    tempMax: number;
    tempMin: number;
    description: string;
    icon: string;
    precipitation: number;
    windSpeed: number;
}

export interface TripData {
    summary?: TripSummary;
    itinerary?: DayPlan[];
    meta?: TripMeta;
    insights?: TripInsights;
    weather?: WeatherDay[];
}
