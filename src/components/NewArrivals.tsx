import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Flower2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { Product } from "./ProductGrid";
import {
  CAROUSEL_CARD_WIDTH_CLASS,
  HorizontalCarouselTrack,
  SECTION_CONTAINER_CLASS,
  useHorizontalCarousel,
} from "./HorizontalProductCarousel";
import {
  EditorialProductCard,
  EditorialProductCardSkeleton,
} from "./EditorialProductCard";

type NewArrivalsProps = {
  products: Product[];
  title?: string;
  subtitle?: string;
  loading?: boolean;
  onAddToCart?: (item: any, quantity: number) => boolean;
};

type FilterTab = {
  id: string;
  label: string;
};

const FILTER_TABS: FilterTab[] = [
  { id: "all", label: "All Arrivals" },
  { id: "roses", label: "Roses" },
  { id: "luxury", label: "Luxury Bouquets" },
  { id: "romantic", label: "Romantic" },
  { id: "anniversary", label: "Anniversary" },
  { id: "bestsellers", label: "Best Sellers" },
];

export const NewArrivals = ({
  products,
  title,
  subtitle,
  loading,
  onAddToCart,
}: NewArrivalsProps) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("all");

  // Filter products locally based on category or tags
  const filteredProducts = useMemo(() => {
    if (!products) return [];

    // Filter out hidden products for non-admin users
    const visible =
      user?.role === "admin"
        ? products
        : products.filter((product) => !product.hidden);

    if (activeTab === "all") return visible;

    return visible.filter((product) => {
      const prodTitle = (product.title || product.name || "").toLowerCase();
      const desc = (product.description || "").toLowerCase();
      const category = (product.category || "").toLowerCase();
      const categories = (product.categories || []).map((c) => String(c).toLowerCase());

      switch (activeTab) {
        case "roses":
          return (
            category.includes("rose") ||
            prodTitle.includes("rose") ||
            categories.includes("roses") ||
            categories.includes("rose")
          );
        case "luxury":
          return (
            category.includes("luxury") ||
            prodTitle.includes("luxury") ||
            desc.includes("luxury") ||
            category.includes("bouquet") ||
            prodTitle.includes("bouquet")
          );
        case "romantic":
          return (
            category.includes("romantic") ||
            prodTitle.includes("romantic") ||
            desc.includes("romantic") ||
            prodTitle.includes("love") ||
            category.includes("love") ||
            category.includes("romance")
          );
        case "anniversary":
          return (
            category.includes("anniversary") ||
            prodTitle.includes("anniversary") ||
            desc.includes("anniversary")
          );
        case "bestsellers":
          return Boolean(
            product.featured ||
              product.isFeatured ||
              (product.rating && product.rating >= 4.5)
          );
        default:
          return true;
      }
    });
  }, [products, activeTab, user]);

  const {
    trackRef,
    canScrollPrev,
    canScrollNext,
    isDragging,
    scrollBy,
    trackProps,
  } = useHorizontalCarousel([filteredProducts.length, loading], activeTab);

  if (!loading && (!products || products.length === 0)) {
    return null;
  }

  return (
    <section
      aria-labelledby="new-arrivals-heading"
      className="relative w-full overflow-x-clip py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-[#fffbfd] via-[#fdf6f9] to-[#fffbfd] border-b border-[#EFE8E0]/80"
    >
      {/* Subtle floral ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/4 h-72 w-72 rounded-full bg-pink-200/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 right-1/4 h-72 w-72 rounded-full bg-rose-200/15 blur-3xl"
      />

      <div className={cn(SECTION_CONTAINER_CLASS, "z-10")}>
        {/* Section Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-6 sm:mb-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B93860]">
              <Flower2 className="h-3.5 w-3.5 text-[#B93860]" aria-hidden="true" />
              <span>Freshly Curated Floral Arrivals</span>
            </div>

            <h2
              id="new-arrivals-heading"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              className="mt-2 text-[26px] sm:text-[32px] lg:text-[36px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#1E1B18]"
            >
              {title || "Fresh New Arrivals"}
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#645C54]">
              {subtitle ||
                "Experience stunning floral artistry handpicked daily. Explore bespoke seasonal arrangements freshly added to our Hyderabad studio."}
            </p>
          </div>

          <div className="hidden md:flex items-center shrink-0">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-full border border-[#E3D8CD] bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#2B2522] transition-all duration-200 hover:border-[#DFB4C4] hover:bg-[#FFF9FB] hover:text-[#BE185D]"
            >
              <span>View Collection</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-5 sm:mb-6 no-scrollbar scroll-smooth">
          <div className="flex gap-1.5 bg-white/75 backdrop-blur-md p-1 rounded-full border border-[#EDE5DD] shadow-xs">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "px-4 py-2 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap transition-all duration-200",
                  activeTab === tab.id
                    ? "bg-[#BE185D] text-white shadow-sm"
                    : "text-[#645C54] hover:text-[#1E1B18] hover:bg-[#FAF5F0]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Uniform Single-Row Side-Scroll Product Carousel matching EditorialProductCard sizing */}
        {loading ? (
          <div
            role="status"
            className="flex flex-nowrap gap-3.5 sm:gap-5 overflow-x-hidden py-1"
            aria-busy="true"
            aria-label="Loading new arrivals"
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={`new-arrival-skel-${idx}`} className={CAROUSEL_CARD_WIDTH_CLASS}>
                <EditorialProductCardSkeleton />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-14 bg-white/70 backdrop-blur-sm rounded-2xl border border-[#EDE5DD]">
            <span className="text-3xl block mb-2">🌸</span>
            <p className="text-[#645C54] text-sm font-medium">
              No fresh arrivals match this collection.
            </p>
          </div>
        ) : (
          <HorizontalCarouselTrack
            trackRef={trackRef}
            isDragging={isDragging}
            trackProps={trackProps}
            ariaLabel="New arrivals floral products carousel"
            canScrollPrev={canScrollPrev}
            canScrollNext={canScrollNext}
            onScrollPrev={() => scrollBy(-1)}
            onScrollNext={() => scrollBy(1)}
            prevLabel="Previous new arrivals"
            nextLabel="Next new arrivals"
          >
            {filteredProducts.map((product, index) => (
              <div
                key={String(product._id || product.id || index)}
                className={CAROUSEL_CARD_WIDTH_CLASS}
              >
                <EditorialProductCard
                  product={product}
                  index={index}
                  onAddToCart={onAddToCart}
                />
              </div>
            ))}
          </HorizontalCarouselTrack>
        )}

        {/* Mobile Bottom CTA */}
        <div className="mt-7 flex justify-center md:hidden">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-[#E3D8CD] bg-white px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2B2522] transition-colors hover:border-[#DFB4C4] hover:text-[#BE185D]"
          >
            <span>View Collection</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default NewArrivals;
