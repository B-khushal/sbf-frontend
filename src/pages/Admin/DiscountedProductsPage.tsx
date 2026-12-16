import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BadgePercent,
  CheckSquare,
  Edit3,
  ExternalLink,
  EyeOff,
  Flame,
  IndianRupee,
  Loader2,
  Percent,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Tag,
  Trash2,
  TrendingDown,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { SoftButton } from "@/components/dashboard/SoftButton";
import { NeumorphicCard } from "@/components/dashboard/NeumorphicCard";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { getImageUrl } from "@/config";
import { getProductEffectivePrice } from "@/utils/pricing";
import productService, { type ProductData } from "@/services/productService";
import { cn } from "@/lib/utils";

type DiscountMode = "percentage" | "direct" | "variant";
type DiscountModeFilter = "all" | DiscountMode;
type DiscountRangeFilter = "all" | "up-to-10" | "11-to-25" | "above-25";
type DiscountSortKey =
  | "pct-desc"
  | "savings-desc"
  | "final-asc"
  | "regular-desc"
  | "title-asc";

interface DiscountedProductEntry {
  product: ProductData;
  id: string;
  basePrice: number;
  finalPrice: number;
  savings: number;
  discountPct: number;
  mode: DiscountMode;
  discountedVariantCount: number;
  isHidden: boolean;
  stock: number;
}

const analyzeProductDiscount = (product: ProductData): DiscountedProductEntry | null => {
  if (!product) return null;
  const id = String(product._id || "");
  if (!id) return null;

  const variants = Array.isArray(product.priceVariants) ? product.priceVariants : [];
  const discountedVariants = variants.filter((v) => {
    const vp = Number(v.price || 0);
    const vdp = v.discountPrice !== undefined && v.discountPrice !== null ? Number(v.discountPrice) : NaN;
    return vp > 0 && !Number.isNaN(vdp) && vdp > 0 && vdp < vp;
  });

  const rawPrice = Number(product.price || 0);
  const rawDiscountType = String(product.discountType || "percentage").toLowerCase().trim();
  const rawDiscountPct = Number(product.discount || 0);
  const rawDiscountPrice =
    product.discountPrice !== undefined && product.discountPrice !== null
      ? Number(product.discountPrice)
      : NaN;

  // Determine active selling vs regular price using shared pricing engine
  let basePrice = rawPrice;
  let finalPrice = getProductEffectivePrice(product);
  let mode: DiscountMode | null = null;

  if (discountedVariants.length > 0) {
    // Pick the variant with the highest percentage discount for summary metrics
    let bestPct = 0;
    let bestBase = rawPrice;
    let bestFinal = rawPrice;
    discountedVariants.forEach((v) => {
      const vp = Number(v.price || 0);
      const vdp = Number(v.discountPrice || 0);
      const pct = ((vp - vdp) / vp) * 100;
      if (pct > bestPct) {
        bestPct = pct;
        bestBase = vp;
        bestFinal = vdp;
      }
    });
    basePrice = bestBase;
    finalPrice = bestFinal;
    mode = "variant";
  } else if (
    (rawDiscountType === "direct" || rawDiscountType === "fixed") &&
    !Number.isNaN(rawDiscountPrice) &&
    rawDiscountPrice > 0 &&
    rawPrice > 0 &&
    rawDiscountPrice < rawPrice
  ) {
    basePrice = rawPrice;
    finalPrice = rawDiscountPrice;
    mode = "direct";
  } else if (rawDiscountPct > 0 && rawDiscountPct < 100 && rawPrice > 0) {
    basePrice = rawPrice;
    finalPrice = Math.round(rawPrice * (1 - rawDiscountPct / 100));
    mode = "percentage";
  } else if (finalPrice > 0 && rawPrice > 0 && finalPrice < rawPrice) {
    basePrice = rawPrice;
    mode = rawDiscountType === "direct" || rawDiscountType === "fixed" ? "direct" : "percentage";
  }

  if (!mode || basePrice <= 0 || finalPrice <= 0 || finalPrice >= basePrice) {
    return null;
  }

  const savings = Math.max(0, Math.round(basePrice - finalPrice));
  const discountPct = Math.round(((basePrice - finalPrice) / basePrice) * 100);
  if (discountPct <= 0 || savings <= 0) return null;

  const stock = Number(product.countInStock ?? product.stock ?? 0);

  return {
    product,
    id,
    basePrice,
    finalPrice,
    savings,
    discountPct,
    mode,
    discountedVariantCount: discountedVariants.length,
    isHidden: Boolean(product.hidden),
    stock,
  };
};

const formatINR = (amount: number): string =>
  `₹${Math.round(amount).toLocaleString("en-IN")}`;

interface DiscountedProductsPageProps {
  embedded?: boolean;
}

const DiscountedProductsPage: React.FC<DiscountedProductsPageProps> = ({
  embedded = false,
}) => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [allCatalogCount, setAllCatalogCount] = useState(0);
  const [entries, setEntries] = useState<DiscountedProductEntry[]>([]);

  // Filters & sorting
  const [searchTerm, setSearchTerm] = useState("");
  const [modeFilter, setModeFilter] = useState<DiscountModeFilter>("all");
  const [rangeFilter, setRangeFilter] = useState<DiscountRangeFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<DiscountSortKey>("pct-desc");

  // Multi-select for bulk clear
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkClearing, setBulkClearing] = useState(false);
  const [confirmBulkOpen, setConfirmBulkOpen] = useState(false);

  // Quick Edit Discount dialog
  const [editingEntry, setEditingEntry] = useState<DiscountedProductEntry | null>(null);
  const [editMode, setEditMode] = useState<"percentage" | "direct">("percentage");
  const [editPercent, setEditPercent] = useState<string>("10");
  const [editDirectPrice, setEditDirectPrice] = useState<string>("");
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchDiscountedProducts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await productService.getAdminProducts({ limit: 1000 });
      const rawList = Array.isArray(res?.products) ? res.products : [];
      setAllCatalogCount(rawList.length);

      const discounted = rawList
        .map((p) => analyzeProductDiscount(p))
        .filter((item): item is DiscountedProductEntry => item !== null);

      setEntries(discounted);
      setSelectedIds([]);
    } catch (error: unknown) {
      const msg =
        error && typeof error === "object" && "message" in error
          ? String((error as { message?: unknown }).message)
          : "Failed to load discounted products.";
      console.error("Error fetching discounted products:", error);
      toast({
        variant: "destructive",
        title: "Error Loading Discounted Products",
        description: msg,
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchDiscountedProducts();
  }, [fetchDiscountedProducts]);

  // Unique categories among discounted products
  const categories = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.product.category) {
        set.add(String(e.product.category).trim().toLowerCase());
      }
    });
    return Array.from(set).sort();
  }, [entries]);

  // KPI metrics
  const stats = useMemo(() => {
    const total = entries.length;
    if (total === 0) {
      return {
        total: 0,
        catalogShare: 0,
        avgPct: 0,
        maxPct: 0,
        maxSavings: 0,
        totalSavingsPool: 0,
        liveCount: 0,
      };
    }

    let pctSum = 0;
    let maxPct = 0;
    let maxSavings = 0;
    let totalSavingsPool = 0;
    let liveCount = 0;

    entries.forEach((e) => {
      pctSum += e.discountPct;
      if (e.discountPct > maxPct) maxPct = e.discountPct;
      if (e.savings > maxSavings) maxSavings = e.savings;
      totalSavingsPool += e.savings;
      if (!e.isHidden) liveCount += 1;
    });

    return {
      total,
      catalogShare:
        allCatalogCount > 0 ? Math.round((total / allCatalogCount) * 100) : 0,
      avgPct: Math.round(pctSum / total),
      maxPct,
      maxSavings,
      totalSavingsPool,
      liveCount,
    };
  }, [entries, allCatalogCount]);

  // Filtered and sorted entries
  const filteredEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    const filtered = entries.filter((entry) => {
      if (modeFilter !== "all" && entry.mode !== modeFilter) return false;

      if (rangeFilter === "up-to-10" && entry.discountPct > 10) return false;
      if (
        rangeFilter === "11-to-25" &&
        (entry.discountPct < 11 || entry.discountPct > 25)
      ) {
        return false;
      }
      if (rangeFilter === "above-25" && entry.discountPct <= 25) return false;

      if (
        categoryFilter !== "all" &&
        String(entry.product.category || "").trim().toLowerCase() !== categoryFilter
      ) {
        return false;
      }

      if (q) {
        const hay = [
          entry.product.title,
          entry.product.category,
          entry.product.subcategory,
          entry.id,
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
        case "savings-desc":
          return b.savings - a.savings;
        case "final-asc":
          return a.finalPrice - b.finalPrice;
        case "regular-desc":
          return b.basePrice - a.basePrice;
        case "title-asc":
          return (a.product.title || "").localeCompare(b.product.title || "");
        case "pct-desc":
        default:
          return b.discountPct - a.discountPct || b.savings - a.savings;
      }
    });

    return sorted;
  }, [entries, searchTerm, modeFilter, rangeFilter, categoryFilter, sortBy]);

  const allVisibleSelected =
    filteredEntries.length > 0 &&
    filteredEntries.every((e) => selectedIds.includes(e.id));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(filteredEntries.map((e) => e.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...filteredEntries.map((e) => e.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openQuickEdit = (entry: DiscountedProductEntry) => {
    setEditingEntry(entry);
    if (entry.mode === "direct") {
      setEditMode("direct");
      setEditDirectPrice(String(entry.finalPrice));
      setEditPercent(String(entry.discountPct));
    } else {
      setEditMode("percentage");
      setEditPercent(String(entry.product.discount || entry.discountPct));
      setEditDirectPrice(String(entry.finalPrice));
    }
  };

  const buildClearedDiscountPayload = (product: ProductData): ProductData => {
    const clearedVariants = Array.isArray(product.priceVariants)
      ? product.priceVariants.map((v) => ({
          ...v,
          discountPrice: undefined,
          comparePrice: undefined,
        }))
      : product.priceVariants;

    return {
      ...product,
      discount: 0,
      discountType: "percentage",
      discountPrice: undefined,
      comparePrice: undefined,
      priceVariants: clearedVariants,
    };
  };

  const handleSaveQuickDiscount = async () => {
    if (!editingEntry) return;

    const base = Number(editingEntry.product.price || 0);
    let nextDiscount = 0;
    let nextDiscountPrice: number | undefined = undefined;
    let nextDiscountType: "percentage" | "direct" = editMode;

    if (editMode === "percentage") {
      const pct = Number(editPercent);
      if (Number.isNaN(pct) || pct < 0 || pct >= 100) {
        toast({
          variant: "destructive",
          title: "Invalid Percentage",
          description: "Enter a discount percentage between 0 and 99.",
        });
        return;
      }
      nextDiscount = pct;
      nextDiscountPrice = undefined;
    } else {
      const direct = Number(editDirectPrice);
      if (Number.isNaN(direct) || direct <= 0 || direct >= base) {
        toast({
          variant: "destructive",
          title: "Invalid Sale Price",
          description: `Direct sale price must be greater than ₹0 and less than ${formatINR(base)}.`,
        });
        return;
      }
      nextDiscountType = "direct";
      nextDiscountPrice = direct;
      nextDiscount = Number((((base - direct) / base) * 100).toFixed(2));
    }

    try {
      setSavingEdit(true);
      const payload: ProductData =
        nextDiscount === 0
          ? buildClearedDiscountPayload(editingEntry.product)
          : {
              ...editingEntry.product,
              discountType: nextDiscountType,
              discount: nextDiscount,
              discountPrice: nextDiscountPrice,
              comparePrice: base,
            };

      await productService.updateProduct(editingEntry.id, payload);
      toast({
        title: nextDiscount === 0 ? "Discount Removed" : "Discount Updated",
        description:
          nextDiscount === 0
            ? `${editingEntry.product.title} is now at regular price (${formatINR(base)}).`
            : `${editingEntry.product.title} updated successfully.`,
      });
      setEditingEntry(null);
      await fetchDiscountedProducts();
    } catch (error: unknown) {
      const msg =
        error && typeof error === "object" && "message" in error
          ? String((error as { message?: unknown }).message)
          : "Could not save discount update.";
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: msg,
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleRemoveSingleDiscount = async (entry: DiscountedProductEntry) => {
    try {
      setSavingEdit(true);
      const payload = buildClearedDiscountPayload(entry.product);
      await productService.updateProduct(entry.id, payload);
      toast({
        title: "Discount Removed",
        description: `${entry.product.title} restored to regular price (${formatINR(entry.basePrice)}).`,
      });
      setEditingEntry(null);
      await fetchDiscountedProducts();
    } catch (error: unknown) {
      const msg =
        error && typeof error === "object" && "message" in error
          ? String((error as { message?: unknown }).message)
          : "Could not remove discount.";
      toast({
        variant: "destructive",
        title: "Failed to Remove Discount",
        description: msg,
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleBulkClearDiscounts = async () => {
    if (selectedIds.length === 0) return;
    try {
      setBulkClearing(true);
      const targets = entries.filter((e) => selectedIds.includes(e.id));
      let successCount = 0;

      for (const entry of targets) {
        try {
          await productService.updateProduct(
            entry.id,
            buildClearedDiscountPayload(entry.product)
          );
          successCount += 1;
        } catch (err) {
          console.error(`Failed clearing discount for ${entry.id}:`, err);
        }
      }

      toast({
        title: "Discounts Cleared",
        description: `Removed discounts from ${successCount} of ${targets.length} selected product(s).`,
      });
      setConfirmBulkOpen(false);
      await fetchDiscountedProducts();
    } finally {
      setBulkClearing(false);
    }
  };

  const previewFinalPrice = useMemo(() => {
    if (!editingEntry) return 0;
    const base = Number(editingEntry.product.price || 0);
    if (editMode === "percentage") {
      const pct = Number(editPercent);
      if (Number.isNaN(pct) || pct <= 0 || pct >= 100) return base;
      return Math.round(base * (1 - pct / 100));
    }
    const direct = Number(editDirectPrice);
    if (Number.isNaN(direct) || direct <= 0 || direct >= base) return base;
    return Math.round(direct);
  }, [editingEntry, editMode, editPercent, editDirectPrice]);

  return (
    <div className="space-y-6 w-full max-w-7xl 2xl:max-w-9xl 3xl:max-w-11xl 4xl:max-w-qhd mx-auto">
      {/* Page Header (Full header on standalone route, compact toolbar when embedded inside /admin/products tab) */}
      {!embedded ? (
        <PageHeader
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "Products", href: "/admin/products" },
            { label: "Discounted Products" },
          ]}
          title="Discounted Products"
          description="Review active product offers, compare regular vs. sale prices, and edit or clear discounts in one place."
          liveStatus={{ label: `${stats.liveCount} Live Offers`, ping: stats.liveCount > 0 }}
          actions={
            <div className="flex flex-wrap items-center gap-2.5">
              {selectedIds.length > 0 && (
                <SoftButton
                  variant="default"
                  size="sm"
                  icon={Trash2}
                  onClick={() => setConfirmBulkOpen(true)}
                  className="text-rose-600 border-rose-200 hover:bg-rose-50"
                >
                  Clear Discount ({selectedIds.length})
                </SoftButton>
              )}
              <SoftButton
                variant="default"
                size="sm"
                icon={RefreshCw}
                onClick={fetchDiscountedProducts}
              >
                Refresh
              </SoftButton>
              <SoftButton
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => navigate("/admin/products/all")}
              >
                Manage All Products
              </SoftButton>
            </div>
          }
        />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BadgePercent className="h-5 w-5 text-rose-600" />
              <span>Discounted Products ({stats.total})</span>
            </h2>
            <p className="text-xs text-slate-500">
              Active percentage, direct sale price, and variant offers across your catalog
            </p>
          </div>
          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <SoftButton
                variant="default"
                size="sm"
                icon={Trash2}
                onClick={() => setConfirmBulkOpen(true)}
                className="text-rose-600 border-rose-200 hover:bg-rose-50"
              >
                Clear Discount ({selectedIds.length})
              </SoftButton>
            )}
            <SoftButton
              variant="default"
              size="sm"
              icon={RefreshCw}
              onClick={fetchDiscountedProducts}
            >
              Refresh
            </SoftButton>
          </div>
        </div>
      )}

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Discounted Products"
          value={stats.total}
          icon={BadgePercent}
          color="rose"
          subtitle={`${stats.catalogShare}% of ${allCatalogCount} total SKUs`}
        />
        <StatCard
          title="Average Discount"
          value={`${stats.avgPct}%`}
          icon={Percent}
          color="amber"
          subtitle="Mean active markdown"
        />
        <StatCard
          title="Top Discount"
          value={`${stats.maxPct}%`}
          icon={Flame}
          color="purple"
          subtitle={`Up to ${formatINR(stats.maxSavings)} off`}
        />
        <StatCard
          title="Total Markdown Value"
          value={formatINR(stats.totalSavingsPool)}
          icon={TrendingDown}
          color="emerald"
          subtitle={`${stats.liveCount} visible on storefront`}
        />
      </div>

      {/* Filters & Toolbar */}
      <NeumorphicCard variant="raised" className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search discounted products by name or category..."
              className="pl-9 pr-9 rounded-xl bg-white dark:bg-slate-900"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by discount range"
              value={rangeFilter}
              onChange={(e) => setRangeFilter(e.target.value as DiscountRangeFilter)}
              className="h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="all">All Discount Ranges</option>
              <option value="up-to-10">Up to 10% Off</option>
              <option value="11-to-25">11% – 25% Off</option>
              <option value="above-25">Above 25% Off</option>
            </select>

            <select
              aria-label="Sort discounted products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as DiscountSortKey)}
              className="h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="pct-desc">Sort: Highest % Off</option>
              <option value="savings-desc">Sort: Highest ₹ Savings</option>
              <option value="final-asc">Sort: Lowest Sale Price</option>
              <option value="regular-desc">Sort: Highest MRP</option>
              <option value="title-asc">Sort: Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Mode Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "All Offers" },
                { id: "percentage", label: "Percentage (%)" },
                { id: "direct", label: "Direct Price (₹)" },
                { id: "variant", label: "Variant Offers" },
              ] as Array<{ id: DiscountModeFilter; label: string }>
            ).map((pill) => {
              const active = modeFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setModeFilter(pill.id)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold transition-all",
                    active
                      ? "bg-rose-600 text-white shadow-xs"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-700"
                  )}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs font-medium text-slate-500">
            Showing{" "}
            <span className="font-bold text-slate-800 dark:text-slate-100">
              {filteredEntries.length}
            </span>{" "}
            of {entries.length} discounted products
          </p>
        </div>
      </NeumorphicCard>

      {/* Main Content List / Table */}
      <NeumorphicCard variant="raised" className="p-0 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3">
            <Loader2 className="h-7 w-7 animate-spin text-rose-500" />
            <p className="text-sm font-medium">Loading discounted products...</p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <Sparkles className="h-7 w-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {entries.length === 0
                ? "No products currently have active discounts"
                : "No discounted products match your filters"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              {entries.length === 0
                ? "Edit any product in All Products to apply a percentage or direct price discount."
                : "Try resetting your search or discount filters to see all active offers."}
            </p>
            <div className="pt-2 flex items-center justify-center gap-2">
              {entries.length > 0 ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchTerm("");
                    setModeFilter("all");
                    setRangeFilter("all");
                    setCategoryFilter("all");
                  }}
                >
                  Reset Filters
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => navigate("/admin/products/all")}
                  className="bg-rose-600 hover:bg-rose-700 text-white"
                >
                  Browse All Products
                </Button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 pl-4 pr-2 w-10">
                      <Checkbox
                        checked={allVisibleSelected}
                        onCheckedChange={toggleSelectAllVisible}
                        aria-label="Select all visible discounted products"
                      />
                    </th>
                    <th className="py-3.5 px-3">Product</th>
                    <th className="py-3.5 px-3">Discount Type</th>
                    <th className="py-3.5 px-3 text-right">Regular Price</th>
                    <th className="py-3.5 px-3 text-right">Sale Price</th>
                    <th className="py-3.5 px-3 text-center">Offer</th>
                    <th className="py-3.5 px-3 text-center">Status</th>
                    <th className="py-3.5 pl-3 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                  {filteredEntries.map((entry) => {
                    const thumb =
                      Array.isArray(entry.product.images) && entry.product.images[0]
                        ? getImageUrl(entry.product.images[0], {
                            width: 120,
                            height: 120,
                            crop: "fill",
                          })
                        : "/placeholder.svg";
                    const isChecked = selectedIds.includes(entry.id);

                    return (
                      <tr
                        key={entry.id}
                        className={cn(
                          "transition-colors hover:bg-rose-50/35 dark:hover:bg-slate-800/40",
                          isChecked && "bg-rose-50/60 dark:bg-rose-950/20"
                        )}
                      >
                        <td className="py-3 pl-4 pr-2">
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={() => toggleSelectOne(entry.id)}
                            aria-label={`Select ${entry.product.title}`}
                          />
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3 min-w-[220px] max-w-sm">
                            <img
                              src={thumb}
                              alt={entry.product.title}
                              className="h-12 w-12 shrink-0 rounded-xl object-cover border border-slate-200/80 bg-slate-100"
                              loading="lazy"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-900 dark:text-white">
                                {entry.product.title}
                              </p>
                              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                                <span className="capitalize">
                                  {entry.product.category || "Uncategorized"}
                                </span>
                                {entry.product.subcategory && (
                                  <>
                                    <span>•</span>
                                    <span className="capitalize truncate">
                                      {entry.product.subcategory}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <Badge
                            variant="secondary"
                            className={cn(
                              "text-[10.5px] font-bold",
                              entry.mode === "percentage" &&
                                "bg-amber-100 text-amber-800 border border-amber-200/70",
                              entry.mode === "direct" &&
                                "bg-sky-100 text-sky-800 border border-sky-200/70",
                              entry.mode === "variant" &&
                                "bg-purple-100 text-purple-800 border border-purple-200/70"
                            )}
                          >
                            {entry.mode === "percentage" && "Percentage %"}
                            {entry.mode === "direct" && "Direct Price ₹"}
                            {entry.mode === "variant" &&
                              `Variant (${entry.discountedVariantCount})`}
                          </Badge>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap text-slate-400 line-through font-medium tabular-nums">
                          {formatINR(entry.basePrice)}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatINR(entry.finalPrice)}
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <div className="inline-flex flex-col items-center">
                            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-extrabold text-rose-700 tabular-nums">
                              -{entry.discountPct}% OFF
                            </span>
                            <span className="mt-0.5 text-[10.5px] font-semibold text-emerald-700 tabular-nums">
                              Save {formatINR(entry.savings)}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          {entry.isHidden ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                              <EyeOff className="h-3 w-3" />
                              Hidden
                            </span>
                          ) : entry.stock <= 0 ? (
                            <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                              Out of Stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                              <CheckSquare className="h-3 w-3" />
                              Live
                            </span>
                          )}
                        </td>
                        <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openQuickEdit(entry)}
                              className="h-8 rounded-lg px-2.5 text-xs font-semibold border-rose-200 text-rose-700 hover:bg-rose-50"
                            >
                              <Tag className="h-3.5 w-3.5 mr-1" />
                              Edit Offer
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Full Product Edit"
                              onClick={() =>
                                navigate(`/admin/products/edit/${entry.id}`, {
                                  state: { from: "/admin/products/discounted" },
                                })
                              }
                              className="h-8 w-8 rounded-lg text-slate-600 hover:bg-slate-100"
                            >
                              <Edit3 className="h-4 w-4" />
                            </Button>
                            <a
                              href={`/product/${entry.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="View on storefront"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {filteredEntries.map((entry) => {
                const thumb =
                  Array.isArray(entry.product.images) && entry.product.images[0]
                    ? getImageUrl(entry.product.images[0], {
                        width: 120,
                        height: 120,
                        crop: "fill",
                      })
                    : "/placeholder.svg";
                const isChecked = selectedIds.includes(entry.id);

                return (
                  <div key={entry.id} className="p-3.5 space-y-3">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => toggleSelectOne(entry.id)}
                        className="mt-1"
                        aria-label={`Select ${entry.product.title}`}
                      />
                      <img
                        src={thumb}
                        alt={entry.product.title}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover border border-slate-200"
                        loading="lazy"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                          {entry.product.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-extrabold text-rose-700">
                            -{entry.discountPct}% OFF
                          </span>
                          <span className="text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                            {formatINR(entry.finalPrice)}
                          </span>
                          <span className="text-[11px] text-slate-400 line-through tabular-nums">
                            {formatINR(entry.basePrice)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pl-7">
                      <span className="text-[11px] font-semibold text-emerald-700">
                        Save {formatINR(entry.savings)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openQuickEdit(entry)}
                          className="h-8 rounded-lg px-2.5 text-xs font-semibold border-rose-200 text-rose-700"
                        >
                          Edit Offer
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            navigate(`/admin/products/edit/${entry.id}`, {
                              state: { from: "/admin/products/discounted" },
                            })
                          }
                          className="h-8 rounded-lg px-2 text-xs text-slate-600"
                        >
                          Edit
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </NeumorphicCard>

      {/* Quick Edit / Remove Discount Modal */}
      <Dialog
        open={Boolean(editingEntry)}
        onOpenChange={(open) => {
          if (!open && !savingEdit) setEditingEntry(null);
        }}
      >
        <DialogContent className="max-w-md rounded-2xl">
          {editingEntry && (
            <>
              <DialogHeader>
                <DialogTitle className="text-lg font-bold">
                  Manage Product Discount
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm">
                  {editingEntry.product.title} • Regular Price{" "}
                  <strong>{formatINR(Number(editingEntry.product.price || 0))}</strong>
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2">
                {/* Mode Toggle */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditMode("percentage")}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition-all",
                      editMode === "percentage"
                        ? "border-rose-500 bg-rose-50 text-rose-700"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <Percent className="h-3.5 w-3.5" />
                    <span>Percentage (%)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditMode("direct")}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition-all",
                      editMode === "direct"
                        ? "border-rose-500 bg-rose-50 text-rose-700"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <IndianRupee className="h-3.5 w-3.5" />
                    <span>Direct Sale Price</span>
                  </button>
                </div>

                {editMode === "percentage" ? (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Discount Percentage (0 – 99%)
                    </label>
                    <Input
                      type="number"
                      min={0}
                      max={99}
                      value={editPercent}
                      onChange={(e) => setEditPercent(e.target.value)}
                      placeholder="e.g. 15"
                    />
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Final Selling Price (₹)
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={Math.max(1, Number(editingEntry.product.price || 1) - 1)}
                      value={editDirectPrice}
                      onChange={(e) => setEditDirectPrice(e.target.value)}
                      placeholder="e.g. 799"
                    />
                  </div>
                )}

                {/* Live Price Preview */}
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      Customer Pays
                    </p>
                    <p className="text-lg font-extrabold text-emerald-950 tabular-nums">
                      {formatINR(previewFinalPrice)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-slate-500 line-through tabular-nums">
                      {formatINR(Number(editingEntry.product.price || 0))}
                    </p>
                    <p className="text-xs font-bold text-rose-700 tabular-nums">
                      Save{" "}
                      {formatINR(
                        Math.max(0, Number(editingEntry.product.price || 0) - previewFinalPrice)
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={savingEdit}
                  onClick={() => handleRemoveSingleDiscount(editingEntry)}
                  className="text-rose-600 border-rose-200 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                  Remove Discount
                </Button>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={savingEdit}
                    onClick={() => setEditingEntry(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    disabled={savingEdit}
                    onClick={handleSaveQuickDiscount}
                    className="bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    {savingEdit && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />}
                    Save Changes
                  </Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Bulk Clear Confirmation Modal */}
      <Dialog open={confirmBulkOpen} onOpenChange={setConfirmBulkOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>Remove Discounts from {selectedIds.length} Product(s)?</DialogTitle>
            <DialogDescription>
              Selected products will immediately return to their regular base price and will no longer show discount badges on the storefront.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="ghost"
              disabled={bulkClearing}
              onClick={() => setConfirmBulkOpen(false)}
            >
              Cancel
            </Button>
            <Button
              disabled={bulkClearing}
              onClick={handleBulkClearDiscounts}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {bulkClearing && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />}
              Clear {selectedIds.length} Discount(s)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DiscountedProductsPage;
