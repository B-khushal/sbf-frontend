import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Cake,
  ChevronDown,
  Clock,
  Flower2,
  Gift,
  Globe,
  Heart,
  Home,
  Info,
  Leaf,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  RefreshCw,
  Search,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { autoUpdate, flip, offset, shift, useFloating } from "@floating-ui/react";
import { cn } from "@/lib/utils";
import CurrencyConverter from "./CurrencyConverter";
import { DeliveryLocationSelector } from "./ui/DeliveryLocationSelector";
import api from "@/services/api";
import useCart, { useCartSelectors } from "@/hooks/use-cart";
import useWishlist from "@/hooks/use-wishlist";
import { useSettings } from "@/contexts/SettingsContext";
import { useAuth } from "@/hooks/use-auth";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useValentine } from "@/contexts/ValentineContext";
import { useSeasonalCampaign } from "@/contexts/SeasonalCampaignContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { useCategoryNavTree } from "@/hooks/useCategoryNavTree";
import {
  createSearchIndex,
  preprocessProductForSearch,
  rankSearchResults,
  type SearchItem,
} from "@/utils/searchHelper";
import searchService from "@/services/searchService";
import productService, { type OccasionData } from "@/services/productService";
import { getOccasionCloudinaryImage, resolveOccasionTargetUrl } from "@/data/occasionThemes";
import { getImageUrl } from "@/config";
import { getProductDetailsPath } from "@/utils/productRouting";
import { subscribeCartIconPulse } from "@/utils/cartAnimationBus";

interface NavigationProps {
  cartItemCount?: number;
}

interface SearchIndexInstance {
  search: (query: string) => Array<{ item: SearchItem; score?: number }>;
}

const HighlightMatch: React.FC<{ text: string; query: string }> = ({ text, query }) => {
  if (!query || !text) return <span>{text}</span>;
  const escaped = query.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  return (
    <span>
      {parts.map((part, idx) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark
            key={idx}
            className="rounded bg-rose-100/90 px-0.5 font-semibold text-rose-800"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </span>
  );
};

const POPULAR_SEARCHES = [
  { term: "Roses", tag: "Bouquets" },
  { term: "Birthday Flowers", tag: "Occasion" },
  { term: "Indoor Plants", tag: "Botanical" },
  { term: "Chocolate Cake", tag: "Patisserie" },
  { term: "Gift Combos", tag: "Curated Sets" },
  { term: "Orchids", tag: "Luxury Blooms" },
  { term: "Sunflowers", tag: "Fresh Stems" },
  { term: "Anniversary", tag: "Romantic" },
] as const;

const QUICK_DESTINATIONS = [
  { label: "All Occasions", href: "/occasions", icon: Sparkles },
  { label: "Same-Day Delivery", href: "/flower-delivery-hyderabad", icon: Truck },
  { label: "Plants Collection", href: "/plants", icon: Leaf },
  { label: "Artisan Cakes", href: "/cakes", icon: Cake },
] as const;

const getNavIcon = (href: string) => {
  const path = href.toLowerCase();
  if (path === "/" || path.includes("/home")) return <Home className="h-4 w-4" />;
  if (path.includes("/occasion")) return <Sparkles className="h-4 w-4 text-[#BE185D]" />;
  if (path.includes("/shop")) return <ShoppingBag className="h-4 w-4" />;
  if (path.includes("/plants")) return <Leaf className="h-4 w-4" />;
  if (path.includes("/about")) return <Info className="h-4 w-4" />;
  if (path.includes("/contact")) return <MessageCircle className="h-4 w-4" />;
  if (path.includes("/gift") || path.includes("/combo")) return <Gift className="h-4 w-4" />;
  if (path.includes("/category")) return <Package className="h-4 w-4" />;
  return <Globe className="h-4 w-4" />;
};

const Navigation: React.FC<NavigationProps> = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const prefersReducedMotion = useReducedMotion();

  const { user, logout } = useAuth();
  const { formatPrice, convertPrice } = useCurrency();
  const { isValentineEnabled } = useValentine();
  const { activeCampaigns } = useSeasonalCampaign();
  const { headerSettings } = useSettings();
  const { categories: navCategories } = useCategoryNavTree();

  // Keep cart & wishlist state subscribed
  useCart();
  const { itemCount: actualCartCount } = useCartSelectors();
  const { items: wishlistItems } = useWishlist();
  const wishlistCount = wishlistItems?.length || 0;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [showShopMenu, setShowShopMenu] = useState(false);
  const [showOccasionsMenu, setShowOccasionsMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [cartPulsing, setCartPulsing] = useState(false);
  const [navOccasions, setNavOccasions] = useState<OccasionData[]>([]);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [allProducts, setAllProducts] = useState<SearchItem[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [hasLoadedProducts, setHasLoadedProducts] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchItem[]>([]);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const fuseRef = useRef<SearchIndexInstance | null>(null);
  const searchWrapperRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const shopMenuTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const occasionsMenuTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isHomePage = pathname === "/";

  const hasMarketingAccess = Boolean(
    user &&
      [
        "marketing_head",
        "marketing_team",
        "marketing",
        "admin",
        "platform_admin",
        "store_owner",
        "store_manager",
      ].includes(user.role)
  );

  const hasAdminAccess = Boolean(
    user &&
      [
        "admin",
        "platform_admin",
        "store_owner",
        "store_manager",
        "delivery_manager",
        "support_staff",
        "inventory_staff",
        "finance_staff",
      ].includes(user.role)
  );

  const isDefaultLocalLogo =
    !headerSettings?.logo ||
    headerSettings.logo.includes("logo_final_tp7ymk") ||
    headerSettings.logo.includes("logo_f_without_bg") ||
    headerSettings.logo.includes("logo-header");

  const logoSrc = isDefaultLocalLogo
    ? "/images/logo-header-1x.webp?v=6"
    : getImageUrl(headerSettings.logo, { width: 280 });

  const logoSrcSet = isDefaultLocalLogo
    ? "/images/logo-header-1x.webp?v=6 1x, /images/logo-header.webp?v=6 2x"
    : undefined;

  const curatedShopCollections = useMemo(
    () =>
      navCategories.filter(
        (c) => c.slug !== "budget-friendly" && c.slug !== "all"
      ),
    [navCategories]
  );

  const navItems = useMemo(() => {
    const base = (headerSettings?.navigationItems || [])
      .filter((item) => item.enabled)
      .sort((a, b) => a.order - b.order);
    const hasOccasions = base.some(
      (item) => item.href === "/occasions" || item.href.toLowerCase() === "/occasions"
    );
    if (hasOccasions) return base;
    // Inject first-class Occasions link right after Shop so every celebration is immediately discoverable
    const shopIdx = base.findIndex((item) => item.href === "/shop");
    const insertAt = shopIdx >= 0 ? shopIdx + 1 : 0;
    const injected = [...base];
    injected.splice(insertAt, 0, {
      id: "occasions",
      label: "Occasions",
      href: "/occasions",
      enabled: true,
      order: insertAt,
    } as (typeof base)[number]);
    return injected;
  }, [headerSettings?.navigationItems]);

  // Load all active occasions from shared cached bundle for navbar + mobile + search discovery
  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();
    productService
      .getHomepageOccasionsBundle(2, controller.signal)
      .then((bundle) => {
        if (!mounted || controller.signal.aborted) return;
        const list = Array.isArray(bundle?.occasions)
          ? bundle.occasions.filter((o) => o && o.isActive !== false && o.slug)
          : [];
        if (list.length > 0) setNavOccasions(list);
      })
      .catch(() => {
        if (!mounted || controller.signal.aborted) return;
        productService
          .getOccasions(false)
          .then((list) => {
            if (!mounted) return;
            setNavOccasions(
              Array.isArray(list) ? list.filter((o) => o && o.isActive !== false && o.slug) : []
            );
          })
          .catch(() => {});
      });
    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  const matchingOccasions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2 || navOccasions.length === 0) return [];
    return navOccasions
      .filter((o) => {
        const hay = `${o.name} ${o.slug} ${o.description || ""}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 4);
  }, [searchQuery, navOccasions]);

  const visibleCampaigns = useMemo(
    () =>
      (activeCampaigns || []).filter((c) => {
        const record = c as unknown as {
          enabled?: boolean;
          isActive?: boolean;
          slug: string;
          name: string;
          navigation?: { showInNavigationMenu?: boolean; showInNavbar?: boolean };
        };
        return (
          (record.enabled || record.isActive) &&
          record.navigation?.showInNavigationMenu !== false &&
          record.navigation?.showInNavbar !== false &&
          record.slug !== "valentine" &&
          record.slug !== "valentines-week"
        );
      }),
    [activeCampaigns]
  );

  const shouldShowSearchDropdown =
    isSearchFocused &&
    (searchQuery.length > 0 || recentSearches.length > 0 || POPULAR_SEARCHES.length > 0);

  const { refs, x, y, strategy } = useFloating({
    placement: "bottom-start",
    open: shouldShowSearchDropdown,
    middleware: [offset(8), flip({ fallbackPlacements: ["top"] }), shift({ padding: 12 })],
    whileElementsMounted: autoUpdate,
  });

  useEffect(() => {
    let pulseTimer: ReturnType<typeof setTimeout> | null = null;
    const unsub = subscribeCartIconPulse(() => {
      setCartPulsing(true);
      if (pulseTimer) clearTimeout(pulseTimer);
      pulseTimer = setTimeout(() => setCartPulsing(false), 450);
    });
    return () => {
      unsub();
      if (pulseTimer) clearTimeout(pulseTimer);
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setShowShopMenu(false);
    setShowUserMenu(false);
    setIsSearchFocused(false);
  }, [pathname]);

  // Load recent searches once
  useEffect(() => {
    try {
      const saved = localStorage.getItem("recentSearches");
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRecentSearches(parsed.filter((item): item is string => typeof item === "string"));
        }
      }
    } catch {
      // Ignore storage parsing issues
    }
  }, []);

  // Outside pointer & Escape handlers for user menu, search dropdown, and mobile drawer
  useEffect(() => {
    if (!showUserMenu && !isSearchFocused && !mobileMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      if (showUserMenu && !target.closest("[data-user-menu-root]")) {
        setShowUserMenu(false);
      }
      if (
        isSearchFocused &&
        !target.closest("[data-search-wrapper]") &&
        !target.closest("[data-search-dropdown]")
      ) {
        setIsSearchFocused(false);
      }
    };

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowUserMenu(false);
        setShowShopMenu(false);
        setShowOccasionsMenu(false);
        setIsSearchFocused(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [showUserMenu, isSearchFocused, mobileMenuOpen]);

  // Lock body scroll while mobile menu drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  const saveSearchTerm = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const updated = [
        clean,
        ...prev.filter((s) => s.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, 8);
      try {
        localStorage.setItem("recentSearches", JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      return updated;
    });
  }, []);

  const removeRecentSearch = (e: React.MouseEvent, term: string) => {
    e.preventDefault();
    e.stopPropagation();
    setRecentSearches((prev) => {
      const updated = prev.filter((s) => s !== term);
      try {
        localStorage.setItem("recentSearches", JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const clearAllRecentSearches = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setRecentSearches([]);
    try {
      localStorage.removeItem("recentSearches");
    } catch {
      // Ignore storage errors
    }
  };

  const handleSearchFocus = async () => {
    setIsSearchFocused(true);
    if (hasLoadedProducts || isLoadingProducts) return;

    setIsLoadingProducts(true);
    try {
      const response = await api.get("/products");
      const rawProducts: Array<Record<string, unknown>> =
        response.data?.products || (Array.isArray(response.data) ? response.data : []);
      const processed = rawProducts
        .filter((p) => !p.hidden && (p.approvalStatus === "approved" || !p.approvalStatus))
        .map((p) => preprocessProductForSearch(p));

      setAllProducts(processed);
      fuseRef.current = createSearchIndex(processed) as unknown as SearchIndexInstance;
      setHasLoadedProducts(true);
    } catch (error) {
      console.warn("Unable to initialize search index:", error);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      setActiveSuggestionIndex(-1);
      return;
    }

    const timer = setTimeout(() => {
      if (!fuseRef.current) return;
      setIsSearching(true);
      try {
        const fuseResults = fuseRef.current.search(searchQuery);
        const ranked = rankSearchResults(fuseResults, searchQuery);
        setSearchResults(ranked);
      } catch (err) {
        console.warn("Fuzzy search error:", err);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery, allProducts]);

  const matchingCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const seen = new Set<string>();
    const results: Array<{ name: string; path: string }> = [];

    navCategories.forEach((cat) => {
      if (cat.name.toLowerCase().includes(q) && !seen.has(cat.slug)) {
        seen.add(cat.slug);
        results.push({ name: cat.name, path: cat.path });
      }
      cat.subcategories.forEach((sub) => {
        if (sub.name.toLowerCase().includes(q) && !seen.has(sub.slug)) {
          seen.add(sub.slug);
          results.push({ name: sub.name, path: sub.path });
        }
      });
    });

    return results.slice(0, 4);
  }, [navCategories, searchQuery]);

  const dynamicSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const list: string[] = [];

    POPULAR_SEARCHES.forEach((item) => {
      if (item.term.toLowerCase().includes(q) && item.term.toLowerCase() !== q) {
        list.push(item.term);
      }
    });

    allProducts.forEach((product) => {
      if (
        product.title.toLowerCase().startsWith(q) &&
        product.title.length < 34 &&
        !list.includes(product.title)
      ) {
        list.push(product.title);
      }
    });

    return list.slice(0, 4);
  }, [allProducts, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = searchQuery.trim();
    if (!term) return;
    saveSearchTerm(term);
    searchService.trackSearch({ query: term, resultsCount: searchResults.length });
    navigate(`/shop?search=${encodeURIComponent(term)}`);
    setSearchQuery("");
    setIsSearchFocused(false);
    setMobileSearchOpen(false);
  };

  const handleQueryClick = (term: string) => {
    saveSearchTerm(term);
    searchService.trackSearch({ query: term, resultsCount: searchResults.length });
    navigate(`/shop?search=${encodeURIComponent(term)}`);
    setSearchQuery("");
    setIsSearchFocused(false);
    setMobileSearchOpen(false);
  };

  const handleCategorySuggestionClick = (path: string, name: string) => {
    saveSearchTerm(name);
    navigate(path);
    setSearchQuery("");
    setIsSearchFocused(false);
    setMobileSearchOpen(false);
  };

  const handleProductClick = (product: SearchItem) => {
    const prodTitle = product.title || product.name || "Product";
    saveSearchTerm(prodTitle);
    searchService.trackSearch({
      query: searchQuery.trim() || prodTitle,
      clickedProductId: String(product._id || product.id || ""),
      clickedProductTitle: prodTitle,
    });
    navigate(
      getProductDetailsPath(
        product as Parameters<typeof getProductDetailsPath>[0],
        isValentineEnabled
      )
    );
    setSearchQuery("");
    setIsSearchFocused(false);
    setMobileSearchOpen(false);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (!shouldShowSearchDropdown) return;

    type SelectableEntry =
      | { type: "query"; value: string }
      | { type: "category"; name: string; path: string }
      | { type: "product"; product: SearchItem };

    const entries: SelectableEntry[] = [];
    if (searchQuery.trim().length < 2) {
      recentSearches.forEach((term) => entries.push({ type: "query", value: term }));
      POPULAR_SEARCHES.forEach((item) => entries.push({ type: "query", value: item.term }));
    } else {
      matchingCategories.forEach((cat) =>
        entries.push({ type: "category", name: cat.name, path: cat.path })
      );
      dynamicSuggestions.forEach((term) => entries.push({ type: "query", value: term }));
      searchResults.slice(0, 5).forEach((product) => entries.push({ type: "product", product }));
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev < entries.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev > 0 ? prev - 1 : entries.length - 1));
    } else if (e.key === "Enter" && activeSuggestionIndex >= 0 && activeSuggestionIndex < entries.length) {
      e.preventDefault();
      const selected = entries[activeSuggestionIndex];
      if (selected.type === "query") handleQueryClick(selected.value);
      else if (selected.type === "category")
        handleCategorySuggestionClick(selected.path, selected.name);
      else handleProductClick(selected.product);
    } else if (e.key === "Escape") {
      setIsSearchFocused(false);
      searchInputRef.current?.blur();
    }
  };

  const handleBackClick = () => {
    if (window.history.length > 1 && (window.history.state?.idx ?? 0) > 0) {
      navigate(-1);
    } else if (pathname.includes("/product") || pathname.includes("/cart") || pathname.includes("/checkout")) {
      navigate("/shop");
    } else {
      navigate("/");
    }
  };

  const openShopMenu = () => {
    if (shopMenuTimerRef.current) clearTimeout(shopMenuTimerRef.current);
    setShowOccasionsMenu(false);
    setShowShopMenu(true);
  };

  const closeShopMenuDelayed = () => {
    if (shopMenuTimerRef.current) clearTimeout(shopMenuTimerRef.current);
    shopMenuTimerRef.current = setTimeout(() => setShowShopMenu(false), 150);
  };

  const openOccasionsMenu = () => {
    if (occasionsMenuTimerRef.current) clearTimeout(occasionsMenuTimerRef.current);
    setShowShopMenu(false);
    setShowOccasionsMenu(true);
  };

  const closeOccasionsMenuDelayed = () => {
    if (occasionsMenuTimerRef.current) clearTimeout(occasionsMenuTimerRef.current);
    occasionsMenuTimerRef.current = setTimeout(() => setShowOccasionsMenu(false), 150);
  };

  useEffect(() => {
    return () => {
      if (shopMenuTimerRef.current) clearTimeout(shopMenuTimerRef.current);
      if (occasionsMenuTimerRef.current) clearTimeout(occasionsMenuTimerRef.current);
    };
  }, []);

  const userInitial = user?.name ? user.name.trim().charAt(0).toUpperCase() : "U";

  return (
    <>
      <header className="relative bg-gradient-to-r from-[#831843] via-[#581C6B] to-[#1E3A8A] text-white backdrop-blur-xl border-b border-white/15 shadow-[0_8px_28px_-10px_rgba(30,27,75,0.5)] z-nav">
        {/* =================================================================== */}
        {/* MOBILE INTERNAL PAGE COMPACT BAR (< md on non-home pages)           */}
        {/* =================================================================== */}
        {!isHomePage && (
          <div className="md:hidden flex h-14 items-center justify-between gap-2 px-3">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={handleBackClick}
                aria-label="Go back"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-white active:scale-95"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <Link to="/" className="flex items-center shrink-0 rounded-xl bg-white/95 px-2 py-0.5 shadow-sm ring-1 ring-white/40">
                <img
                  src={logoSrc}
                  srcSet={logoSrcSet}
                  alt="Spring Blossoms Florist"
                  width={43}
                  height={28}
                  loading="eager"
                  decoding="async"
                  className="h-7 w-auto max-w-[128px] object-contain"
                />
              </Link>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen((v) => !v);
                  window.setTimeout(() => searchInputRef.current?.focus(), 60);
                }}
                aria-label="Search products"
                className="flex h-9 w-9 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-white active:scale-95"
              >
                {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              </button>

              <Link
                to="/cart"
                data-cart-target="true"
                aria-label="Shopping cart"
                className={cn(
                  "relative flex h-9 w-9 items-center justify-center rounded-full text-white/90 transition-all duration-200 hover:bg-white/15 hover:text-white active:scale-95",
                  cartPulsing && "scale-125 bg-white/25 text-white"
                )}
              >
                <ShoppingBag className="h-[18px] w-[18px]" />
                {actualCartCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EC4899] px-1 text-[10px] font-bold text-white shadow-xs ring-1 ring-white/50">
                    {actualCartCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={mobileMenuOpen}
                className="flex h-9 w-9 items-center justify-center rounded-full text-white/95 transition-colors hover:bg-white/15 active:scale-95"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* Mobile Expandable Search Strip on Internal Pages */}
        <AnimatePresence>
          {!isHomePage && mobileSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="md:hidden overflow-hidden border-t border-white/15 bg-[#3B174D]/95 px-3 py-2 backdrop-blur-xl"
            >
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={handleSearchFocus}
                  placeholder="Search roses, cakes, plants, combos..."
                  className="h-10 w-full rounded-full border border-stone-200 bg-white pl-10 pr-10 text-sm text-stone-800 placeholder:text-stone-400 focus:border-[#BE185D] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 text-stone-400 hover:text-stone-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* =================================================================== */}
        {/* MAIN LUXURY NAVIGATION BAR (Mobile Home + Tablet/Desktop/4K Always) */}
        {/* =================================================================== */}
        <div
          className={cn(
            "mx-auto w-full max-w-[1680px] 2xl:max-w-[1840px] px-3 sm:px-5 lg:px-8",
            !isHomePage && "hidden md:block"
          )}
        >
          <div className="flex h-14 sm:h-15 lg:h-16 items-center justify-between gap-2 sm:gap-3 lg:gap-5">
            {/* LEFT: Brand Logo + Delivery Location */}
            <div className="flex items-center gap-2.5 lg:gap-4 shrink-0">
              <Link
                to="/"
                className="group flex items-center shrink-0 rounded-xl bg-white/95 px-2.5 py-1 shadow-sm ring-1 ring-white/40 transition-all hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
              >
                <img
                  src={logoSrc}
                  srcSet={logoSrcSet}
                  alt="Spring Blossoms Florist"
                  width={62}
                  height={40}
                  loading="eager"
                  decoding="async"
                  className="h-7 sm:h-8 md:h-9 lg:h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </Link>

              <div className="hidden md:flex items-center">
                <span aria-hidden="true" className="mr-3 h-5 w-px bg-white/20" />
                <DeliveryLocationSelector variant="navbar" />
              </div>
            </div>

            {/* CENTER-LEFT: Refined Desktop Navigation Links */}
            <nav
              aria-label="Main navigation"
              className="hidden xl:flex items-center gap-0.5 shrink-0"
            >
              {navItems.map((item) => {
                if (item.href === "/shop") {
                  const shopActive = pathname === "/shop" || pathname.startsWith("/shop/");
                  return (
                    <div
                      key={item.href}
                      className="relative"
                      onMouseEnter={openShopMenu}
                      onMouseLeave={closeShopMenuDelayed}
                    >
                      <Link
                        to="/shop"
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors",
                          shopActive || showShopMenu
                            ? "bg-white/20 font-semibold text-white ring-1 ring-white/30"
                            : "text-white/90 hover:bg-white/15 hover:text-white"
                        )}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={cn(
                            "h-3.5 w-3.5 text-pink-100/80 transition-transform duration-200",
                            showShopMenu && "rotate-180 text-white"
                          )}
                        />
                      </Link>

                      <AnimatePresence>
                        {showShopMenu && (
                          <motion.div
                            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.985 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.985 }}
                            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute left-0 top-full pt-2.5 z-[65] w-[396px]"
                          >
                            <div
                              style={{
                                backdropFilter: "blur(24px) saturate(180%)",
                                WebkitBackdropFilter: "blur(24px) saturate(180%)",
                              }}
                              className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white/90 backdrop-blur-2xl shadow-[0_24px_60px_-18px_rgba(30,27,24,0.24)]"
                            >
                              {/* Featured Highlights */}
                              <div className="grid grid-cols-2 gap-2 p-3 bg-[#FAF9F6] border-b border-stone-100">
                                <Link
                                  to="/shop"
                                  onClick={() => setShowShopMenu(false)}
                                  className="group flex items-center gap-2.5 rounded-xl border border-stone-200/70 bg-white p-2.5 transition-all hover:border-rose-200 hover:shadow-xs"
                                >
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[#BE185D] group-hover:bg-[#BE185D] group-hover:text-white transition-colors">
                                    <ShoppingBag className="h-4 w-4" />
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold text-stone-900">
                                      All Products
                                    </p>
                                    <p className="truncate text-[10px] text-stone-500">
                                      Full boutique catalog
                                    </p>
                                  </div>
                                </Link>

                                <Link
                                  to="/shop/budget-friendly"
                                  onClick={() => setShowShopMenu(false)}
                                  className="group flex items-center gap-2.5 rounded-xl border border-stone-200/70 bg-white p-2.5 transition-all hover:border-amber-200 hover:shadow-xs"
                                >
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                                    <Sparkles className="h-4 w-4" />
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold text-stone-900">
                                      Under ₹999
                                    </p>
                                    <p className="truncate text-[10px] text-stone-500">
                                      Thoughtful gifts
                                    </p>
                                  </div>
                                </Link>
                              </div>

                              {/* Canonical Collections Grid */}
                              {curatedShopCollections.length > 0 && (
                                <div className="p-3">
                                  <div className="mb-2 flex items-center justify-between px-1">
                                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                                      Curated Collections
                                    </span>
                                    <Link
                                      to="/plants"
                                      onClick={() => setShowShopMenu(false)}
                                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#164B35] hover:underline"
                                    >
                                      <Leaf className="h-3 w-3" />
                                      <span>New Plants</span>
                                    </Link>
                                  </div>
                                  <div className="grid grid-cols-2 gap-1 max-h-56 overflow-y-auto">
                                    {curatedShopCollections.map((cat) => (
                                      <Link
                                        key={cat.id}
                                        to={cat.path}
                                        onClick={() => setShowShopMenu(false)}
                                        className={cn(
                                          "group flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
                                          pathname === cat.path
                                            ? "bg-rose-50 text-[#BE185D] font-semibold"
                                            : "text-stone-700 hover:bg-stone-50 hover:text-stone-950"
                                        )}
                                      >
                                        <span className="truncate">{cat.name}</span>
                                        {cat.count > 0 && (
                                          <span className="ml-1.5 rounded-full bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-stone-500 group-hover:bg-rose-50 group-hover:text-[#BE185D]">
                                            {cat.count}
                                          </span>
                                        )}
                                      </Link>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Subtle Trust Strip */}
                              <div className="flex items-center justify-between border-t border-stone-100 bg-[#FAF9F6] px-4 py-2 text-[11px] font-medium text-stone-600">
                                <span className="inline-flex items-center gap-1.5">
                                  <Truck className="h-3.5 w-3.5 text-[#BE185D]" />
                                  Same-Day Delivery
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <Shield className="h-3.5 w-3.5 text-[#164B35]" />
                                  Handcrafted Fresh
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                if (item.href === "/occasions") {
                  const occActive = pathname === "/occasions" || pathname.startsWith("/occasions/");
                  return (
                    <div
                      key={item.href}
                      className="relative"
                      onMouseEnter={openOccasionsMenu}
                      onMouseLeave={closeOccasionsMenuDelayed}
                    >
                      <Link
                        to="/occasions"
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors whitespace-nowrap",
                          occActive || showOccasionsMenu
                            ? "bg-white/20 font-semibold text-white ring-1 ring-white/30"
                            : "text-white/90 hover:bg-white/15 hover:text-white"
                        )}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={cn(
                            "h-3.5 w-3.5 text-pink-100/80 transition-transform duration-200",
                            showOccasionsMenu && "rotate-180 text-white"
                          )}
                        />
                      </Link>

                      <AnimatePresence>
                        {showOccasionsMenu && (
                          <motion.div
                            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.985 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.985 }}
                            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute left-0 top-full pt-2.5 z-[65] w-[540px]"
                          >
                            <div
                              style={{
                                backdropFilter: "blur(24px) saturate(180%)",
                                WebkitBackdropFilter: "blur(24px) saturate(180%)",
                              }}
                              className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white/95 backdrop-blur-2xl shadow-[0_24px_60px_-18px_rgba(30,27,24,0.26)]"
                            >
                              <div className="flex items-center justify-between border-b border-stone-100 bg-[#FAF8F5] px-4 py-3">
                                <div>
                                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B93860]">
                                    Celebrations &amp; Campaigns
                                  </p>
                                  <p className="text-xs font-semibold text-stone-900">
                                    All Active Occasions ({navOccasions.length})
                                  </p>
                                </div>
                                <Link
                                  to="/occasions"
                                  onClick={() => setShowOccasionsMenu(false)}
                                  className="inline-flex items-center gap-1 rounded-full bg-[#1E1B18] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#BE185D] transition-colors"
                                >
                                  <span>Explore All</span>
                                  <ArrowRight className="h-3 w-3" />
                                </Link>
                              </div>

                              <div className="grid grid-cols-3 gap-1.5 p-3 max-h-[340px] overflow-y-auto">
                                {navOccasions.map((occ) => {
                                  const rawImg = occ.thumbnail || occ.image || occ.banner || occ.coverImage || getOccasionCloudinaryImage(occ.slug) || "";
                                  const thumb = rawImg
                                    ? getImageUrl(rawImg, { width: 88, height: 88, crop: "fill" })
                                    : "";
                                  const occHref = resolveOccasionTargetUrl(occ.slug, { isValentineEnabled });
                                  return (
                                    <Link
                                      key={occ._id || occ.slug}
                                      to={occHref}
                                      onClick={() => setShowOccasionsMenu(false)}
                                      className={cn(
                                        "group flex items-center gap-2.5 rounded-xl p-2 transition-colors",
                                        pathname === occHref
                                          ? "bg-rose-50 text-[#BE185D]"
                                          : "text-stone-800 hover:bg-[#FAF8F5]"
                                      )}
                                    >
                                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-stone-100 ring-1 ring-black/5">
                                        {thumb ? (
                                          <img
                                            src={thumb}
                                            alt={occ.name}
                                            width={36}
                                            height={36}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                                          />
                                        ) : (
                                          <div className="flex h-full w-full items-center justify-center text-rose-500">
                                            <Sparkles className="h-4 w-4" />
                                          </div>
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <p className="truncate text-xs font-semibold leading-tight group-hover:text-[#BE185D]">
                                          {occ.name}
                                        </p>
                                        {occ.productCount ? (
                                          <p className="text-[10px] text-stone-400">
                                            {occ.productCount} gifts
                                          </p>
                                        ) : null}
                                      </div>
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                const isActiveLink = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors whitespace-nowrap",
                      isActiveLink
                        ? "bg-white/20 font-semibold text-white ring-1 ring-white/30"
                        : "text-white/90 hover:bg-white/15 hover:text-white"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {isValentineEnabled && (
                <Link
                  to="/valentine-special"
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors whitespace-nowrap",
                    pathname === "/valentine-special"
                      ? "bg-pink-500/30 text-white ring-1 ring-pink-300/60"
                      : "text-pink-200 hover:bg-white/15 hover:text-white"
                  )}
                >
                  <span>Valentine&apos;s</span>
                  <Heart className="h-3.5 w-3.5 fill-current" />
                </Link>
              )}

              {visibleCampaigns.map((campaign) => (
                <Link
                  key={campaign.slug}
                  to={`/${campaign.slug}`}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors whitespace-nowrap",
                    pathname === `/${campaign.slug}`
                      ? "bg-white/20 text-white ring-1 ring-white/30"
                      : "text-sky-200 hover:bg-white/15 hover:text-white"
                  )}
                >
                  {campaign.name}
                </Link>
              ))}
            </nav>

            {/* CENTER: Refined Search Pill */}
            <div
              ref={searchWrapperRef}
              data-search-wrapper
              className="flex flex-1 items-center gap-1.5 min-w-0 max-w-full md:max-w-md lg:max-w-lg xl:max-w-xl"
            >
              <form
                onSubmit={handleSearchSubmit}
                onKeyDown={handleSearchKeyDown}
                className="relative flex-1 min-w-0"
              >
                <div className="relative flex items-center">
                  <Search
                    className={cn(
                      "pointer-events-none absolute left-3.5 h-4 w-4 transition-colors",
                      isSearchFocused ? "text-[#BE185D]" : "text-stone-400"
                    )}
                  />
                  <input
                    ref={(node) => {
                      refs.setReference(node);
                      searchInputRef.current = node;
                    }}
                    type="text"
                    role="combobox"
                    aria-label="Search flowers, cakes, plants, and gifts"
                    aria-expanded={shouldShowSearchDropdown}
                    aria-autocomplete="list"
                    aria-controls="sbf-search-listbox"
                    aria-haspopup="listbox"
                    placeholder={
                      isMobile
                        ? "Search flowers, cakes, plants..."
                        : "Search bouquets, cakes, indoor plants, combos..."
                    }
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={handleSearchFocus}
                    className={cn(
                      "h-9 sm:h-10 w-full rounded-full border pl-9 sm:pl-10 pr-10 text-xs sm:text-[13.5px] text-stone-900 placeholder:text-stone-500 transition-all duration-200 focus:outline-none",
                      isSearchFocused
                        ? "border-pink-300 bg-white ring-4 ring-pink-400/25 shadow-md"
                        : "border-white/30 bg-white/95 hover:bg-white shadow-xs"
                    )}
                  />

                  <div className="absolute right-1.5 flex items-center gap-0.5">
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          searchInputRef.current?.focus();
                        }}
                        aria-label="Clear search"
                        className="flex h-6 w-6 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}

                    {isSearching ? (
                      <span className="flex h-7 w-7 items-center justify-center">
                        <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#BE185D]" />
                      </span>
                    ) : (
                      <button
                        type="submit"
                        aria-label="Submit search"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-[#9D174D] to-[#1D4ED8] text-white shadow-xs transition-all hover:opacity-95 active:scale-95"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </form>

              {/* Mobile Home Currency Switcher */}
              <div className="md:hidden shrink-0">
                <CurrencyConverter darkSurface />
              </div>
            </div>

            {/* RIGHT: Compact Luxury Utility Actions */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <div className="hidden md:block">
                <CurrencyConverter darkSurface />
              </div>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                title="Wishlist"
                aria-label="Wishlist"
                className={cn(
                  "hidden md:inline-flex relative h-9 w-9 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-white",
                  pathname === "/wishlist" && "bg-white/20 text-white"
                )}
              >
                <Heart className="h-[18px] w-[18px]" />
                {wishlistCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EC4899] px-1 text-[10px] font-bold text-white shadow-xs ring-1 ring-white/50">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                data-cart-target="true"
                title="Cart"
                aria-label="Shopping cart"
                className={cn(
                  "hidden md:inline-flex relative h-9 items-center gap-1.5 rounded-full px-2.5 text-white/90 transition-all duration-200 hover:bg-white/15 hover:text-white",
                  pathname === "/cart" && "bg-white/20 text-white",
                  cartPulsing && "scale-110 bg-white/25 text-white ring-2 ring-pink-300/70"
                )}
              >
                <ShoppingBag className="h-[18px] w-[18px]" />
                {actualCartCount > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[10.5px] font-bold text-[#831843] shadow-xs">
                    {actualCartCount}
                  </span>
                )}
              </Link>

              {/* Account Menu or Refined Sign-In Pill */}
              <div className="hidden md:block" data-user-menu-root>
                {user ? (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowUserMenu((open) => !open)}
                      aria-expanded={showUserMenu}
                      aria-label="Account menu"
                      className={cn(
                        "inline-flex h-9 items-center gap-1.5 rounded-full border border-white/25 bg-white/15 pl-1 pr-2.5 text-xs font-semibold text-white backdrop-blur-md transition-all hover:bg-white/25",
                        showUserMenu && "border-white/45 bg-white/25"
                      )}
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#831843] shadow-xs">
                        {userInitial}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 text-white/80 transition-transform duration-200",
                          showUserMenu && "rotate-180 text-white"
                        )}
                      />
                    </button>

                    <AnimatePresence>
                      {showUserMenu && (
                        <motion.div
                          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
                          transition={{ duration: 0.15 }}
                          style={{
                            backdropFilter: "blur(24px) saturate(180%)",
                            WebkitBackdropFilter: "blur(24px) saturate(180%)",
                          }}
                          className="absolute right-0 top-full mt-2 z-[75] w-60 overflow-hidden rounded-2xl border border-stone-200/90 bg-white/90 backdrop-blur-2xl shadow-[0_20px_50px_-14px_rgba(30,27,24,0.24)]"
                        >
                          <div className="border-b border-stone-100 bg-[#FAF9F6] px-4 py-3">
                            <p className="truncate text-sm font-semibold text-stone-900">
                              {user.name}
                            </p>
                            <p className="truncate text-xs text-stone-500">{user.email}</p>
                          </div>

                          <div className="p-1.5 space-y-0.5">
                            <Link
                              to="/profile"
                              onClick={() => setShowUserMenu(false)}
                              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-stone-950"
                            >
                              <User className="h-4 w-4 text-stone-400" />
                              <span>My Account</span>
                            </Link>
                            <Link
                              to="/profile#orders"
                              onClick={() => setShowUserMenu(false)}
                              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-stone-950"
                            >
                              <ShoppingCart className="h-4 w-4 text-stone-400" />
                              <span>My Orders</span>
                            </Link>
                            {hasMarketingAccess && (
                              <Link
                                to="/marketing"
                                onClick={() => setShowUserMenu(false)}
                                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-50"
                              >
                                <TrendingUp className="h-4 w-4 text-violet-600" />
                                <span>Marketing Panel</span>
                              </Link>
                            )}
                            {hasAdminAccess && (
                              <Link
                                to="/admin"
                                onClick={() => setShowUserMenu(false)}
                                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#164B35] transition-colors hover:bg-[#164B35]/10"
                              >
                                <Store className="h-4 w-4 text-[#164B35]" />
                                <span>Admin Dashboard</span>
                              </Link>
                            )}
                            {user.role === "vendor" && (
                              <Link
                                to="/vendor/dashboard"
                                onClick={() => setShowUserMenu(false)}
                                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100"
                              >
                                <Store className="h-4 w-4 text-stone-400" />
                                <span>Vendor Dashboard</span>
                              </Link>
                            )}
                          </div>

                          <div className="border-t border-stone-100 p-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                logout();
                                setShowUserMenu(false);
                              }}
                              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50"
                            >
                              <LogOut className="h-4 w-4" />
                              <span>Sign Out</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-[#831843] shadow-sm transition-all hover:bg-pink-50 active:scale-95"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Sign In</span>
                  </Link>
                )}
              </div>

              {/* Mobile / Tablet Drawer Trigger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                className="xl:hidden flex h-10 w-10 items-center justify-center rounded-full text-white/95 transition-colors hover:bg-white/15 active:scale-95"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* SEARCH SUGGESTIONS PORTAL DROPDOWN                                  */}
      {/* =================================================================== */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {shouldShowSearchDropdown && (
              <motion.div
                ref={refs.setFloating}
                data-search-dropdown
                id="sbf-search-listbox"
                role="listbox"
                style={{
                  position: strategy,
                  left: x ?? 0,
                  top: y ?? 0,
                  zIndex: 10000,
                  backdropFilter: "blur(24px) saturate(180%)",
                  WebkitBackdropFilter: "blur(24px) saturate(180%)",
                }}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.14 }}
                className="flex max-h-[70vh] w-[min(92vw,420px)] sm:w-[480px] md:w-[560px] flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white/90 backdrop-blur-2xl shadow-[0_24px_60px_-18px_rgba(30,27,24,0.24)]"
              >
                <div className="overflow-y-auto p-3.5 space-y-3.5 max-h-[70vh]">
                  {isLoadingProducts && searchQuery.trim().length >= 2 && (
                    <div className="flex items-center justify-center gap-2 py-8 text-xs font-medium text-stone-500">
                      <RefreshCw className="h-4 w-4 animate-spin text-[#BE185D]" />
                      <span>Searching our boutique catalog...</span>
                    </div>
                  )}

                  {searchQuery.trim().length < 2 && (
                    <>
                      {/* Recent Searches */}
                      {recentSearches.length > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between px-1">
                            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                              Recent Searches
                            </span>
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={clearAllRecentSearches}
                              className="text-[11px] font-semibold text-[#BE185D] hover:underline"
                            >
                              Clear
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {recentSearches.map((term, idx) => (
                              <div
                                key={term}
                                role="option"
                                aria-selected={idx === activeSuggestionIndex}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => handleQueryClick(term)}
                                className={cn(
                                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stone-200/80 bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-stone-700 transition-colors hover:border-rose-200 hover:bg-rose-50/70 hover:text-[#BE185D]",
                                  idx === activeSuggestionIndex && "border-rose-300 bg-rose-50 text-[#BE185D]"
                                )}
                              >
                                <Clock className="h-3 w-3 text-stone-400" />
                                <span>{term}</span>
                                <button
                                  type="button"
                                  aria-label={`Remove ${term}`}
                                  onClick={(e) => removeRecentSearch(e, term)}
                                  className="text-stone-400 hover:text-rose-600"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Popular Searches */}
                      <div className="space-y-2">
                        <span className="block px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                          Popular Searches
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {POPULAR_SEARCHES.map((item, idx) => {
                            const globalIdx = recentSearches.length + idx;
                            return (
                              <button
                                key={item.term}
                                type="button"
                                role="option"
                                aria-selected={globalIdx === activeSuggestionIndex}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => handleQueryClick(item.term)}
                                className={cn(
                                  "flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors hover:bg-[#FAF9F6]",
                                  globalIdx === activeSuggestionIndex && "bg-rose-50 text-[#BE185D]"
                                )}
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  <Flower2 className="h-3.5 w-3.5 shrink-0 text-[#BE185D]/70" />
                                  <span className="truncate font-medium text-stone-800">
                                    {item.term}
                                  </span>
                                </span>
                                <span className="ml-2 shrink-0 text-[10px] text-stone-400">
                                  {item.tag}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Quick Destinations (100% Verified Working Routes) */}
                      <div className="border-t border-stone-100 pt-3">
                        <span className="mb-2 block px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                          Explore Quickly
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {QUICK_DESTINATIONS.map((dest) => {
                            const IconComp = dest.icon;
                            return (
                              <Link
                                key={dest.href}
                                to={dest.href}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => setIsSearchFocused(false)}
                                className="flex items-center gap-2 rounded-xl border border-stone-100 bg-[#FAF9F6]/80 px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:border-rose-200 hover:bg-rose-50/60 hover:text-[#BE185D]"
                              >
                                <IconComp className="h-3.5 w-3.5 shrink-0 text-[#BE185D]" />
                                <span className="truncate">{dest.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}

                  {!isLoadingProducts && searchQuery.trim().length >= 2 && (
                    <>
                      {matchingOccasions.length > 0 && (
                        <div className="space-y-1.5 border-b border-stone-100 pb-2.5">
                          <span className="block px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B93860]">
                            Occasion Campaigns
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {matchingOccasions.map((occ) => {
                              const rawImg = occ.coverImage || occ.thumbnail || occ.image || occ.banner || "";
                              const thumb = rawImg
                                ? getImageUrl(rawImg, { width: 88, height: 88, crop: "fill" })
                                : "";
                              const occHref = resolveOccasionTargetUrl(occ.slug, { isValentineEnabled });
                              return (
                                <Link
                                  key={occ._id || occ.slug}
                                  to={occHref}
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => {
                                    setIsSearchFocused(false);
                                    setSearchQuery("");
                                  }}
                                  className="group flex items-center gap-2.5 rounded-xl border border-rose-100/80 bg-[#FFF9FB] p-2 transition-colors hover:border-rose-300 hover:bg-rose-50/70"
                                >
                                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-rose-100">
                                    {thumb ? (
                                      <img
                                        src={thumb}
                                        alt={occ.name}
                                        width={36}
                                        height={36}
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <div className="flex h-full w-full items-center justify-center text-[#BE185D]">
                                        <Sparkles className="h-4 w-4" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-bold text-stone-900 group-hover:text-[#BE185D]">
                                      <HighlightMatch text={occ.name} query={searchQuery} />
                                    </p>
                                    <p className="text-[10px] text-stone-500">
                                      Open Occasion Campaign →
                                    </p>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {(matchingCategories.length > 0 || dynamicSuggestions.length > 0) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {matchingCategories.length > 0 && (
                            <div className="space-y-1">
                              <span className="block px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                                Categories
                              </span>
                              {matchingCategories.map((cat, idx) => (
                                <button
                                  key={cat.path}
                                  type="button"
                                  role="option"
                                  aria-selected={idx === activeSuggestionIndex}
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => handleCategorySuggestionClick(cat.path, cat.name)}
                                  className={cn(
                                    "flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-stone-700 transition-colors hover:bg-[#FAF9F6] hover:text-[#BE185D]",
                                    idx === activeSuggestionIndex && "bg-rose-50 text-[#BE185D]"
                                  )}
                                >
                                  <Package className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                                  <span className="truncate">
                                    <HighlightMatch text={cat.name} query={searchQuery} />
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}

                          {dynamicSuggestions.length > 0 && (
                            <div className="space-y-1">
                              <span className="block px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                                Suggestions
                              </span>
                              {dynamicSuggestions.map((term, idx) => {
                                const globalIdx = matchingCategories.length + idx;
                                return (
                                  <button
                                    key={term}
                                    type="button"
                                    role="option"
                                    aria-selected={globalIdx === activeSuggestionIndex}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => handleQueryClick(term)}
                                    className={cn(
                                      "flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-stone-700 transition-colors hover:bg-[#FAF9F6] hover:text-[#BE185D]",
                                      globalIdx === activeSuggestionIndex &&
                                        "bg-rose-50 text-[#BE185D]"
                                    )}
                                  >
                                    <Search className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                                    <span className="truncate">
                                      <HighlightMatch text={term} query={searchQuery} />
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {searchResults.length > 0 && (
                        <div className="space-y-1.5 border-t border-stone-100 pt-2.5">
                          <span className="block px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                            Matching Products
                          </span>
                          <div className="space-y-1">
                            {searchResults.slice(0, 5).map((product, idx) => {
                              const globalIdx =
                                matchingCategories.length + dynamicSuggestions.length + idx;
                              const thumb = product.images?.[0]
                                ? getImageUrl(product.images[0], { width: 120, height: 120, crop: "fill" })
                                : null;

                              return (
                                <button
                                  key={String(product._id || product.id || idx)}
                                  type="button"
                                  role="option"
                                  aria-selected={globalIdx === activeSuggestionIndex}
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => handleProductClick(product)}
                                  className={cn(
                                    "group flex w-full items-center gap-3 rounded-xl border border-transparent p-2 text-left transition-all hover:border-stone-200/80 hover:bg-[#FAF9F6]",
                                    globalIdx === activeSuggestionIndex &&
                                      "border-rose-200 bg-rose-50/70"
                                  )}
                                >
                                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-stone-100 bg-stone-50">
                                    {thumb ? (
                                      <img
                                        src={thumb}
                                        alt={product.title}
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        loading="lazy"
                                      />
                                    ) : (
                                      <div className="flex h-full w-full items-center justify-center text-stone-300">
                                        <Package className="h-5 w-5" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-baseline justify-between gap-2">
                                      <p className="truncate text-xs sm:text-sm font-semibold text-stone-900 group-hover:text-[#BE185D]">
                                        <HighlightMatch
                                          text={product.title}
                                          query={searchQuery}
                                        />
                                      </p>
                                      <span className="shrink-0 text-xs sm:text-sm font-bold text-[#1E1B18] tabular-nums">
                                        {formatPrice(convertPrice(Number(product.price || 0)))}
                                      </span>
                                    </div>
                                    <p className="truncate text-[11px] capitalize text-stone-400">
                                      {product.category}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {searchResults.length === 0 &&
                        matchingCategories.length === 0 &&
                        dynamicSuggestions.length === 0 &&
                        !isSearching && (
                          <div className="py-7 text-center space-y-3">
                            <Search className="mx-auto h-7 w-7 text-stone-300" />
                            <div>
                              <p className="text-sm font-semibold text-stone-800">
                                No matches for &ldquo;{searchQuery}&rdquo;
                              </p>
                              <p className="mt-0.5 text-xs text-stone-500">
                                Try searching for roses, cakes, indoor plants, or combos.
                              </p>
                            </div>
                            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                              {POPULAR_SEARCHES.slice(0, 4).map((item) => (
                                <button
                                  key={item.term}
                                  type="button"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => handleQueryClick(item.term)}
                                  className="rounded-full border border-stone-200 bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-stone-700 hover:border-rose-200 hover:text-[#BE185D]"
                                >
                                  {item.term}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* =================================================================== */}
      {/* LUXURY MOBILE / TABLET SLIDE-OVER DRAWER (PORTAL)                   */}
      {/* =================================================================== */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {mobileMenuOpen && (
              <div className="fixed inset-0 z-[90] xl:hidden">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="absolute inset-0 bg-stone-950/45 backdrop-blur-[2px]"
                />

                <motion.aside
                  role="dialog"
                  aria-modal="true"
                  aria-label="Mobile Navigation"
                  initial={prefersReducedMotion ? { x: 0 } : { x: "100%" }}
                  animate={{ x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-y-0 right-0 flex w-[min(86vw,360px)] flex-col bg-white shadow-2xl"
                >
                  {/* Drawer Header */}
                  <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3.5">
                    <Link
                      to="/"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center"
                    >
                      <img
                        src={logoSrc}
                        alt="Spring Blossoms Florist"
                        className="h-8 w-auto max-w-[140px] object-contain"
                      />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      aria-label="Close navigation menu"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Drawer Scrollable Body */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
                    {/* User Card / Auth CTAs */}
                    {user ? (
                      <div className="flex items-center gap-3 rounded-2xl border border-stone-100 bg-[#FAF9F6] p-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#BE185D] to-[#9D174D] text-sm font-bold text-white">
                          {userInitial}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-stone-900">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-stone-500">{user.email}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          to="/login"
                          onClick={() => setMobileMenuOpen(false)}
                          className="inline-flex h-10 items-center justify-center rounded-full bg-[#1E1B18] text-xs font-semibold text-white transition-colors hover:bg-[#BE185D]"
                        >
                          Sign In
                        </Link>
                        <Link
                          to="/signup"
                          onClick={() => setMobileMenuOpen(false)}
                          className="inline-flex h-10 items-center justify-center rounded-full border border-stone-200 bg-white text-xs font-semibold text-stone-800 transition-colors hover:border-stone-300"
                        >
                          Create Account
                        </Link>
                      </div>
                    )}

                    {/* Delivery Location */}
                    <div className="space-y-1.5">
                      <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                        Delivery Location
                      </p>
                      <DeliveryLocationSelector variant="mobile" />
                    </div>

                    {/* Primary Menu Links */}
                    <nav className="space-y-1">
                      <p className="px-1 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                        Explore
                      </p>

                      {isValentineEnabled && (
                        <Link
                          to="/valentine-special"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 rounded-xl bg-rose-50 px-3 py-2.5 text-sm font-semibold text-[#BE185D]"
                        >
                          <Heart className="h-4 w-4 fill-current" />
                          <span>Valentine&apos;s Special</span>
                        </Link>
                      )}

                      {visibleCampaigns.map((campaign) => (
                        <Link
                          key={campaign.slug}
                          to={`/${campaign.slug}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 rounded-xl bg-violet-50 px-3 py-2.5 text-sm font-semibold text-violet-700"
                        >
                          <Gift className="h-4 w-4" />
                          <span>{campaign.name}</span>
                        </Link>
                      ))}

                      {navItems.map((item) => (
                        <Link
                          key={item.href}
                          to={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                            pathname === item.href
                              ? "bg-rose-50 font-semibold text-[#BE185D]"
                              : "text-stone-700 hover:bg-stone-50"
                          )}
                        >
                          <span className="text-stone-400">{getNavIcon(item.href)}</span>
                          <span>{item.label}</span>
                        </Link>
                      ))}

                      <Link
                        to="/plants"
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                          pathname === "/plants"
                            ? "bg-[#164B35]/10 font-semibold text-[#164B35]"
                            : "text-stone-700 hover:bg-stone-50"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Leaf className="h-4 w-4 text-[#164B35]" />
                          <span>Plants Collection</span>
                        </span>
                        <span className="rounded-full bg-[#164B35]/10 px-2 py-0.5 text-[10px] font-semibold text-[#164B35]">
                          New
                        </span>
                      </Link>
                    </nav>

                    {/* Visual Shop by Occasion Strip in Mobile Drawer */}
                    {navOccasions.length > 0 && (
                      <div className="space-y-2.5 border-t border-stone-100 pt-4">
                        <div className="flex items-center justify-between px-1">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B93860]">
                            Shop by Occasion ({navOccasions.length})
                          </p>
                          <Link
                            to="/occasions"
                            onClick={() => setMobileMenuOpen(false)}
                            className="text-[11px] font-bold text-[#BE185D] hover:underline"
                          >
                            View All →
                          </Link>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {navOccasions.map((occ) => {
                            const rawImg = occ.coverImage || occ.thumbnail || occ.image || occ.banner || "";
                            const thumb = rawImg
                              ? getImageUrl(rawImg, { width: 120, height: 120, crop: "fill" })
                              : "";
                            const occHref = resolveOccasionTargetUrl(occ.slug, { isValentineEnabled });
                            return (
                              <Link
                                key={occ._id || occ.slug}
                                to={occHref}
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center gap-2 rounded-xl border border-stone-200/80 bg-[#FAF8F5] p-2 transition-colors hover:border-rose-200 hover:bg-rose-50/50"
                              >
                                <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-stone-200">
                                  {thumb ? (
                                    <img
                                      src={thumb}
                                      alt={occ.name}
                                      width={32}
                                      height={32}
                                      loading="lazy"
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center text-[#BE185D]">
                                      <Sparkles className="h-3.5 w-3.5" />
                                    </div>
                                  )}
                                </div>
                                <span className="truncate text-xs font-semibold text-stone-800">
                                  {occ.name}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Collections Quick Chips */}
                    {curatedShopCollections.length > 0 && (
                      <div className="space-y-2 border-t border-stone-100 pt-4">
                        <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                          Collections
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {curatedShopCollections.slice(0, 10).map((cat) => (
                            <Link
                              key={cat.id}
                              to={cat.path}
                              onClick={() => setMobileMenuOpen(false)}
                              className="rounded-full border border-stone-200/80 bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-rose-200 hover:text-[#BE185D]"
                            >
                              {cat.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Account Links */}
                    {user && (
                      <nav className="space-y-1 border-t border-stone-100 pt-4">
                        <p className="px-1 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                          Account
                        </p>
                        <Link
                          to="/profile"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
                        >
                          <User className="h-4 w-4 text-stone-400" />
                          <span>My Account</span>
                        </Link>
                        <Link
                          to="/profile#orders"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
                        >
                          <ShoppingCart className="h-4 w-4 text-stone-400" />
                          <span>My Orders</span>
                        </Link>
                        <Link
                          to="/wishlist"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
                        >
                          <span className="flex items-center gap-3">
                            <Heart className="h-4 w-4 text-stone-400" />
                            <span>Wishlist</span>
                          </span>
                          {wishlistCount > 0 && (
                            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-[#BE185D]">
                              {wishlistCount}
                            </span>
                          )}
                        </Link>
                        {hasMarketingAccess && (
                          <Link
                            to="/marketing"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-violet-700 hover:bg-violet-50"
                          >
                            <TrendingUp className="h-4 w-4 text-violet-600" />
                            <span>Marketing Panel</span>
                          </Link>
                        )}
                        {hasAdminAccess && (
                          <Link
                            to="/admin"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#164B35] hover:bg-[#164B35]/10"
                          >
                            <Store className="h-4 w-4 text-[#164B35]" />
                            <span>Admin Dashboard</span>
                          </Link>
                        )}
                        {user.role === "vendor" && (
                          <Link
                            to="/vendor/dashboard"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
                          >
                            <Store className="h-4 w-4 text-stone-400" />
                            <span>Vendor Dashboard</span>
                          </Link>
                        )}
                      </nav>
                    )}
                  </div>

                  {/* Drawer Footer Sign Out */}
                  {user && (
                    <div className="border-t border-stone-100 p-4">
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setMobileMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50/70 py-2.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};

export default Navigation;
