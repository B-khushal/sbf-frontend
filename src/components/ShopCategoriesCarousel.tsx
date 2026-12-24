import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { getImageUrl } from "@/config";
import { prefetchShopCatalog } from "@/services/catalogCache";

export interface ShopCategoryCardItem {
  category: string;
  name: string;
  image: string;
  count?: number;
  featured?: boolean;
}

interface ShopCategoriesCarouselProps {
  categories: ShopCategoryCardItem[];
  onSelectCategory: (categorySlug: string) => void;
}

export const ShopCategoriesCarousel: React.FC<ShopCategoriesCarouselProps> = ({
  categories,
  onSelectCategory,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false });

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 6);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 6);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;

    el.addEventListener("scroll", updateScrollState, { passive: true });
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateScrollState);
      observer.observe(el);
    }
    window.addEventListener("resize", updateScrollState);

    const timer = window.setTimeout(updateScrollState, 180);

    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      observer?.disconnect();
      window.clearTimeout(timer);
    };
  }, [categories.length, updateScrollState]);

  const scrollBy = (direction: "left" | "right") => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.7));
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    const el = trackRef.current;
    if (!state.active || !el) return;
    const delta = e.clientX - state.startX;
    if (!state.moved && Math.abs(delta) > 6) {
      state.moved = true;
      setIsDragging(true);
    }
    if (state.moved) {
      e.preventDefault();
      el.scrollLeft = state.startScrollLeft - delta * 1.15;
    }
  };

  const endDrag = () => {
    dragRef.current.active = false;
    setIsDragging(false);
    window.requestAnimationFrame(() => {
      dragRef.current.moved = false;
    });
  };

  if (!categories || categories.length === 0) return null;

  return (
    <section
      aria-label="Shop by collection"
      className="mb-5 sm:mb-7"
    >
      <div className="rounded-2xl border border-stone-200/75 bg-white/85 backdrop-blur-md px-3 sm:px-4 py-3 sm:py-3.5 shadow-[0_6px_24px_-14px_rgba(30,27,24,0.12)]">
        {/* Compact Editorial Header */}
        <div className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#9D174D] to-[#1D4ED8]" />
            <h2 className="truncate text-xs sm:text-sm font-semibold tracking-tight text-stone-900">
              Explore Collections
            </h2>
            <span className="hidden sm:inline-flex rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-500">
              {categories.length}
            </span>
          </div>

          {/* Desktop Scroll Controls */}
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollBy("left")}
              disabled={!canScrollLeft}
              aria-label="Scroll collections left"
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full border transition-all",
                canScrollLeft
                  ? "border-stone-200 bg-white text-stone-700 hover:border-[#BE185D]/40 hover:text-[#BE185D] shadow-2xs"
                  : "border-stone-100 bg-stone-50 text-stone-300 cursor-not-allowed"
              )}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy("right")}
              disabled={!canScrollRight}
              aria-label="Scroll collections right"
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full border transition-all",
                canScrollRight
                  ? "border-stone-200 bg-white text-stone-700 hover:border-[#BE185D]/40 hover:text-[#BE185D] shadow-2xs"
                  : "border-stone-100 bg-stone-50 text-stone-300 cursor-not-allowed"
              )}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Single-Row Luxury Side-Scroll Strip */}
        <div className="relative">
          {canScrollLeft && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 sm:w-10 bg-gradient-to-r from-white via-white/75 to-transparent"
            />
          )}
          {canScrollRight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 sm:w-10 bg-gradient-to-l from-white via-white/75 to-transparent"
            />
          )}

          <div
            ref={trackRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={endDrag}
            onMouseLeave={endDrag}
            style={{ scrollbarWidth: "none" }}
            className={cn(
              "flex flex-nowrap items-stretch gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory py-0.5 select-none",
              isDragging ? "cursor-grabbing" : "cursor-grab"
            )}
          >
            {categories.map((category, index) => (
              <button
                key={category.category}
                type="button"
                onClick={(e) => {
                  if (dragRef.current.moved) {
                    e.preventDefault();
                    return;
                  }
                  onSelectCategory(category.category);
                }}
                onMouseEnter={prefetchShopCatalog}
                onTouchStart={prefetchShopCatalog}
                className="group relative flex w-[104px] xs:w-[116px] sm:w-[134px] md:w-[146px] lg:w-[154px] shrink-0 snap-start flex-col overflow-hidden rounded-xl sm:rounded-2xl border border-stone-200/80 bg-[#FAF9F4] text-left shadow-[0_3px_12px_-6px_rgba(30,27,24,0.14)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#BE185D]/50 hover:shadow-[0_12px_24px_-10px_rgba(190,24,93,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D]"
              >
                {/* Compact Square Editorial Image */}
                <div className="relative aspect-square w-full overflow-hidden bg-[#F5F0EA]">
                  <img
                    src={getImageUrl(category.image, {
                      width: 320,
                      height: 320,
                      crop: "fill",
                    })}
                    alt={category.name}
                    width={320}
                    height={320}
                    loading={index < 8 ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent transition-opacity duration-300 group-hover:from-black/82" />

                  {category.featured && (
                    <span
                      className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-white/40 bg-white/85 text-[#9D174D] backdrop-blur-sm shadow-2xs"
                    >
                      <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                      <span className="sr-only">Featured collection</span>
                    </span>
                  )}

                  {/* Crisp Bottom Overlay Label */}
                  <div className="absolute inset-x-0 bottom-0 p-2 sm:p-2.5 text-white">
                    <div className="flex items-end justify-between gap-1">
                      <div className="min-w-0">
                        <p className="truncate text-[11px] sm:text-xs font-semibold leading-tight text-white drop-shadow-xs">
                          {category.name}
                        </p>
                        {typeof category.count === "number" && category.count > 0 && (
                          <p className="mt-0.5 text-[9.5px] sm:text-[10px] font-medium text-white/80 tabular-nums">
                            {category.count} items
                          </p>
                        )}
                      </div>
                      <ArrowUpRight className="hidden sm:block h-3.5 w-3.5 shrink-0 text-white/80 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ShopCategoriesCarousel;
