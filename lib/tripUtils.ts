
export function formatCurrency(value: number | undefined) {
    if (!value || Number.isNaN(value)) return "$0";
    return `$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function formatDateRange(start?: string | null, end?: string | null) {
    if (!start && !end) return null;
    if (start && !end) return `${start}`;
    if (!start && end) return `${end}`;
    return `${start} → ${end}`;
}

export function generateGoogleMapsLink(query: string, city: string): string {
    return `https://www.google.com/maps/search/${encodeURIComponent(query + ", " + city)}`;
}

export function generateGoogleMapsEmbed(query: string): string {
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}
