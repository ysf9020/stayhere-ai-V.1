/**
 * Environment configuration with validation.
 * All environment variables are accessed through this module.
 * Crashes early if required variables are missing.
 */

// Required environment variables (app will not start without these)
const REQUIRED_VARS = ['DATABASE_URL', 'SESSION_SECRET'] as const;

// Optional environment variables (features degrade gracefully)
const OPTIONAL_VARS = [
    'GOOGLE_PLACES_API_KEY',
    'AMADEUS_API_KEY',
    'AMADEUS_API_SECRET',
    'VIATOR_API_KEY',
    'RAPIDAPI_KEY',
    'AI_INTEGRATIONS_OPENAI_API_KEY',
    'AI_INTEGRATIONS_OPENAI_BASE_URL',
] as const;

type RequiredVar = (typeof REQUIRED_VARS)[number];
type OptionalVar = (typeof OPTIONAL_VARS)[number];

interface EnvConfig {
    // Required
    DATABASE_URL: string;
    SESSION_SECRET: string;

    // Optional (may be undefined)
    GOOGLE_PLACES_API_KEY: string | undefined;
    AMADEUS_API_KEY: string | undefined;
    AMADEUS_API_SECRET: string | undefined;
    VIATOR_API_KEY: string | undefined;
    RAPIDAPI_KEY: string | undefined;
    OPENAI_API_KEY: string | undefined;
    OPENAI_BASE_URL: string | undefined;

    // Derived
    NODE_ENV: 'development' | 'production' | 'test';
    IS_PRODUCTION: boolean;
}

let cachedEnv: EnvConfig | null = null;

/**
 * Get validated environment configuration.
 * Validates required variables on first call and caches result.
 */
export function getEnv(): EnvConfig {
    if (cachedEnv) {
        return cachedEnv;
    }

    // Validate required variables
    const missing: string[] = [];
    for (const key of REQUIRED_VARS) {
        if (!process.env[key]) {
            missing.push(key);
        }
    }

    if (missing.length > 0) {
        throw new Error(
            `Missing required environment variables: ${missing.join(', ')}. ` +
            `Please set these in your .env.local file.`
        );
    }

    const nodeEnv = process.env.NODE_ENV || 'development';

    cachedEnv = {
        // Required (validated above)
        DATABASE_URL: process.env.DATABASE_URL!,
        SESSION_SECRET: process.env.SESSION_SECRET!,

        // Optional
        GOOGLE_PLACES_API_KEY: process.env.GOOGLE_PLACES_API_KEY,
        AMADEUS_API_KEY: process.env.AMADEUS_API_KEY,
        AMADEUS_API_SECRET: process.env.AMADEUS_API_SECRET,
        VIATOR_API_KEY: process.env.VIATOR_API_KEY,
        RAPIDAPI_KEY: process.env.RAPIDAPI_KEY,
        OPENAI_API_KEY: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
        OPENAI_BASE_URL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,

        // Derived
        NODE_ENV: nodeEnv as 'development' | 'production' | 'test',
        IS_PRODUCTION: nodeEnv === 'production',
    };

    return cachedEnv;
}

/**
 * Check if a specific optional API is configured.
 * Useful for graceful degradation.
 */
export function hasApiKey(api: 'google' | 'amadeus' | 'viator' | 'rapidapi' | 'openai'): boolean {
    const env = getEnv();
    switch (api) {
        case 'google':
            return !!env.GOOGLE_PLACES_API_KEY;
        case 'amadeus':
            return !!env.AMADEUS_API_KEY && !!env.AMADEUS_API_SECRET;
        case 'viator':
            return !!env.VIATOR_API_KEY;
        case 'rapidapi':
            return !!env.RAPIDAPI_KEY;
        case 'openai':
            return !!env.OPENAI_API_KEY;
        default:
            return false;
    }
}
