import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Cake,
  Candy,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Flower2,
  Gift,
  Heart,
  Layers,
  LayoutGrid,
  Leaf,
  PartyPopper,
  ShoppingBasket,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  isCategoryRouteActive,
  useCategoryNavTree,
  type CategoryAccentTone,
  type CategoryIconKey,
  type NavCategory,
} from "@/hooks/useCategoryNavTree";

const ACCENT_STYLES: Record<
  CategoryAccentTone,
  {
    icon: string;
    activeText: string;
    activeBg: string;
    underline: string;
    badgeBg: string;
  }
> = {
  rose: {
    icon: "text-rose-600",
    activeText: "text-rose-700",
    activeBg: "bg-rose-50/85",
    underline: "bg-rose-600",
    badgeBg: "bg-rose-50 text-rose-700",
  },
  emerald: {
    icon: "text-[#164B35]",
    activeText: "text-[#164B35]",
    activeBg: "bg-[#164B35]/[0.08]",
    underline: "bg-[#164B35]",
    badgeBg: "bg-[#164B35]/10 text-[#164B35]",
  },
  amber: {
    icon: "text-amber-600",
    activeText: "text-amber-800",
    activeBg: "bg-amber-50/85",
    underline: "bg-amber-600",
    badgeBg: "bg-amber-50 text-amber-800",
  },
  violet: {
    icon: "text-violet-600",
    activeText: "text-violet-700",
    activeBg: "bg-violet-50/85",
    underline: "bg-violet-600",
    badgeBg: "bg-violet-50 text-violet-700",
  },
  slate: {
    icon: "text-slate-600",
    activeText: "text-slate-800",
    activeBg: "bg-slate-100/90",
    underline: "bg-slate-700",
    badgeBg: "bg-slate-100 text-slate-700",
  },
};

const CategoryIcon: React.FC<{ iconKey: CategoryIconKey; className?: string }> = ({
  iconKey,
  className = "h-3.5 w-3.5",
}) => {
  switch (iconKey) {
    case "flowers":
      return <Flower2 className={className} />;
    case "cakes":
      return <Cake className={className} />;
    case "chocolate":
      return <Candy className={className} />;
    case "birthday":
      return <PartyPopper className={className} />;
    case "anniversary":
      return <Heart className={className} />;
    case "baskets":
      return <ShoppingBasket className={className} />;
    case "combos":
      return <Gift className={className} />;
    case "plants":
      return <Leaf className={className} />;
    case "sympathy":
      return <Compass className={className} />;
    case "occasions":
      return <Sparkles className={className} />;
    case "budget":
      return <Tag className={className} />;
    case "vase":
      return <Layers className={className} />;
    default:
      return <Flower2 className={className} />;
  }
};

interface PopoverCoords {
  top: number;
  left: number;
  width: number;
}

const CategoryMenu: React.FC = () => {
  const { pathname, search } = useLocation();
  const { categories, loading } = useCategoryNavTree();
  const prefersReducedMotion = useReducedMotion();

  const scrollRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<string, HTMLElement | null>>({});
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const [popoverCoords, setPopoverCoords] = useState<PopoverCoords | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  // Mobile drawer state
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [expandedMobileId, setExpandedMobileId] = useState<string | null>(null);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeDesktopPopover = useCallback(() => {
    clearTimers();
    setOpenCategoryId(null);
  }, [clearTimers]);

  // Close overlays automatically whenever route changes
  useEffect(() => {
    closeDesktopPopover();
    setMobileDrawerOpen(false);
  }, [pathname, search, closeDesktopPopover]);

  // Measure horizontal scroll overflow so we center on 4K/ultrawide and show scroll arrows only when needed
  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const overflow = el.scrollWidth - el.clientWidth > 4;
    setIsOverflowing(overflow);
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      updateScrollState();
      if (openCategoryId) closeDesktopPopover();
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(updateScrollState);
      resizeObserver.observe(el);
    }
    window.addEventListener("resize", updateScrollState);

    return () => {
      el.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateScrollState);
      resizeObserver?.disconnect();
    };
  }, [categories.length, openCategoryId, closeDesktopPopover, updateScrollState]);

  // Compute exact viewport-clamped popover coordinates using Portal fixed positioning
  const computeCoords = useCallback(
    (category: NavCategory): PopoverCoords | null => {
      const triggerEl = triggerRefs.current[category.id];
      if (!triggerEl) return null;

      const rect = triggerEl.getBoundingClientRect();
      const isTwoColumn = category.subcategories.length >= 5;
      const desiredWidth = isTwoColumn ? 460 : 304;
      const viewportWidth = window.innerWidth;
      const safeWidth = Math.min(desiredWidth, viewportWidth - 24);
      const preferredLeft = rect.left + rect.width / 2 - safeWidth / 2;
      const clampedLeft = Math.max(12, Math.min(preferredLeft, viewportWidth - safeWidth - 12));

      return {
        top: Math.round(rect.bottom + 6),
        left: Math.round(clampedLeft),
        width: safeWidth,
      };
    },
    []
  );

  const openPopoverFor = useCallback(
    (category: NavCategory, immediate = false) => {
      if (typeof window !== "undefined" && window.innerWidth < 768) return;
      if (category.subcategories.length === 0) {
        closeDesktopPopover();
        return;
      }

      clearTimers();
      const applyOpen = () => {
        const coords = computeCoords(category);
        if (coords) {
          setPopoverCoords(coords);
          setOpenCategoryId(category.id);
        }
      };

      if (immediate || openCategoryId !== null) {
        applyOpen();
      } else {
        openTimerRef.current = setTimeout(applyOpen, 90);
      }
    },
    [clearTimers, closeDesktopPopover, computeCoords, openCategoryId]
  );

  const scheduleClosePopover = useCallback(() => {
    clearTimers();
    closeTimerRef.current = setTimeout(() => {
      setOpenCategoryId(null);
    }, 170);
  }, [clearTimers]);

  // Global keyboard Escape + outside click handler
  useEffect(() => {
    if (!openCategoryId && !mobileDrawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDesktopPopover();
        setMobileDrawerOpen(false);
      }
    };

    const handleOutsidePointer = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (
        !target.closest("[data-category-nav-root]") &&
        !target.closest("[data-category-popover]")
      ) {
        closeDesktopPopover();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleOutsidePointer);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleOutsidePointer);
    };
  }, [openCategoryId, mobileDrawerOpen, closeDesktopPopover]);

  // Clean up pending timers on unmount
  useEffect(() => clearTimers, [clearTimers]);

  const scrollTrackBy = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(220, Math.round(el.clientWidth * 0.55));
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  const openCategory = openCategoryId
    ? categories.find((c) => c.id === openCategoryId) || null
    : null;

  const openMobileForCategory = (catId?: string) => {
    setExpandedMobileId(catId || categories[0]?.id || null);
    setMobileDrawerOpen(true);
  };

  if (loading && categories.length === 0) {
    return (
      <div
        aria-hidden="true"
        className="h-10 md:h-11 bg-white/95 border-b border-stone-200/75"
      />
    );
  }

  return (
    <nav
      data-category-nav-root
      aria-label="Shop categories"
      className="relative bg-white/95 backdrop-blur-xl border-b border-stone-200/80 shadow-[0_1px_8px_rgba(15,23,42,0.035)]"
      onMouseLeave={scheduleClosePopover}
    >
      <div className="relative mx-auto flex h-10 md:h-11 w-full max-w-[1680px] 2xl:max-w-[1840px] items-center px-2 sm:px-4 lg:px-6">
        {/* Mobile Pinned Compact "All" Categories Trigger */}
        <button
          type="button"
          onClick={() => openMobileForCategory()}
          aria-label="Browse all categories"
          aria-expanded={mobileDrawerOpen}
          className="md:hidden mr-1.5 inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2.5 text-[11px] font-semibold text-stone-700 active:scale-95 transition-colors hover:border-rose-200 hover:bg-rose-50/70 hover:text-rose-700"
        >
          <LayoutGrid className="h-3 w-3 text-rose-600" />
          <span>All</span>
        </button>

        {/* Subtle divider on mobile */}
        <span
          aria-hidden="true"
          className="md:hidden mr-1.5 h-4 w-px shrink-0 bg-stone-200/90"
        />

        {/* Desktop Left Scroll Arrow (only visible when overflowing & scrolled right) */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollTrackBy("left")}
            aria-label="Scroll categories left"
            className="hidden md:flex absolute left-2 lg:left-4 z-20 h-7 w-7 items-center justify-center rounded-full border border-stone-200/90 bg-white/95 text-stone-600 shadow-sm backdrop-blur-md transition-all hover:border-rose-200 hover:text-rose-600"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}

        {/* Horizontal Scrollable Category Track */}
        <div className="relative flex-1 min-w-0 overflow-hidden">
          {/* Left / Right subtle fade masks when overflowing */}
          {canScrollLeft && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 md:w-10 bg-gradient-to-r from-white via-white/80 to-transparent"
            />
          )}
          {canScrollRight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 md:w-10 bg-gradient-to-l from-white via-white/80 to-transparent"
            />
          )}

          <div
            ref={scrollRef}
            className={cn(
              "flex h-10 md:h-11 items-center gap-0.5 sm:gap-1 lg:gap-1.5 overflow-x-auto no-scrollbar scroll-smooth",
              !isOverflowing && "md:justify-center"
            )}
            style={{ scrollbarWidth: "none" }}
          >
            {categories.map((category) => {
              const active = isCategoryRouteActive(category, pathname, search);
              const isOpen = openCategoryId === category.id;
              const tone = ACCENT_STYLES[category.accent];
              const hasChildren = category.subcategories.length > 0;

              return (
                <div
                  key={category.id}
                  ref={(el) => {
                    triggerRefs.current[category.id] = el;
                  }}
                  onMouseEnter={() => openPopoverFor(category)}
                  className="relative flex h-full shrink-0 items-center"
                >
                  <div
                    className={cn(
                      "group relative flex items-center rounded-full transition-colors duration-200",
                      active || isOpen
                        ? tone.activeBg
                        : "hover:bg-stone-100/80"
                    )}
                  >
                    <Link
                      to={category.path}
                      onClick={() => closeDesktopPopover()}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowDown" && hasChildren) {
                          e.preventDefault();
                          openPopoverFor(category, true);
                        }
                      }}
                      className={cn(
                        "inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 sm:px-3 py-1.5 text-[11.5px] sm:text-xs lg:text-[13px] font-medium tracking-[0.01em] transition-colors",
                        hasChildren && "pr-1 sm:pr-1.5",
                        active || isOpen
                          ? cn("font-semibold", tone.activeText)
                          : "text-stone-700 group-hover:text-stone-950"
                      )}
                    >
                      <CategoryIcon
                        iconKey={category.iconKey}
                        className={cn(
                          "h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110",
                          active || isOpen ? tone.icon : "text-stone-400 group-hover:text-stone-600"
                        )}
                      />
                      <span>{category.name}</span>
                      {category.featured && (
                        <span
                          aria-hidden="true"
                          className="hidden xl:inline-block h-1.5 w-1.5 rounded-full bg-amber-400"
                        />
                      )}
                    </Link>

                    {hasChildren && (
                      <button
                        type="button"
                        aria-label={`Show ${category.name} subcategories`}
                        aria-expanded={isOpen}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (window.innerWidth < 768) {
                            openMobileForCategory(category.id);
                          } else if (isOpen) {
                            closeDesktopPopover();
                          } else {
                            openPopoverFor(category, true);
                          }
                        }}
                        className={cn(
                          "ml-0.5 mr-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full text-stone-500 transition-colors hover:bg-white/80 hover:text-stone-800",
                          (active || isOpen) && tone.activeText
                        )}
                      >
                        <ChevronDown
                          className={cn(
                            "h-3 w-3 transition-transform duration-200",
                            isOpen && "rotate-180"
                          )}
                        />
                      </button>
                    )}
                  </div>

                  {/* Subtle active bottom hairline underline */}
                  {active && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : "sbf-active-category-bar"}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className={cn(
                        "pointer-events-none absolute inset-x-2.5 bottom-0 h-[2px] rounded-full",
                        tone.underline
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Desktop Right Scroll Arrow (only visible when overflowing) */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollTrackBy("right")}
            aria-label="Scroll categories right"
            className="hidden md:flex absolute right-2 lg:right-4 z-20 h-7 w-7 items-center justify-center rounded-full border border-stone-200/90 bg-white/95 text-stone-600 shadow-sm backdrop-blur-md transition-all hover:border-rose-200 hover:text-rose-600"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* =================================================================== */}
      {/* DESKTOP / 4K FLOATING PORTAL MEGA-POPOVER                           */}
      {/* =================================================================== */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {openCategory && popoverCoords && (
              <motion.div
                data-category-popover
                key={openCategory.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.985 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={clearTimers}
                onMouseLeave={scheduleClosePopover}
                style={{
                  position: "fixed",
                  top: popoverCoords.top,
                  left: popoverCoords.left,
                  width: popoverCoords.width,
                  backdropFilter: "blur(24px) saturate(180%)",
                  WebkitBackdropFilter: "blur(24px) saturate(180%)",
                }}
                className="z-[70] hidden md:block overflow-hidden rounded-2xl border border-stone-200/90 bg-white/90 backdrop-blur-2xl shadow-[0_20px_50px_-16px_rgba(15,23,42,0.24)]"
              >
                {/* Compact Editorial Popover Header */}
                <div className="flex items-center justify-between gap-3 border-b border-stone-100 bg-stone-50/70 px-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                        ACCENT_STYLES[openCategory.accent].badgeBg
                      )}
                    >
                      <CategoryIcon iconKey={openCategory.iconKey} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-stone-900">
                        {openCategory.name}
                      </p>
                      {openCategory.description && (
                        <p className="truncate text-[11px] text-stone-500">
                          {openCategory.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <Link
                    to={openCategory.path}
                    onClick={closeDesktopPopover}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors hover:opacity-85",
                      ACCENT_STYLES[openCategory.accent].badgeBg
                    )}
                  >
                    <span>View All</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>

                {/* Subcategory Grid (1-col compact or 2-col luxury grid) */}
                <div
                  className={cn(
                    "grid gap-1 p-2.5 max-h-[60vh] overflow-y-auto",
                    openCategory.subcategories.length >= 5 ? "grid-cols-2" : "grid-cols-1"
                  )}
                >
                  {openCategory.subcategories.map((sub) => (
                    <Link
                      key={sub.id}
                      to={sub.path}
                      onClick={closeDesktopPopover}
                      className="group/sub flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 hover:text-stone-950"
                    >
                      <span className="truncate">{sub.name}</span>
                      <span className="flex shrink-0 items-center gap-1.5">
                        {sub.count > 0 && (
                          <span className="rounded-full bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-stone-500 group-hover/sub:bg-rose-50 group-hover/sub:text-rose-700">
                            {sub.count}
                          </span>
                        )}
                        <ChevronRight className="h-3.5 w-3.5 text-stone-300 transition-transform duration-150 group-hover/sub:translate-x-0.5 group-hover/sub:text-stone-600" />
                      </span>
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* =================================================================== */}
      {/* MOBILE TOUCH-FRIENDLY CATEGORIES DRAWER                             */}
      {/* =================================================================== */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {mobileDrawerOpen && (
              <div className="fixed inset-0 z-[80] md:hidden">
                {/* Scrim */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  onClick={() => setMobileDrawerOpen(false)}
                  className="absolute inset-0 bg-stone-950/45 backdrop-blur-[2px]"
                />

                {/* Bottom Sheet Drawer */}
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Shop by Category"
                  initial={prefersReducedMotion ? { y: 0 } : { y: "100%" }}
                  animate={{ y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-x-0 bottom-0 flex max-h-[78vh] flex-col rounded-t-3xl bg-white shadow-2xl"
                >
                  {/* Grabber + Header */}
                  <div className="flex flex-col items-center border-b border-stone-100 px-4 pt-2.5 pb-3">
                    <span className="mb-2 h-1 w-10 rounded-full bg-stone-200" />
                    <div className="flex w-full items-center justify-between">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-600">
                          Spring Blossoms Florist
                        </p>
                        <h2 className="text-base font-semibold text-stone-900">
                          Browse Categories
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMobileDrawerOpen(false)}
                        aria-label="Close categories drawer"
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Accordion Categories List */}
                  <div className="flex-1 overflow-y-auto px-3 py-2.5 space-y-1.5">
                    {categories.map((cat) => {
                      const isExpanded = expandedMobileId === cat.id;
                      const tone = ACCENT_STYLES[cat.accent];
                      const hasChildren = cat.subcategories.length > 0;

                      return (
                        <div
                          key={cat.id}
                          className="overflow-hidden rounded-2xl border border-stone-100 bg-stone-50/60"
                        >
                          <div className="flex items-center justify-between px-3 py-2.5">
                            <Link
                              to={cat.path}
                              onClick={() => setMobileDrawerOpen(false)}
                              className="flex flex-1 items-center gap-2.5 min-w-0"
                            >
                              <span
                                className={cn(
                                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                                  tone.badgeBg
                                )}
                              >
                                <CategoryIcon iconKey={cat.iconKey} className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-stone-900">
                                  {cat.name}
                                </p>
                                {cat.description && (
                                  <p className="truncate text-[11px] text-stone-500">
                                    {cat.description}
                                  </p>
                                )}
                              </div>
                            </Link>

                            {hasChildren ? (
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                aria-label={`Toggle ${cat.name} subcategories`}
                                onClick={() =>
                                  setExpandedMobileId(isExpanded ? null : cat.id)
                                }
                                className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-stone-500 shadow-sm border border-stone-200/70"
                              >
                                <ChevronDown
                                  className={cn(
                                    "h-4 w-4 transition-transform duration-200",
                                    isExpanded && "rotate-180"
                                  )}
                                />
                              </button>
                            ) : (
                              <Link
                                to={cat.path}
                                onClick={() => setMobileDrawerOpen(false)}
                                className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-400"
                              >
                                <ChevronRight className="h-4 w-4" />
                              </Link>
                            )}
                          </div>

                          <AnimatePresence initial={false}>
                            {hasChildren && isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.18 }}
                                className="overflow-hidden border-t border-stone-200/60 bg-white"
                              >
                                <div className="grid grid-cols-2 gap-1.5 p-2.5">
                                  {cat.subcategories.map((sub) => (
                                    <Link
                                      key={sub.id}
                                      to={sub.path}
                                      onClick={() => setMobileDrawerOpen(false)}
                                      className="flex items-center justify-between rounded-xl bg-stone-50 px-3 py-2 text-xs font-medium text-stone-700 active:bg-rose-50 active:text-rose-700"
                                    >
                                      <span className="truncate">{sub.name}</span>
                                      {sub.count > 0 && (
                                        <span className="ml-1 text-[10px] font-semibold text-stone-400">
                                          {sub.count}
                                        </span>
                                      )}
                                    </Link>
                                  ))}
                                  <Link
                                    to={cat.path}
                                    onClick={() => setMobileDrawerOpen(false)}
                                    className={cn(
                                      "col-span-2 mt-0.5 flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold",
                                      tone.badgeBg
                                    )}
                                  >
                                    <span>Explore All {cat.name}</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                  </Link>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </nav>
  );
};

export default CategoryMenu;
