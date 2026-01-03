

// City Tiers for Cost Estimation
const EXPENSIVE_CITIES = ['paris', 'london', 'new york', 'tokyo', 'zurich', 'singapore', 'dubai', 'san francisco', 'los angeles', 'sydney', 'reykjavik', 'oslo', 'geneva', 'copenhagen', 'tel aviv'];
const CHEAP_CITIES = ['bali', 'bangkok', 'hanoi', 'cairo', 'istanbul', 'mumbai', 'mexico city', 'buenos aires', 'krakow', 'budapest', 'prague', 'lisbon', 'athens', 'ho chi minh city', 'manila'];

export function getCityTier(city: string): 'cheap' | 'medium' | 'expensive' {
    const c = city.toLowerCase();
    if (EXPENSIVE_CITIES.some(ec => c.includes(ec))) return 'expensive';
    if (CHEAP_CITIES.some(cc => c.includes(cc))) return 'cheap';
    return 'medium';
}

// Flight Cost Estimation
export function estimateFlightCost(origin: string, destination: string, travelers: number): { min: number; max: number; avg: number } {
    // Simple heuristic: If origin and dest are likely on different continents
    // This is a rough approximation without a geo-database
    // We'll assume "Intercontinental" if the names suggest it or default to Intercontinental for safety if unknown
    // For now, let's use a simplified check based on string length/complexity or known hubs? 
    // No, let's just assume Intercontinental if we can't determine, to be safe with budget.
    // OR, we can try to detect if they are in the same region.

    // Let's use a "Continental" list for common pairs if possible, otherwise default to Intercontinental logic as requested.
    // Actually, the prompt gives ranges: $650-$1400 (Inter) vs $120-$450 (Cont).

    // Heuristic: If origin/dest are in same known region list?
    // Let's assume Intercontinental for now unless we can prove otherwise.
    // A better heuristic might be: If both are US cities? Both European?

    const isContinental = checkIsContinental(origin, destination);

    let minPerPerson = 650;
    let maxPerPerson = 1400;

    if (isContinental) {
        minPerPerson = 120;
        maxPerPerson = 450;
    }

    const totalMin = minPerPerson * travelers;
    const totalMax = maxPerPerson * travelers;

    return {
        min: totalMin,
        max: totalMax,
        avg: Math.round((totalMin + totalMax) / 2)
    };
}

function checkIsContinental(origin: string, dest: string): boolean {
    const o = origin.toLowerCase();
    const d = dest.toLowerCase();

    // US/Canada/Mexico
    const northAmerica = ['new york', 'los angeles', 'san francisco', 'chicago', 'miami', 'toronto', 'vancouver', 'mexico city', 'cancun', 'las vegas', 'orlando', 'seattle', 'boston', 'austin', 'denver', 'atlanta'];
    const isOriginNA = northAmerica.some(c => o.includes(c));
    const isDestNA = northAmerica.some(c => d.includes(c));
    if (isOriginNA && isDestNA) return true;

    // Europe
    const europe = ['london', 'paris', 'berlin', 'rome', 'madrid', 'barcelona', 'amsterdam', 'dublin', 'lisbon', 'prague', 'vienna', 'budapest', 'athens', 'zurich', 'geneva', 'oslo', 'stockholm', 'copenhagen', 'brussels', 'munich', 'frankfurt'];
    const isOriginEU = europe.some(c => o.includes(c));
    const isDestEU = europe.some(c => d.includes(c));
    if (isOriginEU && isDestEU) return true;

    // Asia
    const asia = ['tokyo', 'seoul', 'beijing', 'shanghai', 'bangkok', 'singapore', 'hanoi', 'bali', 'mumbai', 'delhi', 'dubai', 'hong kong', 'taipei', 'manila', 'kuala lumpur'];
    const isOriginAS = asia.some(c => o.includes(c));
    const isDestAS = asia.some(c => d.includes(c));
    if (isOriginAS && isDestAS) return true;

    return false;
}

// Hotel Cost Estimation
export function estimateHotelCost(city: string, nights: number, adults: number, kids: number): { min: number; max: number; avg: number } {
    const tier = getCityTier(city);
    const rooms = Math.ceil((adults + kids) / 2);

    let costPerNight = 150; // Medium default

    if (tier === 'expensive') costPerNight = 250;
    if (tier === 'cheap') costPerNight = 80;

    const totalMin = (costPerNight * 0.8) * nights * rooms;
    const totalMax = (costPerNight * 1.2) * nights * rooms;

    return {
        min: Math.round(totalMin),
        max: Math.round(totalMax),
        avg: Math.round((totalMin + totalMax) / 2)
    };
}

// Daily Expenses (Food + Activities)
export function estimateDailyExpenses(city: string, travelers: number, style: string): { food: number; activities: number } {
    const tier = getCityTier(city);

    let foodPerPerson = 50;
    let activityPerPerson = 30;

    if (tier === 'expensive') {
        foodPerPerson = 80;
        activityPerPerson = 50;
    } else if (tier === 'cheap') {
        foodPerPerson = 30;
        activityPerPerson = 20;
    }

    // Adjust for style
    if (style.includes('Luxury')) {
        foodPerPerson *= 1.5;
        activityPerPerson *= 1.5;
    } else if (style.includes('Adventure')) {
        activityPerPerson *= 1.5; // More activities
    } else if (style.includes('Food')) {
        foodPerPerson *= 1.5; // More food
    }

    return {
        food: Math.round(foodPerPerson * travelers),
        activities: Math.round(activityPerPerson * travelers)
    };
}
