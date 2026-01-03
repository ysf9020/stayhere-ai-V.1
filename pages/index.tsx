import Head from "next/head";
import Footer from "../components/Footer";
import HeroSection from "../components/home/HeroSection";
import HowItWorksSection from "../components/home/HowItWorksSection";
import FeaturesSection from "../components/home/FeaturesSection";
import FAQSection from "../components/home/FAQSection";
import CTASection from "../components/home/CTASection";

export default function HomePage() {
  return (
    <>
      <Head>
        <title>Stayhere.ai - AI-Powered Trip Planner for Budget-Smart Travelers</title>
        <meta name="description" content="Plan your dream trip in seconds with AI. Get personalized day-by-day itineraries with halal restaurants, vegan options, and budget-friendly recommendations." />
        <meta name="keywords" content="trip planner, AI travel, halal travel, vegan travel, budget travel, itinerary generator, travel planning" />
        <meta property="og:title" content="Stayhere.ai - AI-Powered Trip Planner" />
        <meta property="og:description" content="Plan your dream trip in seconds with AI. Get personalized itineraries with halal, vegan, and budget-friendly options." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://stayhere.ai" />
        <meta property="og:image" content="https://stayhere.ai/og-image.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Stayhere.ai - AI Trip Planner" />
        <meta name="twitter:description" content="Plan your dream trip in seconds with AI. Halal, vegan, and budget-friendly options." />
        <link rel="canonical" href="https://stayhere.ai" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "Stayhere.ai",
              "description": "AI-powered trip planner for budget-smart travelers with halal and vegan options",
              "url": "https://stayhere.ai",
              "applicationCategory": "TravelApplication",
              "operatingSystem": "Web",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              }
            })
          }}
        />
      </Head>
      <div className="min-h-screen bg-gradient-to-br from-fuchsia-50 via-white to-purple-50 text-gray-900 flex flex-col relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23d946ef%22%20fill-opacity%2D%220.03%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-40 pointer-events-none" />
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-fuchsia-400/20 rounded-full blur-[100px] animate-pulse-slow pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-purple-400/20 rounded-full blur-[100px] animate-pulse-slow delay-1000 pointer-events-none" />

        {/* MOBILE MENU - Moved to HeroSection or keep global? 
            Wait, Mobile Menu was outside HeroSection in original code.
            But HeroSection contains the Header which triggers the mobile menu.
            The Mobile Menu markup was lines 229-280.
            The Header button (lines 311-325) toggles it via ID.
            If I move Header to HeroSection, the button is there.
            But the Mobile Menu markup is here.
            I should move the Mobile Menu markup to HeroSection too, as it's part of the navigation.
        */}
        <main className="flex-1">
          <HeroSection />
          <HowItWorksSection />
          <FeaturesSection />
          <FAQSection />
          <CTASection />
        </main>

        <Footer />
      </div>
    </>
  );
}
