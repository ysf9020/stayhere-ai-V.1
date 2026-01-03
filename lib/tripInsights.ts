
export interface WeatherInfo {
    condition: string;
    temp: number;
    advice: string;
    icon: string;
}

export interface SafetyInfo {
    status: 'High Safety' | 'Moderate' | 'Exercise Caution';
    emergencyNumber: string;
    note: string;
}

export interface TripRating {
    score: number;
    comment: string;
}

// Mock historical weather data by month (0-11)
const WEATHER_PATTERNS: Record<string, { temp: number; condition: string }[]> = {
    'bangkok': [
        { temp: 27, condition: 'Dry & Cool' }, { temp: 28, condition: 'Dry & Sunny' }, { temp: 30, condition: 'Hot' },
        { temp: 31, condition: 'Very Hot' }, { temp: 30, condition: 'Rainy' }, { temp: 29, condition: 'Rainy' },
        { temp: 29, condition: 'Rainy' }, { temp: 29, condition: 'Rainy' }, { temp: 28, condition: 'Rainy' },
        { temp: 28, condition: 'Rainy' }, { temp: 27, condition: 'Cooler' }, { temp: 26, condition: 'Dry & Cool' }
    ],
    'tokyo': [
        { temp: 5, condition: 'Cold' }, { temp: 6, condition: 'Cold' }, { temp: 9, condition: 'Cool' },
        { temp: 14, condition: 'Mild' }, { temp: 19, condition: 'Pleasant' }, { temp: 22, condition: 'Rainy' },
        { temp: 26, condition: 'Hot' }, { temp: 27, condition: 'Hot' }, { temp: 23, condition: 'Mild' },
        { temp: 18, condition: 'Cool' }, { temp: 12, condition: 'Chilly' }, { temp: 8, condition: 'Cold' }
    ],
    'london': [
        { temp: 5, condition: 'Cold & Rainy' }, { temp: 6, condition: 'Cold' }, { temp: 8, condition: 'Chilly' },
        { temp: 11, condition: 'Mild' }, { temp: 14, condition: 'Mild' }, { temp: 17, condition: 'Pleasant' },
        { temp: 19, condition: 'Warm' }, { temp: 19, condition: 'Warm' }, { temp: 16, condition: 'Mild' },
        { temp: 13, condition: 'Cool' }, { temp: 9, condition: 'Chilly' }, { temp: 6, condition: 'Cold' }
    ],
    'paris': [
        { temp: 5, condition: 'Cold' }, { temp: 6, condition: 'Cold' }, { temp: 9, condition: 'Chilly' },
        { temp: 12, condition: 'Mild' }, { temp: 16, condition: 'Pleasant' }, { temp: 19, condition: 'Warm' },
        { temp: 21, condition: 'Warm' }, { temp: 21, condition: 'Warm' }, { temp: 17, condition: 'Mild' },
        { temp: 13, condition: 'Cool' }, { temp: 8, condition: 'Chilly' }, { temp: 6, condition: 'Cold' }
    ],
    'bali': [
        { temp: 27, condition: 'Rainy' }, { temp: 27, condition: 'Rainy' }, { temp: 27, condition: 'Rainy' },
        { temp: 27, condition: 'Dry' }, { temp: 27, condition: 'Dry' }, { temp: 26, condition: 'Dry' },
        { temp: 26, condition: 'Dry' }, { temp: 26, condition: 'Dry' }, { temp: 27, condition: 'Dry' },
        { temp: 27, condition: 'Humid' }, { temp: 27, condition: 'Rainy' }, { temp: 27, condition: 'Rainy' }
    ],
    'new york': [
        { temp: 2, condition: 'Freezing' }, { temp: 3, condition: 'Cold' }, { temp: 7, condition: 'Chilly' },
        { temp: 13, condition: 'Mild' }, { temp: 18, condition: 'Pleasant' }, { temp: 23, condition: 'Warm' },
        { temp: 26, condition: 'Hot' }, { temp: 25, condition: 'Hot' }, { temp: 21, condition: 'Pleasant' },
        { temp: 15, condition: 'Cool' }, { temp: 10, condition: 'Chilly' }, { temp: 4, condition: 'Cold' }
    ]
};

const SAFETY_DATA: Record<string, SafetyInfo> = {
    'bangkok': { status: 'High Safety', emergencyNumber: '191', note: 'Safe for tourists. Watch for tuk-tuk scams.' },
    'bali': { status: 'High Safety', emergencyNumber: '112', note: 'Very safe. Respect local customs.' },
    'tokyo': { status: 'High Safety', emergencyNumber: '110', note: 'Extremely safe. Low crime rate.' },
    'singapore': { status: 'High Safety', emergencyNumber: '999', note: 'One of the safest cities in the world.' },
    'paris': { status: 'Moderate', emergencyNumber: '112', note: 'Generally safe. Watch for pickpockets in tourist areas.' },
    'london': { status: 'Moderate', emergencyNumber: '999', note: 'Safe, but be aware of pickpockets on the tube.' },
    'rome': { status: 'Moderate', emergencyNumber: '112', note: 'Watch for pickpockets near landmarks.' },
    'barcelona': { status: 'Moderate', emergencyNumber: '112', note: 'Pickpocketing is common in tourist spots.' },
    'new york': { status: 'Moderate', emergencyNumber: '911', note: 'Safe in tourist areas. Stay alert at night.' },
};

export function getWeatherForecast(city: string, dateStr?: string | null): WeatherInfo {
    const cityLower = city.toLowerCase();
    const date = dateStr ? new Date(dateStr) : new Date();
    const month = date.getMonth(); // 0-11

    // Default to generic if city not found
    let data = { temp: 20, condition: 'Mild' };

    // Simple partial match
    for (const [key, val] of Object.entries(WEATHER_PATTERNS)) {
        if (cityLower.includes(key)) {
            data = val[month];
            break;
        }
    }

    let icon = '🌤️';
    let advice = 'Pack comfortable clothes.';

    if (data.condition.toLowerCase().includes('rain')) {
        icon = '🌧️';
        advice = 'Pack a rain jacket and umbrella.';
    } else if (data.condition.toLowerCase().includes('hot')) {
        icon = '☀️';
        advice = 'Pack light, breathable clothes and sunscreen.';
    } else if (data.condition.toLowerCase().includes('cold') || data.condition.toLowerCase().includes('freezing')) {
        icon = '❄️';
        advice = 'Pack warm layers, a coat, and gloves.';
    } else if (data.condition.toLowerCase().includes('cool') || data.condition.toLowerCase().includes('chilly')) {
        icon = '⛅';
        advice = 'Pack a light jacket or sweater.';
    }

    return {
        condition: data.condition,
        temp: data.temp,
        advice: `Expect ~${data.temp}°C. ${advice}`,
        icon
    };
}

export function getSafetyInfo(city: string): SafetyInfo {
    const cityLower = city.toLowerCase();

    for (const [key, val] of Object.entries(SAFETY_DATA)) {
        if (cityLower.includes(key)) {
            return val;
        }
    }

    // Default
    return {
        status: 'High Safety',
        emergencyNumber: '112', // Standard international
        note: 'Exercise normal precautions.'
    };
}

export function calculateTripRating(budget: number, city: string): TripRating {
    // Simple heuristic: 
    // Expensive cities: London, New York, Paris, Tokyo, Singapore, Zurich
    // Cheap cities: Bangkok, Bali, Hanoi, etc.

    const expensiveCities = ['london', 'new york', 'paris', 'tokyo', 'singapore', 'zurich', 'san francisco', 'dubai'];
    const cityLower = city.toLowerCase();
    const isExpensive = expensiveCities.some(c => cityLower.includes(c));

    let score = 8.5;
    let comment = `Great budget for ${city}!`;

    if (isExpensive) {
        if (budget < 2500) {
            score = 7.2;
            comment = "Tight budget, but doable.";
        } else if (budget > 5000) {
            score = 9.5;
            comment = "Luxury budget! Enjoy the best.";
        } else {
            score = 8.8;
            comment = "Solid budget for a good trip.";
        }
    } else {
        // Cheaper destination
        if (budget < 1500) {
            score = 7.8;
            comment = "Good budget for essentials.";
        } else if (budget > 3000) {
            score = 9.8;
            comment = "You can live like a king!";
        } else {
            score = 9.0;
            comment = "Excellent budget for this city.";
        }
    }

    return { score, comment };
}
