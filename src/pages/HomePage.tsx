import React, { useEffect, useState, useMemo, lazy, Suspense } from "react";
import { useInView } from "react-intersection-observer";
import SEOHead from "@/components/seo/SEOHead";
import { HOME_PAGE_SCHEMAS } from "@/components/seo/floristSchema";
import { useNavigate } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import HomeHero from "../components/HomeHero";
import { useIsMobile } from "../hooks/use-mobile";
import Categories from "../components/Categories";
import ProductGrid from "../components/ProductGrid";
import { WhyChooseUs } from "../components/WhyChooseUs";
import useCart from "../hooks/use-cart";
import { useAuth } from "../hooks/use-auth";
import { promptLoginForAddToCart } from "../utils/cartAuthHelper";
import { useSettings } from "../contexts/SettingsContext";
import { useOfferPopup } from "../hooks/use-offer-popup";
import { useValentine } from "../contexts/ValentineContext";
import { HomePageSkeleton } from "../components/HomePageSkeleton";

import api from "../services/api";

// Lazy-load below-the-fold heavy sections (splits lottie-react, video reels, Instagram embeds, carousels off initial main bundle)
const NewArrivals = lazy(() =>
  import("../components/NewArrivals").then((m) => ({ default: m.NewArrivals }))
);
const PromotionalBanners = lazy(() =>
  import("../components/PromotionalBanners").then((m) => ({ default: m.PromotionalBanners }))
);
const SocialFeed = lazy(() =>
  import("../components/SocialFeed").then((m) => ({ default: m.SocialFeed }))
);
const VideoShowcase = lazy(() =>
  import("../components/VideoShowcase").then((m) => ({ default: m.VideoShowcase }))
);
const OfferPopup = lazy(() => import("../components/ui/OfferPopup"));
const ValentineHomeSections = lazy(() =>
  import("../components/valentine/ValentineHomeSections").then((m) => ({
    default: m.ValentineHomeSections,
  }))
);
const ExitIntentPopup = lazy(() =>
  import("../components/valentine/ValentineMarketingWidgets").then((m) => ({
    default: m.ExitIntentPopup,
  }))
);
const RecentPurchases = lazy(() =>
  import("../components/valentine/ValentineMarketingWidgets").then((m) => ({
    default: m.RecentPurchases,
  }))
);
const SeasonalCampaignHomeSection = lazy(() =>
  import("../components/SeasonalCampaignHomeSection").then((m) => ({
    default: m.SeasonalCampaignHomeSection,
  }))
);
const OccasionsSection = lazy(() =>
  import("../components/OccasionsSection").then((m) => ({ default: m.OccasionsSection }))
);
const HomeSeoSection = lazy(() =>
  import("../components/seo/HomeSeoSection").then((m) => ({ default: m.HomeSeoSection }))
);
const BudgetFriendlySection = lazy(() =>
  import("../components/BudgetFriendlySection").then((m) => ({
    default: m.BudgetFriendlySection,
  }))
);
const CakesSection = lazy(() =>
  import("../components/CakesSection").then((m) => ({ default: m.CakesSection }))
);
const CombosSection = lazy(() =>
  import("../components/CombosSection").then((m) => ({ default: m.CombosSection }))
);
const HomePlantsSection = lazy(() =>
  import("../components/plants/HomePlantsSection").then((m) => ({
    default: m.HomePlantsSection,
  }))
);

// Defers mounting and chunk downloading for below-the-fold sections until near viewport
const LazyBelowFold: React.FC<{
  minHeight?: string;
  className?: string;
  children: React.ReactNode;
}> = ({ minHeight = "min-h-[360px]", className = "", children }) => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    rootMargin: "220px 0px",
  });
  return (
    <div ref={ref} className={className}>
      {inView ? (
        <Suspense fallback={<div className={minHeight} aria-hidden="true" />}>
          {children}
        </Suspense>
      ) : (
        <div className={minHeight} aria-hidden="true" />
      )}
    </div>
  );
};

const HomePage = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { homeSections, loading: settingsLoading } = useSettings();
  const { currentOffer, isOpen: isOfferOpen, closeOffer, trackCtaClick, trackCouponCopy } = useOfferPopup();
  const isMobile = useIsMobile();
  const { isValentineEnabled, settings: valentineSettings, offers: valentineOffers } = useValentine();
  const normalizedOffer = useMemo(
    () =>
      currentOffer
        ? {
            ...currentOffer,
            buttonText: currentOffer.buttonText || "Shop Now",
            buttonLink: currentOffer.buttonLink || "/shop",
            theme: currentOffer.theme || "general",
          }
        : null,
    [currentOffer]
  );

  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newProducts, setNewProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();

  // Handle add to cart with proper return type
  const handleAddToCart = (item: any, quantity: number) => {
    try {
      const cartItem = { ...item, quantity };
      if (!user) {
        promptLoginForAddToCart(navigate, cartItem, '/');
        return false;
      }

      addToCart(cartItem);

      return true;
    } catch (error) {
      console.error('Error adding to cart:', error);
      return false;
    }
  };

  // Data fetching for products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch all featured and new arrival products (uses backend 60s cache when limit is omitted)
        const [featuredResponse, newResponse] = await Promise.allSettled([
          api.get('/products/featured'),
          api.get('/products/new')
        ]);

        const processProducts = (products) => {
          if (!Array.isArray(products)) return [];
          return products.map(product => ({
            ...product,
            _id: product._id || product.id,
            // Normalize across backend variants.
            isNewArrival: typeof product.isNewArrival === 'boolean'
              ? product.isNewArrival
              : Boolean(product.isNew),
          }));
        };

        const featuredData = featuredResponse.status === 'fulfilled'
          ? processProducts(featuredResponse.value.data.products || featuredResponse.value.data || [])
          : [];

        const newData = newResponse.status === 'fulfilled'
          ? processProducts(newResponse.value.data.products || newResponse.value.data || [])
          : [];

        setFeaturedProducts(featuredData);
        setNewProducts(newData);

      } catch (error) {
        console.error("Error fetching products:", error);
        setError("Failed to load products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Memoize enabled sections to prevent unnecessary re-renders
  const enabledSections = useMemo(() => {
    let sections = [...homeSections]
      .filter(section => section.enabled)
      .sort((a, b) => a.order - b.order);

    // Ensure hero section is always present so the primary H1 and hero render reliably
    if (!sections.some(s => s.type === 'hero')) {
      sections.unshift({ id: 'hero', type: 'hero', enabled: true, order: 0, title: '', subtitle: '' });
    }

    // Inject WhyChooseUs if not already configured in homeSections
    if (!sections.some(s => s.type === 'whychooseus')) {
      const idx = sections.findIndex(s => s.type === 'categories');
      const whyChooseUsSection = { id: 'whychooseus', type: 'whychooseus', enabled: true, order: 2.5, title: '', subtitle: '' };
      if (idx !== -1) {
        sections.splice(idx + 1, 0, whyChooseUsSection);
      } else {
        sections.push(whyChooseUsSection);
      }
    }

    // Inject BudgetFriendly if not already configured in homeSections
    if (!sections.some(s => s.type === 'budget_friendly')) {
      const featuredIdx = sections.findIndex(s => s.type === 'featured');
      const budgetSection = {
        id: 'budget_friendly',
        type: 'budget_friendly',
        enabled: true,
        order: 3.5,
        title: 'Beautiful Gifts, Thoughtfully Priced',
        subtitle: 'Discover elegant bouquets and gifts starting from ₹399 — all thoughtfully selected under ₹1,000.',
        content: {
          ctaText: 'Explore Budget Friendly →',
          ctaLink: '/shop/budget-friendly',
          maxProducts: 8,
        }
      };
      if (featuredIdx !== -1) {
        sections.splice(featuredIdx + 1, 0, budgetSection);
      } else {
        sections.push(budgetSection);
      }
    }

    // Inject Cakes section right after featured / budget_friendly
    if (!sections.some(s => s.type === 'cakes')) {
      const cakeSection = {
        id: 'cakes',
        type: 'cakes',
        enabled: true,
        order: 3.6,
        title: 'Cakes, Made for Every Celebration',
        subtitle: 'Freshly crafted cakes to make every special moment a little sweeter. Baked to order with pure ingredients and delivered fresh across the city.',
        content: {
          badgeText: 'NOW SERVING CAKES',
          ctaText: 'EXPLORE CAKES',
          ctaLink: '/cakes',
          showCta: true,
          itemsCount: 8,
        }
      };
      const budgetIdx = sections.findIndex(s => s.type === 'budget_friendly');
      if (budgetIdx !== -1) {
        sections.splice(budgetIdx + 1, 0, cakeSection);
      } else {
        const featIdx = sections.findIndex(s => s.type === 'featured');
        if (featIdx !== -1) {
          sections.splice(featIdx + 1, 0, cakeSection);
        } else {
          sections.push(cakeSection);
        }
      }
    }

    // Inject Combos section right after cakes
    if (!sections.some(s => s.type === 'combos')) {
      const comboSection = {
        id: 'combos',
        type: 'combos',
        enabled: true,
        order: 3.7,
        title: 'Flowers & Cakes, Curated for Double Joy',
        subtitle: 'Experience the magic of paired celebrations. Hand-tied fresh Dutch bouquets bundled with gourmet oven-fresh cakes, Belgian chocolates, and personalized greeting notes.',
        content: {
          badgeText: 'SBF SIGNATURE COMBOS & HAMPERS',
          ctaText: 'EXPLORE ALL COMBOS',
          ctaLink: '/combos',
          showCta: true,
          showPills: true,
          itemsCount: 24,
        }
      };
      const cakeIdx = sections.findIndex(s => s.type === 'cakes');
      if (cakeIdx !== -1) {
        sections.splice(cakeIdx + 1, 0, comboSection);
      } else {
        const budgetIdx = sections.findIndex(s => s.type === 'budget_friendly');
        if (budgetIdx !== -1) {
          sections.splice(budgetIdx + 1, 0, comboSection);
        } else {
          sections.push(comboSection);
        }
      }
    }

    // Inject Plants Collection showcase right after combos
    if (!sections.some(s => s.type === 'plants')) {
      const plantsSection = {
        id: 'plants',
        type: 'plants',
        enabled: true,
        order: 3.8,
        title: 'Bring Nature Into Your Space',
        subtitle:
          'Discover our curated collection of beautiful indoor plants, thoughtfully selected to bring freshness, elegance and life into every corner.',
      };
      const combosIdx = sections.findIndex(s => s.type === 'combos');
      if (combosIdx !== -1) {
        sections.splice(combosIdx + 1, 0, plantsSection);
      } else {
        const cakeIdx = sections.findIndex(s => s.type === 'cakes');
        if (cakeIdx !== -1) {
          sections.splice(cakeIdx + 1, 0, plantsSection);
        } else {
          sections.push(plantsSection);
        }
      }
    }

    // Inject SocialGallery at the bottom if not already configured
    if (!sections.some(s => s.type === 'social')) {
      sections.push({ id: 'social', type: 'social', enabled: true, order: 99, title: '', subtitle: '' });
    }

    // Ensure New Arrivals is positioned directly below Featured and above Visual Stories (video_section)
    const existingNewIdx = sections.findIndex(s => s.type === 'new' || s.type === 'new_arrivals');
    const isNewExplicitlyDisabled = homeSections.some(
      s => (s.type === 'new' || s.type === 'new_arrivals') && !s.enabled
    );
    if (!isNewExplicitlyDisabled) {
      let newSection = existingNewIdx !== -1
        ? sections.splice(existingNewIdx, 1)[0]
        : {
            id: 'new',
            type: 'new',
            enabled: true,
            order: 3.1,
            title: 'Fresh New Arrivals',
            subtitle: 'Handcrafted seasonal blooms and gifts freshly added to our studio collection',
          };

      const featuredIdx = sections.findIndex(s => s.type === 'featured');
      const videoIdx = sections.findIndex(s => s.type === 'video_section');

      if (featuredIdx !== -1) {
        const targetIdx = videoIdx !== -1 && videoIdx <= featuredIdx ? videoIdx : featuredIdx + 1;
        sections.splice(targetIdx, 0, newSection);
      } else if (videoIdx !== -1) {
        sections.splice(videoIdx, 0, newSection);
      } else {
        sections.push(newSection);
      }
    }

    // On mobile: move categories before hero for better above-the-fold UX
    if (isMobile) {
      const heroIdx = sections.findIndex(s => s.type === 'hero');
      const catIdx = sections.findIndex(s => s.type === 'categories');
      if (heroIdx !== -1 && catIdx !== -1 && catIdx > heroIdx) {
        const [catSection] = sections.splice(catIdx, 1);
        sections.splice(heroIdx, 0, catSection);
      }
    }

    return sections;
  }, [homeSections, isMobile]);

  if (settingsLoading) {
    return (
      <div className="min-h-screen relative">
        <SEOHead
          title="Florist in Hyderabad | Fresh Flowers & Delivery | SBFlorist"
          description="Trusted florist in Hyderabad since 2006. Shop fresh flower bouquets, Valentine flowers in Hyderabad, red roses, cakes & gifts with same-day delivery."
          keywords="florist in hyderabad, flowers shop in hyderabad, best florist in hyderabad, online florist hyderabad, flower delivery hyderabad, valentine flowers in hyderabad, valentine bouquets in hyderabad, valentine day flowers hyderabad, valentine flower delivery hyderabad, valentine roses in hyderabad, red roses bouquet hyderabad, valentines day gifts hyderabad, valentine flowers in gachibowli, buy valentine flowers online, same day valentine flower delivery hyderabad"
          canonical="/"
          ogType="website"
          jsonLd={HOME_PAGE_SCHEMAS}
        />
        <h1 className="mx-3 sm:mx-4 md:mx-6 lg:mx-8 pt-2 sm:pt-3 pb-0.5 text-center text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-[#9D174D]">
          Florist in Hyderabad — Fresh Flowers, Bouquets &amp; Gifts
        </h1>
        <HomePageSkeleton />
        <Suspense fallback={null}>
          <HomeSeoSection />
        </Suspense>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <SEOHead
          title="Florist in Hyderabad | Fresh Flowers & Delivery | SBFlorist"
          description="Trusted florist in Hyderabad since 2006. Shop fresh flower bouquets, roses, cakes & gift hampers from Spring Blossoms Florist with same-day delivery."
          keywords="florist in hyderabad, flowers shop in hyderabad, best florist in hyderabad, online florist hyderabad, flower shop in hyderabad, spring blossoms florist"
          canonical="/"
          ogType="website"
          jsonLd={HOME_PAGE_SCHEMAS}
        />
        <div className="text-center max-w-md mx-auto py-16 px-4">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Florist in Hyderabad — Fresh Flowers, Bouquets &amp; Gifts</h1>
          <p className="text-gray-600">{error}</p>
        </div>
        <Suspense fallback={null}>
          <HomeSeoSection />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <SEOHead
        title="Florist in Hyderabad | Fresh Flowers & Delivery | SBFlorist"
        description="Trusted florist in Hyderabad since 2006. Shop fresh flower bouquets, Valentine flowers in Hyderabad, red roses, cakes & gifts with same-day delivery."
        keywords="florist in hyderabad, flowers shop in hyderabad, best florist in hyderabad, online florist hyderabad, flower delivery hyderabad, valentine flowers in hyderabad, valentine bouquets in hyderabad, valentine day flowers hyderabad, valentine flower delivery hyderabad, valentine roses in hyderabad, red roses bouquet hyderabad, valentines day gifts hyderabad, valentine flowers in gachibowli, buy valentine flowers online, same day valentine flower delivery hyderabad"
        canonical="/"
        ogType="website"
        jsonLd={HOME_PAGE_SCHEMAS}
      />

      {/* Offer Popup — preloaded when offer resolves, stays mounted for smooth exit animation */}
      {normalizedOffer !== null && (
        <Suspense fallback={null}>
          <OfferPopup
            isOpen={isOfferOpen}
            onClose={closeOffer}
            offer={normalizedOffer}
            trackCtaClick={trackCtaClick}
            trackCouponCopy={trackCouponCopy}
          />
        </Suspense>
      )}

      {/* Debug button - development only */}
      {process.env.NODE_ENV === 'development' && (
        <button
          type="button"
          onClick={() => {
            Object.keys(sessionStorage).forEach((k) => {
              if (k.startsWith('offer_shown_') || k === 'sbf_offer_popup_closed') {
                sessionStorage.removeItem(k);
              }
            });
            Object.keys(localStorage).forEach((k) => {
              if (k.startsWith('offer_shown_')) {
                localStorage.removeItem(k);
              }
            });
            window.location.reload();
          }}
          className="fixed bottom-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg z-50"
        >
          Reset Offers
        </button>
      )}

      {enabledSections.map((section, index) => {
        switch (section.type) {
          case 'hero':
            return (
              <section key={`hero-${index}`} className="relative w-full">
                <Suspense fallback={null}>
                  <SeasonalCampaignHomeSection />
                </Suspense>
                <h1 className="mx-3 sm:mx-4 md:mx-6 lg:mx-8 pt-2 sm:pt-3 pb-0.5 text-center text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-[#9D174D]">
                  Florist in Hyderabad — Fresh Flowers, Bouquets &amp; Gifts
                </h1>
                <div className="relative w-full overflow-hidden">
                  <HomeHero />
                </div>
                {isValentineEnabled && valentineSettings && (
                  <Suspense fallback={null}>
                    <ValentineHomeSections settings={valentineSettings} offers={valentineOffers} />
                  </Suspense>
                )}
              </section>
            );

          case 'categories':
            return (
              <div key={`categories-${index}`} className="relative">
                <Categories
                  title={section.title}
                  subtitle={section.subtitle}
                />
              </div>
            );

          case 'whychooseus':
            return (
              <div key={`whychooseus-${index}`} className="relative">
                <WhyChooseUs />
              </div>
            );

          case 'featured':
            return (
              <div
                key={`featured-${index}`}
                className="bg-white/30 py-12 md:py-20"
              >
                <ProductGrid
                  products={featuredProducts}
                  title={section.title || "✨ Featured Collection"}
                  subtitle={section.subtitle || "Explore our most popular floral arrangements"}
                  loading={loading}
                  onAddToCart={handleAddToCart}
                />
              </div>
            );

          case 'budget_friendly':
            return (
              <LazyBelowFold key={`budget_friendly-${index}`} className="relative" minHeight="min-h-[380px]">
                <BudgetFriendlySection
                  section={section as any}
                  onAddToCart={handleAddToCart}
                />
              </LazyBelowFold>
            );

          case 'cakes':
            return (
              <LazyBelowFold key={`cakes-${index}`} className="relative" minHeight="min-h-[380px]">
                <CakesSection section={section as any} onAddToCart={handleAddToCart} />
              </LazyBelowFold>
            );

          case 'combos':
            return (
              <LazyBelowFold key={`combos-${index}`} className="relative" minHeight="min-h-[380px]">
                <CombosSection section={section as any} onAddToCart={handleAddToCart} />
              </LazyBelowFold>
            );

          case 'plants':
            return (
              <LazyBelowFold key={`plants-${index}`} className="relative" minHeight="min-h-[420px]">
                <HomePlantsSection onAddToCart={handleAddToCart} />
              </LazyBelowFold>
            );

          case 'occasions':
            return (
              <LazyBelowFold key={`occasions-${index}`} className="relative" minHeight="min-h-[380px]">
                <OccasionsSection
                  section={section as any}
                  onAddToCart={handleAddToCart}
                />
              </LazyBelowFold>
            );

          case 'offers':
            return (
              <LazyBelowFold key={`offers-${index}`} className="relative" minHeight="min-h-[360px]">
                <PromotionalBanners />
              </LazyBelowFold>
            );

          case 'video_section':
            return (
              <LazyBelowFold key={`video_section-${index}`} className="relative" minHeight="min-h-[480px] bg-slate-950">
                <VideoShowcase />
              </LazyBelowFold>
            );

          case 'new':
          case 'new_arrivals':
            return (
              <LazyBelowFold key={`new-${index}`} minHeight="min-h-[380px]">
                <NewArrivals
                  products={newProducts}
                  title={section.title}
                  subtitle={section.subtitle}
                  loading={loading}
                  onAddToCart={handleAddToCart}
                />
              </LazyBelowFold>
            );

          case 'philosophy':
            return (
              <section
                key={`philosophy-${index}`}
                className="px-3 xs:px-4 sm:px-6 md:px-8 lg:px-12 py-16 md:py-24 bg-gradient-to-br from-purple-100 via-blue-100 to-green-100"
              >
                <div className="w-full max-w-7xl 2xl:max-w-[1560px] 3xl:max-w-[1840px] 4xl:max-w-[2160px] mx-auto">
                  <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 md:gap-10 lg:gap-12 xl:gap-16 2xl:gap-20 3xl:gap-24 items-center">
                    <div className="w-full lg:w-1/2 flex justify-center">
                      <div className="relative aspect-square overflow-hidden rounded-xl sm:rounded-2xl lg:rounded-3xl shadow-xl lg:shadow-2xl mx-auto w-full max-w-sm sm:max-w-md lg:max-w-lg 2xl:max-w-xl 3xl:max-w-2xl">
                        <img
                          src={section.content?.image || "/placeholder.svg"}
                          alt={section.title || "Artisan Florist"}
                          width={640}
                          height={640}
                          className="object-cover w-full h-full transition-transform duration-700 hover:scale-105"
                          loading="lazy"
                          decoding="async"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                      </div>
                    </div>
                    <div className="w-full lg:w-1/2 flex flex-col justify-center text-center lg:text-left">
                      <div className="inline-block text-xs sm:text-sm uppercase tracking-wider text-rose-800 font-bold mb-3 sm:mb-4 px-3 sm:px-4 py-1.5 sm:py-2 bg-rose-100 rounded-full w-fit mx-auto lg:mx-0">
                        Our Philosophy
                      </div>
                      <h2 className="text-xl xs:text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-black text-gray-800 mb-3 sm:mb-4 md:mb-5 lg:mb-6 leading-tight">
                        {section.title || "Artfully Crafted Botanical Experiences"}
                      </h2>
                      <p className="text-gray-700 mb-4 sm:mb-6 md:mb-7 lg:mb-8 text-sm sm:text-base md:text-lg lg:text-xl leading-relaxed px-2 lg:px-0">
                        {section.subtitle || "Every arrangement we create is a unique work of art, designed to bring beauty and tranquility into your everyday spaces."}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            );

          case 'social':
            return (
              <LazyBelowFold key={`social-${index}`} className="relative" minHeight="min-h-[320px]">
                <SocialFeed />
              </LazyBelowFold>
            );

          default:
            return null;
        }
      })}

      {/* SEO Showcase Section (includes Frequently Asked Questions matching FAQPage schema) */}
      <Suspense fallback={null}>
        <HomeSeoSection />
      </Suspense>

      {/* Valentine marketing overlays */}
      {isValentineEnabled && Boolean(valentineSettings?.marketing?.exitIntentPopup) && Boolean(valentineSettings?.marketing?.exitIntentCode) && (
        <Suspense fallback={null}>
          <ExitIntentPopup 
            enabled={Boolean(valentineSettings?.marketing?.exitIntentPopup)} 
            title={valentineSettings?.marketing?.exitIntentTitle || "Special Valentine Offer 🌹"}
            subtitle={valentineSettings?.marketing?.exitIntentSubtitle || "Enjoy a seasonal discount on your romantic flower arrangements!"}
            code={valentineSettings?.marketing?.exitIntentCode || ""}
          />
        </Suspense>
      )}
      {isValentineEnabled && Boolean(valentineSettings?.marketing?.recentPurchaseNotifications) && (
        <Suspense fallback={null}>
          <RecentPurchases enabled={true} />
        </Suspense>
      )}

    </div>
  );
};

export default HomePage;
