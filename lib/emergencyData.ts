export interface EmergencyNumbers {
    police: string;
    ambulance: string;
    fire: string;
    general: string; // e.g., 112 or 911
}

const DEFAULT_EMERGENCY: EmergencyNumbers = {
    police: "112",
    ambulance: "112",
    fire: "112",
    general: "112"
};

// Map of Country/City (lowercase) to numbers
const EMERGENCY_DB: Record<string, EmergencyNumbers> = {
    // Europe (General 112)
    "france": { police: "17", ambulance: "15", fire: "18", general: "112" },
    "paris": { police: "17", ambulance: "15", fire: "18", general: "112" },
    "germany": { police: "110", ambulance: "112", fire: "112", general: "112" },
    "berlin": { police: "110", ambulance: "112", fire: "112", general: "112" },
    "italy": { police: "113", ambulance: "118", fire: "115", general: "112" },
    "rome": { police: "113", ambulance: "118", fire: "115", general: "112" },
    "spain": { police: "091", ambulance: "061", fire: "080", general: "112" },
    "barcelona": { police: "091", ambulance: "061", fire: "080", general: "112" },
    "madrid": { police: "091", ambulance: "061", fire: "080", general: "112" },
    "uk": { police: "999", ambulance: "999", fire: "999", general: "999" },
    "london": { police: "999", ambulance: "999", fire: "999", general: "999" },

    // North America
    "usa": { police: "911", ambulance: "911", fire: "911", general: "911" },
    "united states": { police: "911", ambulance: "911", fire: "911", general: "911" },
    "new york": { police: "911", ambulance: "911", fire: "911", general: "911" },
    "canada": { police: "911", ambulance: "911", fire: "911", general: "911" },
    "toronto": { police: "911", ambulance: "911", fire: "911", general: "911" },

    // Asia
    "japan": { police: "110", ambulance: "119", fire: "119", general: "110/119" },
    "tokyo": { police: "110", ambulance: "119", fire: "119", general: "110/119" },
    "thailand": { police: "191", ambulance: "1669", fire: "199", general: "191" },
    "bangkok": { police: "191", ambulance: "1669", fire: "199", general: "191" },
    "singapore": { police: "999", ambulance: "995", fire: "995", general: "999" },
    "dubai": { police: "999", ambulance: "998", fire: "997", general: "999" },
    "uae": { police: "999", ambulance: "998", fire: "997", general: "999" },

    // Oceania
    "australia": { police: "000", ambulance: "000", fire: "000", general: "000" },
    "sydney": { police: "000", ambulance: "000", fire: "000", general: "000" },
    "new zealand": { police: "111", ambulance: "111", fire: "111", general: "111" },
};

export function getEmergencyNumbers(destination: string): EmergencyNumbers {
    const key = destination.toLowerCase().trim();

    // Try exact match
    if (EMERGENCY_DB[key]) {
        return EMERGENCY_DB[key];
    }

    // Try partial match (e.g. "Paris, France" -> match "paris" or "france")
    for (const [dbKey, numbers] of Object.entries(EMERGENCY_DB)) {
        if (key.includes(dbKey)) {
            return numbers;
        }
    }

    return DEFAULT_EMERGENCY;
}
