
import { TripRating, SafetyInfo, WeatherInfo } from "../../lib/tripInsights";

interface TripInsightsProps {
    tripRating: TripRating;
    safetyInfo: SafetyInfo;
    weatherInfo: WeatherInfo;
}

export default function TripInsights({
    tripRating,
    safetyInfo,
    weatherInfo,
}: TripInsightsProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
            {/* Rating Card */}
            <div className="bg-white rounded-2xl shadow-sm border-t-4 border-fuchsia-500 p-5 flex flex-col justify-between h-full">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-xl">✨</span>
                        <h3 className="font-semibold text-gray-700">Trip Rating</h3>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-1">{tripRating.score}/10</div>
                    <p className="text-sm text-gray-500 italic">&quot;{tripRating.comment}&quot;</p>
                </div>
            </div>

            {/* Safety Card */}
            <div className="bg-white rounded-2xl shadow-sm border-t-4 border-emerald-500 p-5 flex flex-col justify-between h-full">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-xl">🛡️</span>
                        <h3 className="font-semibold text-gray-700">Safety Status</h3>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{safetyInfo.status}</div>
                    <p className="text-xs text-gray-500 mb-2">{safetyInfo.note}</p>
                </div>
                <div className="mt-2 pt-3 border-t border-gray-100 flex justify-between items-center">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Emergency</span>
                    <span className="text-sm font-bold text-red-500 bg-red-50 px-2 py-1 rounded-md">{safetyInfo.emergencyNumber}</span>
                </div>
            </div>

            {/* Weather Card */}
            <div className="bg-white rounded-2xl shadow-sm border-t-4 border-sky-500 p-5 flex flex-col justify-between h-full">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-xl">{weatherInfo.icon}</span>
                        <h3 className="font-semibold text-gray-700">Weather Forecast</h3>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{weatherInfo.condition}</div>
                    <p className="text-sm text-gray-500">{weatherInfo.advice}</p>
                </div>
            </div>
        </div>
    );
}
