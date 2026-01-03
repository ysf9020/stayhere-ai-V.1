/**
 * OpenAI Client
 * AI-powered insights generation.
 */

import OpenAI from 'openai';
import { getEnv, hasApiKey } from '../../config/env';

let client: OpenAI | null = null;

/**
 * Get the OpenAI client instance (lazy initialization).
 */
function getClient(): OpenAI | null {
    if (!hasApiKey('openai')) {
        return null;
    }

    if (!client) {
        const env = getEnv();
        client = new OpenAI({
            apiKey: env.OPENAI_API_KEY,
            baseURL: env.OPENAI_BASE_URL,
        });
    }

    return client;
}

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

/**
 * Generate trip insights using OpenAI.
 */
export async function generateInsights(
    destination: string,
    styles: string[]
): Promise<TripInsights | null> {
    const openai = getClient();

    if (!openai) {
        console.warn("OpenAI not configured, skipping insights generation");
        return null;
    }

    try {
        const prompt = `You are a travel expert. Generate detailed travel insights for ${destination} for a traveler interested in: ${styles.join(", ")}.

Return a JSON object with this structure:
{
  "safety": {
    "overallSafetyRating": "very_safe" | "safe" | "moderate" | "caution",
    "areasToAvoid": ["area1", "area2"],
    "safeAreas": ["area1", "area2"],
    "dontWorryAbout": ["common worry that's unfounded"],
    "emergencyNumbers": { "police": "number", "ambulance": "number" },
    "safetyTips": ["tip1", "tip2"]
  },
  "travelWindow": {
    "bestMonths": ["Month1", "Month2"],
    "avoidMonths": ["Month1"],
    "peakSeason": { "months": "Jun-Aug", "priceLevel": "expensive" },
    "lowSeason": { "months": "Nov-Feb", "priceLevel": "cheap" },
    "currentTiming": "great" | "good" | "okay" | "not_ideal",
    "pricingNote": "Brief note about prices"
  },
  "tripConfidence": {
    "tripRating": 8,
    "confidenceScore": 85,
    "strengths": ["strength1", "strength2"],
    "risks": ["risk1"],
    "mitigationTips": ["tip1"],
    "betterAlternatives": []
  },
  "weatherAdvisory": {
    "expectedConditions": "Description",
    "packingTips": ["tip1", "tip2"],
    "weatherWarnings": [],
    "bestTimeOfDay": "Morning for sightseeing"
  },
  "neighborhoodGuide": {
    "busyAreas": [{ "name": "Name", "description": "Desc", "bestFor": "For" }],
    "calmAreas": [{ "name": "Name", "description": "Desc", "bestFor": "For" }],
    "stayRecommendation": "Recommendation",
    "avoidStaying": ["area1"]
  }
}`;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" },
            max_tokens: 2000,
        });

        const content = completion.choices[0]?.message?.content;
        if (!content) {
            return null;
        }

        const parsed = JSON.parse(content);

        // Ensure all required fields exist with defaults
        return {
            safety: {
                overallSafetyRating: parsed.safety?.overallSafetyRating || "safe",
                areasToAvoid: parsed.safety?.areasToAvoid || [],
                safeAreas: parsed.safety?.safeAreas || [],
                dontWorryAbout: parsed.safety?.dontWorryAbout || [],
                emergencyNumbers: parsed.safety?.emergencyNumbers || { police: "911", ambulance: "911" },
                safetyTips: parsed.safety?.safetyTips || [],
            },
            travelWindow: {
                bestMonths: parsed.travelWindow?.bestMonths || [],
                avoidMonths: parsed.travelWindow?.avoidMonths || [],
                peakSeason: parsed.travelWindow?.peakSeason || { months: "", priceLevel: "moderate" },
                lowSeason: parsed.travelWindow?.lowSeason || { months: "", priceLevel: "cheap" },
                currentTiming: parsed.travelWindow?.currentTiming || "good",
                pricingNote: parsed.travelWindow?.pricingNote || "",
            },
            tripConfidence: {
                tripRating: parsed.tripConfidence?.tripRating || 7,
                confidenceScore: parsed.tripConfidence?.confidenceScore || 70,
                strengths: parsed.tripConfidence?.strengths || [],
                risks: parsed.tripConfidence?.risks || [],
                mitigationTips: parsed.tripConfidence?.mitigationTips || [],
                betterAlternatives: parsed.tripConfidence?.betterAlternatives || [],
            },
            weatherAdvisory: {
                expectedConditions: parsed.weatherAdvisory?.expectedConditions || "",
                packingTips: parsed.weatherAdvisory?.packingTips || [],
                weatherWarnings: parsed.weatherAdvisory?.weatherWarnings || [],
                bestTimeOfDay: parsed.weatherAdvisory?.bestTimeOfDay || "",
            },
            neighborhoodGuide: {
                busyAreas: parsed.neighborhoodGuide?.busyAreas || [],
                calmAreas: parsed.neighborhoodGuide?.calmAreas || [],
                stayRecommendation: parsed.neighborhoodGuide?.stayRecommendation || "",
                avoidStaying: parsed.neighborhoodGuide?.avoidStaying || [],
            },
        };
    } catch (error) {
        console.error("OpenAI insights generation error:", error);
        return null;
    }
}
