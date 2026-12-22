import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Leaf,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import SEOHead, { SITE_ORIGIN } from "@/components/seo/SEOHead";
import { EditorialProductCard } from "@/components/EditorialProductCard";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PLANT_CARE_GUIDES,
  PLANT_CARE_NEEDS,
  PLANT_FILTER_TABS,
  matchesPlantCategoryFilter,
  type PlantCareGuideCard,
  type PlantCategoryFilterId,
} from "@/data/plantsCollectionData";
import {
  isProductAvailable,
  usePlantsCatalog,
  type PlantProduct,
} from "@/hooks/usePlantsCatalog";
import {
  BotanicalLeafLoader,
  BotanicalSectionReveal,
  FloatingBotanicalLeaves,
  PlantCareNeedIcon,
} from "@/components/plants/BotanicalAnimations";
import useCart from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { promptLoginForAddToCart } from "@/utils/cartAuthHelper";
import { getProductEffectivePrice } from "@/utils/pricing";
import { getImageUrl } from "@/config";

type SortOption = "popularity" | "newest" | "price-asc" | "price-desc";
type PricePreset = "all" | "under-1000" | "1000-1500" | "above-1500";

const VALID_FILTER_IDS = new Set<PlantCategoryFilterId>([
  "all",
  "indoor",
  "air-purifying",
  "flowering",
  "succulents",
  "low-maintenance",
  "desk-tabletop",
]);

const normalizeFilterParam = (raw: string | null): PlantCategoryFilterId => {
  if (!raw) return "all";
  const cleaned = raw.trim().toLowerCase();
  if (cleaned === "indoor-plants") return "indoor";
  if (cleaned === "flowering-plants") return "flowering";
  if (cleaned === "low-maintenance-plants") return "low-maintenance";
  if (cleaned === "desk-plants") return "desk-tabletop";
  return VALID_FILTER_IDS.has(cleaned as PlantCategoryFilterId)
    ? (cleaned as PlantCategoryFilterId)
    : "all";
};

const getEffectivePlantPrice = (p: PlantProduct): number => {
  const computed = getProductEffectivePrice(p as Parameters<typeof getProductEffectivePrice>[0]);
  if (typeof computed === "number" && !Number.isNaN(computed) && computed > 0) {
    return computed;
  }
  return Number(p.discountPrice || p.price || 0);
};

export const PlantsCollectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { plants, loading, error } = usePlantsCatalog();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [activeCategory, setActiveCategory] = useState<PlantCategoryFilterId>(() =>
    normalizeFilterParam(searchParams.get("category"))
  );
  const [pricePreset, setPricePreset] = useState<PricePreset>("all");
  const [maxPriceLimit, setMaxPriceLimit] = useState<number>(5000);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>("popularity");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedGuide, setSelectedGuide] = useState<PlantCareGuideCard | null>(null);

  // Sync URL query param -> state when user navigates from homepage category cards
  useEffect(() => {
    const paramCat = normalizeFilterParam(searchParams.get("category"));
    setActiveCategory(paramCat);
  }, [searchParams]);

  // Compute dynamic ceiling from actual backend plant prices
  const catalogPriceBounds = useMemo(() => {
    if (plants.length === 0) return { min: 0, max: 3000 };
    const prices = plants
      .map((p) => getEffectivePlantPrice(p))
      .filter((n) => n > 0);
    if (prices.length === 0) return { min: 0, max: 3000 };
    return {
      min: Math.floor(Math.min(...prices) / 100) * 100,
      max: Math.ceil(Math.max(...prices) / 100) * 100,
    };
  }, [plants]);

  useEffect(() => {
    if (catalogPriceBounds.max > 0) {
      setMaxPriceLimit(catalogPriceBounds.max);
    }
  }, [catalogPriceBounds.max]);

  const handleSelectCategory = (id: PlantCategoryFilterId) => {
    setActiveCategory(id);
    const next = new URLSearchParams(searchParams);
    if (id === "all") {
      next.delete("category");
    } else {
      next.set("category", id);
    }
    setSearchParams(next, { replace: true });
  };

  const handleResetFilters = () => {
    handleSelectCategory("all");
    setPricePreset("all");
    setMaxPriceLimit(catalogPriceBounds.max || 5000);
    setInStockOnly(false);
    setSortBy("popularity");
    setSearchTerm("");
  };

  const handleAddToCart = (
    item: Parameters<typeof addToCart>[0],
    quantity = 1
  ) => {
    if (!user) {
      promptLoginForAddToCart(navigate, "/plants");
      return;
    }
    return addToCart(item, quantity);
  };

  // Category counts computed strictly from live backend plant records
  const categoryCounts = useMemo(() => {
    const counts: Record<PlantCategoryFilterId, number> = {
      all: plants.length,
      indoor: 0,
      "air-purifying": 0,
      flowering: 0,
      succulents: 0,
      "low-maintenance": 0,
      "desk-tabletop": 0,
    };
    plants.forEach((p) => {
      (["indoor", "air-purifying", "flowering", "succulents", "low-maintenance", "desk-tabletop"] as PlantCategoryFilterId[]).forEach(
        (cid) => {
          if (matchesPlantCategoryFilter(p, cid)) {
            counts[cid] += 1;
          }
        }
      );
    });
    return counts;
  }, [plants]);

  // Filtered and sorted plant products
  const filteredPlants = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    const filtered = plants.filter((plant) => {
      if (!matchesPlantCategoryFilter(plant, activeCategory)) return false;

      if (inStockOnly && !isProductAvailable(plant)) return false;

      const price = getEffectivePlantPrice(plant);
      if (price > maxPriceLimit) return false;
      if (pricePreset === "under-1000" && price >= 1000) return false;
      if (pricePreset === "1000-1500" && (price < 1000 || price > 1500)) return false;
      if (pricePreset === "above-1500" && price <= 1500) return false;

      if (q) {
        const hay = [
          plant.title,
          plant.name,
          plant.description,
          plant.subcategory,
          plant.plantAttributes?.scientificName,
          ...(Array.isArray(plant.tags) ? plant.tags : []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return getEffectivePlantPrice(a) - getEffectivePlantPrice(b);
        case "price-desc":
          return getEffectivePlantPrice(b) - getEffectivePlantPrice(a);
        case "newest": {
          const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return db - da;
        }
        case "popularity":
        default: {
          const availDiff = Number(isProductAvailable(b)) - Number(isProductAvailable(a));
          if (availDiff !== 0) return availDiff;
          const scoreA =
            Number(a.salesCount || 0) * 3 +
            Number(a.rating || 0) * 10 +
            (a.isFeatured || a.featured ? 25 : 0);
          const scoreB =
            Number(b.salesCount || 0) * 3 +
            Number(b.rating || 0) * 10 +
            (b.isFeatured || b.featured ? 25 : 0);
          return scoreB - scoreA;
        }
      }
    });

    return sorted;
  }, [plants, activeCategory, inStockOnly, pricePreset, maxPriceLimit, searchTerm, sortBy]);

  const hasActiveFilters =
    activeCategory !== "all" ||
    pricePreset !== "all" ||
    inStockOnly ||
    searchTerm.trim().length > 0 ||
    maxPriceLimit < catalogPriceBounds.max;

  // Dynamic JSON-LD structured data built strictly from real live plant products
  const structuredData = useMemo(() => {
    const itemListElements = plants.slice(0, 24).map((p, index) => {
      const canonicalId = String(p._id || p.id || p.slug || "");
      const productName = p.title || p.name || "Indoor Plant";
      const rawImg = Array.isArray(p.images) && p.images[0] ? p.images[0] : p.image;
      const resolvedImg = rawImg ? getImageUrl(rawImg) : `${SITE_ORIGIN}/images/plants/plants-page-hero.webp`;
      const effectivePrice = getEffectivePlantPrice(p);
      const rawDesc = String(p.description || "")
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      const plantDesc =
        rawDesc.length >= 25
          ? rawDesc.length > 300
            ? `${rawDesc.slice(0, 297).trim()}...`
            : rawDesc
          : `${productName} — fresh live plant styled in a decorative planter by Spring Blossoms Florist in Mehdipatnam, Hyderabad. Available for same-day delivery across Hyderabad and Secunderabad.`;

      return {
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_ORIGIN}/product/${canonicalId}`,
        item: {
          "@type": "Product",
          name: productName,
          description: plantDesc,
          image: resolvedImg,
          url: `${SITE_ORIGIN}/product/${canonicalId}`,
          sku: canonicalId,
          mpn: canonicalId,
          category: "Live Plants",
          brand: {
            "@type": "Brand",
            name: "Spring Blossoms Florist",
          },
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: effectivePrice,
            validFrom: "2026-01-01",
            priceValidUntil: "2027-12-31",
            itemCondition: "https://schema.org/NewCondition",
            availability: isProductAvailable(p)
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            url: `${SITE_ORIGIN}/product/${canonicalId}`,
            hasMerchantReturnPolicy: {
              "@type": "MerchantReturnPolicy",
              applicableCountry: "IN",
              returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
              merchantReturnLink: `${SITE_ORIGIN}/refund-policy`,
            },
            shippingDetails: {
              "@type": "OfferShippingDetails",
              shippingRate: {
                "@type": "MonetaryAmount",
                value: effectivePrice >= 999 ? "0" : "150",
                currency: "INR",
              },
              shippingDestination: {
                "@type": "DefinedRegion",
                addressCountry: "IN",
                addressRegion: "Telangana",
              },
              deliveryTime: {
                "@type": "ShippingDeliveryTime",
                handlingTime: {
                  "@type": "QuantitativeValue",
                  minValue: 0,
                  maxValue: 0,
                  unitCode: "DAY",
                },
                transitTime: {
                  "@type": "QuantitativeValue",
                  minValue: 0,
                  maxValue: 1,
                  unitCode: "DAY",
                },
              },
            },
            seller: {
              "@type": "Organization",
              "@id": `${SITE_ORIGIN}/#organization`,
              name: "Spring Blossoms Florist",
              url: `${SITE_ORIGIN}/`,
            },
          },
        },
      };
    });

    const collectionSchema: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${SITE_ORIGIN}/plants#webpage`,
      url: `${SITE_ORIGIN}/plants`,
      name: "Plants Online | Indoor Plants & Green Collections – Spring Blossoms Florist",
      description:
        "Shop beautiful indoor plants at Spring Blossoms Florist. Discover air-purifying plants, flowering plants, succulents and low-maintenance greenery to elevate your space.",
      isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
      about: { "@id": `${SITE_ORIGIN}/#organization` },
    };

    if (itemListElements.length > 0) {
      collectionSchema.mainEntity = {
        "@type": "ItemList",
        name: "Spring Blossoms Florist Plants Collection",
        numberOfItems: itemListElements.length,
        itemListElement: itemListElements,
      };
    }

    return [collectionSchema];
  }, [plants]);

  const scrollToCatalog = () => {
    const el = document.getElementById("plants-catalog");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF9F4] text-[#164B35]">
      <SEOHead
        title="Plants Online | Indoor Plants & Green Collections – Spring Blossoms Florist"
        description="Shop beautiful indoor plants at Spring Blossoms Florist. Discover air-purifying plants, flowering plants, succulents and low-maintenance greenery to elevate your space."
        keywords="buy plants online, indoor plants hyderabad, air purifying plants, flowering plants, succulents, low maintenance plants, jade plants, snake plant, zz plant, bonsai hyderabad, Spring Blossoms Florist"
        canonical="/plants"
        ogType="website"
        ogImage={`${SITE_ORIGIN}/images/plants/plants-page-hero.webp`}
        ogImageAlt="Curated luxury indoor plants in designer ceramic planters by Spring Blossoms Florist"
        breadcrumbs={[
          { name: "Home", item: "/" },
          { name: "Plants", item: "/plants" },
        ]}
        jsonLd={structuredData}
      />

      {/* =================================================================== */}
      {/* A. BOTANICAL HERO BANNER — "THE ART OF LIVING GREEN"                */}
      {/* =================================================================== */}
      <section className="relative overflow-hidden bg-[#164B35] text-white">
        <div className="absolute inset-0">
          <img
            src="/images/plants/plants-page-hero.webp"
            alt="Luxury curated indoor plants styled in architectural ceramic planters"
            width={1344}
            height={756}
            loading="eager"
            className="h-full w-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#164B35]/95 via-[#164B35]/78 to-[#164B35]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#164B35]/90 via-transparent to-[#164B35]/30" />
        </div>

        <FloatingBotanicalLeaves variant="dark" density="rich" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-24">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex items-center gap-2 text-xs font-medium text-[#FAF9F4]/80"
          >
            <Link to="/" className="transition-colors hover:text-[#C5A46D]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#A8C3A0]/70" />
            <span className="text-[#FAF9F4]" aria-current="page">
              Plants Collection
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-10">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 backdrop-blur-md">
                <Leaf className="h-3.5 w-3.5 text-[#C5A46D]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FAF9F4]">
                  Spring Blossoms Botanical Collection
                </span>
              </div>

              <h1
                className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-serif font-semibold tracking-tight text-white leading-[1.06]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The Art of{" "}
                <span className="italic font-normal text-[#A8C3A0]">
                  Living Green
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[#FAF9F4]/85">
                Elevate homes, workspaces, and thoughtful gifting with hand-picked
                indoor plants, sculptural ceramic planters, resilient low-light
                varieties, and collector bonsai—delivered fresh across Hyderabad.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={scrollToCatalog}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#FAF9F4] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#164B35] shadow-lg transition-all duration-300 hover:bg-[#C5A46D] hover:text-[#164B35]"
                >
                  <span>Explore the Collection</span>
                  <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                </button>

                <a
                  href="#plant-care-essentials"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
                >
                  <BookOpen className="h-4 w-4 text-[#C5A46D]" />
                  <span>Plant Care Guide</span>
                </a>
              </div>
            </div>

            {/* Selective Glassmorphic Botanical Atelier Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/25 bg-white/12 p-6 backdrop-blur-md shadow-[0_20px_50px_-18px_rgba(0,0,0,0.4)]">
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                      Live Nursery Catalog
                    </p>
                    <p
                      className="mt-1 text-xl font-serif font-medium text-white"
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    >
                      Curated in Hyderabad
                    </p>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A46D]/50 bg-[#164B35]/60 text-[#C5A46D]">
                    <Sparkles className="h-5 w-5" />
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-white/10 px-3 py-3">
                    <p className="text-lg sm:text-xl font-semibold text-white">
                      {loading ? "—" : plants.length}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#FAF9F4]/75">
                      Live Varieties
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/10 px-3 py-3">
                    <p className="text-lg sm:text-xl font-semibold text-white">
                      Ceramic
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#FAF9F4]/75">
                      Ready Planters
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/10 px-3 py-3">
                    <p className="text-lg sm:text-xl font-semibold text-white">
                      Same-Day
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#FAF9F4]/75">
                      Order by 6 PM
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* B & C. FILTERS, SORTING & LIVE PRODUCT LISTING                      */}
      {/* =================================================================== */}
      <section
        id="plants-catalog"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 scroll-mt-20"
      >
        {/* Category Pill Navigation */}
        <div className="flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
                Botanical Shop
              </p>
              <h2
                className="mt-1 text-2xl sm:text-3xl font-serif font-semibold text-[#164B35]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Shop Curated Plants
              </h2>
            </div>

            <p className="text-sm text-[#245C42]/80">
              Showing{" "}
              <span className="font-semibold text-[#164B35]">
                {filteredPlants.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#164B35]">
                {plants.length}
              </span>{" "}
              living plants
            </p>
          </div>

          {/* Horizontal Scrollable Category Tabs */}
          <div
            role="tablist"
            aria-label="Filter plants by category"
            className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar"
          >
            {PLANT_FILTER_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              const count = categoryCounts[tab.id];
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectCategory(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "border-[#164B35] bg-[#164B35] text-[#FAF9F4] shadow-sm"
                      : "border-[#A8C3A0]/45 bg-white text-[#164B35] hover:border-[#C5A46D] hover:bg-[#FAF9F4]"
                  }`}
                >
                  <span>{tab.label}</span>
                  {!loading && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-[#FAF9F4] text-[#245C42]"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Refined Filter & Sort Toolbar */}
          <div className="rounded-2xl border border-[#A8C3A0]/35 bg-white p-4 sm:p-5 shadow-[0_8px_24px_-16px_rgba(22,75,53,0.14)]">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Search Box */}
              <div className="md:col-span-4 relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#245C42]/60" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search ZZ plant, snake plant, bonsai, jade..."
                  aria-label="Search plants"
                  className="w-full rounded-full border border-[#A8C3A0]/45 bg-[#FAF9F4] py-2.5 pl-10 pr-9 text-sm text-[#164B35] placeholder:text-[#245C42]/50 focus:border-[#164B35] focus:bg-white focus:outline-none"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#245C42]/60 hover:text-[#164B35]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Price Presets + Range */}
              <div className="md:col-span-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#245C42]/70 mr-1">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#C5A46D]" />
                  Price:
                </span>
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "under-1000", label: "Under ₹1,000" },
                    { id: "1000-1500", label: "₹1,000–₹1,500" },
                    { id: "above-1500", label: "₹1,500+" },
                  ] as Array<{ id: PricePreset; label: string }>
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setPricePreset(preset.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      pricePreset === preset.id
                        ? "bg-[#245C42] text-white"
                        : "bg-[#FAF9F4] text-[#164B35] hover:bg-[#A8C3A0]/25"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Availability Toggle & Sort Select */}
              <div className="md:col-span-3 flex flex-wrap sm:flex-nowrap items-center justify-between md:justify-end gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#164B35] select-none">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-[#A8C3A0] accent-[#164B35]"
                  />
                  <span>In Stock Only</span>
                </label>

                <select
                  aria-label="Sort plants"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-full border border-[#A8C3A0]/50 bg-[#FAF9F4] px-3.5 py-2 text-xs font-medium text-[#164B35] focus:border-[#164B35] focus:outline-none"
                >
                  <option value="popularity">Sort: Popularity</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Max Price Slider + Reset Bar */}
            {catalogPriceBounds.max > catalogPriceBounds.min && (
              <div className="mt-4 pt-3.5 border-t border-[#A8C3A0]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 max-w-md">
                  <span className="text-xs font-medium text-[#245C42]/80 whitespace-nowrap">
                    Max Price:{" "}
                    <strong className="text-[#164B35]">
                      ₹{maxPriceLimit.toLocaleString("en-IN")}
                    </strong>
                  </span>
                  <input
                    type="range"
                    min={Math.max(500, catalogPriceBounds.min)}
                    max={catalogPriceBounds.max}
                    step={50}
                    value={maxPriceLimit}
                    onChange={(e) => setMaxPriceLimit(Number(e.target.value))}
                    aria-label="Maximum plant price"
                    className="w-full accent-[#164B35] cursor-pointer"
                  />
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 self-start sm:self-auto text-xs font-semibold text-[#164B35] hover:text-[#C5A46D] transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset All Filters</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Product Grid Results */}
        <div className="mt-8 sm:mt-10">
          {loading ? (
            <BotanicalLeafLoader label="Loading live indoor plants from our nursery..." />
          ) : error ? (
            <div className="rounded-3xl border border-[#A8C3A0]/40 bg-white px-6 py-14 text-center">
              <Leaf className="mx-auto h-9 w-9 text-[#245C42]" />
              <p className="mt-3 text-base font-medium text-[#164B35]">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#164B35] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#245C42]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Try Again</span>
              </button>
            </div>
          ) : filteredPlants.length === 0 ? (
            <div className="rounded-3xl border border-[#A8C3A0]/40 bg-white px-6 py-14 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF9F4] border border-[#A8C3A0]/40">
                <Leaf className="h-6 w-6 text-[#245C42]" />
              </div>
              <h3
                className="mt-4 text-xl font-serif font-semibold text-[#164B35]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                No plants match your current filters
              </h3>
              <p className="mt-2 max-w-md mx-auto text-sm text-[#245C42]/80">
                {plants.length > 0
                  ? "Try clearing a filter or exploring all available varieties in our curated collection."
                  : "Fresh indoor plants are being stocked in our catalog. Check back shortly or explore our flower collections."}
              </p>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#164B35] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#245C42]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Show All Plants</span>
                </button>
              ) : (
                <Link
                  to="/shop"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#164B35] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#245C42]"
                >
                  <span>Browse All Collections</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {filteredPlants.map((plant, idx) => (
                <motion.div
                  key={String(plant._id || plant.id || idx)}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(idx * 0.04, 0.28),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <EditorialProductCard
                    product={plant}
                    index={idx}
                    contextLabel="Plants Collection"
                    onAddToCart={handleAddToCart}
                    className="border-[#A8C3A0]/35 hover:border-[#C5A46D]/75"
                  />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* D. PLANT CARE ESSENTIALS — "EVERYTHING YOUR PLANT NEEDS TO THRIVE"  */}
      {/* =================================================================== */}
      <section
        id="plant-care-essentials"
        className="relative overflow-hidden bg-white border-y border-[#A8C3A0]/25 py-16 sm:py-20 scroll-mt-20"
      >
        <FloatingBotanicalLeaves variant="light" density="subtle" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BotanicalSectionReveal className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C5A46D]">
              Botanical Care Essentials
            </p>
            <h2
              className="mt-2 text-2xl sm:text-3xl md:text-4xl font-serif font-semibold text-[#164B35]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Everything Your Plant Needs to Thrive
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#245C42]/80 leading-relaxed">
              Practical, Hyderabad-tested care guidance covering light, watering,
              placement, difficulty, and pet safety for our living collection.
            </p>
          </BotanicalSectionReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
            {PLANT_CARE_NEEDS.map((need, idx) => (
              <BotanicalSectionReveal
                key={need.id}
                delay={idx * 0.06}
                yOffset={18}
              >
                <div className="h-full rounded-2xl border border-[#A8C3A0]/35 bg-[#FAF9F4]/85 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#C5A46D]/70 hover:bg-white hover:shadow-md">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-[#A8C3A0]/35 shadow-sm">
                    <PlantCareNeedIcon iconKey={need.iconKey} />
                  </div>
                  <h3
                    className="mt-4 text-base font-serif font-semibold text-[#164B35]"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    {need.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#C5A46D]">
                    {need.summary}
                  </p>
                  <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[#245C42]/80">
                    {need.detail}
                  </p>
                </div>
              </BotanicalSectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* E. INTERACTIVE PLANT CARE GUIDE CARDS (3 EDITORIAL GUIDES)          */}
      {/* =================================================================== */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <BotanicalSectionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C5A46D]">
              Florist Care Journal
            </p>
            <h2
              className="mt-2 text-2xl sm:text-3xl md:text-4xl font-serif font-semibold text-[#164B35]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Plant Care Guides
            </h2>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#245C42]/80">
              Simple rituals from our florists to keep every leaf vibrant and
              long-lasting.
            </p>
          </div>
        </BotanicalSectionReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANT_CARE_GUIDES.map((guide, idx) => (
            <BotanicalSectionReveal
              key={guide.id}
              delay={idx * 0.08}
              yOffset={22}
            >
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#A8C3A0]/35 bg-white shadow-[0_10px_28px_-16px_rgba(22,75,53,0.16)] transition-all duration-400 hover:-translate-y-1 hover:border-[#C5A46D]/75 hover:shadow-[0_22px_40px_-18px_rgba(22,75,53,0.24)]">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#eef3ec]">
                  <img
                    src={guide.image}
                    alt={guide.alt}
                    width={900}
                    height={675}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <span className="absolute left-3.5 top-3.5 rounded-full border border-white/50 bg-white/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#164B35] backdrop-blur-md">
                    {guide.readTime}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
                    {guide.tagline}
                  </p>
                  <h3
                    className="mt-1.5 text-xl font-serif font-semibold text-[#164B35]"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    {guide.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#245C42]/80">
                    {guide.excerpt}
                  </p>

                  <button
                    type="button"
                    onClick={() => setSelectedGuide(guide)}
                    className="mt-5 inline-flex items-center gap-2 self-start text-sm font-semibold text-[#164B35] border-b border-[#C5A46D] pb-1 transition-colors hover:text-[#245C42]"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </article>
            </BotanicalSectionReveal>
          ))}
        </div>

        {/* Helpful Botanical Sub-Category Internal Links */}
        <BotanicalSectionReveal className="mt-14 rounded-2xl border border-[#A8C3A0]/35 bg-white p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3
                className="text-lg sm:text-xl font-serif font-semibold text-[#164B35]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Explore More Botanical Collections
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[#245C42]/80">
                Browse dedicated collections crafted for homes, offices, and
                gifting across Hyderabad &amp; Secunderabad.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {[
                { label: "Indoor Plants", to: "/shop/indoor-plants" },
                { label: "Outdoor Plants", to: "/shop/outdoor-plants" },
                { label: "Live Plants", to: "/shop/live-plants" },
                { label: "Succulents", to: "/shop/succulents" },
                { label: "Air Purifying", to: "/shop/air-purifying" },
                { label: "Flower Bouquets", to: "/bouquets" },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C3A0]/50 bg-[#FAF9F4] px-4 py-1.5 text-xs font-medium text-[#164B35] transition-colors hover:border-[#164B35] hover:bg-[#164B35] hover:text-white"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </div>
        </BotanicalSectionReveal>
      </section>

      {/* Interactive Care Guide Detail Dialog */}
      <Dialog
        open={Boolean(selectedGuide)}
        onOpenChange={(open) => {
          if (!open) setSelectedGuide(null);
        }}
      >
        <DialogContent className="max-w-xl rounded-3xl border-[#A8C3A0]/40 bg-[#FAF9F4] p-0 overflow-hidden">
          {selectedGuide && (
            <>
              <div className="relative h-52 w-full overflow-hidden">
                <img
                  src={selectedGuide.image}
                  alt={selectedGuide.alt}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#164B35]/85 via-[#164B35]/20 to-transparent" />
                <div className="absolute bottom-4 left-6 right-6 text-white">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
                    {selectedGuide.tagline} • {selectedGuide.readTime}
                  </p>
                  <DialogHeader className="mt-1 text-left">
                    <DialogTitle
                      className="text-2xl font-serif font-semibold text-white"
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    >
                      {selectedGuide.title}
                    </DialogTitle>
                    <DialogDescription className="text-xs sm:text-sm text-white/85">
                      {selectedGuide.excerpt}
                    </DialogDescription>
                  </DialogHeader>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <ul className="space-y-3">
                  {selectedGuide.tips.map((tip, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[#164B35]/90"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#164B35] text-white">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>

                <div className="rounded-2xl border border-[#C5A46D]/45 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
                    SBF Florist Pro Tip
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#245C42]">
                    {selectedGuide.proTip}
                  </p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PlantsCollectionPage;
