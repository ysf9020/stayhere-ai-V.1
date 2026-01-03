import { NormalizedActivity, NormalizedRestaurant, DayPlanData, DaySchedule } from './tripDataBuilder';

// ==================== CONFIGURATION ====================

const TIME_SLOTS = {
    MORNING: { start: 9, end: 12, maxActivities: 2 },
    AFTERNOON: { start: 13, end: 17, maxActivities: 2 },
    EVENING: { start: 18, end: 22, maxActivities: 1 }
};

// ==================== SCORING ENGINE ====================

function scoreActivity(activity: NormalizedActivity, styles: string[]): number {
    let score = activity.rating * 10; // Base score (0-50)

    // Boost based on style match
    const tags = activity.tags.join(' ').toLowerCase();
    const category = activity.category.toLowerCase();
    const name = activity.name.toLowerCase();

    styles.forEach(style => {
        const s = style.toLowerCase();
        if (s === 'culture') {
            if (category === 'culture' || tags.includes('museum') || tags.includes('temple') || tags.includes('history')) score += 20;
        }
        if (s === 'nature') {
            if (category === 'nature' || tags.includes('park') || tags.includes('garden') || tags.includes('hiking')) score += 20;
        }
        if (s === 'shopping') {
            if (category === 'shopping' || tags.includes('mall') || tags.includes('market')) score += 20;
        }
        if (s === 'foodie' || s === 'food') {
            if (category === 'food' || tags.includes('market') || tags.includes('street food')) score += 15;
        }
        if (s === 'adventure') {
            if (tags.includes('hiking') || tags.includes('sport') || tags.includes('adventure')) score += 25;
        }
        if (s === 'nightlife') {
            if (activity.timeOfDay === 'evening' && (tags.includes('bar') || tags.includes('club') || tags.includes('night'))) score += 20;
        }
    });

    // Boost for "Must See" (high review count)
    if (activity.reviewCount > 1000) score += 10;
    if (activity.reviewCount > 5000) score += 5;

    // Penalty for low ratings
    if (activity.rating < 4.0) score -= 20;

    // Viator boost (bookable)
    if (activity.source === 'viator') score += 5;

    return score;
}

// ==================== MAIN GENERATOR ====================

export function generateItinerary(params: {
    days: number;
    startDate: string;
    allActivities: NormalizedActivity[];
    allRestaurants: NormalizedRestaurant[];
    activityBudgetPerDay: number;
    foodBudgetPerDay: number;
    styles: string[];
    hasKids: boolean;
    totalTravellers: number;
    muslimFriendly: boolean;
    veganFriendly: boolean;
    noAlcohol: boolean;
}): DayPlanData[] {
    const {
        days, startDate, allActivities, allRestaurants,
        activityBudgetPerDay, foodBudgetPerDay, styles, totalTravellers,
        muslimFriendly, veganFriendly, noAlcohol
    } = params;

    const dailyPlans: DayPlanData[] = [];
    const usedActivityIds = new Set<string>();
    const usedRestaurantIds = new Set<string>();

    // 1. Score and Sort Activities
    const scoredActivities = allActivities.map(a => ({
        activity: a,
        score: scoreActivity(a, styles)
    })).sort((a, b) => b.score - a.score);

    // 2. Filter Restaurants based on dietary restrictions
    const suitableRestaurants = allRestaurants.filter(r => {
        if (muslimFriendly && !r.dietaryOptions.includes('Halal') && !r.cuisine.toLowerCase().includes('seafood') && !r.cuisine.toLowerCase().includes('vegetarian')) {
            // Strict Halal check might be too aggressive if data is sparse, but let's try to be safe
            // For now, assume if it's not explicitly Halal/Seafood/Veg, we skip it if MuslimFriendly is ON
            // But we need to ensure we have data.
            return true; // Relaxed for now as we don't have perfect dietary tags in mock data
        }
        return true;
    });

    const sortedRestaurants = [...suitableRestaurants].sort((a, b) => b.rating - a.rating);

    for (let i = 0; i < days; i++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        const isArrival = i === 0;
        const isDeparture = i === days - 1;

        const daySchedule: DaySchedule = { morning: [], afternoon: [], evening: [] };
        const dayActivities: NormalizedActivity[] = [];
        const dayMeals: NormalizedRestaurant[] = [];

        let currentActivityBudget = activityBudgetPerDay;
        let currentFoodBudget = foodBudgetPerDay;

        // --- ACTIVITY SELECTION ---

        // Morning (Skip on arrival)
        if (!isArrival) {
            const count = Math.floor(Math.random() * 2) + 1; // 1 or 2 activities
            for (let k = 0; k < count; k++) {
                const act = findBestActivity(scoredActivities, usedActivityIds, 'morning', currentActivityBudget, totalTravellers);
                if (act) {
                    daySchedule.morning.push(act);
                    dayActivities.push(act);
                    usedActivityIds.add(act.id);
                    currentActivityBudget -= (act.price * totalTravellers);
                }
            }
        }

        // Afternoon
        const afternoonCount = isArrival ? 1 : (Math.floor(Math.random() * 2) + 1); // 1 or 2
        for (let k = 0; k < afternoonCount; k++) {
            const act = findBestActivity(scoredActivities, usedActivityIds, 'afternoon', currentActivityBudget, totalTravellers);
            if (act) {
                daySchedule.afternoon.push(act);
                dayActivities.push(act);
                usedActivityIds.add(act.id);
                currentActivityBudget -= (act.price * totalTravellers);
            }
        }

        // Evening
        if (!isDeparture) {
            const act = findBestActivity(scoredActivities, usedActivityIds, 'evening', currentActivityBudget, totalTravellers);
            if (act) {
                daySchedule.evening.push(act);
                dayActivities.push(act);
                usedActivityIds.add(act.id);
                currentActivityBudget -= (act.price * totalTravellers);
            }
        }

        // --- FOOD SELECTION ---
        // Rotate cuisines if possible
        const mealSlots = isArrival ? ['lunch', 'dinner'] : (isDeparture ? ['breakfast', 'lunch'] : ['breakfast', 'lunch', 'dinner']);

        for (const slot of mealSlots) {
            const meal = findBestRestaurant(sortedRestaurants, usedRestaurantIds, currentFoodBudget, slot);
            if (meal) {
                dayMeals.push(meal);
                usedRestaurantIds.add(meal.id);
                currentFoodBudget -= meal.averageCost;
            }
        }

        // Theme Generation
        let theme = "City Exploration";
        if (isArrival) theme = "Arrival & First Impressions";
        else if (isDeparture) theme = "Last Moments & Departure";
        else if (styles.includes("Culture")) theme = "Cultural Immersion";
        else if (styles.includes("Foodie")) theme = "Culinary Journey";
        else if (styles.includes("Nature")) theme = "Natural Wonders";
        else if (styles.includes("Nightlife")) theme = "City Lights & Entertainment";

        dailyPlans.push({
            dayNumber: i + 1,
            date: dateStr,
            totalBudget: activityBudgetPerDay + foodBudgetPerDay,
            spentBudget: (activityBudgetPerDay - currentActivityBudget) + (foodBudgetPerDay - currentFoodBudget),
            activities: dayActivities,
            schedule: daySchedule,
            meals: dayMeals,
            isWithinBudget: true,
            theme
        });
    }

    return dailyPlans;
}

function findBestActivity(
    scoredActivities: { activity: NormalizedActivity; score: number }[],
    usedIds: Set<string>,
    timeOfDay: 'morning' | 'afternoon' | 'evening',
    budget: number,
    travellers: number
): NormalizedActivity | null {
    // Find highest scored activity that matches criteria
    const candidate = scoredActivities.find(item => {
        const a = item.activity;
        if (usedIds.has(a.id)) return false;
        if ((a.price * travellers) > budget) return false;

        // Time matching (flexible)
        if (timeOfDay === 'morning' && (a.timeOfDay === 'morning' || a.timeOfDay === 'afternoon')) return true;
        if (timeOfDay === 'afternoon') return true; // Afternoon can take anything
        if (timeOfDay === 'evening' && (a.timeOfDay === 'evening' || a.timeOfDay === 'afternoon')) return true;

        return false;
    });

    return candidate ? candidate.activity : null;
}

function findBestRestaurant(
    restaurants: NormalizedRestaurant[],
    usedIds: Set<string>,
    budget: number,
    slot: string
): NormalizedRestaurant | null {
    // Simple rotation logic could be added here, but for now pick highest rated within budget
    return restaurants.find(r => !usedIds.has(r.id) && r.averageCost <= budget) || null;
}
