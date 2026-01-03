/**
 * Generate Trip API v2 - Thin Handler
 * 
 * This is a refactored version that uses the TripService.
 * The old handler at /api/generate-trip remains for backward compatibility.
 * 
 * Once validated, this will replace the old handler.
 */

import type { NextApiRequest, NextApiResponse } from "next";
import { verifyAuth } from "../../lib/auth";
import { getUserSubscriptionStatus, incrementFreeTripsUsed, getGuestTripCount, recordGuestTrip, FREE_TRIP_LIMIT } from "../../lib/subscription";
import { withRateLimit } from "../../lib/rateLimit";
import { generateTrip } from "../../domain/trip/TripService";
import type { TripRequest } from "../../domain/trip/types";

// ==================== VALIDATION ====================

interface ValidationResult {
    valid: boolean;
    error?: string;
    data?: TripRequest;
}

function validateInputs(body: any): ValidationResult {
    if (!body.fromCity || typeof body.fromCity !== "string") return { valid: false, error: "Missing fromCity" };
    if (!body.toCity || typeof body.toCity !== "string") return { valid: false, error: "Missing toCity" };
    if (body.fromCity.length > 100) return { valid: false, error: "City name too long" };
    if (body.toCity.length > 100) return { valid: false, error: "City name too long" };
    if (body.styles && body.styles.length > 10) return { valid: false, error: "Too many styles selected" };

    const budget = Number(body.budget) || 0;
    if (budget < 0 || budget > 1000000) return { valid: false, error: "Invalid budget value" };

    const sanitize = (s: string) => s.trim().slice(0, 100);

    return {
        valid: true,
        data: {
            fromCity: sanitize(body.fromCity),
            toCity: sanitize(body.toCity),
            startDate: body.startDate || null,
            endDate: body.endDate || null,
            budget,
            adults: Math.min(Math.max(Number(body.adults) || 1, 1), 20),
            kids: Math.min(Math.max(Number(body.kids) || 0, 0), 20),
            styles: Array.isArray(body.styles) ? body.styles.slice(0, 10) : [],
            muslimFriendly: Boolean(body.muslimFriendly),
            veganFriendly: Boolean(body.veganFriendly),
            noAlcohol: Boolean(body.noAlcohol),
        },
    };
}

// ==================== HANDLER ====================

async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    try {
        // 1. Auth Check
        const user = await verifyAuth(req);

        // 2. Subscription Check
        let canGenerate = false;
        if (user) {
            const subStatus = await getUserSubscriptionStatus(user.sub);
            canGenerate = subStatus.canGenerateTrip;
        } else {
            const guestId = req.cookies['guest_id'];
            if (guestId) {
                const count = await getGuestTripCount(guestId);
                canGenerate = count < FREE_TRIP_LIMIT;
            } else {
                canGenerate = true;
            }
        }

        if (!canGenerate) {
            return res.status(403).json({
                error: "Trip limit reached. Please upgrade.",
                requiresSubscription: true
            });
        }

        // 3. Validation
        const { valid, error, data } = validateInputs(req.body);
        if (!valid || !data) {
            return res.status(400).json({ error });
        }

        // 4. Generate Trip via TripService
        const result = await generateTrip(data);

        if (!result.success || !result.trip) {
            return res.status(400).json({ error: result.error || "Failed to generate trip" });
        }

        // 5. Update Usage
        if (user) {
            await incrementFreeTripsUsed(user.sub);
        } else {
            const guestId = req.cookies['guest_id'];
            if (guestId) {
                await recordGuestTrip(guestId);
            }
        }

        // 6. Return Response
        // NOTE: This is a simplified response format.
        // The old handler has more complex mapping for frontend compatibility.
        // This will need to be aligned with frontend expectations.
        res.status(200).json({
            success: true,
            trip: result.trip,
            insights: result.insights,
        });

    } catch (error) {
        console.error("Trip generation error:", error);
        res.status(500).json({ error: "Failed to generate trip" });
    }
}

// Rate limit: 5 requests per minute per IP
export default withRateLimit(handler, 5, 60000);
