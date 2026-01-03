interface PlaceResult {
  id: string;
  displayName: {
    text: string;
    languageCode: string;
  };
  formattedAddress: string;
  location: {
    latitude: number;
    longitude: number;
  };
  rating?: number;
  userRatingCount?: number;
  priceLevel?: string;
  types?: string[];
  primaryType?: string;
  regularOpeningHours?: {
    openNow?: boolean;
    weekdayDescriptions?: string[];
  };
  photos?: Array<{
    name: string;
    widthPx: number;
    heightPx: number;
  }>;
  reviews?: Array<{
    rating: number;
    text: {
      text: string;
    };
    authorAttribution: {
      displayName: string;
    };
  }>;
  websiteUri?: string;
  googleMapsUri?: string;
  editorialSummary?: {
    text: string;
  };
}

export interface StylePlace {
  id: string;
  placeId: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  rating: number;
  reviewCount: number;
  types: string[];
  primaryType: string;
  description: string;
  googleMapsUrl: string;
  photoUrl: string | null;
  priceLevel: string | null;
  travelStyle: string;
  estimatedDuration: string;
  estimatedCost: number;
}

export interface StylePlacesResult {
  places: StylePlace[];
  travelStyle: string;
  isRealData: boolean;
  source: string;
}

const STYLE_TO_PLACES_CONFIG: Record<string, {
  searchQueries: string[];
  includedTypes: string[];
  estimatedDuration: string;
  estimatedCost: number;
}> = {
  Culture: {
    searchQueries: ["museums", "historical landmarks", "art galleries", "cultural sites", "heritage sites"],
    includedTypes: ["museum", "art_gallery", "historical_landmark", "church", "hindu_temple", "mosque", "synagogue", "cultural_center"],
    estimatedDuration: "2-3 hours",
    estimatedCost: 15,
  },
  Nature: {
    searchQueries: ["parks", "gardens", "nature reserves", "scenic viewpoints", "beaches"],
    includedTypes: ["park", "national_park", "hiking_area", "beach", "botanical_garden", "zoo", "aquarium"],
    estimatedDuration: "2-4 hours",
    estimatedCost: 10,
  },
  Food: {
    searchQueries: ["best restaurants", "local food markets", "street food", "food tours"],
    includedTypes: ["restaurant", "cafe", "bakery", "food_market"],
    estimatedDuration: "1-2 hours",
    estimatedCost: 25,
  },
  Shopping: {
    searchQueries: ["shopping malls", "local markets", "boutique shops", "artisan shops"],
    includedTypes: ["shopping_mall", "market", "clothing_store", "gift_shop", "jewelry_store"],
    estimatedDuration: "2-3 hours",
    estimatedCost: 50,
  },
  Adventure: {
    searchQueries: ["adventure activities", "outdoor sports", "theme parks", "adventure tours"],
    includedTypes: ["amusement_park", "tourist_attraction", "sports_complex", "ski_resort", "golf_course"],
    estimatedDuration: "3-5 hours",
    estimatedCost: 40,
  },
  Nightlife: {
    searchQueries: ["nightclubs", "rooftop bars", "live music venues", "evening entertainment"],
    includedTypes: ["night_club", "bar", "casino", "performing_arts_theater", "movie_theater"],
    estimatedDuration: "3-4 hours",
    estimatedCost: 35,
  },
  Mixed: {
    searchQueries: ["top attractions", "popular tourist spots", "must-see landmarks", "best things to do"],
    includedTypes: ["museum", "park", "tourist_attraction", "restaurant", "historical_landmark", "shopping_mall"],
    estimatedDuration: "2-3 hours",
    estimatedCost: 20,
  },
};

interface RestaurantSearchResult {
  success: boolean;
  restaurants: Array<{
    id: string;
    placeId: string;
    name: string;
    address: string;
    rating: number;
    reviewCount: number;
    priceLevel: string;
    cuisine: string;
    description: string;
    isOpen: boolean | null;
    googleMapsUrl: string;
    photoUrl: string | null;
    latitude: number;
    longitude: number;
  }>;
  error?: string;
}

interface GeocodingResult {
  latitude: number;
  longitude: number;
  formattedAddress: string;
}

const GOOGLE_PLACES_BASE_URL = "https://places.googleapis.com/v1/places";

function getGooglePlacesHeaders(): HeadersInit {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;

  if (!apiKey) {
    throw new Error("Google Places API key not configured");
  }

  return {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": apiKey,
    "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.priceLevel,places.types,places.primaryType,places.regularOpeningHours,places.photos,places.websiteUri,places.googleMapsUri,places.editorialSummary",
  };
}

/**
 * Clean city name by removing airport codes like (new), (bkk), etc.
 */
function cleanCityNameForPlaces(cityName: string): string {
  if (!cityName) return "";
  return cityName.replace(/\s*\([a-zA-Z]{2,4}\)\s*$/i, "").trim();
}

export async function geocodeCity(cityName: string): Promise<GeocodingResult | null> {
  try {
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;

    if (!apiKey) {
      throw new Error("Google Places API key not configured");
    }

    // Clean city name before geocoding (removes airport codes like "(new)")
    const cleanedCity = cleanCityNameForPlaces(cityName);

    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(cleanedCity)}&key=${apiKey}`
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Geocoding failed:", errorText);
      return null;
    }

    const data = await response.json();
    // console.log("Geocoding API response:", JSON.stringify(data, null, 2));

    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      return {
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng,
        formattedAddress: result.formatted_address,
      };
    }

    return null;
  } catch (error) {
    console.error("Error geocoding city:", error);
    return null;
  }
}

export async function searchRestaurants(
  cityName: string,
  options: {
    cuisine?: string;
    priceLevel?: "PRICE_LEVEL_FREE" | "PRICE_LEVEL_INEXPENSIVE" | "PRICE_LEVEL_MODERATE" | "PRICE_LEVEL_EXPENSIVE" | "PRICE_LEVEL_VERY_EXPENSIVE";
    dietary?: {
      halal?: boolean;
      vegan?: boolean;
      vegetarian?: boolean;
    };
    limit?: number;
  } = {}
): Promise<RestaurantSearchResult> {
  try {
    const location = await geocodeCity(cityName);

    if (!location) {
      return getEstimatedRestaurants(cityName, options);
    }

    let textQuery = options.cuisine ? `${options.cuisine} restaurants in ${cityName}` : `best restaurants in ${cityName}`;

    if (options.dietary?.halal) {
      textQuery = `halal restaurants in ${cityName}`;
    } else if (options.dietary?.vegan) {
      textQuery = `vegan restaurants in ${cityName}`;
    } else if (options.dietary?.vegetarian) {
      textQuery = `vegetarian restaurants in ${cityName}`;
    }

    const searchBody: any = {
      textQuery,
      locationBias: {
        circle: {
          center: {
            latitude: location.latitude,
            longitude: location.longitude,
          },
          radius: 10000,
        },
      },
      maxResultCount: options.limit || 10,
      minRating: 4.0, // Force high quality restaurants
    };

    if (options.priceLevel) {
      searchBody.priceLevels = [options.priceLevel];
    }

    const response = await fetch(
      `${GOOGLE_PLACES_BASE_URL}:searchText`,
      {
        method: "POST",
        headers: getGooglePlacesHeaders(),
        body: JSON.stringify(searchBody),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Restaurant search failed:", errorText);
      return getEstimatedRestaurants(cityName, options);
    }

    const data = await response.json();
    const places: PlaceResult[] = data.places || [];

    const restaurants = places.map((place) => {
      let photoUrl: string | null = null;
      if (place.photos && place.photos.length > 0) {
        const photoName = place.photos[0].name;
        const apiKey = process.env.GOOGLE_PLACES_API_KEY;
        photoUrl = `https://places.googleapis.com/v1/${photoName}/media?maxHeightPx=400&key=${apiKey}`;
      }

      const priceMap: Record<string, string> = {
        PRICE_LEVEL_FREE: "$",
        PRICE_LEVEL_INEXPENSIVE: "$",
        PRICE_LEVEL_MODERATE: "$$",
        PRICE_LEVEL_EXPENSIVE: "$$$",
        PRICE_LEVEL_VERY_EXPENSIVE: "$$$$",
      };

      const cuisineType = place.primaryType?.replace(/_/g, " ").replace("restaurant", "").trim() || "International";

      return {
        id: place.id,
        placeId: place.id,
        name: place.displayName?.text || "Unknown Restaurant",
        address: place.formattedAddress || "",
        rating: place.rating || 0,
        reviewCount: place.userRatingCount || 0,
        priceLevel: priceMap[place.priceLevel || "PRICE_LEVEL_MODERATE"] || "$$",
        cuisine: cuisineType.charAt(0).toUpperCase() + cuisineType.slice(1),
        description: place.editorialSummary?.text || `Popular ${cuisineType} restaurant in ${cityName}`,
        isOpen: place.regularOpeningHours?.openNow ?? null,
        googleMapsUrl: place.googleMapsUri || `https://www.google.com/maps/place/?q=place_id:${place.id}`,
        photoUrl,
        latitude: place.location?.latitude || 0,
        longitude: place.location?.longitude || 0,
      };
    });

    return {
      success: true,
      restaurants,
    };
  } catch (error) {
    console.error("Error searching restaurants:", error);
    return getEstimatedRestaurants(cityName, options);
  }
}

function getEstimatedRestaurants(
  cityName: string,
  options: {
    dietary?: {
      halal?: boolean;
      vegan?: boolean;
      vegetarian?: boolean;
    };
    limit?: number;
  } = {}
): RestaurantSearchResult {
  const cityLower = cityName.toLowerCase();

  const cityRestaurants: Record<string, Array<{
    name: string;
    cuisine: string;
    priceLevel: string;
    rating: number;
    description: string;
  }>> = {
    paris: [
      { name: "Le Comptoir du Panthéon", cuisine: "French", priceLevel: "$$", rating: 4.5, description: "Classic French bistro with terrace views" },
      { name: "L'As du Fallafel", cuisine: "Middle Eastern", priceLevel: "$", rating: 4.7, description: "Famous falafel spot in Le Marais" },
      { name: "Chez Janou", cuisine: "Provençal", priceLevel: "$$", rating: 4.4, description: "Charming restaurant known for chocolate mousse" },
      { name: "Bouillon Chartier", cuisine: "French", priceLevel: "$", rating: 4.3, description: "Historic Parisian brasserie since 1896" },
    ],
    london: [
      { name: "Dishoom", cuisine: "Indian", priceLevel: "$$", rating: 4.6, description: "Bombay-style café with amazing breakfast" },
      { name: "Padella", cuisine: "Italian", priceLevel: "$$", rating: 4.5, description: "Fresh handmade pasta in Borough Market" },
      { name: "Bao", cuisine: "Taiwanese", priceLevel: "$$", rating: 4.4, description: "Trendy spot for fluffy bao buns" },
      { name: "The Ivy", cuisine: "British", priceLevel: "$$$", rating: 4.3, description: "Iconic British fine dining" },
    ],
    tokyo: [
      { name: "Ichiran Ramen", cuisine: "Japanese", priceLevel: "$", rating: 4.6, description: "Famous for tonkotsu ramen" },
      { name: "Tsukiji Sushidai", cuisine: "Japanese", priceLevel: "$$$", rating: 4.8, description: "Premium sushi near the fish market" },
      { name: "Gonpachi", cuisine: "Japanese", priceLevel: "$$", rating: 4.4, description: "Traditional izakaya, Kill Bill inspiration" },
      { name: "Afuri", cuisine: "Japanese", priceLevel: "$", rating: 4.5, description: "Light yuzu shio ramen" },
    ],
    dubai: [
      { name: "Al Mallah", cuisine: "Lebanese", priceLevel: "$", rating: 4.5, description: "Authentic Lebanese street food" },
      { name: "Ravi Restaurant", cuisine: "Pakistani", priceLevel: "$", rating: 4.4, description: "Famous for curries since 1978" },
      { name: "Pierchic", cuisine: "Seafood", priceLevel: "$$$$", rating: 4.6, description: "Stunning overwater dining" },
      { name: "Arabian Tea House", cuisine: "Emirati", priceLevel: "$$", rating: 4.5, description: "Traditional Emirati cuisine in Al Fahidi" },
    ],
  };

  let defaultRestaurants = [
    { name: `${cityName} Local Kitchen`, cuisine: "Local", priceLevel: "$$", rating: 4.4, description: `Popular local restaurant in ${cityName}` },
    { name: `Café Central ${cityName}`, cuisine: "Café", priceLevel: "$", rating: 4.3, description: "Cozy café with local specialties" },
    { name: `${cityName} Fine Dining`, cuisine: "International", priceLevel: "$$$", rating: 4.5, description: "Upscale dining experience" },
    { name: `Street Food Market ${cityName}`, cuisine: "Street Food", priceLevel: "$", rating: 4.2, description: "Variety of local street food vendors" },
  ];

  if (options.dietary?.halal) {
    defaultRestaurants = [
      { name: `Halal Kitchen ${cityName}`, cuisine: "Halal", priceLevel: "$$", rating: 4.5, description: "Certified halal restaurant" },
      { name: `${cityName} Halal Grill`, cuisine: "Middle Eastern", priceLevel: "$$", rating: 4.4, description: "Grilled halal meats and kebabs" },
      { name: "Al-Noor Restaurant", cuisine: "Halal Indian", priceLevel: "$$", rating: 4.3, description: "Halal Indian cuisine" },
    ];
  } else if (options.dietary?.vegan) {
    defaultRestaurants = [
      { name: `Green Kitchen ${cityName}`, cuisine: "Vegan", priceLevel: "$$", rating: 4.6, description: "100% plant-based restaurant" },
      { name: `Veggie Haven ${cityName}`, cuisine: "Vegan", priceLevel: "$$", rating: 4.5, description: "Creative vegan dishes" },
      { name: "Plant Base Café", cuisine: "Vegan", priceLevel: "$", rating: 4.4, description: "Casual vegan café" },
    ];
  }

  const restaurants = cityRestaurants[cityLower] || defaultRestaurants;
  const limit = options.limit || 10;

  const mappedRestaurants = restaurants.slice(0, limit).map((r, index) => {
    const id = `est-${cityLower}-rest-${index}`;
    return {
      id,
      placeId: id,
      name: r.name,
      address: `${cityName} City Center`,
      rating: r.rating,
      reviewCount: Math.floor(Math.random() * 1000) + 200,
      priceLevel: r.priceLevel,
      cuisine: r.cuisine,
      description: r.description,
      isOpen: null as boolean | null,
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.name + " " + cityName)}`,
      photoUrl: null as string | null,
      latitude: 0,
      longitude: 0,
    };
  });

  return {
    success: true,
    restaurants: mappedRestaurants,
  };
}

export async function getRestaurantRecommendations(
  cityName: string,
  budget: number,
  days: number,
  travellers: number,
  options: {
    halal?: boolean;
    vegan?: boolean;
    vegetarian?: boolean;
  } = {}
): Promise<{
  restaurants: RestaurantSearchResult["restaurants"];
  estimatedDailyCost: number;
  totalEstimatedCost: number;
  isRealData: boolean;
}> {
  const dailyFoodBudget = Math.round(budget / days / travellers);

  let priceLevel: "PRICE_LEVEL_INEXPENSIVE" | "PRICE_LEVEL_MODERATE" | "PRICE_LEVEL_EXPENSIVE" | undefined;
  if (dailyFoodBudget < 30) {
    priceLevel = "PRICE_LEVEL_INEXPENSIVE";
  } else if (dailyFoodBudget < 60) {
    priceLevel = "PRICE_LEVEL_MODERATE";
  } else {
    priceLevel = "PRICE_LEVEL_EXPENSIVE";
  }

  const result = await searchRestaurants(cityName, {
    priceLevel,
    dietary: {
      halal: options.halal,
      vegan: options.vegan,
      vegetarian: options.vegetarian,
    },
    limit: days * 3,
  });

  const priceLevelCosts: Record<string, number> = {
    "$": 15,
    "$$": 30,
    "$$$": 50,
    "$$$$": 100,
  };

  const estimatedDailyCost = result.restaurants.reduce((sum, r) => {
    return sum + (priceLevelCosts[r.priceLevel] || 30);
  }, 0) / (result.restaurants.length || 1);

  return {
    restaurants: result.restaurants,
    estimatedDailyCost: Math.round(estimatedDailyCost),
    totalEstimatedCost: Math.round(estimatedDailyCost * days * travellers),
    isRealData: result.success && result.restaurants.length > 0,
  };
}

export function generateGoogleMapsUrl(placeName: string, cityName: string): string {
  const query = `${placeName}, ${cityName}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function generateGoogleMapsEmbedUrl(latitude: number, longitude: number, placeName: string): string {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY || '';
  if (latitude && longitude && latitude !== 0 && longitude !== 0) {
    return `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${latitude},${longitude}&zoom=15`;
  }
  return `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(placeName)}&zoom=15`;
}

export async function searchPlacesByStyle(
  cityName: string,
  travelStyle: string,
  limit: number = 10
): Promise<StylePlacesResult> {
  const config = STYLE_TO_PLACES_CONFIG[travelStyle];

  if (!config) {
    // console.log(`[GooglePlaces] Unknown travel style: ${travelStyle}`);
    return {
      places: [],
      travelStyle,
      isRealData: false,
      source: 'Google Places API',
    };
  }

  try {
    const location = await geocodeCity(cityName);

    const searchQuery = `best ${config.searchQueries[0]} in ${cityName}`;

    const searchBody: any = {
      textQuery: searchQuery,
      maxResultCount: limit,
      minRating: 4.0, // Force high quality
    };

    if (location) {
      searchBody.locationBias = {
        circle: {
          center: {
            latitude: location.latitude,
            longitude: location.longitude,
          },
          radius: 15000,
        },
      };
    }

    const response = await fetch(
      `${GOOGLE_PLACES_BASE_URL}:searchText`,
      {
        method: "POST",
        headers: getGooglePlacesHeaders(),
        body: JSON.stringify(searchBody),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[GooglePlaces] Search failed for ${travelStyle}:`, errorText);
      return {
        places: [],
        travelStyle,
        isRealData: false,
        source: 'Google Places API',
      };
    }

    const data = await response.json();
    const results: PlaceResult[] = data.places || [];

    const places: StylePlace[] = results.map((place) => {
      let photoUrl: string | null = null;
      if (place.photos && place.photos.length > 0) {
        const photoName = place.photos[0].name;
        const apiKey = process.env.GOOGLE_PLACES_API_KEY;
        photoUrl = `https://places.googleapis.com/v1/${photoName}/media?maxHeightPx=400&key=${apiKey}`;
      }

      const priceMap: Record<string, string> = {
        PRICE_LEVEL_FREE: "Free",
        PRICE_LEVEL_INEXPENSIVE: "$",
        PRICE_LEVEL_MODERATE: "$$",
        PRICE_LEVEL_EXPENSIVE: "$$$",
        PRICE_LEVEL_VERY_EXPENSIVE: "$$$$",
      };

      const primaryType = place.primaryType?.replace(/_/g, " ") || travelStyle;

      return {
        id: place.id,
        placeId: place.id,
        name: place.displayName?.text || "Unknown Place",
        address: place.formattedAddress || cityName,
        latitude: place.location?.latitude || 0,
        longitude: place.location?.longitude || 0,
        rating: place.rating || 0,
        reviewCount: place.userRatingCount || 0,
        types: place.types || [],
        primaryType: primaryType.charAt(0).toUpperCase() + primaryType.slice(1),
        description: place.editorialSummary?.text || `Popular ${travelStyle.toLowerCase()} destination in ${cityName}`,
        googleMapsUrl: place.googleMapsUri || `https://www.google.com/maps/place/?q=place_id:${place.id}`,
        photoUrl,
        priceLevel: place.priceLevel ? priceMap[place.priceLevel] : null,
        travelStyle,
        estimatedDuration: config.estimatedDuration,
        estimatedCost: config.estimatedCost,
      };
    });

    // console.log(`[GooglePlaces] Found ${places.length} ${travelStyle} places in ${cityName}`);

    return {
      places,
      travelStyle,
      isRealData: places.length > 0,
      source: 'Google Places API',
    };
  } catch (error) {
    console.error(`[GooglePlaces] Error searching ${travelStyle} places:`, error);
    return {
      places: [],
      travelStyle,
      isRealData: false,
      source: 'Google Places API',
    };
  }
}

export async function searchPlacesForAllStyles(
  cityName: string,
  travelStyles: string[],
  limitPerStyle: number = 5
): Promise<{
  allPlaces: StylePlace[];
  byStyle: Record<string, StylePlace[]>;
  isRealData: boolean;
}> {
  if (travelStyles.length === 0) {
    travelStyles = ['Culture', 'Food'];
  }

  const results = await Promise.all(
    travelStyles.map(style => searchPlacesByStyle(cityName, style, limitPerStyle))
  );

  const byStyle: Record<string, StylePlace[]> = {};
  const allPlaces: StylePlace[] = [];
  let hasRealData = false;

  for (const result of results) {
    byStyle[result.travelStyle] = result.places;
    allPlaces.push(...result.places);
    if (result.isRealData) {
      hasRealData = true;
    }
  }

  // console.log(`[GooglePlaces] Total places found for ${travelStyles.join(', ')}: ${allPlaces.length}`);

  return {
    allPlaces,
    byStyle,
    isRealData: hasRealData,
  };
}

export interface HotelSearchResult {
  success: boolean;
  hotels: Array<{
    id: string;
    placeId: string;
    name: string;
    address: string;
    rating: number;
    reviewCount: number;
    priceLevel: string;
    description: string;
    googleMapsUrl: string;
    photoUrl: string | null;
    latitude: number;
    longitude: number;
  }>;
}

export async function searchHotels(
  cityName: string,
  budgetPerNight: number,
  limit: number = 5,
  styles: string[] = []
): Promise<HotelSearchResult> {
  try {
    const location = await geocodeCity(cityName);

    if (!location) {
      return { success: false, hotels: [] };
    }

    // Determine price level based on budget
    let priceLevel = "PRICE_LEVEL_MODERATE";
    if (budgetPerNight < 80) priceLevel = "PRICE_LEVEL_INEXPENSIVE";
    else if (budgetPerNight > 250) priceLevel = "PRICE_LEVEL_EXPENSIVE";
    else if (budgetPerNight > 500) priceLevel = "PRICE_LEVEL_VERY_EXPENSIVE";

    // Incorporate style into the query
    const styleQuery = styles.length > 0 ? styles.join(" ") + " " : "";
    const textQuery = `best ${styleQuery}hotels in ${cityName}`;

    const searchBody: any = {
      textQuery,
      locationBias: {
        circle: {
          center: {
            latitude: location.latitude,
            longitude: location.longitude,
          },
          radius: 10000,
        },
      },
      maxResultCount: 10, // Fetch more to sort by best rating
      priceLevels: [priceLevel],
      includedType: "hotel",
      minRating: 4.0, // Force high quality hotels
    };

    const response = await fetch(
      `${GOOGLE_PLACES_BASE_URL}:searchText`,
      {
        method: "POST",
        headers: getGooglePlacesHeaders(),
        body: JSON.stringify(searchBody),
      }
    );

    if (!response.ok) {
      console.error("Hotel search failed:", await response.text());
      return { success: false, hotels: [] };
    }

    const data = await response.json();
    const places: PlaceResult[] = data.places || [];

    const hotels = places.map((place) => {
      let photoUrl: string | null = null;
      if (place.photos && place.photos.length > 0) {
        const photoName = place.photos[0].name;
        const apiKey = process.env.GOOGLE_PLACES_API_KEY;
        photoUrl = `https://places.googleapis.com/v1/${photoName}/media?maxHeightPx=400&key=${apiKey}`;
      }

      const priceMap: Record<string, string> = {
        PRICE_LEVEL_FREE: "$",
        PRICE_LEVEL_INEXPENSIVE: "$",
        PRICE_LEVEL_MODERATE: "$$",
        PRICE_LEVEL_EXPENSIVE: "$$$",
        PRICE_LEVEL_VERY_EXPENSIVE: "$$$$",
      };

      return {
        id: place.id,
        placeId: place.id,
        name: place.displayName?.text || "Unknown Hotel",
        address: place.formattedAddress || "",
        rating: place.rating || 0,
        reviewCount: place.userRatingCount || 0,
        priceLevel: priceMap[place.priceLevel || "PRICE_LEVEL_MODERATE"] || "$$",
        description: place.editorialSummary?.text || `Hotel in ${cityName}`,
        googleMapsUrl: place.googleMapsUri || `https://www.google.com/maps/place/?q=place_id:${place.id}`,
        photoUrl,
        latitude: place.location?.latitude || 0,
        longitude: place.location?.longitude || 0,
      };
    });

    // Sort by Rating (desc) then Review Count (desc) to find the "Best Deal"
    hotels.sort((a, b) => {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.reviewCount - a.reviewCount;
    });

    return {
      success: true,
      hotels,
    };
  } catch (error) {
    console.error("Error searching hotels:", error);
    return { success: false, hotels: [] };
  }
}
