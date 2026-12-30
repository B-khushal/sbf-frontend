import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  Leaf,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import SEOHead, { SITE_ORIGIN } from "@/components/seo/SEOHead";
import {
  EditorialProductCard,
  EditorialProductCardSkeleton,
} from "@/components/EditorialProductCard";
import {
  PLANT_FILTER_TABS,
  matchesPlantCategoryFilter,
  type PlantCategoryFilterId,
} from "@/data/plantsCollectionData";
import {
  isProductAvailable,
  usePlantsCatalog,
  type PlantProduct,
} from "@/hooks/usePlantsCatalog";
import useCart from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { promptLoginForAddToCart } from "@/utils/cartAuthHelper";
import { getProductEffectivePrice } from "@/utils/pricing";
import { getImageUrl } from "@/config";

type SortOption = "popularity" | "newest" | "price-asc" | "price-desc";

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
  const computed = getProductEffectivePrice(
    p as Parameters<typeof getProductEffectivePrice>[0]
  );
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
  const [sortBy, setSortBy] = useState<SortOption>("popularity");
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    setActiveCategory(normalizeFilterParam(searchParams.get("category")));
  }, [searchParams]);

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
    setSortBy("popularity");
    setSearchTerm("");
  };

  const handleAddToCart = async (
    item: Parameters<typeof addToCart>[0],
    quantity = 1
  ) => {
    const cartItem = {
      ...item,
      quantity: quantity || item?.quantity || 1,
    };
    if (!user) {
      promptLoginForAddToCart(
        navigate,
        cartItem,
        window.location.pathname + window.location.search
      );
      return;
    }
    return await addToCart(cartItem);
  };

  // Compute live counts per category and show only tabs that actually have products
  const visibleTabs = useMemo(() => {
    return PLANT_FILTER_TABS.map((tab) => {
      const count =
        tab.id === "all"
          ? plants.length
          : plants.filter((p) => matchesPlantCategoryFilter(p, tab.id)).length;
      return { ...tab, count };
    }).filter((tab) => tab.id === "all" || tab.count > 0);
  }, [plants]);

  const filteredPlants = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    const filtered = plants.filter((plant) => {
      if (!matchesPlantCategoryFilter(plant, activeCategory)) return false;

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
          const availDiff =
            Number(isProductAvailable(b)) - Number(isProductAvailable(a));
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
  }, [plants, activeCategory, searchTerm, sortBy]);

  const hasActiveFilters =
    activeCategory !== "all" || searchTerm.trim().length > 0;

  // Dynamic JSON-LD structured data built strictly from real live plant products
  const structuredData = useMemo(() => {
    const itemListElements = plants.slice(0, 24).map((p, index) => {
      const canonicalId = String(p._id || p.id || p.slug || "");
      const productName = p.title || p.name || "Indoor Plant";
      const rawImg =
        Array.isArray(p.images) && p.images[0] ? p.images[0] : p.image;
      const resolvedImg = rawImg
        ? getImageUrl(rawImg)
        : `${SITE_ORIGIN}/images/og-preview.jpg`;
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
              returnPolicyCategory:
                "https://schema.org/MerchantReturnNotPermitted",
              merchantReturnLink: `${SITE_ORIGIN}/refund-policy`,
            },
            shippingDetails: {
              "@type": "OfferShippingDetails",
              shippingRate: {
                "@type": "MonetaryAmount",
                value: "150",
                currency: "INR",
              },
              shippingDestination: {
                "@type": "DefinedRegion",
                addressCountry: "IN",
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
      name: "Plants in Hyderabad | Indoor Plants Near Me | SBFlorist",
      description:
        "Buy indoor plants in Hyderabad with same-day delivery near you. Shop ZZ plants, snake plants, bonsai, succulents & ceramic planters at Spring Blossoms Florist.",
      isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
      about: { "@id": `${SITE_ORIGIN}/#organization` },
    };

    if (itemListElements.length > 0) {
      collectionSchema.mainEntity = {
        "@type": "ItemList",
        name: "Indoor Plants & Planters in Hyderabad – Spring Blossoms Florist",
        numberOfItems: itemListElements.length,
        itemListElement: itemListElements,
      };
    }

    return [collectionSchema];
  }, [plants]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1E1B18]">
      <SEOHead
        title="Plants in Hyderabad | Indoor Plants Near Me | SBFlorist"
        description="Buy indoor plants in Hyderabad with same-day delivery near you. Shop ZZ plants, snake plants, bonsai, succulents & ceramic planters at Spring Blossoms Florist."
        keywords="plants in hyderabad, plants near me, indoor plants in hyderabad, buy plants online hyderabad, plant shop near me, plant nursery hyderabad, zz plant hyderabad, snake plant hyderabad, bonsai ficus hyderabad, peperomia plant hyderabad, succulent plants hyderabad, jade plant hyderabad, same day plant delivery hyderabad, plants delivery in gachibowli, Spring Blossoms Florist"
        canonical="/plants"
        ogType="website"
        breadcrumbs={[
          { name: "Home", item: "/" },
          { name: "Plants in Hyderabad", item: "/plants" },
        ]}
        jsonLd={structuredData}
      />

      {/* Minimal Editorial Header */}
      <header className="border-b border-[#E7ECE5] bg-gradient-to-b from-[#F5F8F4] to-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-8 sm:pt-8 sm:pb-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs font-medium text-[#645C54]"
          >
            <Link to="/" className="transition-colors hover:text-[#164B35]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#9A8E83]" />
            <span className="text-[#164B35]" aria-current="page">
              Plants
            </span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#245C42]">
                <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Indoor Plants in Hyderabad</span>
              </div>
              <h1
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="mt-2 text-3xl sm:text-4xl font-semibold tracking-[-0.015em] text-[#1E1B18] leading-tight"
              >
                Indoor Plants &amp; Planters in Hyderabad
              </h1>
              <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#645C54]">
                Hand-picked ZZ plants, snake plants, bonsai &amp; succulents in ceramic planters — same-day plant delivery near you across Hyderabad &amp; Secunderabad.
              </p>
            </div>

            {!loading && (
              <p className="text-xs sm:text-sm text-[#645C54] shrink-0">
                Showing{" "}
                <span className="font-semibold text-[#1E1B18]">
                  {filteredPlants.length}
                </span>{" "}
                {filteredPlants.length === 1 ? "plant" : "plants"}
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Catalog Section */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Clean Single-Row Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-7">
          {/* Category Pills */}
          {visibleTabs.length > 1 && (
            <div
              role="tablist"
              aria-label="Filter plants by category"
              className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
            >
              {visibleTabs.map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectCategory(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      isActive
                        ? "border-[#164B35] bg-[#164B35] text-white"
                        : "border-[#DCE4D9] bg-white text-[#245C42] hover:border-[#164B35]"
                    }`}
                  >
                    <span>{tab.label}</span>
                    {!loading && (
                      <span
                        className={`text-[10px] font-semibold ${
                          isActive ? "text-white/80" : "text-[#645C54]"
                        }`}
                      >
                        ({tab.count})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Compact Search & Sort */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 lg:ml-auto">
            <div className="relative flex-1 sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#7A7168]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search plants..."
                aria-label="Search plants"
                className="w-full rounded-full border border-[#DCE4D9] bg-white py-2 pl-9 pr-8 text-xs sm:text-sm text-[#1E1B18] placeholder:text-[#8A8178] focus:border-[#164B35] focus:outline-none"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A7168] hover:text-[#1E1B18]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              aria-label="Sort plants"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-full border border-[#DCE4D9] bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#1E1B18] focus:border-[#164B35] focus:outline-none cursor-pointer"
            >
              <option value="popularity">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold text-[#164B35] hover:bg-[#EDF3EC] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5"
            aria-busy="true"
            aria-label="Loading plants"
          >
            {Array.from({ length: 8 }).map((_, idx) => (
              <EditorialProductCardSkeleton key={`plant-page-skel-${idx}`} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-[#E5ECE3] bg-white px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#1E1B18]">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#164B35] px-5 py-2 text-xs font-semibold text-white hover:bg-[#245C42]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Try Again</span>
            </button>
          </div>
        ) : filteredPlants.length === 0 ? (
          <div className="rounded-2xl border border-[#E5ECE3] bg-white px-6 py-12 text-center">
            <Leaf className="mx-auto h-7 w-7 text-[#245C42]" />
            <p className="mt-3 text-base font-medium text-[#1E1B18]">
              No plants match your search
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#164B35] px-5 py-2 text-xs font-semibold text-white hover:bg-[#245C42]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Show All Plants</span>
              </button>
            ) : (
              <Link
                to="/shop"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#164B35] px-5 py-2 text-xs font-semibold text-white hover:bg-[#245C42]"
              >
                <span>Browse All Collections</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredPlants.map((plant, idx) => (
              <EditorialProductCard
                key={String(plant._id || plant.id || idx)}
                product={plant}
                index={idx}
                contextLabel="Indoor Plants"
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default PlantsCollectionPage;
