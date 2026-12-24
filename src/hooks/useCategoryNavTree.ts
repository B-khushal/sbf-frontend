import { useEffect, useMemo, useState } from "react";
import { useSettings } from "@/contexts/SettingsContext";
import { useSeasonalCampaign } from "@/contexts/SeasonalCampaignContext";
import productService, { type OccasionData } from "@/services/productService";
import { normalizeCategoryKey } from "@/utils/categoryTaxonomy";

export type CategoryIconKey =
  | "flowers"
  | "cakes"
  | "chocolate"
  | "birthday"
  | "anniversary"
  | "baskets"
  | "combos"
  | "plants"
  | "sympathy"
  | "occasions"
  | "budget"
  | "vase"
  | "default";

export type CategoryAccentTone = "rose" | "emerald" | "amber" | "violet" | "slate";

export interface NavSubcategory {
  id: string;
  slug: string;
  name: string;
  path: string;
  count: number;
}

export interface NavCategory {
  id: string;
  slug: string;
  name: string;
  path: string;
  description: string;
  featured: boolean;
  iconKey: CategoryIconKey;
  accent: CategoryAccentTone;
  count: number;
  subcategories: NavSubcategory[];
}

interface RawCategoryRecord {
  _id?: string;
  id?: string;
  name?: string;
  slug?: string;
  description?: string;
  categoryUrl?: string;
  link?: string;
  enabled?: boolean;
  status?: string;
  featured?: boolean;
  isFeatured?: boolean;
  priority?: number;
  sortOrder?: number;
  order?: number;
  displayOrder?: number;
  productCount?: number;
  parentId?: string | { _id?: string; id?: string; slug?: string; name?: string } | null;
}

/** Discontinued or non-canonical slugs that should never appear as dead links */
const BLOCKED_SLUGS = new Set(["fruit-baskets", "tulips"]);

/** Canonical route overrides matching App.tsx & nginx.conf single-hop targets */
const CANONICAL_PATH_OVERRIDES: Record<string, string> = {
  plants: "/plants",
  "shop/plants": "/plants",
  "indoor-plants": "/plants?category=indoor",
  "air-purifying": "/plants?category=air-purifying",
  "flowering-plants": "/plants?category=flowering",
  succulents: "/plants?category=succulents",
  "low-maintenance": "/plants?category=low-maintenance",
  "desk-tabletop": "/plants?category=desk-tabletop",
  "outdoor-plants": "/shop/outdoor-plants",
  "garden-plants": "/shop/outdoor-plants",
  "live-plants": "/shop/live-plants",
  cakes: "/cakes",
  "shop/cakes": "/cakes",
  combos: "/combos",
  "shop/combos": "/combos",
  "cake-flower-combos": "/combos",
  "cake-combos": "/combos",
  bouquets: "/bouquets",
  "shop/bouquets": "/bouquets",
  "category/bouquets": "/bouquets",
  "budget-friendly": "/shop/budget-friendly",
  "chocolate-bouquet": "/chocolate-bouquets",
  vases: "/vase",
  romance: "/occasions/romance",
  "love-romance": "/occasions/romance",
  flowers: "/shop/flowers",
  chocolate: "/shop/chocolate",
  birthday: "/birthday",
  anniversary: "/occasions/anniversary",
  baskets: "/baskets",
  sympathy: "/occasions/sympathy",
  occasions: "/occasions",
};

/** Verified fallback subcategories used ONLY when a parent has no DB children */
const VERIFIED_CURATED_SUBCATEGORIES: Record<
  string,
  Array<{ slug: string; name: string; path: string }>
> = {
  flowers: [
    { slug: "bouquets", name: "Hand-Tied Bouquets", path: "/bouquets" },
    { slug: "roses", name: "Roses", path: "/roses" },
    { slug: "lilies", name: "Lilies", path: "/lilies" },
    { slug: "orchids", name: "Orchids", path: "/orchids" },
    { slug: "sunflowers", name: "Sunflowers", path: "/sunflowers" },
    { slug: "hydrangea", name: "Hydrangeas", path: "/hydrangea" },
    { slug: "carnation", name: "Carnations", path: "/carnation" },
  ],
  cakes: [
    { slug: "chocolate-cakes", name: "Chocolate Cakes", path: "/cakes?category=chocolate" },
    { slug: "red-velvet-cakes", name: "Red Velvet Cakes", path: "/cakes?category=red-velvet" },
    { slug: "black-forest-cakes", name: "Black Forest Cakes", path: "/cakes?category=black-forest" },
    { slug: "fruit-cakes", name: "Fruit & Pineapple", path: "/cakes?category=fruit" },
    { slug: "celebration-cakes", name: "Celebration Cakes", path: "/cakes?category=premium" },
    { slug: "combos", name: "Cake & Flower Combos", path: "/combos" },
  ],
  plants: [
    { slug: "indoor-plants", name: "Indoor Plants", path: "/plants?category=indoor" },
    { slug: "air-purifying", name: "Air Purifying", path: "/plants?category=air-purifying" },
    { slug: "flowering-plants", name: "Flowering Plants", path: "/plants?category=flowering" },
    { slug: "succulents", name: "Succulents & Jade", path: "/plants?category=succulents" },
    { slug: "low-maintenance", name: "Low Maintenance", path: "/plants?category=low-maintenance" },
    { slug: "desk-tabletop", name: "Desk & Tabletop", path: "/plants?category=desk-tabletop" },
    { slug: "outdoor-plants", name: "Outdoor Plants", path: "/shop/outdoor-plants" },
  ],
  chocolate: [
    { slug: "chocolate-bouquets", name: "Chocolate Bouquets", path: "/chocolate-bouquets" },
    { slug: "chocolate-baskets", name: "Chocolate Baskets", path: "/chocolate-baskets" },
    { slug: "chocolate-gift-sets", name: "Chocolate Gift Sets", path: "/chocolate-gift-sets" },
    { slug: "premium-chocolates", name: "Premium Chocolates", path: "/premium-chocolates" },
  ],
  combos: [
    { slug: "combo-packs", name: "All Gift Combos", path: "/combos" },
    { slug: "birthday-combos", name: "Birthday Combos", path: "/birthday-combos" },
    { slug: "anniversary-combos", name: "Anniversary Combos", path: "/anniversary-combos" },
    { slug: "gift-hampers", name: "Luxury Gift Hampers", path: "/gift-hampers" },
  ],
  birthday: [
    { slug: "birthday-bouquets", name: "Birthday Bouquets", path: "/birthday-bouquets" },
    { slug: "birthday-cakes", name: "Birthday Cakes", path: "/birthday-cakes" },
    { slug: "birthday-combos", name: "Birthday Combos", path: "/birthday-combos" },
    { slug: "party-arrangements", name: "Party Arrangements", path: "/party-arrangements" },
    { slug: "kids-birthday", name: "Kids Birthday", path: "/kids-birthday" },
  ],
  anniversary: [
    { slug: "romantic-bouquets", name: "Romantic Bouquets", path: "/romantic-bouquets" },
    { slug: "love-arrangements", name: "Love Arrangements", path: "/love-arrangements" },
    { slug: "anniversary-gifts", name: "Anniversary Gifts", path: "/anniversary-gifts" },
    { slug: "anniversary-combos", name: "Anniversary Combos", path: "/anniversary-combos" },
  ],
  baskets: [
    { slug: "flower-baskets", name: "Flower Baskets", path: "/flower-baskets" },
    { slug: "mixed-baskets", name: "Mixed Baskets", path: "/mixed-baskets" },
    { slug: "chocolate-baskets", name: "Chocolate Baskets", path: "/chocolate-baskets" },
    { slug: "gift-hampers", name: "Gift Hampers", path: "/gift-hampers" },
  ],
  occasions: [
    { slug: "birthday", name: "Birthday", path: "/occasions/birthday" },
    { slug: "anniversary", name: "Anniversary", path: "/occasions/anniversary" },
    { slug: "romance", name: "Love & Romance", path: "/occasions/romance" },
    { slug: "wedding", name: "Wedding", path: "/occasions/wedding" },
    { slug: "congratulations", name: "Congratulations", path: "/occasions/congratulations" },
    { slug: "baby-shower", name: "Baby Shower", path: "/occasions/baby-shower" },
    { slug: "housewarming", name: "Housewarming", path: "/occasions/housewarming" },
    { slug: "thank-you", name: "Thank You", path: "/occasions/thank-you" },
  ],
  sympathy: [
    { slug: "sympathy", name: "Sympathy Bouquets", path: "/sympathy" },
    { slug: "condolence", name: "Condolence Arrangements", path: "/occasions/sympathy" },
  ],
  "budget-friendly": [
    { slug: "under-499", name: "Gifts Under ₹499", path: "/shop?maxPrice=499" },
    { slug: "under-699", name: "Gifts Under ₹699", path: "/shop?maxPrice=699" },
    { slug: "under-999", name: "Gifts Under ₹999", path: "/shop/budget-friendly" },
  ],
  vase: [
    { slug: "vase", name: "All Vase Arrangements", path: "/vase" },
    { slug: "ceramic-vases", name: "Ceramic Vases", path: "/shop?search=ceramic%20vase" },
    { slug: "glass-vases", name: "Glass Vases", path: "/shop?search=glass%20vase" },
  ],
};

/** Clean fallback parents used only before settings hydrate or when DB is empty */
const FALLBACK_PARENT_CATEGORIES: Array<{
  slug: string;
  name: string;
  path: string;
  description: string;
  featured: boolean;
}> = [
  { slug: "flowers", name: "Flowers", path: "/shop/flowers", description: "Fresh hand-tied blooms & bouquets", featured: true },
  { slug: "cakes", name: "Cakes", path: "/cakes", description: "Freshly baked celebration cakes", featured: true },
  { slug: "plants", name: "Plants", path: "/plants", description: "Curated indoor & air-purifying plants", featured: true },
  { slug: "combos", name: "Combos", path: "/combos", description: "Flowers, cakes & chocolates paired", featured: true },
  { slug: "birthday", name: "Birthday", path: "/birthday", description: "Joyful birthday blooms & gifts", featured: false },
  { slug: "anniversary", name: "Anniversary", path: "/occasions/anniversary", description: "Romantic roses & keepsake hampers", featured: false },
  { slug: "chocolate", name: "Chocolates", path: "/shop/chocolate", description: "Artisanal chocolate bouquets & sets", featured: false },
  { slug: "baskets", name: "Baskets", path: "/baskets", description: "Luxury flower & gift baskets", featured: false },
  { slug: "occasions", name: "Occasions", path: "/occasions", description: "Curated gifts for every milestone", featured: false },
  { slug: "budget-friendly", name: "Under ₹999", path: "/shop/budget-friendly", description: "Thoughtful luxury gifts under ₹999", featured: false },
];

const resolveIconAndAccent = (
  slug: string
): { iconKey: CategoryIconKey; accent: CategoryAccentTone } => {
  const s = normalizeCategoryKey(slug);
  if (s.includes("plant") || s.includes("succulent") || s.includes("bonsai")) {
    return { iconKey: "plants", accent: "emerald" };
  }
  if (s.includes("cake")) return { iconKey: "cakes", accent: "amber" };
  if (s.includes("chocolat")) return { iconKey: "chocolate", accent: "amber" };
  if (s.includes("combo") || s.includes("hamper")) return { iconKey: "combos", accent: "violet" };
  if (s.includes("birthday")) return { iconKey: "birthday", accent: "rose" };
  if (s.includes("anniversar") || s.includes("romanc") || s.includes("valentin")) {
    return { iconKey: "anniversary", accent: "rose" };
  }
  if (s.includes("basket")) return { iconKey: "baskets", accent: "amber" };
  if (s.includes("budget") || s.includes("under")) return { iconKey: "budget", accent: "emerald" };
  if (s.includes("occasion") || s.includes("wedding") || s.includes("celebrat")) {
    return { iconKey: "occasions", accent: "violet" };
  }
  if (s.includes("sympath") || s.includes("condolenc")) return { iconKey: "sympathy", accent: "slate" };
  if (s.includes("vase")) return { iconKey: "vase", accent: "slate" };
  if (s.includes("flower") || s.includes("bouquet") || s.includes("rose") || s.includes("lily")) {
    return { iconKey: "flowers", accent: "rose" };
  }
  return { iconKey: "default", accent: "rose" };
};

const extractParentId = (rawParent: RawCategoryRecord["parentId"]): string | null => {
  if (!rawParent) return null;
  if (typeof rawParent === "string") {
    const cleaned = rawParent.trim();
    if (!cleaned || cleaned === "null" || cleaned === "undefined" || cleaned === "[object Object]") {
      return null;
    }
    return cleaned;
  }
  if (typeof rawParent === "object") {
    const id = String(rawParent._id || rawParent.id || "").trim();
    return id || null;
  }
  return null;
};

const getSortWeight = (cat: RawCategoryRecord): number => {
  const candidates = [cat.priority, cat.sortOrder, cat.order, cat.displayOrder];
  for (const val of candidates) {
    if (typeof val === "number" && Number.isFinite(val)) return val;
  }
  return 999;
};

const resolveCanonicalPath = (
  slug: string,
  rawUrl?: string,
  parentSlug?: string
): string => {
  const cleanSlug = normalizeCategoryKey(slug);
  if (CANONICAL_PATH_OVERRIDES[cleanSlug]) {
    return CANONICAL_PATH_OVERRIDES[cleanSlug];
  }

  const trimmedUrl = (rawUrl || "").trim();
  if (trimmedUrl.startsWith("/")) {
    const withoutLeadingSlash = trimmedUrl.replace(/^\/+/, "").replace(/\/+$/, "").toLowerCase();
    if (CANONICAL_PATH_OVERRIDES[withoutLeadingSlash]) {
      return CANONICAL_PATH_OVERRIDES[withoutLeadingSlash];
    }
    // Flatten legacy nested /parent/child URLs (except /shop/* and /occasions/*) to canonical /child
    const parts = withoutLeadingSlash.split("/").filter(Boolean);
    if (
      parts.length > 1 &&
      parts[0] !== "shop" &&
      parts[0] !== "occasions" &&
      parts[0] !== "flower-delivery-hyderabad"
    ) {
      const leaf = parts[parts.length - 1];
      return CANONICAL_PATH_OVERRIDES[leaf] || `/${leaf}`;
    }
    if (parentSlug && withoutLeadingSlash.startsWith(`${parentSlug}/`)) {
      const leaf = parts[parts.length - 1];
      return CANONICAL_PATH_OVERRIDES[leaf] || `/${leaf}`;
    }
    return trimmedUrl;
  }

  return cleanSlug ? `/${cleanSlug}` : "/shop";
};

// Module-level cache to avoid redundant network calls across route transitions
let countsCache: Record<string, number> | null = null;
let occasionsCache: OccasionData[] | null = null;
let cacheTimestamp = 0;
const NAV_CACHE_TTL_MS = 3 * 60 * 1000;

export const useCategoryNavTree = () => {
  const { shopCategories, categories: settingsCategories, loading: settingsLoading } = useSettings();
  const { activeCampaigns } = useSeasonalCampaign();

  const [countsMap, setCountsMap] = useState<Record<string, number>>(
    () => (countsCache && Date.now() - cacheTimestamp < NAV_CACHE_TTL_MS ? countsCache : {})
  );
  const [activeOccasions, setActiveOccasions] = useState<OccasionData[]>(
    () => (occasionsCache && Date.now() - cacheTimestamp < NAV_CACHE_TTL_MS ? occasionsCache : [])
  );
  const [countsLoading, setCountsLoading] = useState<boolean>(
    !(countsCache && Date.now() - cacheTimestamp < NAV_CACHE_TTL_MS)
  );

  useEffect(() => {
    if (countsCache && Date.now() - cacheTimestamp < NAV_CACHE_TTL_MS) {
      setCountsMap(countsCache);
      setActiveOccasions(occasionsCache || []);
      setCountsLoading(false);
      return;
    }

    let cancelled = false;

    const loadDynamicMeta = async () => {
      try {
        setCountsLoading(true);
        const [countsRes, occasionsRes] = await Promise.allSettled([
          productService.getCategoriesWithCounts(),
          productService.getOccasions(),
        ]);

        if (cancelled) return;

        const nextCounts: Record<string, number> = {};
        if (countsRes.status === "fulfilled" && Array.isArray(countsRes.value)) {
          countsRes.value.forEach((item) => {
            const countNum = Number(item.count || 0);
            const nameKey = normalizeCategoryKey(item.name);
            if (nameKey) {
              nextCounts[nameKey] = Math.max(nextCounts[nameKey] || 0, countNum);
            }
            if (item.slug) {
              const slugKey = normalizeCategoryKey(item.slug);
              if (slugKey) {
                nextCounts[slugKey] = Math.max(nextCounts[slugKey] || 0, countNum);
              }
            }
          });
        }

        const nextOccasions: OccasionData[] =
          occasionsRes.status === "fulfilled" && Array.isArray(occasionsRes.value)
            ? occasionsRes.value.filter(
                (occ) => occ && (occ.status === "active" || occ.isActive !== false)
              )
            : [];

        countsCache = nextCounts;
        occasionsCache = nextOccasions;
        cacheTimestamp = Date.now();

        setCountsMap(nextCounts);
        setActiveOccasions(nextOccasions);
      } catch (err) {
        console.warn("Category navbar metadata fetch skipped:", err);
      } finally {
        if (!cancelled) {
          setCountsLoading(false);
        }
      }
    };

    loadDynamicMeta();

    return () => {
      cancelled = true;
    };
  }, []);

  const navCategories = useMemo<NavCategory[]>(() => {
    const lookupCount = (nameOrSlug: string, fallbackCount = 0): number => {
      const key = normalizeCategoryKey(nameOrSlug);
      if (key && countsMap[key] !== undefined) return countsMap[key];
      const noDash = key.replace(/-/g, " ");
      if (noDash && countsMap[noDash] !== undefined) return countsMap[noDash];
      return Math.max(0, Number(fallbackCount || 0));
    };

    const rawSource = (
      (shopCategories && shopCategories.length > 0 ? shopCategories : settingsCategories) || []
    ) as unknown as RawCategoryRecord[];

    const activeRecords = rawSource.filter((record) => {
      if (!record || !record.name) return false;
      if (record.enabled === false || record.status === "inactive") return false;
      const slug = normalizeCategoryKey(record.slug || record.name);
      if (!slug || BLOCKED_SLUGS.has(slug)) return false;
      return true;
    });

    // If settings haven't loaded or returned empty, provide clean verified fallback navigation
    if (activeRecords.length === 0) {
      return FALLBACK_PARENT_CATEGORIES.map((fb) => {
        const { iconKey, accent } = resolveIconAndAccent(fb.slug);
        const subItems = (VERIFIED_CURATED_SUBCATEGORIES[fb.slug] || []).map((s) => ({
          id: `${fb.slug}-${s.slug}`,
          slug: s.slug,
          name: s.name,
          path: s.path,
          count: lookupCount(s.slug) || lookupCount(s.name),
        }));
        return {
          id: fb.slug,
          slug: fb.slug,
          name: fb.name,
          path: fb.path,
          description: fb.description,
          featured: fb.featured,
          iconKey,
          accent,
          count: lookupCount(fb.slug) || lookupCount(fb.name),
          subcategories: subItems,
        };
      });
    }

    // Separate top-level parents from child records
    const parents = activeRecords
      .filter((r) => extractParentId(r.parentId) === null)
      .sort((a, b) => {
        const diff = getSortWeight(a) - getSortWeight(b);
        return diff !== 0 ? diff : String(a.name || "").localeCompare(String(b.name || ""));
      });

    const seenParentSlugs = new Set<string>();
    const tree: NavCategory[] = [];

    parents.forEach((parent) => {
      const parentName = String(parent.name || "").trim();
      const parentSlug = normalizeCategoryKey(parent.slug || parentName);
      if (!parentSlug || seenParentSlugs.has(parentSlug)) return;
      seenParentSlugs.add(parentSlug);

      const parentIdStr = String(parent._id || parent.id || "").trim();
      const parentPath = resolveCanonicalPath(
        parentSlug,
        parent.categoryUrl || parent.link
      );
      const { iconKey, accent } = resolveIconAndAccent(parentSlug);

      // Find DB child categories belonging to this parent
      const childRecords = activeRecords
        .filter((candidate) => {
          const candId = String(candidate._id || candidate.id || "").trim();
          if (parentIdStr && candId === parentIdStr) return false;

          const childPid = extractParentId(candidate.parentId);
          if (childPid) {
            if (parentIdStr && childPid === parentIdStr) return true;
            if (normalizeCategoryKey(childPid) === parentSlug) return true;
          }

          const candUrl = String(candidate.categoryUrl || candidate.link || "").toLowerCase();
          if (
            candUrl &&
            (candUrl.startsWith(`/${parentSlug}/`) ||
              (parentPath !== "/" && candUrl.startsWith(`${parentPath.toLowerCase()}/`)))
          ) {
            return true;
          }

          return false;
        })
        .sort((a, b) => {
          const diff = getSortWeight(a) - getSortWeight(b);
          return diff !== 0 ? diff : String(a.name || "").localeCompare(String(b.name || ""));
        });

      const subSeen = new Set<string>();
      let subcategories: NavSubcategory[] = [];

      const pushSub = (sub: NavSubcategory) => {
        const dedupeKey = normalizeCategoryKey(sub.slug || sub.name);
        if (!dedupeKey || BLOCKED_SLUGS.has(dedupeKey) || subSeen.has(dedupeKey)) return;
        subSeen.add(dedupeKey);
        subcategories.push(sub);
      };

      childRecords.forEach((child) => {
        const childName = String(child.name || "").trim();
        const childSlug = normalizeCategoryKey(child.slug || childName);
        if (!childName || !childSlug) return;

        pushSub({
          id: String(child._id || child.id || `${parentSlug}-${childSlug}`),
          slug: childSlug,
          name: childName,
          path: resolveCanonicalPath(childSlug, child.categoryUrl || child.link, parentSlug),
          count:
            lookupCount(childSlug, child.productCount) ||
            lookupCount(childName, child.productCount),
        });
      });

      // Special live enrichment for Occasions parent: sync with DB occasions & active seasonal campaigns
      if (parentSlug === "occasions" || parentSlug.includes("occasion")) {
        activeOccasions.forEach((occ) => {
          const occSlug = normalizeCategoryKey(occ.slug || occ.name);
          if (!occSlug) return;
          pushSub({
            id: String(occ._id || occ.id || `occ-${occSlug}`),
            slug: occSlug,
            name: occ.name,
            path: resolveCanonicalPath(occSlug, `/occasions/${occSlug}`),
            count: lookupCount(occSlug) || lookupCount(occ.name),
          });
        });

        (activeCampaigns || [])
          .filter((camp) => camp && (camp.enabled || camp.isActive))
          .forEach((camp) => {
            const campSlug = normalizeCategoryKey(camp.slug || camp.name);
            if (!campSlug) return;
            pushSub({
              id: `campaign-${campSlug}`,
              slug: campSlug,
              name: camp.name,
              path: `/${camp.slug}`,
              count: Number(camp.productCount || lookupCount(camp.name) || 0),
            });
          });
      }

      // Special enrichment for Plants parent: ensure luxury filter categories appear cleanly
      if (parentSlug === "plants" && subcategories.length === 0) {
        (VERIFIED_CURATED_SUBCATEGORIES.plants || []).forEach((s) => {
          pushSub({
            id: `plants-${s.slug}`,
            slug: s.slug,
            name: s.name,
            path: s.path,
            count: lookupCount(s.slug) || lookupCount(s.name),
          });
        });
      }

      // If still no subcategories from DB, populate from verified curated taxonomy
      if (subcategories.length === 0) {
        const curated = VERIFIED_CURATED_SUBCATEGORIES[parentSlug] || [];
        curated.forEach((s) => {
          pushSub({
            id: `${parentSlug}-${s.slug}`,
            slug: s.slug,
            name: s.name,
            path: s.path,
            count: lookupCount(s.slug) || lookupCount(s.name),
          });
        });
      }

      // Clean out empty duplicate self-links
      subcategories = subcategories.filter((sub) => sub.path !== parentPath || subcategories.length <= 1);

      tree.push({
        id: parentIdStr || parentSlug,
        slug: parentSlug,
        name: parentName,
        path: parentPath,
        description: String(parent.description || "").trim(),
        featured: Boolean(parent.featured || parent.isFeatured),
        iconKey,
        accent,
        count: lookupCount(parentSlug, parent.productCount) || lookupCount(parentName, parent.productCount),
        subcategories,
      });
    });

    return tree;
  }, [shopCategories, settingsCategories, countsMap, activeOccasions, activeCampaigns]);

  return {
    categories: navCategories,
    loading: settingsLoading && navCategories.length === 0,
    countsLoading,
  };
};

export const isCategoryRouteActive = (
  category: NavCategory,
  pathname: string,
  search: string
): boolean => {
  const cleanCurrent = pathname.replace(/\/+$/, "") || "/";
  const cleanCatPath = category.path.split("?")[0].replace(/\/+$/, "") || "/";

  if (cleanCatPath !== "/" && cleanCatPath !== "/shop") {
    if (cleanCurrent === cleanCatPath || cleanCurrent.startsWith(`${cleanCatPath}/`)) {
      return true;
    }
  } else if (cleanCatPath === "/shop" && cleanCurrent === "/shop" && !search) {
    return true;
  }

  return category.subcategories.some((sub) => {
    const [subBase, subQuery] = sub.path.split("?");
    const cleanSubBase = subBase.replace(/\/+$/, "") || "/";
    if (subQuery) {
      return cleanCurrent === cleanSubBase && search.includes(subQuery);
    }
    return (
      cleanSubBase !== "/shop" &&
      cleanSubBase !== "/" &&
      (cleanCurrent === cleanSubBase || cleanCurrent.startsWith(`${cleanSubBase}/`))
    );
  });
};
