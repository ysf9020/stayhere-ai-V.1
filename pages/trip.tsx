
import { useRouter } from "next/router";
import Link from "next/link";
import { useMemo, useState, useEffect, useRef } from "react";
import Footer from "../components/Footer";
import {
  generateEsimLink,
  generateGoogleFlightsLink,
  generateGoogleHotelsLink
} from "../lib/affiliateLinks";
import { getWeatherForecast, getSafetyInfo, calculateTripRating } from "../lib/tripInsights";
import { useAuth } from "../lib/AuthContext";
import UserDropdown from "../components/UserDropdown";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { TripData, WeatherDay } from "../types/trip";
import { formatDateRange } from "../lib/tripUtils";

// V2 Components
import TripHeroV2 from "../components/trip-v2/TripHeroV2";
import TripActionsV2 from "../components/trip-v2/TripActionsV2";
import TripItineraryV2 from "../components/trip-v2/TripItineraryV2";
import StickyHeaderV2 from "../components/trip-v2/StickyHeaderV2";

export default function TripPage() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<TripData | null>(null);

  useEffect(() => {
    setMounted(true);

    // Parse data only on client side after mount
    const parseData = () => {
      try {
        const raw = router.query.data;
        if (raw && typeof raw === "string") {
          return JSON.parse(decodeURIComponent(raw));
        }
        const local = localStorage.getItem('generatedTripData');
        if (local) return JSON.parse(local);
        return null;
      } catch (e) {
        console.error("Failed to parse trip data:", e);
        return null;
      }
    };

    const tripData = parseData();
    if (tripData) {
      setData(tripData);
    }
  }, [router.query.data]);

  const [savedTripData, setSavedTripData] = useState<TripData | null>(null);
  const displayData = savedTripData || data;
  const destination = displayData?.summary?.destination || "";
  const days = displayData?.summary?.days || 0;

  const [weather, setWeather] = useState<WeatherDay[]>([]);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [loadingSavedTrip, setLoadingSavedTrip] = useState(false);
  const [showStickyHeader, setShowStickyHeader] = useState(false);
  const tripContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowStickyHeader(true);
      } else {
        setShowStickyHeader(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (displayData?.weather) {
      setWeather(displayData.weather);
      setWeatherLoading(false);
    }
  }, [displayData]);

  useEffect(() => {
    async function fetchSavedTrip() {
      const savedId = router.query.saved;
      if (!savedId || typeof savedId !== "string") return;

      setLoadingSavedTrip(true);
      try {
        const headers: HeadersInit = {};
        // Cookie-based auth handles token automatically

        const res = await fetch(`/api/trips/${savedId}`, { headers });
        if (res.ok) {
          const result = await res.json();
          if (result.success && result.trip?.trip_data) {
            setSavedTripData(result.trip.trip_data);
            setIsSaved(true);
          }
        }
      } catch (error) {
        console.error("Failed to fetch saved trip:", error);
      } finally {
        setLoadingSavedTrip(false);
      }
    }

    if (router.isReady && router.query.saved) {
      fetchSavedTrip();
    }
  }, [router.isReady, router.query.saved]);

  useEffect(() => {
    async function fetchWeather() {
      if (!destination || (weather && weather.length > 0)) return;

      try {
        const res = await fetch(`/api/weather?city=${encodeURIComponent(destination)}&days=${days}`);
        if (res.ok) {
          const weatherData = await res.json();
          setWeather(weatherData.forecast || []);
        }
      } catch (error) {
        console.error("Failed to fetch weather:", error);
      } finally {
        setWeatherLoading(false);
      }
    }

    if (destination) {
      fetchWeather();
    }
  }, [destination, days, weather]);

  const downloadPdf = async () => {
    if (!tripContentRef.current || isGeneratingPdf) return;

    setIsGeneratingPdf(true);

    try {
      const element = tripContentRef.current;

      const canvas = await html2canvas(element, {
        scale: 1.5,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const contentWidth = pdfWidth - (margin * 2);

      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = contentWidth / imgWidth;
      const scaledHeight = imgHeight * ratio;

      let yPosition = 0;
      let pageNumber = 0;
      const pageContentHeight = pdfHeight - (margin * 2);

      while (yPosition < scaledHeight) {
        if (pageNumber > 0) {
          pdf.addPage();
        }

        const sourceY = (yPosition / ratio);
        const sourceHeight = Math.min(pageContentHeight / ratio, imgHeight - sourceY);

        if (sourceHeight <= 0) break;

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = imgWidth;
        tempCanvas.height = sourceHeight;
        const ctx = tempCanvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(canvas, 0, sourceY, imgWidth, sourceHeight, 0, 0, imgWidth, sourceHeight);
          const pageImgData = tempCanvas.toDataURL('image/jpeg', 0.95);
          pdf.addImage(pageImgData, 'JPEG', margin, margin, contentWidth, sourceHeight * ratio);
        }

        yPosition += pageContentHeight;
        pageNumber++;

        if (pageNumber > 50) break;
      }

      const fileName = `${destination.replace(/[^a-zA-Z0-9]/g, '_')}_Trip_Itinerary.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const saveTrip = async () => {
    if (!user || !data || isSaving) return;

    setIsSaving(true);
    try {
      const headers: HeadersInit = { 'Content-Type': 'application/json' };
      // Cookie-based auth handles token automatically

      const res = await fetch('/api/trips', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          tripName: `${data.summary?.request?.fromCity || 'Trip'} to ${destination}`,
          fromCity: data.summary?.request?.fromCity,
          toCity: data.summary?.request?.toCity,
          startDate: data.summary?.request?.startDate,
          endDate: data.summary?.request?.endDate,
          budget: data.summary?.totalEstimated,
          adults: data.summary?.request?.adults,
          kids: data.summary?.request?.kids,
          styles: data.summary?.request?.styles,
          preferences: {
            muslimFriendly: data.summary?.request?.muslimFriendly,
            veganFriendly: data.summary?.request?.veganFriendly,
            noAlcohol: data.summary?.request?.noAlcohol
          },
          tripData: data
        })
      });

      if (res.ok) {
        setIsSaved(true);
      } else {
        alert('Failed to save trip. Please try again.');
      }
    } catch (error) {
      console.error('Failed to save trip:', error);
      alert('Failed to save trip. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (loadingSavedTrip) {
    return (
      <div className="min-h-screen bg-white text-gray-900 flex flex-col">
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
          <Link href="/" className="text-xl font-semibold tracking-tight text-gray-900">
            stayhere<span className="text-fuchsia-500">.ai</span>
          </Link>
        </header>

        <main className="mx-auto flex max-w-3xl flex-col px-6 pb-16 pt-10 flex-1 w-full text-center">
          <div className="animate-spin w-8 h-8 border-4 border-fuchsia-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your trip...</p>
        </main>

        <Footer />
      </div>
    );
  }

  if (!mounted) {
    return <div className="min-h-screen bg-white" />; // Prevent hydration mismatch
  }

  if (!displayData || !displayData.summary) {
    return (
      <div className="min-h-screen bg-white text-gray-900 flex flex-col">
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
          <Link href="/" className="text-xl font-semibold tracking-tight text-gray-900">
            stayhere<span className="text-fuchsia-500">.ai</span>
          </Link>
        </header>

        <main className="mx-auto flex max-w-3xl flex-col px-6 pb-16 pt-10 flex-1 w-full text-center">
          <h1 className="mb-3 text-2xl font-semibold">Trip not found</h1>
          <p className="mb-6 text-gray-600 text-sm">
            We couldn&apos;t load this trip. Try planning a new one.
          </p>
          <Link
            href="/"
            className="inline-flex mx-auto w-fit items-center gap-2 rounded-full bg-fuchsia-500 px-6 py-2.5 text-sm text-white hover:bg-fuchsia-600 transition"
          >
            Plan a new trip
          </Link>
        </main>

        <Footer />
      </div>
    );
  }

  const { summary, itinerary = [], meta, insights } = displayData;

  const request = summary.request;
  const totalBudget = summary.totalEstimated || 0;
  const budgetBreakdown = summary.budgetBreakdown;

  const realDataInfo = summary.realDataInfo;
  const startDateISO = realDataInfo?.bookingDates?.startDateISO || request?.startDate || new Date().toISOString().split('T')[0];
  const endDateISO = realDataInfo?.bookingDates?.endDateISO || request?.endDate || new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0];

  const fromCity = request?.fromCity || "Your city";
  const toCity = request?.toCity || destination;
  const adults = request?.adults && request.adults > 0 ? request.adults : 1;
  const kids = request?.kids && request.kids > 0 ? request.kids : 0;
  const styles = request?.styles || [];

  const dateRange = formatDateRange(request?.startDate, request?.endDate);

  const originAirportCode = realDataInfo?.flights?.originAirportCode || undefined;
  const destAirportCode = realDataInfo?.flights?.destinationAirportCode || undefined;

  const googleFlightsLink = generateGoogleFlightsLink({
    fromCity,
    toCity,
    fromAirportCode: originAirportCode,
    toAirportCode: destAirportCode,
    startDate: startDateISO,
    endDate: endDateISO,
    adults: adults,
    children: kids
  });

  const googleHotelsLink = generateGoogleHotelsLink({
    city: toCity,
    checkIn: startDateISO,
    checkOut: endDateISO,
    adults: adults,
    children: kids
  });

  const esimLink = generateEsimLink(toCity);

  // Trip Insights Data
  const weatherInfo = getWeatherForecast(toCity, startDateISO);
  const safetyInfo = getSafetyInfo(toCity);
  const tripRating = calculateTripRating(totalBudget, toCity);

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <StickyHeaderV2
        destination={destination}
        totalBudget={totalBudget}
        onDownload={downloadPdf}
        isGeneratingPdf={isGeneratingPdf}
        isVisible={showStickyHeader}
      />

      <header className="border-b border-gray-100">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-xl font-semibold tracking-tight text-gray-900">
            stayhere<span className="text-fuchsia-500">.ai</span>
          </Link>

          <nav className="hidden items-center gap-4 text-sm md:flex">
            <Link href="/deals" className="text-gray-600 hover:text-fuchsia-600 transition">
              Deals
            </Link>
            {user ? (
              <>
                <Link href="/my-trips" className="text-gray-600 hover:text-fuchsia-600 transition">
                  My Trips
                </Link>
                <UserDropdown />
              </>
            ) : (
              <Link href="/login" className="rounded-full bg-gray-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-gray-800 transition">
                Login
              </Link>
            )}
          </nav>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 md:hidden"
            aria-label="Open menu"
          >
            <span className="flex flex-col gap-[3px]">
              <span className="block h-[2px] w-4 rounded-full bg-gray-700" />
              <span className="block h-[2px] w-4 rounded-full bg-gray-700" />
              <span className="block h-[2px] w-4 rounded-full bg-gray-700" />
            </span>
          </button>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex justify-end md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="relative z-50 flex h-full w-[75vw] flex-col bg-gray-200">
            <div className="flex items-center justify-end px-4 py-4">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-400 text-gray-700"
              >
                ×
              </button>
            </div>
            <div className="flex flex-col gap-4 px-6 pt-8">
              {user && (
                <div className="text-center mb-4">
                  <span className="text-lg font-medium text-gray-900 block">{user.name || user.email}</span>
                  {user.name && user.email && (
                    <span className="text-sm text-gray-500">{user.email}</span>
                  )}
                </div>
              )}
              <Link href="/deals" onClick={() => setIsMobileMenuOpen(false)} className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition">
                Deals
              </Link>
              {user ? (
                <>
                  <Link href="/my-trips" onClick={() => setIsMobileMenuOpen(false)} className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition">
                    My Trips
                  </Link>
                  <button
                    onClick={async () => {
                      setIsMobileMenuOpen(false);
                      await signOut();
                      router.push('/');
                    }}
                    className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition">
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-fuchsia-600 transition">
            ← Back to planner
          </Link>
        </div>

        <div ref={tripContentRef} className="bg-white">
          <TripHeroV2
            destination={destination}
            days={days}
            dateRange={dateRange || ""}
            styles={styles}
            tripRating={tripRating.score}
            totalBudget={totalBudget}
            budgetBreakdown={budgetBreakdown}
            onSave={saveTrip}
            onDownload={downloadPdf}
            isSaving={isSaving}
            isSaved={isSaved}
            isGeneratingPdf={isGeneratingPdf}
            user={user}
            weatherInfo={weatherInfo}
            safetyInfo={safetyInfo}
          />

          <TripActionsV2
            googleFlightsLink={googleFlightsLink}
            googleHotelsLink={googleHotelsLink}
            esimLink={esimLink}
          />

          <TripItineraryV2
            itinerary={itinerary}
            weather={weather}
          />
        </div >
      </main >

      <Footer />
    </div >
  );
}
