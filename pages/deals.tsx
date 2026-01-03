import Link from "next/link";
import Image from "next/image";
import Head from "next/head";
import { useRouter } from "next/router";
import Footer from "../components/Footer";
import { useAuth } from "../lib/AuthContext";
import UserDropdown from "../components/UserDropdown";

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: string;
  readTime: string;
  image: string;
  author: string;
  publishedAt: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 1,
    slug: "budget-friendly-destinations-2025",
    title: "Top 10 Budget-Friendly Destinations for 2025",
    description: "Discover the most affordable travel destinations that offer amazing experiences without breaking the bank. From Southeast Asia to Eastern Europe, these places give you the most value.",
    category: "Budget Travel",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800&q=80",
    author: "Travel Team",
    publishedAt: "2025-01-15",
  },
  {
    id: 2,
    slug: "save-money-on-flights",
    title: "How to Save Money on Flights: Pro Tips & Hacks",
    description: "Learn insider strategies to find the best flight deals and save up to 50% on your next booking. From incognito browsing to flexible dates, master the art of cheap flights.",
    category: "Flights",
    readTime: "7 min read",
    image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80",
    author: "Travel Team",
    publishedAt: "2025-01-12",
  },
  {
    id: 3,
    slug: "best-time-to-travel-guide",
    title: "Best Time to Travel: Month-by-Month Guide",
    description: "Plan your travels smarter by understanding peak seasons and finding the best times to visit popular destinations. Avoid crowds and save money with this comprehensive guide.",
    category: "Planning",
    readTime: "8 min read",
    image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80",
    author: "Travel Team",
    publishedAt: "2025-01-10",
  },
  {
    id: 4,
    slug: "hidden-gems-destinations",
    title: "Hidden Gems: Underrated Destinations Worth Visiting",
    description: "Explore lesser-known destinations that offer unique experiences at a fraction of the cost of mainstream tourism. These secret spots will blow your mind.",
    category: "Destinations",
    readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=800&q=80",
    author: "Travel Team",
    publishedAt: "2025-01-08",
  },
  {
    id: 5,
    slug: "cheap-accommodations-guide",
    title: "Ultimate Guide to Cheap Accommodations",
    description: "From hostels to budget hotels and Airbnbs, find the perfect affordable stay for your next adventure. Tips on booking, negotiating, and finding hidden deals.",
    category: "Accommodation",
    readTime: "9 min read",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
    author: "Travel Team",
    publishedAt: "2025-01-05",
  },
  {
    id: 6,
    slug: "food-travel-budget",
    title: "Food Travel on a Budget: Eat Like a Local",
    description: "Discover how to eat delicious local cuisine without spending a fortune at touristy restaurants. Street food, markets, and local favorites await you.",
    category: "Food",
    readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80",
    author: "Travel Team",
    publishedAt: "2025-01-03",
  },
];

export default function DealsPage() {
  const router = useRouter();
  const { user, signOut } = useAuth();

  const closeMobileMenu = () => {
    const sheet = document.getElementById("deals-mobile-menu");
    sheet?.classList.add("hidden");
    sheet?.classList.remove("flex");
  };

  const openMobileMenu = () => {
    const sheet = document.getElementById("deals-mobile-menu");
    sheet?.classList.remove("hidden");
    sheet?.classList.add("flex");
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <Head>
        <title>Travel Deals & Tips | stayhere.ai</title>
        <meta name="description" content="Expert travel advice, money-saving tips, and exclusive deals for your next adventure. Plan smarter, travel better." />
        <meta property="og:title" content="Travel Deals & Tips | stayhere.ai" />
        <meta property="og:description" content="Expert travel advice, money-saving tips, and exclusive deals for your next adventure." />
        <meta property="og:type" content="website" />
        <link rel="canonical" href="https://stayhere.ai/deals" />
      </Head>

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="text-xl font-semibold tracking-tight text-gray-900">
          stayhere<span className="text-fuchsia-600">.ai</span>
        </Link>

        <nav className="hidden items-center gap-4 text-sm md:flex">
          <Link
            href="/deals"
            className="rounded-full border border-fuchsia-600 px-4 py-1.5 text-fuchsia-600 transition"
          >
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
            <Link
              href="/login"
              className="rounded-full bg-gray-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-gray-800 transition"
            >
              Login
            </Link>
          )}
        </nav>

        <button
          onClick={openMobileMenu}
          className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-700 hover:border-fuchsia-600 hover:text-fuchsia-600 transition"
          aria-label="Open menu"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div
          id="deals-mobile-menu"
          className="fixed inset-0 z-40 hidden justify-end md:hidden"
        >
          <div className="absolute inset-0 bg-black/40" onClick={closeMobileMenu} />
          <div className="relative z-50 flex h-full w-[78vw] flex-col border-l border-gray-300 bg-gray-200">
            <div className="flex items-center justify-end px-4 py-4">
              <button
                type="button"
                aria-label="Close menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-400 text-gray-700"
                onClick={closeMobileMenu}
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
              <Link
                href="/deals"
                onClick={closeMobileMenu}
                className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition"
              >
                Deals
              </Link>
              {user ? (
                <>
                  <Link
                    href="/my-trips"
                    onClick={closeMobileMenu}
                    className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition"
                  >
                    My Trips
                  </Link>
                  <button
                    onClick={async () => {
                      closeMobileMenu();
                      await signOut();
                      router.push('/');
                    }}
                    className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={closeMobileMenu}
                  className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition"
                >
                  Login
                </Link>
              )}
            </div>

            <button
              type="button"
              className="pb-6 pt-2 text-center text-xs text-gray-400"
              onClick={closeMobileMenu}
            >
              Close
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-6xl w-full px-6 py-12">
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl md:text-5xl font-bold tracking-tight">
            Travel <span className="text-fuchsia-600">Deals & Tips</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Stay informed with expert travel advice, money-saving tips, and exclusive deals for your next adventure.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mb-16">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.id}
              className="group rounded-2xl border border-gray-200 bg-white overflow-hidden transition hover:shadow-lg hover:border-fuchsia-300"
            >
              <Link href={`/deals/${post.slug}`}>
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    className="object-cover transition group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="rounded-full bg-white/90 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-fuchsia-600">
                      {post.category}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h2 className="mb-2 text-lg font-semibold text-gray-900 group-hover:text-fuchsia-600 transition line-clamp-2">
                    {post.title}
                  </h2>

                  <p className="mb-4 text-sm text-gray-600 leading-relaxed line-clamp-2">
                    {post.description}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <span className="text-xs text-gray-500">{post.readTime}</span>
                    <span className="text-sm font-medium text-fuchsia-600 group-hover:translate-x-1 transition">
                      Read More →
                    </span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>

        <div className="bg-gradient-to-r from-fuchsia-50 to-purple-50 rounded-2xl p-8 text-center md:p-12 border border-fuchsia-100">
          <h2 className="mb-3 text-2xl md:text-3xl font-bold text-gray-900">
            Ready to plan your next trip?
          </h2>
          <p className="mb-6 text-gray-600">
            Let our AI create a realistic, budget-conscious itinerary tailored to your style.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-fuchsia-500 px-8 py-3 text-sm font-semibold text-white transition hover:bg-fuchsia-600"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Plan Your Trip
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
