
interface TripHeaderProps {
    destination: string;
    days: number;
    adults: number;
    kids: number;
    dateRange: string | null;
    styles: string[];
    muslimFriendly: boolean;
    veganFriendly: boolean;
}

export default function TripHeader({
    destination,
    days,
    adults,
    kids,
    dateRange,
    styles,
    muslimFriendly,
    veganFriendly,
}: TripHeaderProps) {
    return (
        <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 capitalize">
                Your trip to {destination.toLowerCase()}
            </h1>
            <p className="text-gray-500 mt-1">
                {days} days • {adults} adult{adults > 1 ? 's' : ''}{kids > 0 ? ` + ${kids} kid${kids > 1 ? 's' : ''}` : ''}
                {dateRange && ` • ${dateRange}`}
            </p>

            {(styles.length > 0 || muslimFriendly || veganFriendly || kids > 0) && (
                <div className="mt-2 flex flex-wrap gap-2">
                    {styles.map((style) => (
                        <span key={style} className="text-xs px-2 py-1 rounded-full bg-fuchsia-100 text-fuchsia-700">
                            {style}
                        </span>
                    ))}
                    {muslimFriendly && (
                        <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                            🥩 Halal
                        </span>
                    )}
                    {veganFriendly && (
                        <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                            🌱 Vegan
                        </span>
                    )}
                    {kids > 0 && (
                        <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                            👶 Family-friendly
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
