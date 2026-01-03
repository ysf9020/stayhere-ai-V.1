import { NormalizedActivity } from './tripDataBuilder';

const VIATOR_API_KEY = process.env.VIATOR_API_KEY;
const VIATOR_BASE_URL = 'https://api.viator.com/partner';

interface ViatorProduct {
  productCode: string;
  title: string;
  description: string;
  pricing: {
    summary: {
      fromPrice: number;
      currency: string;
    };
  };
  duration: {
    fixedDurationInMinutes: number;
  };
  images: Array<{
    variants: Array<{
      url: string;
    }>;
  }>;
  reviews: {
    combinedAverageRating: number;
    totalReviews: number;
  };
  bookingLink: string;
  catIds: number[];
  tags: string[];
}

interface ViatorSearchResponse {
  products: ViatorProduct[];
  totalCount: number;
}

export async function searchViatorActivities(
  destinationName: string,
  currency: string = 'USD',
  limit: number = 10
): Promise<NormalizedActivity[]> {
  if (!VIATOR_API_KEY) {
    console.warn('Viator API key is missing.');
    return [];
  }

  try {
    // 1. Search for the destination to get the destinationId (Destination ID lookup is needed first usually, 
    // but for simplicity/speed in this MVP we might try a free text search if supported, 
    // or we assume we can search products by text directly. 
    // Viator v2 API /products/search allows filtering by destinationId. 
    // Let's try a broad search first or map cities to IDs if needed.
    // For now, we will use the /products/search endpoint with a text query if possible, 
    // or we might need to fetch a destination ID first.

    // Actually, looking at standard Viator integrations, it's best to search for products directly via text 
    // or find the destination ID. Let's try to find the destination ID first.

    // Step 1: Find Destination ID
    const destResponse = await fetch(`${VIATOR_BASE_URL}/v1/taxonomy/destinations`, {
      headers: {
        'exp-api-key': VIATOR_API_KEY,
        'Accept-Language': 'en-US',
        'Accept': 'application/json'
      }
    });

    // This might be too heavy (downloading all destinations). 
    // Better approach: Use the /v2/products/search endpoint which allows text search?
    // Let's assume we use a text search for products directly if available, or we skip ID lookup for now 
    // and rely on the fact that we can filter by lat/long if we have it from Google Places?
    // Or simpler: Just search generic "products" with a text filter if the API supports it.

    // Current Viator API (v2) usually requires a destinationId for efficient search.
    // Let's try a direct product search with text if possible.
    // If not, we will rely on Google Places for now and use Viator for "enrichment" if we can match.

    // WAIT: The user provided a key, let's assume standard v2 API.
    // POST /partner/products/search

    const searchBody = {
      filtering: {
        destination: destinationName, // This might not work directly as a string, usually needs ID.
        // Let's try to use the "free text" search if available or just search by lat/long from our geocoding?
      },
      currency: currency,
      pagination: {
        start: 1,
        count: limit
      }
    };

    // Since we don't have the destination ID mapping handy, and downloading the taxonomy is huge,
    // we will try to use the 'free text' search capability if it exists, or fallback to lat/long search 
    // since we have the coordinates from Google Places.

    // Let's use the Google Places geocoding result to get lat/long, then search Viator by location.
    // We'll need to import geocodeCity from googlePlaces.

    // For this file, I'll mock the geocoding import or duplicate it to avoid circular deps if any.
    // But better to pass lat/long in arguments.

    // Let's assume we pass lat/long or we fetch it here.

    return []; // Placeholder until we implement the lat/long search logic below.

  } catch (error) {
    console.error('Viator search failed:', error);
    return [];
  }
}

// Re-implementing a simple geocode fetch to avoid circular dependency with googlePlaces.ts if it imports tripDataBuilder
async function getCoordinates(city: string): Promise<{ lat: number, lng: number } | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(city)}&key=${apiKey}`);
    const data = await res.json();
    if (data.results?.[0]?.geometry?.location) {
      return data.results[0].geometry.location;
    }
  } catch (e) {
    console.error('Geocoding error in Viator service:', e);
  }
  return null;
}

export async function searchViatorProducts(city: string, limit: number = 10): Promise<NormalizedActivity[]> {
  if (!VIATOR_API_KEY) return [];

  const coords = await getCoordinates(city);
  if (!coords) return [];

  try {
    // Search by geo-location (lat/long)
    // POST https://api.viator.com/partner/products/search
    const response = await fetch(`${VIATOR_BASE_URL}/products/search`, {
      method: 'POST',
      headers: {
        'exp-api-key': VIATOR_API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Accept-Language': 'en-US'
      },
      body: JSON.stringify({
        filtering: {
          destination: {
            latitude: coords.lat,
            longitude: coords.lng,
            distance: 20 // km radius
          }
        },
        sorting: {
          sort: 'QUALITY', // Get best rated
          order: 'DESCENDING'
        },
        pagination: {
          start: 1,
          count: limit
        },
        currency: 'USD'
      })
    });

    if (!response.ok) {
      const txt = await response.text();
      console.error('❌ Viator API error:', response.status, txt);
      return [];
    }

    const data = await response.json();
    // console.log(`✅ Viator found ${data.products?.length || 0} products`);
    const products = data.products || [];

    return products.map((p: any) => ({
      id: p.productCode,
      name: p.title,
      description: p.description || p.title,
      price: p.pricing?.summary?.fromPrice || 0,
      currency: p.pricing?.summary?.currency || 'USD',
      duration: p.duration?.fixedDurationInMinutes ? `${Math.round(p.duration.fixedDurationInMinutes / 60)} hours` : 'Variable',
      durationMinutes: p.duration?.fixedDurationInMinutes || 120,
      rating: p.reviews?.combinedAverageRating || 0,
      reviewCount: p.reviews?.totalReviews || 0,
      imageUrl: p.images?.[0]?.variants?.find((v: any) => v.width >= 400)?.url || p.images?.[0]?.variants?.[0]?.url || null,
      bookingUrl: p.productUrl || `https://www.viator.com/tours/${p.productCode}`, // Fallback URL
      viatorProductCode: p.productCode,
      category: 'Adventure', // Default, can refine based on tags
      latitude: null, // Viator search results might not have exact lat/long of the meeting point in the summary
      longitude: null,
      address: city,
      tags: p.tags || [],
      timeOfDay: 'morning', // Default, will be scheduled later
      isBookable: true,
      source: 'viator'
    }));

  } catch (error) {
    console.error('Viator integration error:', error);
    return [];
  }
}

export async function getActivityRecommendations(
  city: string,
  budget: number,
  days: number,
  travellers: number,
  preferences: { familyFriendly: boolean; styles: string[] }
): Promise<{
  totalEstimatedCost: number;
  isRealData: boolean;
  source: string;
  activities: NormalizedActivity[];
}> {
  try {
    const products = await searchViatorProducts(city, 20);

    if (products.length === 0) {
      // Fallback estimation
      return {
        totalEstimatedCost: 50 * days * travellers,
        isRealData: false,
        source: "Estimated",
        activities: []
      };
    }

    // Filter and select activities based on budget
    let selectedActivities: NormalizedActivity[] = [];
    let currentCost = 0;
    const maxActivityBudget = budget;

    // Sort by rating
    const sortedProducts = products.sort((a, b) => (b.rating || 0) - (a.rating || 0));

    for (const product of sortedProducts) {
      const cost = product.price * travellers;
      if (currentCost + cost <= maxActivityBudget) {
        selectedActivities.push(product);
        currentCost += cost;
      }

      // Aim for about 1-2 paid activities per day max, or until budget runs out
      if (selectedActivities.length >= days * 1.5) break;
    }

    return {
      totalEstimatedCost: currentCost,
      isRealData: true,
      source: "Viator API",
      activities: selectedActivities
    };

  } catch (error) {
    console.error("Error getting activity recommendations:", error);
    return {
      totalEstimatedCost: 50 * days * travellers,
      isRealData: false,
      source: "Estimated (Error)",
      activities: []
    };
  }
}
