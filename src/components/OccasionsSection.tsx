import React, { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import axios from "axios";
import {
  ArrowRight,
  Award,
  Baby,
  Briefcase,
  Cake,
  Calendar,
  CalendarHeart,
  Crown,
  Flame,
  Flower,
  Flower2,
  Gem,
  Gift,
  GraduationCap,
  Heart,
  Home,
  Moon,
  PartyPopper,
  RefreshCw,
  Ribbon,
  ShoppingBag,
  Smile,
  Sparkles,
  Star,
  Sun,
  Users,
} from "lucide-react";
import productService, { OccasionData, ProductData } from "@/services/productService";
import { cn } from "@/lib/utils";
import { getImageUrl } from "@/config";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useValentine } from "@/contexts/ValentineContext";
import {
  getOccasionCloudinaryImage,
  getOccasionDesignTheme,
  resolveOccasionTargetUrl,
} from "@/data/occasionThemes";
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

const OCCASION_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Gift,
  Cake,
  Heart,
  Sparkles,
  PartyPopper,
  Crown,
  Award,
  Baby,
  Flower,
  Flower2,
  Sun,
  Moon,
  Star,
  Ribbon,
  ShoppingBag,
  Users,
  Smile,
  Flame,
  Home,
  Briefcase,
  Gem,
  GraduationCap,
  Calendar,
  CalendarHeart,
};

const OccasionIcon = ({ name, className }: { name?: string; className?: string }) => {
  const Icon = (name && OCCASION_ICON_MAP[name]) || Sparkles;
  return <Icon className={className} aria-hidden="true" />;
};

export interface OccasionsSectionProps {
  section?: {
    title?: string;
    subtitle?: string;
    styling?: {
      background?: string;
      padding?: string;
      spacing?: string;
      animation?: string;
    };
    content?: {
      maxProducts?: number;
      showRatings?: boolean;
      showReviews?: boolean;
    };
  };
  onAddToCart?: (item: any, quantity?: number) => any;
}

const OCCASION_CARD_WIDTH_CLASS =
  "w-[162px] sm:w-[196px] md:w-[216px] lg:w-[232px] shrink-0";

export const OccasionsSection: React.FC<OccasionsSectionProps> = ({
  section,
  onAddToCart,
}) => {
  const { formatPrice, convertPrice } = useCurrency();
  const { isValentineEnabled } = useValentine();

  const [occasions, setOccasions] = useState<OccasionData[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [products, setProducts] = useState<ProductData[]>([]);
  const [loadingOccasions, setLoadingOccasions] = useState<boolean>(true);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState<number>(0);

  // Tab bar scroll cues & auto-scroll refs
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabButtonsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const [tabFadeLeft, setTabFadeLeft] = useState<boolean>(false);
  const [tabFadeRight, setTabFadeRight] = useState<boolean>(false);

  // In-memory occasion products cache & active AbortController
  const productsCacheRef = useRef<Map<string, ProductData[]>>(new Map());
  const abortControllerRef = useRef<AbortController | null>(null);

  const maxProducts = section?.content?.maxProducts || 15;
  const showRatings = section?.content?.showRatings !== false;
  const showReviews = section?.content?.showReviews !== false;

  const selectedOccasion =
    occasions.find((occ) => occ.slug === selectedSlug) || occasions[0] || null;

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  // Carousel 1: Visual Occasion Discovery Cards (ALL active occasions)
  const {
    trackRef: occasionCardsTrackRef,
    canScrollPrev: canScrollCardsPrev,
    canScrollNext: canScrollCardsNext,
    isDragging: isDraggingCards,
    scrollBy: scrollCardsBy,
    trackProps: occasionCardsTrackProps,
  } = useHorizontalCarousel([occasions.length, loadingOccasions]);

  // Carousel 2: Quick Preview Curated Gift Shelf
  const {
    trackRef,
    canScrollPrev,
    canScrollNext,
    isDragging,
    scrollBy,
    trackProps,
  } = useHorizontalCarousel([products.length, loadingOccasions, loadingProducts], selectedSlug);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // 1. Fetch ALL active occasions + curated visuals + top products in ONE fast cached bundle
  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();

    const loadHomepageBundle = async () => {
      try {
        setLoadingOccasions(true);
        setFetchError(null);
        const bundle = await productService.getHomepageOccasionsBundle(maxProducts, controller.signal);
        if (!mounted || controller.signal.aborted) return;

        const activeList = Array.isArray(bundle?.occasions)
          ? bundle.occasions.filter((occ) => occ && occ.isActive !== false && occ.slug)
          : [];

        if (bundle?.productsBySlug && typeof bundle.productsBySlug === "object") {
          for (const [slug, list] of Object.entries(bundle.productsBySlug)) {
            if (Array.isArray(list)) {
              productsCacheRef.current.set(slug, list.slice(0, maxProducts));
            }
          }
        }

        setOccasions(activeList);
        if (activeList.length > 0) {
          const nextSlug =
            selectedSlug && activeList.some((o) => o.slug === selectedSlug)
              ? selectedSlug
              : activeList[0].slug;
          setSelectedSlug(nextSlug);
          const initialProducts = productsCacheRef.current.get(nextSlug);
          if (initialProducts) {
            setProducts(initialProducts);
            setLoadingProducts(false);
          }
        }
      } catch (bundleErr: any) {
        if (
          axios.isCancel(bundleErr) ||
          bundleErr?.name === "CanceledError" ||
          bundleErr?.name === "AbortError" ||
          controller.signal.aborted
        ) {
          return;
        }
        try {
          const list = await productService.getOccasions(false);
          if (!mounted) return;
          const activeList = Array.isArray(list)
            ? list.filter((occ) => occ && occ.isActive !== false && occ.slug)
            : [];
          setOccasions(activeList);
          if (activeList.length > 0) {
            setSelectedSlug((prev) =>
              prev && activeList.some((o) => o.slug === prev) ? prev : activeList[0].slug
            );
          }
        } catch (err) {
          if (!mounted) return;
          console.error("Failed to load occasions:", err);
          setOccasions([]);
        }
      } finally {
        if (mounted) {
          setLoadingOccasions(false);
        }
      }
    };

    loadHomepageBundle();
    return () => {
      mounted = false;
      controller.abort();
    };
  }, [maxProducts]);

  // 2. Instant cache read on tab switch
  useEffect(() => {
    if (!selectedSlug) return;

    const cached = productsCacheRef.current.get(selectedSlug);
    if (cached) {
      setProducts(cached);
      setFetchError(null);
      setLoadingProducts(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    let isCurrent = true;

    const loadProducts = async () => {
      try {
        setLoadingProducts(true);
        setFetchError(null);
        const response = await productService.getProductsByOccasion(
          selectedSlug,
          controller.signal,
          { limit: maxProducts, compact: true }
        );
        if (!isCurrent || controller.signal.aborted) return;

        const fetchedProducts = Array.isArray(response?.products)
          ? response.products.slice(0, maxProducts)
          : [];
        productsCacheRef.current.set(selectedSlug, fetchedProducts);
        setProducts(fetchedProducts);
      } catch (err: any) {
        if (
          axios.isCancel(err) ||
          err?.name === "CanceledError" ||
          err?.name === "AbortError" ||
          controller.signal.aborted
        ) {
          return;
        }
        if (!isCurrent) return;
        console.error("Error loading occasion products:", err);
        setFetchError("Unable to load curated gifts right now.");
      } finally {
        if (isCurrent && !controller.signal.aborted) {
          setLoadingProducts(false);
        }
      }
    };

    loadProducts();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [selectedSlug, maxProducts, retryToken]);

  const updateTabFades = useCallback(() => {
    const el = tabListRef.current;
    if (!el) return;
    setTabFadeLeft(el.scrollLeft > 8);
    setTabFadeRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = tabListRef.current;
    if (!el) return;
    updateTabFades();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => updateTabFades())
        : null;
    ro?.observe(el);

    return () => ro?.disconnect();
  }, [occasions, updateTabFades]);

  useEffect(() => {
    if (!selectedSlug) return;
    const container = tabListRef.current;
    const btn = tabButtonsRef.current[selectedSlug];
    if (!container || !btn) return;

    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();

    if (bRect.left < cRect.left) {
      container.scrollTo({
        left: Math.max(0, container.scrollLeft + (bRect.left - cRect.left) - 16),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    } else if (bRect.right > cRect.right) {
      container.scrollTo({
        left: container.scrollLeft + (bRect.right - cRect.right) + 16,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  }, [selectedSlug, prefersReducedMotion]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (occasions.length === 0) return;
    let nextIdx = -1;
    if (e.key === "ArrowRight") {
      nextIdx = (index + 1) % occasions.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx = (index - 1 + occasions.length) % occasions.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = occasions.length - 1;
    }

    if (nextIdx >= 0) {
      e.preventDefault();
      const targetOccasion = occasions[nextIdx];
      setSelectedSlug(targetOccasion.slug);
      tabButtonsRef.current[targetOccasion.slug]?.focus({ preventScroll: true });
    }
  };

  if (!loadingOccasions && occasions.length === 0) {
    return null;
  }

  const exploreSelectedHref = selectedOccasion?.slug
    ? resolveOccasionTargetUrl(selectedOccasion.slug, { isValentineEnabled })
    : "/occasions";

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="shop-by-occasion-heading"
        className="relative w-full overflow-x-clip bg-[#FAF8F5] border-y border-[#ECE3DA]/80 py-12 sm:py-16 lg:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#FCEBF1]/50 blur-3xl"
        />

        <div className={SECTION_CONTAINER_CLASS}>
          {/* 1. Editorial Header + Direct Explore All Occasions CTA */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B93860]">
                CURATED FOR EVERY MOMENT
              </p>
              <h2
                id="shop-by-occasion-heading"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="mt-2 text-[28px] sm:text-[34px] lg:text-[38px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#1E1B18]"
              >
                {section?.title || "Shop by Occasion"}
              </h2>
              <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#645C54]">
                Explore art-directed floral campaigns for every celebration across Hyderabad &amp; Secunderabad.
              </p>
            </div>

            <Link
              to="/occasions"
              className="group inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-[#DFC9D2] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#9D174D] shadow-2xs transition-all hover:border-[#BE185D] hover:bg-[#BE185D] hover:text-white"
            >
              <span>Explore All Occasions</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          {/* 2. VISUAL OCCASION CAMPAIGN CARDS (ALL ACTIVE OCCASIONS) */}
          <div className="mt-7 sm:mt-9">
            {loadingOccasions ? (
              <div className="flex flex-nowrap gap-3.5 sm:gap-4 overflow-x-hidden py-1">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={`occ-visual-skel-${idx}`}
                    className={`${OCCASION_CARD_WIDTH_CLASS} aspect-[4/5] rounded-2xl bg-[#ECE5DD] animate-pulse`}
                  />
                ))}
              </div>
            ) : (
              <HorizontalCarouselTrack
                trackRef={occasionCardsTrackRef}
                isDragging={isDraggingCards}
                trackProps={occasionCardsTrackProps}
                ariaLabel="All active occasions visual directory"
                canScrollPrev={canScrollCardsPrev}
                canScrollNext={canScrollCardsNext}
                onScrollPrev={() => scrollCardsBy(-1)}
                onScrollNext={() => scrollCardsBy(1)}
                prevLabel="Scroll previous occasions"
                nextLabel="Scroll next occasions"
              >
                {occasions.map((occ) => {
                  const theme = getOccasionDesignTheme(occ.slug, occ);
                  const rawCover =
                    occ.thumbnail || occ.image || occ.banner || occ.coverImage || getOccasionCloudinaryImage(occ.slug) || "";
                  const coverUrl = rawCover
                    ? getImageUrl(rawCover, { width: 460, height: 575, crop: "fill" })
                    : "";
                  const href = resolveOccasionTargetUrl(occ.slug, { isValentineEnabled });

                  return (
                    <div
                      key={`occ-card-${occ._id || occ.slug}`}
                      className={OCCASION_CARD_WIDTH_CLASS}
                    >
                      <Link
                        to={href}
                        className="group relative block overflow-hidden rounded-[22px] border border-[#E7DDD4] bg-[#211A1D] aspect-[4/5] shadow-xs transition-all duration-300 hover:border-[#DEC0CD] hover:shadow-[0_18px_40px_-20px_rgba(30,27,24,0.3)]"
                      >
                        {coverUrl ? (
                          <img
                            src={coverUrl}
                            alt={`${occ.name} flowers and gifts in Hyderabad`}
                            width={232}
                            height={290}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div
                            style={{ backgroundColor: theme.palette.heroBg }}
                            className="flex h-full w-full items-center justify-center"
                          >
                            <OccasionIcon
                              name={occ.icon}
                              className="h-8 w-8 opacity-40"
                            />
                          </div>
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/5" />

                        {/* Top Badge */}
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
                          {occ.productCount ? (
                            <span className="rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-bold text-[#1E1B18]">
                              {occ.productCount} Gifts
                            </span>
                          ) : (
                            <span />
                          )}
                          {occ.startingPrice ? (
                            <span className="rounded-full bg-black/55 backdrop-blur-sm px-2 py-0.5 text-[10px] font-semibold text-white">
                              {formatPrice(convertPrice(occ.startingPrice))}+
                            </span>
                          ) : null}
                        </div>

                        {/* Bottom Copy */}
                        <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
                          <h3
                            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                            className="text-base sm:text-lg font-semibold leading-tight"
                          >
                            {occ.name}
                          </h3>
                          <span className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-amber-200 group-hover:gap-1.5 transition-all">
                            <span>Shop Now</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </span>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </HorizontalCarouselTrack>
            )}
          </div>

          {/* 3. QUICK-PREVIEW GIFT SHELF BY OCCASION (INSTANT 0ms TAB SWITCHING) */}
          <div className="mt-10 sm:mt-12 pt-8 border-t border-[#E9E0D7]">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7D6E61]">
                Quick-Preview Curated Gifts
              </p>
              {selectedOccasion && (
                <Link
                  to={exploreSelectedHref}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#BE185D] hover:underline"
                >
                  <span>Open Full {selectedOccasion.name} Campaign</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>

            <div className="relative border-b border-[#E9E0D7]">
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#FAF8F5] to-transparent transition-opacity duration-200",
                  tabFadeLeft ? "opacity-100" : "opacity-0"
                )}
              />
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#FAF8F5] to-transparent transition-opacity duration-200",
                  tabFadeRight ? "opacity-100" : "opacity-0"
                )}
              />

              <div
                ref={tabListRef}
                role="tablist"
                aria-label="Preview curated gifts by occasion"
                onScroll={updateTabFades}
                className="flex flex-nowrap items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar py-0.5 touch-auto"
                style={{ WebkitOverflowScrolling: "touch" }}
              >
                {loadingOccasions
                  ? Array.from({ length: 6 }).map((_, idx) => (
                      <div
                        key={`occ-tab-skel-${idx}`}
                        className="my-2.5 h-5 w-24 shrink-0 rounded-full bg-[#ECE5DD] animate-pulse"
                      />
                    ))
                  : occasions.map((occ, idx) => {
                      const isSelected = selectedOccasion?.slug === occ.slug;
                      return (
                        <button
                          key={occ._id || occ.slug}
                          ref={(el) => {
                            tabButtonsRef.current[occ.slug] = el;
                          }}
                          id={`occasion-tab-${occ.slug}`}
                          role="tab"
                          type="button"
                          aria-selected={isSelected}
                          aria-controls="occasion-products-panel"
                          tabIndex={isSelected ? 0 : -1}
                          onClick={() => setSelectedSlug(occ.slug)}
                          onKeyDown={(e) => handleTabKeyDown(e, idx)}
                          className={cn(
                            "relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap pb-3 pt-2 text-[13.5px] sm:text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:text-[#BE185D]",
                            isSelected
                              ? "text-[#BE185D]"
                              : "text-[#6D645B] hover:text-[#1E1B18]"
                          )}
                        >
                          <OccasionIcon
                            name={occ.icon}
                            className={cn(
                              "h-3.5 w-3.5 sm:h-4 sm:w-4 transition-colors",
                              isSelected ? "text-[#BE185D]" : "text-[#9A8E83]"
                            )}
                          />
                          <span>{occ.name}</span>

                          {isSelected && (
                            <motion.span
                              layoutId="shop-by-occasion-active-tab"
                              transition={{ type: "spring", stiffness: 420, damping: 34 }}
                              className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#BE185D]"
                            />
                          )}
                        </button>
                      );
                    })}
              </div>
            </div>

            {/* Persistent Product Carousel Panel */}
            <div
              id="occasion-products-panel"
              role="tabpanel"
              aria-labelledby={
                selectedOccasion ? `occasion-tab-${selectedOccasion.slug}` : undefined
              }
              className="relative mt-6 sm:mt-8 min-h-[340px]"
            >
              {loadingOccasions || loadingProducts ? (
                <div
                  className="flex flex-nowrap gap-3.5 sm:gap-5 overflow-x-hidden py-1"
                  aria-busy="true"
                  aria-label="Loading curated occasion gifts"
                >
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div key={`card-skel-${idx}`} className={CAROUSEL_CARD_WIDTH_CLASS}>
                      <EditorialProductCardSkeleton />
                    </div>
                  ))}
                </div>
              ) : fetchError ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-[#EDE5DD] bg-white/80 px-6 py-12 text-center">
                  <p className="text-sm font-medium text-[#2E2824]">{fetchError}</p>
                  <button
                    type="button"
                    onClick={() => setRetryToken((prev) => prev + 1)}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#BE185D] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#9D174D]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Try Again</span>
                  </button>
                </div>
              ) : products.length === 0 ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-[#EDE5DD] bg-white/75 px-6 py-12 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FDF0F4] text-[#BE185D]">
                    <OccasionIcon name={selectedOccasion?.icon} className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-base font-medium text-[#1E1B18]">
                    {selectedOccasion
                      ? `New arrangements for ${selectedOccasion.name} are being curated.`
                      : "Explore our floral collections."}
                  </p>
                  <Link
                    to="/occasions"
                    className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#DEC9D2] bg-white px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#BE185D] transition-colors hover:bg-[#FFF5F8]"
                  >
                    <span>Explore All Occasions</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <HorizontalCarouselTrack
                  trackRef={trackRef}
                  isDragging={isDragging}
                  trackProps={trackProps}
                  ariaLabel={`${selectedOccasion?.name || "Occasion"} gift carousel`}
                  canScrollPrev={canScrollPrev}
                  canScrollNext={canScrollNext}
                  onScrollPrev={() => scrollBy(-1)}
                  onScrollNext={() => scrollBy(1)}
                  prevLabel="Scroll previous occasion gifts"
                  nextLabel="Scroll next occasion gifts"
                >
                  {products.map((product, index) => (
                    <div
                      key={`${selectedOccasion?.slug || "occ"}-${String(product._id || (product as any).id || index)}`}
                      className={CAROUSEL_CARD_WIDTH_CLASS}
                    >
                      <EditorialProductCard
                        product={product}
                        index={index}
                        contextLabel={selectedOccasion?.name}
                        showRatings={showRatings}
                        showReviews={showReviews}
                        onAddToCart={onAddToCart}
                      />
                    </div>
                  ))}
                </HorizontalCarouselTrack>
              )}
            </div>

            {/* Bottom Dual CTA Row */}
            <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link
                to={exploreSelectedHref}
                className="group inline-flex items-center gap-2 rounded-full bg-[#1E1B18] px-6 py-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-white transition-all duration-200 hover:bg-[#BE185D]"
              >
                <span>
                  {selectedOccasion?.name
                    ? `EXPLORE ${selectedOccasion.name.toUpperCase()} CAMPAIGN`
                    : "EXPLORE OCCASION GIFTS"}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to="/occasions"
                className="inline-flex items-center gap-2 rounded-full border border-[#E5D9CE] bg-white/90 px-5 py-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#2B2522] transition-colors hover:border-[#BE185D] hover:text-[#BE185D]"
              >
                <span>ALL {occasions.length} OCCASIONS</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
};

export default OccasionsSection;
