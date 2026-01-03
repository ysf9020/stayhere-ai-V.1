import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import Head from "next/head";
import Footer from "../../components/Footer";
import { useAuth } from "../../lib/AuthContext";
import UserDropdown from "../../components/UserDropdown";
import { BLOG_POSTS, BlogPost } from "../deals";

const BLOG_CONTENT: Record<string, { content: string[] }> = {
  "budget-friendly-destinations-2025": {
    content: [
      "Traveling doesn't have to drain your wallet. In 2025, there are incredible destinations that offer amazing experiences at a fraction of the cost of popular tourist hotspots.",
      "Southeast Asia remains the king of budget travel. Countries like Vietnam, Thailand, and Indonesia offer stunning beaches, rich culture, and delicious street food for just $30-50 per day including accommodation, food, and activities.",
      "Eastern Europe is another goldmine for budget travelers. Countries like Romania, Bulgaria, and Albania offer beautiful landscapes, historic cities, and authentic experiences without the Western European price tag.",
      "Portugal, while in Western Europe, remains surprisingly affordable compared to its neighbors. Lisbon and Porto offer world-class food, culture, and nightlife at reasonable prices.",
      "Mexico continues to be a favorite for North American travelers. Beyond the resort towns, cities like Oaxaca, Guanajuato, and Merida offer incredible value with rich cultural experiences.",
      "Don't overlook Central America. Countries like Guatemala, Nicaragua, and Honduras offer stunning natural beauty, Mayan ruins, and friendly locals at very affordable prices.",
    ],
  },
  "save-money-on-flights": {
    content: [
      "Finding cheap flights is an art that anyone can master. With the right strategies, you can save hundreds or even thousands of dollars on your next trip.",
      "Use incognito mode when searching for flights. Airlines and booking sites use cookies to track your searches and may raise prices if they see you're interested in a particular route.",
      "Be flexible with your dates. Flying mid-week (Tuesday, Wednesday) is typically cheaper than weekends. Use Google Flights' calendar view to see the cheapest days to fly.",
      "Book at the right time. For domestic flights, aim to book 1-3 months in advance. For international flights, 2-8 months ahead usually gets the best prices.",
      "Consider nearby airports. Sometimes flying into a different airport can save you significant money. Factor in transportation costs when comparing.",
      "Set up price alerts on Google Flights, Skyscanner, or Hopper. These apps will notify you when prices drop on your desired routes.",
      "Consider budget airlines for short-haul flights, but read the fine print on baggage fees. Sometimes the 'cheap' flight becomes expensive with add-ons.",
    ],
  },
  "best-time-to-travel-guide": {
    content: [
      "Timing your travels right can mean the difference between fighting crowds and having a place to yourself, between paying premium prices and getting incredible deals.",
      "January-February: Great for Southeast Asia (dry season), Australia (summer), and ski destinations. Avoid European cities which can be cold and gray.",
      "March-April: Perfect for Japan (cherry blossoms), Mediterranean (warming up, fewer crowds), and Central America (end of dry season).",
      "May-June: Ideal for Europe before peak summer, US national parks, and the Balkans. Shoulder season means better prices and manageable crowds.",
      "July-August: Peak season in the Northern Hemisphere. Consider reversing seasons - visit Australia, New Zealand, or South America for winter adventures.",
      "September-October: Europe's second summer with warm weather and smaller crowds. Great for wine regions during harvest season.",
      "November-December: Perfect for Southeast Asia, Caribbean, and safari destinations. Off-season in Europe means fewer tourists but shorter days.",
    ],
  },
  "hidden-gems-destinations": {
    content: [
      "While everyone flocks to Paris, Barcelona, and Bali, some of the world's most incredible destinations remain blissfully undiscovered by mass tourism.",
      "Albania is Europe's best-kept secret. The Albanian Riviera rivals the Greek islands in beauty but costs a fraction of the price. Ancient ruins, Ottoman architecture, and incredibly hospitable locals await.",
      "Oman offers a different Middle East experience. With stunning wadis, desert landscapes, and traditional Arabian culture, it's safe, welcoming, and far less crowded than Dubai.",
      "Slovenia is like a miniature Austria and Italy combined. Ljubljana is a charming capital, Lake Bled is magical, and the Julian Alps offer incredible hiking.",
      "Georgia (the country) is emerging as a must-visit destination. Tbilisi's unique architecture, world-class wine, and stunning Caucasus mountains make it unforgettable.",
      "Colombia has transformed into one of South America's hottest destinations. Cartagena's colonial charm, Medellin's innovation, and coffee country's landscapes offer diverse experiences.",
    ],
  },
  "cheap-accommodations-guide": {
    content: [
      "Accommodation is often the biggest travel expense, but with the right strategies, you can dramatically reduce costs without sacrificing comfort or safety.",
      "Hostels have evolved far beyond the party stereotype. Many offer private rooms with hotel-like amenities at a fraction of the price. Look for ones with good reviews and free breakfast.",
      "Apartment rentals through Airbnb or Vrbo can save money, especially for groups or longer stays. Having a kitchen means you can cook some meals and save on restaurants.",
      "House-sitting platforms like TrustedHousesitters let you stay for free in exchange for caring for pets. It's a great way to live like a local.",
      "Consider alternative accommodations like monasteries, university dorms during summer, or camping. Many countries have affordable public campsites in stunning locations.",
      "Loyalty programs and credit card points can provide free or heavily discounted hotel stays. Even if you don't travel frequently, accumulating points through everyday spending adds up.",
      "Book directly with hotels and negotiate, especially for longer stays or during off-peak times. Many will match or beat online prices and throw in extras.",
    ],
  },
  "food-travel-budget": {
    content: [
      "Food is one of the best parts of travel, and eating well doesn't have to be expensive. In fact, the best local food is often the cheapest.",
      "Embrace street food. In most countries, street vendors serve the same food locals eat daily. Follow the crowds - busy stalls usually mean fresh, safe, delicious food.",
      "Visit local markets. Not only can you buy fresh ingredients if you have a kitchen, but many markets have food stalls serving incredible local dishes at local prices.",
      "Eat where locals eat. If a restaurant has menus in multiple languages and photos of the food, it's probably a tourist trap. Look for places filled with locals.",
      "Have your big meal at lunch. Many restaurants offer lunch specials or set menus that are significantly cheaper than dinner prices for the same quality.",
      "Learn to say 'where do you eat?' in the local language. Locals love sharing their favorite spots, and these recommendations are always better than TripAdvisor.",
      "Try cooking classes. They're a great way to learn about local cuisine, often include market visits, and you'll be able to recreate the dishes at home.",
    ],
  },
};

export default function BlogPostPage() {
  const router = useRouter();
  const { slug } = router.query;
  const { user, signOut } = useAuth();

  const post = BLOG_POSTS.find((p) => p.slug === slug);
  const content = slug && typeof slug === "string" ? BLOG_CONTENT[slug] : null;

  const closeMobileMenu = () => {
    const sheet = document.getElementById("blog-mobile-menu");
    sheet?.classList.add("hidden");
    sheet?.classList.remove("flex");
  };

  const openMobileMenu = () => {
    const sheet = document.getElementById("blog-mobile-menu");
    sheet?.classList.remove("hidden");
    sheet?.classList.add("flex");
  };

  if (!post || !content) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-6">
          <Link href="/" className="text-xl font-semibold tracking-tight text-gray-900">
            stayhere<span className="text-fuchsia-600">.ai</span>
          </Link>
        </header>
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Article not found</h1>
            <Link href="/deals" className="text-fuchsia-600 hover:underline">
              ← Back to all articles
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    image: post.image,
    author: {
      "@type": "Organization",
      name: "stayhere.ai",
    },
    publisher: {
      "@type": "Organization",
      name: "stayhere.ai",
      logo: {
        "@type": "ImageObject",
        url: "https://stayhere.ai/logo.png",
      },
    },
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <Head>
        <title>{post.title} | stayhere.ai</title>
        <meta name="description" content={post.description} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.description} />
        <meta property="og:image" content={post.image} />
        <meta property="og:type" content="article" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.description} />
        <meta name="twitter:image" content={post.image} />
        <link rel="canonical" href={`https://stayhere.ai/deals/${post.slug}`} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>

      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-xl font-semibold tracking-tight text-gray-900">
            stayhere<span className="text-fuchsia-600">.ai</span>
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
            className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-300"
            aria-label="Open menu"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div id="blog-mobile-menu" className="fixed inset-0 z-40 hidden justify-end md:hidden">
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
                <Link href="/deals" onClick={closeMobileMenu} className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition">
                  Deals
                </Link>
                {user ? (
                  <>
                    <Link href="/my-trips" onClick={closeMobileMenu} className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition">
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
                  <Link href="/login" onClick={closeMobileMenu} className="w-full rounded-full border border-fuchsia-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-sm font-medium text-gray-700 text-center hover:border-fuchsia-400 hover:bg-white/80 transition">
                    Login
                  </Link>
                )}
              </div>
              <button type="button" className="pb-6 pt-2 text-center text-xs text-gray-400" onClick={closeMobileMenu}>
                Close
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <article className="mx-auto max-w-3xl px-6 py-8">
          <Link href="/deals" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-fuchsia-600 mb-6 transition">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to all articles
          </Link>

          <div className="mb-6">
            <span className="inline-block rounded-full bg-fuchsia-100 px-3 py-1 text-xs font-semibold text-fuchsia-600 mb-4">
              {post.category}
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
              {post.title}
            </h1>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>{post.author}</span>
              <span>•</span>
              <span>{post.readTime}</span>
              <span>•</span>
              <time dateTime={post.publishedAt}>
                {new Date(post.publishedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
            </div>
          </div>

          <div className="relative h-64 md:h-96 rounded-2xl overflow-hidden mb-8">
            <Image
              src={post.image}
              alt={post.title}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 800px"
            />
          </div>

          <div className="prose prose-lg max-w-none">
            {content.content.map((paragraph, index) => (
              <p key={index} className="text-gray-700 leading-relaxed mb-6">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-12 bg-gradient-to-r from-fuchsia-50 to-purple-50 rounded-2xl p-8 text-center border border-fuchsia-100">
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">
              Ready to put these tips into action?
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Let our AI create a personalized, budget-friendly itinerary just for you.
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-fuchsia-500 px-8 py-3 text-sm font-semibold text-white transition hover:bg-fuchsia-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Plan Your Trip Now
            </Link>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">More Articles</h3>
            <div className="grid gap-6 md:grid-cols-2">
              {BLOG_POSTS.filter((p) => p.slug !== slug)
                .slice(0, 2)
                .map((relatedPost) => (
                  <Link
                    key={relatedPost.id}
                    href={`/deals/${relatedPost.slug}`}
                    className="group flex gap-4 p-4 rounded-xl border border-gray-200 hover:border-fuchsia-300 transition"
                  >
                    <Image
                      src={relatedPost.image}
                      alt={relatedPost.title}
                      width={80}
                      height={80}
                      className="rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-medium text-gray-900 group-hover:text-fuchsia-600 transition line-clamp-2 text-sm">
                        {relatedPost.title}
                      </h4>
                      <span className="text-xs text-gray-500 mt-1 block">{relatedPost.readTime}</span>
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
