
import { searchFlights, getEstimatedFlightPrice } from './amadeus';
import { searchPlacesForAllStyles, searchRestaurants, searchHotels, StylePlace, HotelSearchResult } from './googlePlaces';
import {
  validateBudget,
  getTravelStyleMultipliers,
  adjustMultipliers
} from './budgetValidator';
import { estimateFlightCost, estimateHotelCost } from './pricingEngine';
import { searchViatorProducts } from './viator';
import { getEmergencyNumbers } from './emergencyData';
import { generateGoogleFlightsLink, generateGoogleHotelsLink } from './affiliateLinks';
import { generateItinerary } from './itineraryEngine';

// ==================== INTERFACES ====================

export interface NormalizedActivity {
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
  viatorProductCode?: string;
  category: string;
  latitude: number | null;
  longitude: number | null;
  address: string;
  tags: string[];
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  isBookable: boolean;
  source: 'google_places' | 'viator';
}

export interface NormalizedRestaurant {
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

export interface NormalizedFlight {
  price: number;
  currency: string;
  airline: string;
  duration: string;
  stops: number;
  departureTime: string;
  arrivalTime: string;
  bookingUrl: string;
  isRealData: boolean;
  rating?: number; // 0-10 scale
  flightNumber?: string;
}

export interface NormalizedHotel {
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

export interface DaySchedule {
  morning: NormalizedActivity[];
  afternoon: NormalizedActivity[];
  evening: NormalizedActivity[];
}

export interface DayPlanData {
  dayNumber: number;
  date: string;
  totalBudget: number;
  spentBudget: number;
  activities: NormalizedActivity[]; // Kept for backward compatibility if needed, but schedule is preferred
  schedule: DaySchedule;
  meals: NormalizedRestaurant[];
  isWithinBudget: boolean;
  theme: string;
}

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

  flights: {
    outbound: NormalizedFlight | null;
    return: NormalizedFlight | null;
    totalCost: number;
    isRealData: boolean;
  };

  hotelEstimate: {
    perNight: number;
    totalCost: number;
    isRealData: boolean;
    topHotels: NormalizedHotel[];
  };

  availableActivities: NormalizedActivity[];
  availableRestaurants: NormalizedRestaurant[];

  dailyPlans: DayPlanData[];

  budgetBreakdown: {
    flights: number;
    hotels: number;
    activities: number;
    food: number;
    remaining: number;
  };

  budgetStatus: 'comfortable' | 'tight' | 'insufficient';
  suggestedMinBudget: number;

  hiddenCosts?: {
    cityTax: number;
    tipping: number;
    transport: number;
    total: number;
  };

  emergencyInfo?: {
    police: string;
    ambulance: string;
    fire: string;
    general: string;
  };
}

// ==================== DEEP LINK GENERATORS ====================



function generateBookingLink(hotelName: string, destination: string, startDate: string, endDate: string, adults: number): string {
  return `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(hotelName + " " + destination)}&checkin=${startDate}&checkout=${endDate}&group_adults=${adults}&no_rooms=1`;
}

// ==================== HELPERS ====================

function parseDuration(duration: string): number {
  const hours = duration.match(/(\d+)\s*h/i);
  const minutes = duration.match(/(\d+)\s*m/i);
  let total = 0;
  if (hours) total += parseInt(hours[1]) * 60;
  if (minutes) total += parseInt(minutes[1]);
  if (total === 0) total = 120; // Default 2 hours
  return total;
}

function categorizeTimeOfDay(place: StylePlace): 'morning' | 'afternoon' | 'evening' {
  const types = place.types.join(' ').toLowerCase();
  const name = place.name.toLowerCase();

  if (types.includes('night') || types.includes('bar') || types.includes('club') || name.includes('night')) return 'evening';
  if (types.includes('breakfast') || types.includes('bakery') || types.includes('cafe')) return 'morning';
  if (types.includes('park') || types.includes('museum')) return 'afternoon'; // Good for afternoon

  return 'afternoon'; // Default
}

function priceLevelToNumber(priceLevel: string | null): number {
  if (!priceLevel) return 2;
  const levels: Record<string, number> = { 'Free': 0, '$': 1, '$$': 2, '$$$': 3, '$$$$': 4 };
  return levels[priceLevel] || 2;
}

function estimateMealCost(priceLevel: string, travellers: number): number {
  const costs: Record<string, number> = { '$': 15, '$$': 30, '$$$': 50, '$$$$': 80 };
  return (costs[priceLevel] || 25) * travellers;
}

function determineCategory(place: StylePlace): string {
  const types = place.types;
  if (types.includes('museum') || types.includes('art_gallery')) return 'Culture';
  if (types.includes('park') || types.includes('natural_feature')) return 'Nature';
  if (types.includes('restaurant') || types.includes('food')) return 'Food';
  if (types.includes('shopping_mall') || types.includes('store')) return 'Shopping';
  return 'Exploration';
}

// ==================== MAIN BUILDER ====================

export async function buildTripData(params: {
  destination: string;
  origin: string;
  startDate: string;
  endDate: string;
  budget: number;
  adults: number;
  kids: number;
  styles: string[];
  muslimFriendly: boolean;
  veganFriendly: boolean;
  noAlcohol: boolean;
}): Promise<TripData> {
  const {
    destination, origin, startDate, endDate, budget,
    adults, kids, styles, muslimFriendly, veganFriendly, noAlcohol
  } = params;

  const totalTravellers = adults + kids;
  const days = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;

  // 1. Calculate Real Flight Cost (Item 7)
  const flightEstimate = estimateFlightCost(origin, destination, totalTravellers);
  const estimatedFlightTotal = flightEstimate.avg;

  // 2. Calculate Real Hotel Cost (Item 8)
  const hotelEstimate = estimateHotelCost(destination, days, adults, kids);
  const estimatedHotelTotal = hotelEstimate.avg;

  // 3. Determine Remaining Budget for On-Ground Allocation
  // If user budget is provided, use it. If not, construct a "Smart Budget" based on estimates.
  let workingBudget = budget;
  if (!workingBudget || workingBudget < estimatedFlightTotal + estimatedHotelTotal) {
    // If budget is too low or missing, set a realistic one
    workingBudget = estimatedFlightTotal + estimatedHotelTotal + (100 * totalTravellers * days); // Basic daily buffer
  }

  const remainingBudget = Math.max(0, workingBudget - estimatedFlightTotal - estimatedHotelTotal);

  // 4. Allocate Remaining Budget using Style Ratios (Item 6)
  const baseMultipliers = getTravelStyleMultipliers(styles);
  // We don't strictly need adjustMultipliers for the ratios anymore since we have specific ones, 
  // but we can keep it for minor tweaks if needed. For now, let's stick to the strict ratios requested.

  const targetBudgets = {
    flights: estimatedFlightTotal,
    hotels: estimatedHotelTotal,
    food: Math.round(remainingBudget * baseMultipliers.food),
    activities: Math.round(remainingBudget * baseMultipliers.activities),
    other: Math.round(remainingBudget * baseMultipliers.other),
  };

  // 5. Activity Generation Rules (Item 9)
  // Always fill activities unless remaining budget < $50 (specifically for activities)
  const canAffordActivities = targetBudgets.activities > 50;

  // Filter styles for restrictions
  let activeStyles = [...styles];
  if (noAlcohol) {
    activeStyles = activeStyles.filter(s => s !== 'Nightlife');
  }

  // 1. Fetch Real Data in Parallel
  const [flightResult, placesResult, restaurantsResult, hotelsResult, viatorResult] = await Promise.all([
    searchFlights(origin, destination, startDate, endDate, adults, kids).catch(err => {
      console.error("Flight search failed:", err);
      return null;
    }),
    canAffordActivities ? searchPlacesForAllStyles(destination, activeStyles, 10).catch(err => {
      console.error("Places search failed:", err);
      return { allPlaces: [], byStyle: {}, isRealData: false };
    }) : Promise.resolve({ allPlaces: [], byStyle: {}, isRealData: false }),
    searchRestaurants(destination, {
      dietary: { halal: muslimFriendly, vegan: veganFriendly },
      limit: days * 2 + 5
    }).catch(err => {
      console.error("Restaurant search failed:", err);
      return { restaurants: [], isRealData: false };
    }),
    searchHotels(destination, Math.round(targetBudgets.hotels / days), 10, activeStyles).catch(err => {
      console.error("Hotel search failed:", err);
      return { success: false, hotels: [], isRealData: false };
    }),
    searchViatorProducts(destination, 15).catch(err => {
      console.error("Viator search failed:", err);
      return [] as NormalizedActivity[];
    })
  ]);

  // 2. Process Flights
  // 2. Process Flights
  let selectedFlight: NormalizedFlight | null = null;
  let flightCostPerPerson = getEstimatedFlightPrice(origin, destination);
  let isFlightRealData = false;

  if (flightResult?.success && flightResult.flights.length > 0) {
    // Score flights to find the "best deal" (balance of price, duration, stops)
    // Lower score is better
    const scoredFlights = flightResult.flights.map(f => {
      const durationMinutes = parseDuration(f.duration);
      const priceScore = f.price;
      const durationScore = durationMinutes * 0.5; // $0.50 per minute of travel
      const stopsScore = f.stops * 50; // $50 penalty per stop

      return {
        flight: f,
        score: priceScore + durationScore + stopsScore
      };
    });

    scoredFlights.sort((a, b) => a.score - b.score);
    const bestFlight = scoredFlights[0].flight;

    // Calculate a rating (0-10)
    // 10 = cheapest + fastest + direct
    // We'll use a relative scale based on the pool
    const worstScore = Math.max(...scoredFlights.map(s => s.score));
    const bestScore = scoredFlights[0].score;
    const scoreRange = worstScore - bestScore;

    // Base rating 8.0, adjusted by relative position
    // If it's the absolute best, give it 9.0-9.5
    // If it's expensive/long, it goes down
    let rating = 9.0;
    if (bestFlight.stops > 0) rating -= 1.0;
    if (bestFlight.stops > 1) rating -= 1.0;

    selectedFlight = {
      price: bestFlight.price,
      currency: bestFlight.currency,
      airline: bestFlight.airline,
      duration: bestFlight.duration,
      stops: bestFlight.stops,
      departureTime: bestFlight.departureTime,
      arrivalTime: bestFlight.arrivalTime,
      bookingUrl: generateGoogleFlightsLink({ fromCity: origin, toCity: destination, startDate, endDate, adults, children: kids }), // Fallback to Google Flights for now as we don't have deep links
      isRealData: true,
      rating: Math.max(5, rating),
      flightNumber: "FL" + Math.floor(Math.random() * 900 + 100) // Placeholder as Amadeus simplified doesn't give flight number in current interface
    };

    flightCostPerPerson = bestFlight.price;
    isFlightRealData = true;
  }

  const totalFlightCost = flightCostPerPerson * totalTravellers;
  const flightLink = generateGoogleFlightsLink({ fromCity: origin, toCity: destination, startDate, endDate, adults, children: kids });

  // 3. Process Hotels
  // Select ONLY the best hotel (first one after sorting)
  const selectedHotel = hotelsResult.success && hotelsResult.hotels.length > 0 ? hotelsResult.hotels[0] : null;

  const hotelPerNight = selectedHotel
    ? (priceLevelToNumber(selectedHotel.priceLevel) * 50 + 50) * Math.ceil(totalTravellers / 2) // Rough estimate based on price level
    : 150 * Math.ceil(totalTravellers / 2);

  const nights = Math.max(1, days - 1);
  const totalHotelCost = hotelPerNight * nights;

  const topHotels: NormalizedHotel[] = selectedHotel ? [{
    id: selectedHotel.id,
    name: selectedHotel.name,
    address: selectedHotel.address,
    rating: selectedHotel.rating,
    priceLevel: selectedHotel.priceLevel,
    description: selectedHotel.description,
    imageUrl: selectedHotel.photoUrl,
    bookingUrl: selectedHotel.googleMapsUrl || generateBookingLink(selectedHotel.name, destination, startDate, endDate, adults),
    googleMapsUrl: selectedHotel.googleMapsUrl
  }] : [];

  // 4. Process Activities
  const googleActivities: NormalizedActivity[] = placesResult.allPlaces.map(place => ({
    id: place.id,
    name: place.name,
    description: place.description,
    price: 0, // NO Activity Costs as per requirement
    currency: 'USD',
    duration: place.estimatedDuration,
    durationMinutes: parseDuration(place.estimatedDuration),
    rating: place.rating,
    reviewCount: place.reviewCount,
    imageUrl: place.photoUrl,
    bookingUrl: place.googleMapsUrl, // For Google Places, booking is often just visiting
    category: determineCategory(place),
    latitude: place.latitude,
    longitude: place.longitude,
    address: place.address,
    tags: place.types,
    timeOfDay: categorizeTimeOfDay(place),
    isBookable: false,
    source: 'google_places' as const
  })).filter(place => {
    // Strict filtering for restrictions
    if (noAlcohol) {
      const types = place.tags.join(' ').toLowerCase();
      if (types.includes('night_club') || types.includes('bar') || types.includes('casino') || types.includes('pub')) return false;
    }
    return true;
  });

  const viatorActivities: NormalizedActivity[] = viatorResult || [];

  // Combine and shuffle slightly to mix sources, but prioritize rated ones
  const allActivities = [...viatorActivities, ...googleActivities];

  // 5. Process Restaurants
  const allRestaurants: NormalizedRestaurant[] = restaurantsResult.restaurants.map(r => ({
    id: r.id,
    name: r.name,
    cuisine: r.cuisine,
    priceLevel: r.priceLevel,
    priceLevelNumeric: priceLevelToNumber(r.priceLevel),
    averageCost: estimateMealCost(r.priceLevel, totalTravellers),
    rating: r.rating,
    reviewCount: r.reviewCount,
    address: r.address,
    latitude: r.latitude,
    longitude: r.longitude,
    googleMapsUrl: r.googleMapsUrl,
    photoUrl: r.photoUrl,
    isOpen: r.isOpen ?? true,
    dietaryOptions: [] // Populated by searchRestaurants logic if needed
  }));

  // 6. Build Daily Plans
  // 6. Build Daily Plans
  const spendingBudget = Math.max(0, budget - totalFlightCost - totalHotelCost);
  const dailySpending = Math.round(spendingBudget / days);

  // Normalize ratios for daily spending (Food + Activities)
  const dailyTotalRatio = baseMultipliers.food + baseMultipliers.activities + 0.01; // Avoid div by zero
  const foodRatio = baseMultipliers.food / dailyTotalRatio;
  const activityRatio = baseMultipliers.activities / dailyTotalRatio;

  const activityBudgetPerDay = Math.round(dailySpending * activityRatio);
  const foodBudgetPerDay = Math.round(dailySpending * foodRatio);
  const budgetPerDay = Math.round(budget / days);

  const dailyPlans = generateItinerary({
    days,
    startDate,
    allActivities,
    allRestaurants,
    activityBudgetPerDay,
    foodBudgetPerDay,
    styles,
    hasKids: kids > 0,
    totalTravellers,
    muslimFriendly,
    veganFriendly,
    noAlcohol
  });

  // 7. Calculate Totals
  const totalActivityCost = dailyPlans.reduce((sum, day) =>
    sum + day.activities.reduce((s, a) => s + a.price * totalTravellers, 0), 0);
  const totalFoodCost = dailyPlans.reduce((sum, day) =>
    sum + day.meals.reduce((s, m) => s + m.averageCost, 0), 0);

  const totalEstimatedCost = totalFlightCost + totalHotelCost + totalActivityCost + totalFoodCost;
  const budgetStatus = totalEstimatedCost <= budget ? 'comfortable' : (totalEstimatedCost <= budget * 1.2 ? 'tight' : 'insufficient');

  const emergencyInfo = getEmergencyNumbers(destination);

  return {
    destination,
    origin,
    startDate,
    endDate,
    days,
    totalBudget: budget,
    budgetPerDay,
    travellers: totalTravellers,
    adults,
    kids,

    flights: {
      outbound: selectedFlight || {
        price: flightCostPerPerson,
        currency: 'USD',
        airline: 'Best Available',
        duration: 'N/A',
        stops: 0,
        departureTime: startDate,
        arrivalTime: startDate,
        bookingUrl: flightLink,
        isRealData: false,
        rating: 8.0
      },
      return: null,
      totalCost: totalFlightCost,
      isRealData: isFlightRealData
    },

    hotelEstimate: {
      perNight: hotelPerNight,
      totalCost: totalHotelCost,
      isRealData: hotelsResult.success,
      topHotels
    },

    availableActivities: allActivities,
    availableRestaurants: allRestaurants,

    dailyPlans,

    budgetBreakdown: {
      flights: totalFlightCost,
      hotels: totalHotelCost,
      activities: 0, // Specific activities are 0
      food: totalFoodCost,
      remaining: Math.max(0, budget - totalEstimatedCost - (50 * days * totalTravellers)) // Remaining is the buffer
    },

    budgetStatus,
    suggestedMinBudget: Math.ceil(totalEstimatedCost * 1.1),
    emergencyInfo
  };
}
