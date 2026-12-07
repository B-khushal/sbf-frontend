import { PageHeader } from '@/components/dashboard/PageHeader';
import { SoftButton } from '@/components/dashboard/SoftButton';
import React, { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2, Eye, EyeOff, AlertTriangle, Package, Search, Filter, X, Heart, GripVertical, ChevronUp, ChevronDown, LayoutGrid, List, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCurrency } from "@/contexts/CurrencyContext";
import api from "@/services/api";
import { useNavigate } from "react-router-dom";
import productService, { ProductData, OccasionData } from "@/services/productService";
import { getProductEffectivePrice } from "@/utils/pricing";
import { formatCakeWeightLabel } from "@/utils/cakeHelpers";
import { isComboProduct, matchesComboCategoryTab } from "@/utils/comboHelpers";
import { getImageUrl } from "@/config";
import { useSeasonalCampaign } from "@/contexts/SeasonalCampaignContext";
import { useValentine } from "@/contexts/ValentineContext";
import ProductCatalogExportModal from "@/components/Admin/ProductCatalogExportModal";
import ProductDeleteConfirmDialog, { ProductDeleteTarget } from "@/components/Admin/ProductDeleteConfirmDialog";


type Product = ProductData & {
  _id: string;
  hidden?: boolean;
};

const VALENTINE_CATEGORIES = [
  "Rose Day Specials",
  "Propose Day Specials",
  "Chocolate Day Specials",
  "Teddy Day Specials",
  "Promise Day Specials",
  "Hug Day Specials",
  "Valentine's Day Specials",
  "Celebration Day Specials",
  "Premium Rose Bouquets",
  "Luxury Flower Boxes",
  "Romantic Gift Hampers",
  "Chocolates & Flowers",
  "Teddy Combos",
  "Proposal Packages",
  "Couple Gift Combos",
  "Same Day Surprise Gifts",
  "Midnight Delivery Gifts"
];

const VALENTINE_DATES = [
  { value: "rose-day", label: "8 Feb – Rose Day" },
  { value: "propose-day", label: "9 Feb – Propose Day" },
  { value: "chocolate-day", label: "10 Feb – Chocolate Day" },
  { value: "teddy-day", label: "11 Feb – Teddy Day" },
  { value: "promise-day", label: "12 Feb – Promise Day" },
  { value: "hug-day", label: "13 Feb – Hug Day" },
  { value: "valentines-day", label: "14 Feb – Valentine's Day" },
  { value: "celebration-day", label: "15 Feb – Celebration Day" }
];

const AdminProducts: React.FC = () => {
  const { activeCampaigns } = useSeasonalCampaign();
  const { isValentineEnabled } = useValentine();
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [showLowStockAlert, setShowLowStockAlert] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [featuredFilter, setFeaturedFilter] = useState("all");
  const [newFilter, setNewFilter] = useState("all");
  const [visibilityFilter, setVisibilityFilter] = useState("all");

  // Valentine's Selection and Dialog states
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [showDateDialog, setShowDateDialog] = useState(false);
  const [showOccasionDialog, setShowOccasionDialog] = useState(false);
  const [bulkCategories, setBulkCategories] = useState<string[]>([]);
  const [bulkDates, setBulkDates] = useState<string[]>([]);
  const [bulkOccasions, setBulkOccasions] = useState<string[]>([]);
  const [dbOccasions, setDbOccasions] = useState<OccasionData[]>([]);

  // Display Order Management States
  const [activeSection, setActiveSection] = useState<string>("none");
  const [sortSectionProducts, setSortSectionProducts] = useState<Product[]>([]);
  const [originalSectionProducts, setOriginalSectionProducts] = useState<Product[]>([]);
  const [previousSectionProducts, setPreviousSectionProducts] = useState<Product[]>([]);
  const [isSortedChanged, setIsSortedChanged] = useState(false);
  const [sortingSearchTerm, setSortingSearchTerm] = useState("");
  const [showCategorySubSelect, setShowCategorySubSelect] = useState(false);
  const [selectedCategoryForCategorySorting, setSelectedCategoryForCategorySorting] = useState("");
  const [sortingPref, setSortingPref] = useState<{ sortBy: string; sortDirection: "asc" | "desc" }>({
    sortBy: "custom",
    sortDirection: "asc"
  });
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Bulk general states
  const [showGeneralCategoryDialog, setShowGeneralCategoryDialog] = useState(false);
  const [targetBulkCategory, setTargetBulkCategory] = useState("");
  const [showBulkOrderDialog, setShowBulkOrderDialog] = useState(false);
  const [bulkOrderStart, setBulkOrderStart] = useState(1);
  const [bulkOrderStep, setBulkOrderStep] = useState(1);

  // Helper functions for Display Order Retrieval and Updating
  const getProductDisplayOrder = (product: any, section: string): number => {
    if (!product || !product.displayOrders) return 0;
    const dobj = product.displayOrders;
    if (section === 'featured') return dobj.featured || 0;
    if (section === 'shop' || section === 'none') return dobj.shop || 0;
    if (section === 'newArrivals' || section === 'new') return dobj.newArrivals || 0;
    if (section === 'recommended') return dobj.recommended || 0;
    if (section === 'bestsellers') return dobj.bestsellers || 0;
    if (section === 'combos' || section === 'category:combos') return dobj.combos || dobj.categories?.combos || 0;
    if (section === 'cakes' || section === 'category:cakes') return dobj.cakes || dobj.categories?.cakes || 0;
    if (section === 'budget_friendly' || section === 'budget-friendly' || section === 'category:budget-friendly') {
      return dobj.budgetFriendly || dobj['budget-friendly'] || dobj.budget_friendly || dobj.categories?.['budget-friendly'] || dobj.categories?.budget_friendly || 0;
    }
    
    if (section.startsWith('category:')) {
      const categoryName = section.substring(9).trim().toLowerCase();
      return dobj.categories?.[categoryName] || 0;
    }

    // Occasion or custom section
    const occSlug = section.startsWith('occasion:')
      ? section.substring(9).trim().toLowerCase()
      : section.trim().toLowerCase();
    const camel = occSlug.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    
    if (dobj.occasions) {
      if (dobj.occasions[occSlug] !== undefined) return Number(dobj.occasions[occSlug]) || 0;
      if (dobj.occasions[camel] !== undefined) return Number(dobj.occasions[camel]) || 0;
    }

    return 0;
  };

  // Helper to resolve and sort cake and product price variants with fallback
  const resolveProductVariants = (prod: any) => {
    let list: any[] = [];
    if (Array.isArray(prod.priceVariants) && prod.priceVariants.length > 0) {
      list = prod.priceVariants;
    } else if (Array.isArray(prod.details?.priceVariants) && prod.details.priceVariants.length > 0) {
      list = prod.details.priceVariants;
    } else if (Array.isArray(prod.cakeAttributes?.availableSizes) && prod.cakeAttributes.availableSizes.length > 0) {
      const baseP = Number(prod.price || 0);
      list = prod.cakeAttributes.availableSizes.map((sz: string) => {
        let p = baseP;
        const clean = String(sz).toLowerCase();
        if (clean.includes('0.5') || clean.includes('½') || clean.includes('1/2')) p = baseP > 0 ? Math.round(baseP * 0.7) : baseP;
        else if (clean.includes('1.5')) p = baseP > 0 ? Math.round(baseP * 1.45) : baseP;
        else if (clean.includes('2')) p = baseP > 0 ? Math.round(baseP * 1.85) : baseP;
        return {
          label: sz,
          size: sz,
          price: p,
          comparePrice: baseP > p ? baseP : undefined,
          stock: prod.countInStock || 20,
        };
      });
    } else if (Array.isArray(prod.comboAttributes?.comboProducts)) {
      const cakeComp = prod.comboAttributes.comboProducts.find((cp: any) =>
        cp.type === 'cake' || cp.catalogType === 'cake' || String(cp.name || '').toLowerCase().includes('cake')
      );
      if (cakeComp && Array.isArray(cakeComp.priceVariants) && cakeComp.priceVariants.length > 0) {
        list = cakeComp.priceVariants;
      }
    }

    return [...list].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
  };

  const setProductDisplayOrder = (product: any, section: string, order: number) => {
    if (!product.displayOrders) {
      product.displayOrders = {};
    }
    const dobj = product.displayOrders;
    if (section === 'featured') dobj.featured = order;
    else if (section === 'shop' || section === 'none') dobj.shop = order;
    else if (section === 'newArrivals' || section === 'new') dobj.newArrivals = order;
    else if (section === 'recommended') dobj.recommended = order;
    else if (section === 'bestsellers') dobj.bestsellers = order;
    else if (section === 'combos' || section === 'category:combos') {
      dobj.combos = order;
      if (!dobj.categories) dobj.categories = {};
      dobj.categories.combos = order;
    } else if (section === 'cakes' || section === 'category:cakes') {
      dobj.cakes = order;
      if (!dobj.categories) dobj.categories = {};
      dobj.categories.cakes = order;
    } else if (section === 'budget_friendly' || section === 'budget-friendly' || section === 'category:budget-friendly') {
      dobj.budgetFriendly = order;
      dobj['budget-friendly'] = order;
      dobj.budget_friendly = order;
      if (!dobj.categories) dobj.categories = {};
      dobj.categories['budget-friendly'] = order;
      dobj.categories.budget_friendly = order;
    } else if (section.startsWith('category:')) {
      const categoryName = section.substring(9).trim().toLowerCase();
      if (!dobj.categories) dobj.categories = {};
      dobj.categories[categoryName] = order;
    } else {
      const occSlug = section.startsWith('occasion:')
        ? section.substring(9).trim().toLowerCase()
        : section.trim().toLowerCase();
      const camel = occSlug.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      if (!dobj.occasions) dobj.occasions = {};
      dobj.occasions[occSlug] = order;
      dobj.occasions[camel] = order;
    }
  };

  const loadSectionSortingProducts = async (section: string) => {
    try {
      const data = await productService.getSectionProductsForSorting(section);
      setSortSectionProducts(data.products || []);
      setOriginalSectionProducts(data.products || []);
      setPreviousSectionProducts([]);
      setIsSortedChanged(false);
      setSortingPref({
        sortBy: data.sortBy || "custom",
        sortDirection: (data.sortDirection as "asc" | "desc") || "asc"
      });
    } catch (error) {
      console.error("Error loading sorting products:", error);
      toast({
        title: "Error",
        description: "Failed to load section products for sorting",
        variant: "destructive"
      });
    }
  };

  const handleSectionChange = (section: string) => {
    if (isSortedChanged) {
      const confirmDiscard = window.confirm("You have unsaved order changes. Discard them?");
      if (!confirmDiscard) return;
    }

    setActiveSection(section);
    if (section === "all-categories") {
      setShowCategorySubSelect(true);
      if (categories.length > 0) {
        setSelectedCategoryForCategorySorting(categories[0].toLowerCase());
        loadSectionSortingProducts(`category:${categories[0].toLowerCase()}`);
      }
    } else if (section === "none") {
      setShowCategorySubSelect(false);
      setSortSectionProducts([]);
      setIsSortedChanged(false);
      fetchProducts();
    } else {
      setShowCategorySubSelect(false);
      loadSectionSortingProducts(section);
    }
  };

  const handleSortPrefChange = (field: "sortBy" | "sortDirection", value: string) => {
    const nextPref = { ...sortingPref, [field]: value };
    setSortingPref(nextPref);
    
    const sorted = sortLocalProducts(sortSectionProducts, activeSection, nextPref.sortBy, nextPref.sortDirection);
    setSortSectionProducts(sorted);
    setIsSortedChanged(true);
  };

  const sortLocalProducts = (list: Product[], section: string, sortBy: string, dir: string) => {
    const isAsc = dir === "asc";
    const sorted = [...list];
    
    // In custom order arrangement mode, preserve the exact array sequence as arranged
    if (sortBy === "custom") {
      return sorted.sort((a, b) => {
        const orderA = getProductDisplayOrder(a, section);
        const orderB = getProductDisplayOrder(b, section);
        const hasA = orderA > 0;
        const hasB = orderB > 0;
        if (hasA && hasB) {
          if (orderA !== orderB) return orderA - orderB;
        } else if (hasA) return -1;
        else if (hasB) return 1;
        return 0;
      });
    }

    return sorted.sort((a, b) => {
      const orderA = getProductDisplayOrder(a, section);
      const orderB = getProductDisplayOrder(b, section);
      
      const hasA = orderA > 0;
      const hasB = orderB > 0;
      
      if (hasA && hasB) {
        if (orderA !== orderB) return orderA - orderB;
      } else if (hasA) return -1;
      else if (hasB) return 1;

      let valA: any, valB: any;
      switch (sortBy) {
        case "name":
          valA = (a.title || "").toLowerCase();
          valB = (b.title || "").toLowerCase();
          break;
        case "price":
          valA = getProductEffectivePrice(a) || a.price || 0;
          valB = getProductEffectivePrice(b) || b.price || 0;
          break;
        case "createdAt":
        case "date":
          valA = new Date(a.createdAt || 0).getTime();
          valB = new Date(b.createdAt || 0).getTime();
          break;
        case "updatedAt":
          valA = new Date(a.updatedAt || 0).getTime();
          valB = new Date(b.updatedAt || 0).getTime();
          break;
        case "stock":
          valA = a.countInStock || 0;
          valB = b.countInStock || 0;
          break;
        case "bestSelling":
          valA = (a as any).salesCount || (a as any).totalSales || a.numReviews || 0;
          valB = (b as any).salesCount || (b as any).totalSales || b.numReviews || 0;
          break;
        case "mostViewed":
          valA = a.rating || 0;
          valB = b.rating || 0;
          break;
        default:
          return 0;
      }
      
      if (valA < valB) return isAsc ? -1 : 1;
      if (valA > valB) return isAsc ? 1 : -1;
      
      return 0;
    });
  };

  const handleManualOrderChange = (productId: string, orderVal: number) => {
    setPreviousSectionProducts([...sortSectionProducts]);
    
    const nextProducts = sortSectionProducts.map(p => {
      if (p._id === productId) {
        const updated = { ...p };
        setProductDisplayOrder(updated, activeSection, orderVal);
        return updated;
      }
      return p;
    });

    const sorted = sortLocalProducts(nextProducts, activeSection, sortingPref.sortBy, sortingPref.sortDirection);
    setSortSectionProducts(sorted);
    setIsSortedChanged(true);
  };

  const shiftProductOrder = (currentIndex: number, direction: number) => {
    const targetIndex = currentIndex + direction;
    if (targetIndex < 0 || targetIndex >= sortSectionProducts.length) return;

    setPreviousSectionProducts([...sortSectionProducts]);
    
    const reordered = [...sortSectionProducts];
    const [removed] = reordered.splice(currentIndex, 1);
    reordered.splice(targetIndex, 0, removed);

    const recalculated = reordered.map((p, idx) => {
      const updated = { ...p };
      setProductDisplayOrder(updated, activeSection, idx + 1);
      return updated;
    });

    setSortSectionProducts(recalculated);
    setIsSortedChanged(true);
  };

  const saveSortingPreferences = async () => {
    try {
      await productService.updateSectionProductsOrder(
        activeSection,
        {},
        sortingPref.sortBy,
        sortingPref.sortDirection,
        undefined,
        sortingPref.sortBy === 'custom' ? 'manual' : undefined
      );
      toast({
        title: "Preferences Saved",
        description: `Sorting preference for ${activeSection} successfully updated.`
      });
    } catch (error) {
      console.error("Error saving sorting preferences:", error);
      toast({
        title: "Error",
        description: "Failed to save sorting preferences",
        variant: "destructive"
      });
    }
  };

  const saveSectionOrder = async () => {
    try {
      const ordersMap: Record<string, number> = {};
      sortSectionProducts.forEach((product, idx) => {
        ordersMap[product._id] = getProductDisplayOrder(product, activeSection) || (idx + 1);
      });

      await productService.updateSectionProductsOrder(
        activeSection,
        ordersMap,
        sortingPref.sortBy || "custom",
        sortingPref.sortDirection || "asc",
        undefined,
        "manual"
      );

      toast({
        title: "Order Saved",
        description: `Display order for section ${activeSection} successfully saved!`
      });
      
      setIsSortedChanged(false);
      loadSectionSortingProducts(activeSection);
    } catch (error) {
      console.error("Error saving section order:", error);
      toast({
        title: "Error",
        description: "Failed to save product display order",
        variant: "destructive"
      });
    }
  };

  const resetSectionOrderToServer = async () => {
    const confirmReset = window.confirm("Are you sure you want to reset all custom order numbers for this section? This cannot be undone.");
    if (!confirmReset) return;

    try {
      await productService.resetSectionProductsOrder(activeSection);
      toast({
        title: "Reset Successful",
        description: `All custom order numbers for section ${activeSection} have been reset.`
      });
      loadSectionSortingProducts(activeSection);
    } catch (error) {
      console.error("Error resetting order:", error);
      toast({
        title: "Error",
        description: "Failed to reset display orders",
        variant: "destructive"
      });
    }
  };

  const resetReorderLocal = () => {
    setSortSectionProducts([...originalSectionProducts]);
    setPreviousSectionProducts([]);
    setIsSortedChanged(false);
    toast({
      title: "Discarded Changes",
      description: "Local display order changes discarded."
    });
  };

  const undoLastReorder = () => {
    if (previousSectionProducts.length > 0) {
      setSortSectionProducts([...previousSectionProducts]);
      setPreviousSectionProducts([]);
      toast({
        title: "Undo Successful",
        description: "Reverted to previous display sequence."
      });
    }
  };

  // Drag and Drop row handlers
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    
    setPreviousSectionProducts([...sortSectionProducts]);
    
    const reordered = [...sortSectionProducts];
    const [removed] = reordered.splice(draggedIndex, 1);
    reordered.splice(targetIndex, 0, removed);
    
    const recalculated = reordered.map((product, idx) => {
      const updatedProduct = { ...product };
      setProductDisplayOrder(updatedProduct, activeSection, idx + 1);
      return updatedProduct;
    });
    
    setSortSectionProducts(recalculated);
    setIsSortedChanged(true);
    setDraggedIndex(null);
  };

  // Unified Bulk Action Handlers
  const handleUnifiedBulkAction = (action: string) => {
    if (action === "changeCategory") {
      setShowGeneralCategoryDialog(true);
    } else if (action === "updateDisplayOrder") {
      setShowBulkOrderDialog(true);
    } else if (action === "addToValentine") {
      handleBulkAction("addToShop");
    } else if (action === "removeFromValentine") {
      handleBulkAction("removeFromShop");
    } else if (action === "assignValCategories") {
      setShowCategoryDialog(true);
    } else if (action === "assignValDates") {
      setShowDateDialog(true);
    } else if (action === "assignOccasions") {
      setShowOccasionDialog(true);
    } else if (action === "changeVisibilityVisible") {
      executeBulkVisibilityChange(true);
    } else if (action === "changeVisibilityHidden") {
      executeBulkVisibilityChange(false);
    } else if (action === "moveToFeatured") {
      executeBulkFeaturedChange(true);
    } else if (action === "removeFromFeatured") {
      executeBulkFeaturedChange(false);
    }
  };

  const executeBulkVisibilityChange = async (visible: boolean) => {
    try {
      await productService.bulkUpdateSectionProducts(selectedProductIds, 'changeVisibility', visible, activeSection);
      toast({
        title: "Success",
        description: `Successfully made ${selectedProductIds.length} products ${visible ? 'visible' : 'hidden'}.`
      });
      setSelectedProductIds([]);
      if (activeSection && activeSection !== 'none') {
        loadSectionSortingProducts(activeSection);
      } else {
        fetchProducts();
      }
    } catch (error) {
      console.error("Bulk visibility update error:", error);
      toast({
        title: "Error",
        description: "Failed to update products visibility",
        variant: "destructive"
      });
    }
  };

  const executeBulkFeaturedChange = async (featured: boolean) => {
    try {
      const action = featured ? 'moveToFeatured' : 'removeFromFeatured';
      await productService.bulkUpdateSectionProducts(selectedProductIds, action, null, activeSection);
      toast({
        title: "Success",
        description: `Successfully ${featured ? 'moved' : 'removed'} ${selectedProductIds.length} products to/from Featured.`
      });
      setSelectedProductIds([]);
      if (activeSection && activeSection !== 'none') {
        loadSectionSortingProducts(activeSection);
      } else {
        fetchProducts();
      }
    } catch (error) {
      console.error("Bulk featured update error:", error);
      toast({
        title: "Error",
        description: "Failed to update featured status",
        variant: "destructive"
      });
    }
  };

  const executeBulkCategoryChange = async () => {
    try {
      await productService.bulkUpdateSectionProducts(selectedProductIds, 'changeCategory', targetBulkCategory, activeSection);
      toast({
        title: "Success",
        description: `Successfully changed category of ${selectedProductIds.length} products to ${targetBulkCategory}.`
      });
      setSelectedProductIds([]);
      setShowGeneralCategoryDialog(false);
      setTargetBulkCategory("");
      if (activeSection && activeSection !== 'none') {
        loadSectionSortingProducts(activeSection);
      } else {
        fetchProducts();
      }
    } catch (error) {
      console.error("Bulk category update error:", error);
      toast({
        title: "Error",
        description: "Failed to change category",
        variant: "destructive"
      });
    }
  };

  const executeBulkOrderChange = async () => {
    try {
      const orderValues: Record<string, number> = {};
      selectedProductIds.forEach((id, idx) => {
        orderValues[id] = bulkOrderStart + (idx * bulkOrderStep);
      });

      await productService.bulkUpdateSectionProducts(selectedProductIds, 'updateDisplayOrder', orderValues, activeSection);
      toast({
        title: "Success",
        description: `Successfully bulk updated display orders for ${selectedProductIds.length} products.`
      });
      setSelectedProductIds([]);
      setShowBulkOrderDialog(false);
      if (activeSection && activeSection !== 'none') {
        loadSectionSortingProducts(activeSection);
      } else {
        fetchProducts();
      }
    } catch (error) {
      console.error("Bulk display order update error:", error);
      toast({
        title: "Error",
        description: "Failed to bulk update display orders",
        variant: "destructive"
      });
    }
  };

  // Search filtered products inside sorting mode
  const visibleSortingProducts = useMemo(() => {
    if (!sortingSearchTerm) return sortSectionProducts;
    const term = sortingSearchTerm.toLowerCase().trim();
    return sortSectionProducts.filter(p => 
      p.title.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term)
    );
  }, [sortSectionProducts, sortingSearchTerm]);

  const toggleSelectProduct = (productId: string) => {
    setSelectedProductIds(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedProductIds.length === filteredProducts.length) {
      setSelectedProductIds([]);
    } else {
      setSelectedProductIds(filteredProducts.map(p => p._id));
    }
  };

  const handleBulkAction = async (action: string, value?: any) => {
    try {
      if (action === 'assignOccasions') {
        await productService.bulkUpdateSectionProducts(selectedProductIds, 'assignOccasions', value, activeSection);
      } else {
        await productService.bulkUpdateValentineSettings(selectedProductIds, action, value);
      }
      toast({
        title: "Success",
        description: "Bulk action applied successfully",
      });
      // Clear selection and dialogs
      setSelectedProductIds([]);
      setShowCategoryDialog(false);
      setShowDateDialog(false);
      setShowOccasionDialog(false);
      setBulkCategories([]);
      setBulkDates([]);
      setBulkOccasions([]);
      // Reload products list
      fetchProducts();
    } catch (error) {
      console.error("Error applying bulk action:", error);
      toast({
        title: "Error",
        description: "Failed to apply bulk action",
        variant: "destructive",
      });
    }
  };
  
  const { toast } = useToast();
  const { formatPrice, convertPrice } = useCurrency();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
    fetchLowStockProducts();
    fetchCategories();
    fetchOccasions();
  }, []);

  // Apply filters whenever filter states change
  useEffect(() => {
    applyFilters();
  }, [products, searchTerm, selectedCategory, stockFilter, featuredFilter, newFilter, visibilityFilter]);

  const fetchOccasions = async () => {
    try {
      const data = await productService.getOccasions();
      setDbOccasions(data);
    } catch (error) {
      console.error("Error fetching occasions:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      const { data } = await api.get("/products/admin/list");
      const normalizedProducts = (data.products || []).map((product: any) => ({
        ...product,
        // Support both backend keys
        isNew: typeof product.isNew === 'boolean'
          ? product.isNew
          : Boolean(product.isNewArrival),
      }));
      setProducts(normalizedProducts);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast({
        title: "Error",
        description: "Failed to fetch products",
        variant: "destructive",
      });
    }
  };

  const fetchLowStockProducts = async () => {
    try {
      const { data } = await api.get("/products/admin/low-stock?threshold=10");
      setLowStockProducts(data.products);
      setShowLowStockAlert(data.count > 0);
    } catch (error) {
      console.error("Error fetching low stock products:", error);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await api.get("/products/categories");
      if (data.categories && Array.isArray(data.categories)) {
        setCategories(data.categories);
      } else {
        // Fallback: extract unique categories from products
        const uniqueCategories = Array.from(
          new Set(products.map(product => product.category).filter(Boolean))
        );
        setCategories(uniqueCategories);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      // Extract unique categories from products as fallback
      const uniqueCategories = Array.from(
        new Set(products.map(product => product.category).filter(Boolean))
      );
      setCategories(uniqueCategories);
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    // Search filter - include both primary category and additional categories
    if (searchTerm) {
      filtered = filtered.filter(product => {
        const titleMatch = product.title.toLowerCase().includes(searchTerm.toLowerCase());
        const primaryCategoryMatch = product.category?.toLowerCase().includes(searchTerm.toLowerCase());
        const additionalCategoriesMatch = product.categories?.some(cat => 
          cat.toLowerCase().includes(searchTerm.toLowerCase())
        );
        return titleMatch || primaryCategoryMatch || additionalCategoriesMatch;
      });
    }

    // Category filter - check primary category, subcategory, additional categories, and combo helpers
    if (selectedCategory !== "all") {
      const targetCat = selectedCategory.toLowerCase();
      filtered = filtered.filter(product => {
        if (targetCat === "combos") {
          return isComboProduct(product);
        }
        if (
          targetCat === "birthday-combos" ||
          targetCat === "anniversary-combos" ||
          targetCat === "romantic-combos" ||
          targetCat === "special-occasion-combos" ||
          targetCat === "gift-hampers" ||
          targetCat === "combo-packs"
        ) {
          return matchesComboCategoryTab(product, targetCat);
        }
        const primaryMatch = product.category?.toLowerCase() === targetCat;
        const subcatMatch = product.subcategory?.toLowerCase() === targetCat;
        const additionalMatch = product.categories?.some(cat => 
          cat.toLowerCase() === targetCat
        );
        return primaryMatch || subcatMatch || additionalMatch;
      });
    }

    // Stock filter
    if (stockFilter !== "all") {
      switch (stockFilter) {
        case "in-stock":
          filtered = filtered.filter(product => product.countInStock > 10);
          break;
        case "low-stock":
          filtered = filtered.filter(product => product.countInStock > 0 && product.countInStock <= 10);
          break;
        case "out-of-stock":
          filtered = filtered.filter(product => product.countInStock === 0);
          break;
        case "critical":
          filtered = filtered.filter(product => product.countInStock > 0 && product.countInStock <= 5);
          break;
      }
    }

    // Featured filter
    if (featuredFilter !== "all") {
      filtered = filtered.filter(product => 
        featuredFilter === "featured" ? product.isFeatured : !product.isFeatured
      );
    }

    // New filter
    if (newFilter !== "all") {
      filtered = filtered.filter(product => 
        newFilter === "new" ? product.isNew : !product.isNew
      );
    }

    // Visibility filter
    if (visibilityFilter !== "all") {
      filtered = filtered.filter(product => 
        visibilityFilter === "visible" ? !product.hidden : product.hidden
      );
    }

    setFilteredProducts(filtered);
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setStockFilter("all");
    setFeaturedFilter("all");
    setNewFilter("all");
    setVisibilityFilter("all");
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (searchTerm) count++;
    if (selectedCategory !== "all") count++;
    if (stockFilter !== "all") count++;
    if (featuredFilter !== "all") count++;
    if (newFilter !== "all") count++;
    if (visibilityFilter !== "all") count++;
    return count;
  };

  const getStockBadge = (stock: number) => {
    if (stock === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    } else if (stock <= 5) {
      return <Badge variant="destructive">Critical: {stock}</Badge>;
    } else if (stock <= 10) {
      return <Badge variant="outline" className="border-yellow-500 text-yellow-600">Low: {stock}</Badge>;
    } else {
      return <Badge variant="secondary" className="bg-green-100 text-green-800">{stock}</Badge>;
    }
  };

  const toggleProductVisibility = async (productId: string) => {
    try {
      const { data } = await api.put(`/products/admin/${productId}/toggle-visibility`);
      
      // Update local state
      setProducts(products.map(product => 
        product._id === productId 
          ? { ...product, hidden: data.product.hidden }
          : product
      ));

      toast({
        title: "Success",
        description: data.message,
      });
    } catch (error) {
      console.error("Error toggling product visibility:", error);
      toast({
        title: "Error",
        description: "Failed to toggle product visibility",
        variant: "destructive",
      });
    }
  };

  const toggleProductNewStatus = async (productId: string) => {
    const currentProduct = products.find((product) => product._id === productId);
    if (!currentProduct) return;

    const nextIsNew = !Boolean(currentProduct.isNew);

    try {
      const updatePayload = {
        title: currentProduct.title,
        description: currentProduct.description,
        price: currentProduct.price,
        discount: currentProduct.discount || 0,
        category: currentProduct.category,
        categories: currentProduct.categories || [],
        countInStock: currentProduct.countInStock,
        images: currentProduct.images || [],
        details: currentProduct.details || [],
        careInstructions: currentProduct.careInstructions || [],
        isFeatured: Boolean(currentProduct.isFeatured),
        hidden: Boolean(currentProduct.hidden),
        isCustomizable: Boolean(currentProduct.isCustomizable),
        customizationOptions: currentProduct.customizationOptions || {},
        hasPriceVariants: Boolean(currentProduct.hasPriceVariants),
        priceVariants: currentProduct.priceVariants || [],
        comboItems: currentProduct.comboItems || [],
        comboName: currentProduct.comboName || '',
        comboDescription: currentProduct.comboDescription || '',
        comboSubcategory: currentProduct.comboSubcategory || '',
        // Send both fields for compatibility across backend versions.
        isNew: nextIsNew,
        isNewArrival: nextIsNew,
      };

      await api.put(`/products/${productId}`, updatePayload);

      setProducts(prev => prev.map(product =>
        product._id === productId
          ? { ...product, isNew: nextIsNew }
          : product
      ));

      // Sync with backend response source to avoid stale UI state.
      await fetchProducts();

      toast({
        title: "Success",
        description: `Product marked as ${nextIsNew ? "new" : "regular"}`,
      });
    } catch (error: any) {
      console.error("Error toggling new status:", error);
      toast({
        title: "Error",
        description: "Failed to toggle new status",
        variant: "destructive",
      });
    }
  };

  const toggleProductSameDayStatus = async (productId: string) => {
    const currentProduct = products.find((product) => product._id === productId);
    if (!currentProduct) return;

    const nextSameDay = currentProduct.sameDay === false;

    try {
      const updatePayload = {
        title: currentProduct.title,
        description: currentProduct.description,
        price: currentProduct.price,
        discount: currentProduct.discount || 0,
        category: currentProduct.category,
        categories: currentProduct.categories || [],
        countInStock: currentProduct.countInStock,
        images: currentProduct.images || [],
        details: currentProduct.details || [],
        careInstructions: currentProduct.careInstructions || [],
        isFeatured: Boolean(currentProduct.isFeatured),
        hidden: Boolean(currentProduct.hidden),
        isCustomizable: Boolean(currentProduct.isCustomizable),
        customizationOptions: currentProduct.customizationOptions || {},
        hasPriceVariants: Boolean(currentProduct.hasPriceVariants),
        priceVariants: currentProduct.priceVariants || [],
        comboItems: currentProduct.comboItems || [],
        comboName: currentProduct.comboName || '',
        comboDescription: currentProduct.comboDescription || '',
        comboSubcategory: currentProduct.comboSubcategory || '',
        isNew: Boolean(currentProduct.isNew),
        isNewArrival: Boolean(currentProduct.isNewArrival),
        sameDay: nextSameDay,
      };

      await api.put(`/products/${productId}`, updatePayload);

      setProducts(prev => prev.map(product =>
        product._id === productId
          ? { ...product, sameDay: nextSameDay }
          : product
      ));

      await fetchProducts();

      toast({
        title: "Success",
        description: `Product same-day delivery ${nextSameDay ? "enabled" : "disabled"}`,
      });
    } catch (error: any) {
      console.error("Error toggling same day status:", error);
      toast({
        title: "Error",
        description: "Failed to toggle same day status",
        variant: "destructive",
      });
    }
  };

  const [productToDelete, setProductToDelete] = useState<ProductDeleteTarget | null>(null);
  const [isDeletingProduct, setIsDeletingProduct] = useState(false);

  const requestDeleteProduct = (product: Product) => {
    const rawImg = Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : "";
    setProductToDelete({
      id: product._id,
      title: product.title || "Untitled Product",
      image: rawImg ? getImageUrl(rawImg) : undefined,
    });
  };

  const handleConfirmDeleteProduct = async () => {
    if (!productToDelete) return;
    try {
      setIsDeletingProduct(true);
      await api.delete(`/products/${productToDelete.id}`);
      setProducts((prev) => prev.filter((p) => p._id !== productToDelete.id));
      toast({
        title: "Success",
        description: `"${productToDelete.title}" deleted successfully`,
      });
      setProductToDelete(null);
    } catch (error) {
      console.error("Error deleting product:", error);
      toast({
        title: "Error",
        description: "Failed to delete product",
        variant: "destructive",
      });
    } finally {
      setIsDeletingProduct(false);
    }
  };

  const getComboMaxPrice = (product: Product) => {
    if (product.category !== 'combos' || !product.comboItems) return product.price;
    let total = product.price;
    product.comboItems.forEach(item => {
      if (item.customizationOptions && item.customizationOptions.allowVariants && item.customizationOptions.variants && item.customizationOptions.variants.length > 0) {
        // Use the max variant price
        const maxVariant = item.customizationOptions.variants.reduce((max, v) => v.price > max ? v.price : max, 0);
        total += maxVariant;
      } else {
        total += item.price;
      }
    });
    return total;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products & Master Catalog"
        subtitle="Manage inventory items, pricing tiers, cake & bouquet variants, and catalog exports."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Products' },
        ]}
        statusBadge={{
          label: `${filteredProducts.length} Products Active`,
          variant: 'rose',
        }}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <SoftButton
              variant="secondary"
              icon={Download}
              onClick={() => setShowExportModal(true)}
            >
              Export Catalog
              {selectedProductIds.length > 0 && ` (${selectedProductIds.length})`}
            </SoftButton>

            <SoftButton
              variant="primary"
              icon={Plus}
              onClick={() => navigate('/admin/products/new')}
            >
              Add New Product
            </SoftButton>
          </div>
        }
      />

      {/* Sticky Display Order Management Navbar Controls */}
      <Card className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-[#edf1f7] dark:bg-slate-900 shadow-[6px_6px_14px_rgba(163,177,198,0.25),-6px_-6px_14px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_14px_rgba(0,0,0,0.4),-6px_-6px_14px_rgba(30,41,59,0.3)] sticky top-16 z-30 shadow-md border-pink-100 bg-white/95 backdrop-blur-sm p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-gray-700">Manage Order For:</span>
            <Select value={activeSection || "none"} onValueChange={(val) => handleSectionChange(val)}>
              <SelectTrigger className="w-[230px]">
                <SelectValue placeholder="Select Section" />
              </SelectTrigger>
              <SelectContent className="max-h-80">
                <SelectItem value="none">✨ Standard Products List</SelectItem>
                <SelectItem value="featured">⭐ Featured Products</SelectItem>
                <SelectItem value="shop">🛒 Shop Page</SelectItem>
                <SelectItem value="cakes">🎂 Artisan Cakes (Home)</SelectItem>
                <SelectItem value="combos">🎁 Celebration Combos</SelectItem>
                <SelectItem value="budget_friendly">🏷️ Budget-Friendly (Under ₹1,000)</SelectItem>
                <SelectItem value="bestsellers">🏆 Bestsellers</SelectItem>
                <SelectItem value="newArrivals">🆕 New Arrivals</SelectItem>
                <SelectItem value="recommended">💡 Recommended Products</SelectItem>
                
                <SelectItem value="occasion:birthday">🎂 Birthday Celebrations</SelectItem>
                <SelectItem value="occasion:anniversary">💍 Anniversary Celebrations</SelectItem>
                <SelectItem value="occasion:romance">💖 Love & Romance</SelectItem>
                <SelectItem value="occasion:congratulations">🎉 Congratulations</SelectItem>
                <SelectItem value="occasion:thank-you">🙏 Thank You</SelectItem>
                <SelectItem value="occasion:get-well-soon">💐 Get Well Soon</SelectItem>
                <SelectItem value="occasion:sympathy">🕊️ Sympathy & Condolences</SelectItem>
                <SelectItem value="occasion:housewarming">🏡 Housewarming</SelectItem>
                <SelectItem value="occasion:valentine">❤️ Valentine's Day</SelectItem>
                <SelectItem value="occasion:mothers-day">👩 Mother's Day</SelectItem>
                <SelectItem value="occasion:fathers-day">👨 Father's Day</SelectItem>
                <SelectItem value="occasion:friendship-day">🤝 Friendship Day</SelectItem>
                <SelectItem value="occasion:raksha-bandhan">📿 Raksha Bandhan</SelectItem>
                <SelectItem value="occasion:diwali">🪔 Diwali</SelectItem>
                <SelectItem value="occasion:new-year">🎆 New Year</SelectItem>
                <SelectItem value="all-categories">📂 Category Pages...</SelectItem>
              </SelectContent>
            </Select>

            {/* Category Sub-Selector */}
            {showCategorySubSelect && (
              <Select 
                value={selectedCategoryForCategorySorting} 
                onValueChange={(val) => {
                  setSelectedCategoryForCategorySorting(val);
                  loadSectionSortingProducts(`category:${val}`);
                }}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat.toLowerCase()}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Sorting preference and Action Controls */}
          {activeSection && activeSection !== 'none' && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-500 font-medium">Sort preference:</span>
              <Select value={sortingPref.sortBy} onValueChange={(val) => handleSortPrefChange('sortBy', val)}>
                <SelectTrigger className="w-[140px] h-8 text-xs">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="custom">Custom Order</SelectItem>
                  <SelectItem value="name">Product Name</SelectItem>
                  <SelectItem value="price">Price</SelectItem>
                  <SelectItem value="createdAt">Created Date</SelectItem>
                  <SelectItem value="updatedAt">Updated Date</SelectItem>
                  <SelectItem value="stock">Stock Quantity</SelectItem>
                  <SelectItem value="bestSelling">Best Selling</SelectItem>
                  <SelectItem value="mostViewed">Most Viewed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortingPref.sortDirection} onValueChange={(val) => handleSortPrefChange('sortDirection', val)}>
                <SelectTrigger className="w-[100px] h-8 text-xs">
                  <SelectValue placeholder="Direction" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">ASC</SelectItem>
                  <SelectItem value="desc">DESC</SelectItem>
                </SelectContent>
              </Select>

              <Button size="sm" variant="outline" onClick={saveSortingPreferences} className="h-8 text-xs">
                Save Sort Pref
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Unsaved Changes Banner */}
      {isSortedChanged && (
        <div className="sticky top-[220px] z-20 flex items-center justify-between bg-yellow-500 text-white font-semibold px-4 py-3 rounded-xl shadow-lg animate-bounce">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 animate-pulse" />
            <span>You have unsaved display order changes!</span>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" className="text-white hover:bg-yellow-600" onClick={undoLastReorder} disabled={!previousSectionProducts.length}>
              Undo Last
            </Button>
            <Button size="sm" variant="ghost" className="text-white hover:bg-yellow-600" onClick={resetReorderLocal}>
              Discard
            </Button>
            <Button size="sm" className="bg-white text-yellow-600 hover:bg-gray-100 font-bold" onClick={saveSectionOrder}>
              Save Order
            </Button>
          </div>
        </div>
      )}

      {/* Bulk actions bar */}
      {selectedProductIds.length > 0 && (
        <Card className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-[#edf1f7] dark:bg-slate-900 shadow-[6px_6px_14px_rgba(163,177,198,0.25),-6px_-6px_14px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_14px_rgba(0,0,0,0.4),-6px_-6px_14px_rgba(30,41,59,0.3)] border-pink-200 bg-pink-50/50 shadow-sm transition-all duration-200">
          <CardContent className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="text-sm text-pink-800 font-medium">
              Selected <span className="font-bold text-pink-900">{selectedProductIds.length}</span> {selectedProductIds.length === 1 ? 'product' : 'products'} for bulk updates
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              <Select onValueChange={(val) => handleUnifiedBulkAction(val)}>
                <SelectTrigger className="w-[200px] bg-white border-pink-200 text-pink-800">
                  <SelectValue placeholder="⚡ Bulk Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="moveToFeatured">⭐ Move to Featured</SelectItem>
                  <SelectItem value="removeFromFeatured">❌ Remove from Featured</SelectItem>
                  <SelectItem value="changeVisibilityVisible">👁️ Make Visible</SelectItem>
                  <SelectItem value="changeVisibilityHidden">🙈 Hide Products</SelectItem>
                  <SelectItem value="changeCategory">📂 Change Category</SelectItem>
                  <SelectItem value="updateDisplayOrder">🔢 Update Display Order</SelectItem>
                  <SelectItem value="addToValentine">❤️ Add to Valentine Shop</SelectItem>
                  <SelectItem value="removeFromValentine">💔 Remove from Valentine Shop</SelectItem>
                  <SelectItem value="assignValCategories">🏷️ Assign Valentine Categories</SelectItem>
                  <SelectItem value="assignValDates">📅 Assign Valentine Dates</SelectItem>
                  <SelectItem value="assignOccasions">🎉 Assign Gifting Occasions</SelectItem>
                </SelectContent>
              </Select>

              <Button size="sm" variant="ghost" className="text-gray-500 hover:text-gray-700" onClick={() => setSelectedProductIds([])}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* General Category Assignment Modal */}
      {showGeneralCategoryDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <Card className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-[#edf1f7] dark:bg-slate-900 shadow-[6px_6px_14px_rgba(163,177,198,0.25),-6px_-6px_14px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_14px_rgba(0,0,0,0.4),-6px_-6px_14px_rgba(30,41,59,0.3)] w-full max-w-md border-2 border-pink-200 shadow-2xl">
            <CardHeader className="bg-pink-50/50 border-b border-pink-100">
              <CardTitle className="text-pink-800 flex items-center gap-2">📂 Bulk Assign Category</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <p className="text-sm text-gray-600">Select the primary category for the {selectedProductIds.length} selected products:</p>
              <Select value={targetBulkCategory} onValueChange={setTargetBulkCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat.toLowerCase()}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex justify-end gap-2 border-t pt-4">
                <Button variant="outline" onClick={() => { setShowGeneralCategoryDialog(false); setTargetBulkCategory(""); }}>
                  Cancel
                </Button>
                <Button className="bg-pink-600 hover:bg-pink-700" onClick={executeBulkCategoryChange} disabled={!targetBulkCategory}>
                  Apply Category
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Display Order Bulk Assign Modal */}
      {showBulkOrderDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <Card className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-[#edf1f7] dark:bg-slate-900 shadow-[6px_6px_14px_rgba(163,177,198,0.25),-6px_-6px_14px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_14px_rgba(0,0,0,0.4),-6px_-6px_14px_rgba(30,41,59,0.3)] w-full max-w-md border-2 border-pink-200 shadow-2xl">
            <CardHeader className="bg-pink-50/50 border-b border-pink-100">
              <CardTitle className="text-pink-800 flex items-center gap-2">🔢 Bulk Assign Display Orders</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <p className="text-sm text-gray-600">Set display order sequence numbers for the {selectedProductIds.length} selected products.</p>
              
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-gray-600">Starting Order Number:</label>
                  <Input 
                    type="number" 
                    value={bulkOrderStart} 
                    onChange={(e) => setBulkOrderStart(Number(e.target.value))} 
                    min={1}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">Increment Step:</label>
                  <Input 
                    type="number" 
                    value={bulkOrderStep} 
                    onChange={(e) => setBulkOrderStep(Number(e.target.value))} 
                    min={1}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t pt-4">
                <Button variant="outline" onClick={() => setShowBulkOrderDialog(false)}>
                  Cancel
                </Button>
                <Button className="bg-pink-600 hover:bg-pink-700" onClick={executeBulkOrderChange}>
                  Apply Orders
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Valentine Categories Assignment Modal */}
      {showCategoryDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <Card className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-[#edf1f7] dark:bg-slate-900 shadow-[6px_6px_14px_rgba(163,177,198,0.25),-6px_-6px_14px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_14px_rgba(0,0,0,0.4),-6px_-6px_14px_rgba(30,41,59,0.3)] w-full max-w-lg border-2 border-pink-200 shadow-2xl">
            <CardHeader className="bg-pink-50/50 border-b border-pink-100">
              <CardTitle className="text-pink-800 flex items-center gap-2">❤️ Bulk Assign Valentine Categories</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <p className="text-sm text-gray-600">Select Valentine's categories to apply to all {selectedProductIds.length} selected products:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[300px] overflow-y-auto p-2 border border-pink-100 rounded-lg">
                {VALENTINE_CATEGORIES.map((category) => {
                  const isChecked = bulkCategories.includes(category);
                  return (
                    <div key={category} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`bulk-cat-${category}`}
                        checked={isChecked}
                        onChange={() => {
                          setBulkCategories(prev =>
                            prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
                          );
                        }}
                        className="h-4 w-4 rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                      />
                      <label htmlFor={`bulk-cat-${category}`} className="text-sm text-gray-700 cursor-pointer">{category}</label>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-end gap-2 border-t pt-4">
                <Button variant="outline" onClick={() => { setShowCategoryDialog(false); setBulkCategories([]); }}>
                  Cancel
                </Button>
                <Button className="bg-pink-600 hover:bg-pink-700" onClick={() => handleBulkAction('assignCategories', bulkCategories)}>
                  Apply Categories
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Dates Assignment Modal */}
      {showDateDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <Card className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-[#edf1f7] dark:bg-slate-900 shadow-[6px_6px_14px_rgba(163,177,198,0.25),-6px_-6px_14px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_14px_rgba(0,0,0,0.4),-6px_-6px_14px_rgba(30,41,59,0.3)] w-full max-w-lg border-2 border-pink-200 shadow-2xl">
            <CardHeader className="bg-pink-50/50 border-b border-pink-100">
              <CardTitle className="text-pink-800 flex items-center gap-2">❤️ Bulk Assign Valentine Dates</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <p className="text-sm text-gray-600">Select delivery dates to make available for all {selectedProductIds.length} selected products:</p>
              <div className="space-y-2 max-h-[300px] overflow-y-auto p-2 border border-pink-100 rounded-lg">
                {VALENTINE_DATES.map((dateObj) => {
                  const isChecked = bulkDates.includes(dateObj.value);
                  return (
                    <div key={dateObj.value} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`bulk-date-${dateObj.value}`}
                        checked={isChecked}
                        onChange={() => {
                          setBulkDates(prev =>
                            prev.includes(dateObj.value) ? prev.filter(d => d !== dateObj.value) : [...prev, dateObj.value]
                          );
                        }}
                        className="h-4 w-4 rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                      />
                      <label htmlFor={`bulk-date-${dateObj.value}`} className="text-sm text-gray-700 cursor-pointer">{dateObj.label}</label>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-end gap-2 border-t pt-4">
                <Button variant="outline" onClick={() => { setShowDateDialog(false); setBulkDates([]); }}>
                  Cancel
                </Button>
                <Button className="bg-pink-600 hover:bg-pink-700" onClick={() => handleBulkAction('assignDates', bulkDates)}>
                  Apply Dates
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Occasions Assignment Modal */}
      {showOccasionDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <Card className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-[#edf1f7] dark:bg-slate-900 shadow-[6px_6px_14px_rgba(163,177,198,0.25),-6px_-6px_14px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_14px_rgba(0,0,0,0.4),-6px_-6px_14px_rgba(30,41,59,0.3)] w-full max-w-lg border-2 border-amber-200 shadow-2xl">
            <CardHeader className="bg-amber-50/50 border-b border-amber-100">
              <CardTitle className="text-amber-800 flex items-center gap-2">🎉 Bulk Assign Gifting Occasions</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <p className="text-sm text-gray-600">Select gifting occasions to apply to all {selectedProductIds.length} selected products:</p>
              <div className="grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto p-3 border border-amber-100 rounded-lg bg-white">
                {dbOccasions.map((occ) => {
                  const isChecked = bulkOccasions.includes(occ._id || occ.id || '');
                  return (
                    <div key={occ._id || occ.id} className="flex items-center space-x-2.5 p-2 hover:bg-amber-50/30 rounded-lg transition-colors border border-transparent hover:border-amber-100/50">
                      <input
                        type="checkbox"
                        id={`bulk-occ-${occ._id || occ.id}`}
                        checked={isChecked}
                        onChange={() => {
                          const occId = occ._id || occ.id || '';
                          setBulkOccasions(prev =>
                            prev.includes(occId) ? prev.filter(o => o !== occId) : [...prev, occId]
                          );
                        }}
                        className="h-4.5 w-4.5 rounded border-gray-300 text-amber-605 focus:ring-amber-550 cursor-pointer"
                      />
                      <label htmlFor={`bulk-occ-${occ._id || occ.id}`} className="text-xs sm:text-sm font-semibold text-gray-700 cursor-pointer select-none">
                        {occ.name}
                      </label>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-end gap-2 border-t pt-4">
                <Button variant="outline" onClick={() => { setShowOccasionDialog(false); setBulkOccasions([]); }}>
                  Cancel
                </Button>
                <Button className="bg-amber-500 hover:bg-amber-600 text-white font-bold" onClick={() => handleBulkAction('assignOccasions', bulkOccasions)}>
                  Apply Occasions
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Low Stock Alert */}
      {showLowStockAlert && (
        <Alert className="mb-6 border-yellow-500 bg-yellow-50">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            <div className="flex items-center justify-between">
              <span>
                <strong>{lowStockProducts.length} products</strong> have low stock levels and need restocking.
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const lowStockIds = lowStockProducts.map(p => p._id);
                  const lowStockRows = document.querySelectorAll(`[data-product-id]`);
                  lowStockRows.forEach(row => {
                    const productId = row.getAttribute('data-product-id');
                    if (lowStockIds.includes(productId)) {
                      row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      row.classList.add('ring-2', 'ring-yellow-400');
                      setTimeout(() => {
                        row.classList.remove('ring-2', 'ring-yellow-400');
                      }, 3000);
                    }
                  });
                }}
              >
                <Package className="mr-2 h-4 w-4" />
                Highlight Low Stock Items
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Advanced Filters Section */}
      <Card className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-[#edf1f7] dark:bg-slate-900 shadow-[6px_6px_14px_rgba(163,177,198,0.25),-6px_-6px_14px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_14px_rgba(0,0,0,0.4),-6px_-6px_14px_rgba(30,41,59,0.3)] mb-6">
        <CardHeader className="pb-4">
          <div className="responsive-toolbar">
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter Products
              {getActiveFiltersCount() > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {getActiveFiltersCount()} active
                </Badge>
              )}
            </CardTitle>
            {getActiveFiltersCount() > 0 && (
              <Button variant="outline" size="sm" onClick={clearAllFilters}>
                <X className="mr-2 h-4 w-4" />
                Clear All
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Category Filter */}
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="cakes">🎂 Cakes</SelectItem>
                <SelectItem value="baskets">🧺 Baskets</SelectItem>
                <SelectItem value="chocolate-baskets">🍫 Chocolate Baskets</SelectItem>
                <SelectItem value="chocolate-bouquets">🍫 Chocolate Bouquets</SelectItem>
                <SelectItem value="bunches">💐 Bunches</SelectItem>
                <SelectItem value="anniversary">💕 Anniversary</SelectItem>
                <SelectItem value="birthday">🎈 Birthday</SelectItem>
                <SelectItem value="wedding">👰 Wedding</SelectItem>
                <SelectItem value="funeral">🕊️ Funeral</SelectItem>
                <SelectItem value="congratulations">🎉 Congratulations</SelectItem>
                <SelectItem value="get-well">🌸 Get Well</SelectItem>
                <SelectItem value="sympathy">💙 Sympathy</SelectItem>
                <SelectItem value="condolence">🕊️ Condolence</SelectItem>
                <SelectItem value="roses">🌹 Roses</SelectItem>
                <SelectItem value="sunflowers">🌻 Sunflowers</SelectItem>
                <SelectItem value="tulips">🌷 Tulips</SelectItem>
                <SelectItem value="orchids">🌺 Orchids</SelectItem>
                <SelectItem value="lilies">🌼 Lilies</SelectItem>
                <SelectItem value="combos">🎁 All Combos</SelectItem>
                <SelectItem value="birthday-combos">🎂 Birthday Combos</SelectItem>
                <SelectItem value="anniversary-combos">💍 Anniversary Combos</SelectItem>
                <SelectItem value="romantic-combos">❤️ Romantic Combos</SelectItem>
                <SelectItem value="special-occasion-combos">✨ Special Occasion Combos</SelectItem>
                <SelectItem value="gift-hampers">📦 Gift Hampers</SelectItem>
                <SelectItem value="fruit-baskets">🍎 Fruit Baskets</SelectItem>
                <SelectItem value="mixed-arrangements">🌸 Mixed Arrangements</SelectItem>
                <SelectItem value="premium-collections">⭐ Premium Collections</SelectItem>
                <SelectItem value="seasonal-specials">🍂 Seasonal Specials</SelectItem>
                <SelectItem value="corporate-gifts">🏢 Corporate Gifts</SelectItem>
                <SelectItem value="baby-shower">👶 Baby Shower</SelectItem>
                <SelectItem value="housewarming">🏡 Housewarming</SelectItem>
                <SelectItem value="thank-you">🙏 Thank You</SelectItem>
                <SelectItem value="apology">😞 Apology</SelectItem>
                <SelectItem value="graduation">🎓 Graduation</SelectItem>
                <SelectItem value="valentines-day">🌹 Valentine's Day</SelectItem>
                <SelectItem value="mothers-day">🌸 Mother's Day</SelectItem>
                <SelectItem value="fathers-day">👨 Father's Day</SelectItem>
                <SelectItem value="christmas">🎄 Christmas</SelectItem>
                <SelectItem value="new-year">🎆 New Year</SelectItem>
                <SelectItem value="diwali">🪔 Diwali</SelectItem>
                <SelectItem value="holi">🎨 Holi</SelectItem>
                <SelectItem value="raksha-bandhan">📿 Raksha Bandhan</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category.toLowerCase()}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Stock Filter */}
            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Stock Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stock Levels</SelectItem>
                <SelectItem value="in-stock">✅ In Stock (10+)</SelectItem>
                <SelectItem value="low-stock">⚠️ Low Stock (1-10)</SelectItem>
                <SelectItem value="critical">🚨 Critical (1-5)</SelectItem>
                <SelectItem value="out-of-stock">❌ Out of Stock</SelectItem>
              </SelectContent>
            </Select>

            {/* Featured Filter */}
            <Select value={featuredFilter} onValueChange={setFeaturedFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Featured Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="featured">⭐ Featured Only</SelectItem>
                <SelectItem value="not-featured">📋 Not Featured</SelectItem>
              </SelectContent>
            </Select>

            {/* New Filter */}
            <Select value={newFilter} onValueChange={setNewFilter}>
              <SelectTrigger>
                <SelectValue placeholder="New Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="new">🆕 New Products</SelectItem>
                <SelectItem value="not-new">📦 Regular Products</SelectItem>
              </SelectContent>
            </Select>

            {/* Visibility Filter */}
            <Select value={visibilityFilter} onValueChange={setVisibilityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Visibility" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="visible">👁️ Visible</SelectItem>
                <SelectItem value="hidden">🙈 Hidden</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="text-sm text-muted-foreground">
          Showing <strong>{activeSection && activeSection !== 'none' ? visibleSortingProducts.length : filteredProducts.length}</strong> of <strong>{activeSection && activeSection !== 'none' ? sortSectionProducts.length : products.length}</strong> products
          {getActiveFiltersCount() > 0 && " (filtered)"}
        </div>
        <div className="text-sm text-muted-foreground">
          Categories: <strong>{categories.length}</strong>
        </div>
      </div>

      {activeSection && activeSection !== 'none' ? (
        <Card className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-[#edf1f7] dark:bg-slate-900 shadow-[6px_6px_14px_rgba(163,177,198,0.25),-6px_-6px_14px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_14px_rgba(0,0,0,0.4),-6px_-6px_14px_rgba(30,41,59,0.3)] shadow-lg border border-gray-100">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-4 gap-4">
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                📂 Sorting: <span className="text-pink-600 capitalize">{activeSection.replace('category:', 'Category: ').replace('occasion:', 'Occasion: ')}</span>
              </CardTitle>
              <p className="text-xs text-gray-500">Drag handle or use arrows to change sequence. Recalculates automatically.</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" className="text-red-500 hover:text-red-700" onClick={resetSectionOrderToServer}>
                Reset Order Numbers
              </Button>
              <Button size="sm" className="bg-pink-600 hover:bg-pink-700 text-white" onClick={saveSectionOrder} disabled={!isSortedChanged}>
                Save Display Order
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-6">
            {/* Search within sorting mode */}
            <div className="mb-4 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products in this section..."
                value={sortingSearchTerm}
                onChange={(e) => setSortingSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {visibleSortingProducts.length === 0 ? (
              <div className="text-center py-12 text-gray-400">No products match search criteria.</div>
            ) : (
              <div className="responsive-table-wrap border rounded-xl overflow-hidden">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead className="w-[50px]">
                        <input
                          type="checkbox"
                          checked={selectedProductIds.length === visibleSortingProducts.length && visibleSortingProducts.length > 0}
                          onChange={() => {
                            if (selectedProductIds.length === visibleSortingProducts.length) {
                              setSelectedProductIds([]);
                            } else {
                              setSelectedProductIds(visibleSortingProducts.map(p => p._id));
                            }
                          }}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                        />
                      </TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                      <TableHead className="w-[80px]">Order #</TableHead>
                      <TableHead className="w-[80px]">Thumb</TableHead>
                      <TableHead>Product Title</TableHead>
                      <TableHead>Placement Badges</TableHead>
                      <TableHead className="w-[120px]">Edit Order</TableHead>
                      <TableHead className="w-[100px] text-right">Price</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleSortingProducts.map((product, index) => {
                      const absoluteIndex = sortSectionProducts.findIndex(p => p._id === product._id);
                      const seqNum = getProductDisplayOrder(product, activeSection);
                      const imageUrl = getImageUrl(product.images?.[0], { bustCache: false });

                      return (
                        <TableRow
                          key={product._id}
                          draggable
                          onDragStart={() => handleDragStart(absoluteIndex)}
                          onDragOver={(e) => handleDragOver(e, absoluteIndex)}
                          onDrop={(e) => handleDrop(e, absoluteIndex)}
                          className={`cursor-move transition-colors duration-150 ${
                            draggedIndex === absoluteIndex ? "bg-pink-50/50 border-2 border-pink-400" : "hover:bg-slate-50/50"
                          } ${selectedProductIds.includes(product._id) ? "bg-pink-50/20" : ""}`}
                        >
                          <TableCell>
                            <input
                              type="checkbox"
                              checked={selectedProductIds.includes(product._id)}
                              onChange={() => toggleSelectProduct(product._id)}
                              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                            />
                          </TableCell>

                          {/* Drag handle & Mobile Arrows */}
                          <TableCell className="w-[50px]">
                            <div className="flex items-center gap-1">
                              <span className="cursor-grab text-gray-400 hover:text-gray-600 hidden sm:block">
                                <GripVertical className="h-5 w-5" />
                              </span>
                              <div className="flex flex-col sm:hidden">
                                <Button 
                                  size="sm" 
                                  variant="ghost" 
                                  onClick={() => shiftProductOrder(absoluteIndex, -1)}
                                  disabled={absoluteIndex === 0}
                                  className="h-6 w-6 p-0"
                                >
                                  <ChevronUp className="h-4 w-4" />
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="ghost" 
                                  onClick={() => shiftProductOrder(absoluteIndex, 1)}
                                  disabled={absoluteIndex === sortSectionProducts.length - 1}
                                  className="h-6 w-6 p-0"
                                >
                                  <ChevronDown className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </TableCell>

                          {/* Display Order Sequence badge */}
                          <TableCell className="font-bold text-gray-700">
                            <Badge variant="outline" className="bg-slate-100 text-slate-800 border-slate-300">
                              {seqNum || absoluteIndex + 1}
                            </Badge>
                          </TableCell>

                          {/* Thumbnail */}
                          <TableCell>
                            <div className="relative w-12 h-12 rounded overflow-hidden border bg-muted">
                              {product.images?.[0] ? (
                                <img 
                                  src={imageUrl} 
                                  alt={product.title} 
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    if (product.images?.[0]?.startsWith('/uploads/')) {
                                      target.src = `https://www.sbflorist.in${product.images[0]}`;
                                    } else {
                                      target.src = `https://www.sbflorist.in/uploads/${product.images[0]}`;
                                    }
                                  }}
                                />
                              ) : (
                                <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                                  <Package className="h-6 w-6 text-gray-400" />
                                </div>
                              )}
                            </div>
                          </TableCell>

                          {/* Title */}
                          <TableCell className="font-medium text-gray-800">
                            {product.title}
                          </TableCell>

                          {/* Badges */}
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {product.isFeatured && <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-200">⭐ Featured</Badge>}
                              {!product.hidden && <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">👁️ Visible</Badge>}
                              {product.hidden && <Badge variant="secondary" className="bg-gray-100 text-gray-800 border-gray-200">🙈 Hidden</Badge>}
                              {product.isNew && <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200">🆕 New</Badge>}
                              {product.isRecommended && <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200">💡 Recommended</Badge>}
                              {product.isValentineProduct && <Badge variant="secondary" className="bg-pink-100 text-pink-800 border-pink-200">❤️ Valentine</Badge>}
                              
                              <Badge variant="outline" className="text-xs">
                                📂 {product.category}
                              </Badge>
                            </div>
                          </TableCell>

                          {/* Manual sequence input */}
                          <TableCell>
                            <Input
                              type="number"
                              value={seqNum || ""}
                              onChange={(e) => handleManualOrderChange(product._id, Number(e.target.value))}
                              placeholder={`${absoluteIndex + 1}`}
                              className="h-8 w-16 text-center"
                              min={1}
                            />
                          </TableCell>

                          {/* Price */}
                          <TableCell className="text-right font-semibold text-gray-900">
                            {formatPrice(convertPrice(product.price))}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <CardTitle>Products ({filteredProducts.length})</CardTitle>
            {selectedProductIds.length > 0 && (
              <div className="flex items-center gap-2">
                <Badge className="bg-pink-100 text-pink-800 border-pink-200 text-xs">
                  {selectedProductIds.length} selected
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowExportModal(true)}
                  className="h-7 text-xs border-pink-300 text-pink-700 hover:bg-pink-50"
                >
                  <Download className="mr-1.5 h-3.5 w-3.5 text-pink-600" />
                  Export Selected ({selectedProductIds.length})
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedProductIds([])}
                  className="h-7 text-xs text-gray-500 hover:text-gray-700"
                >
                  Clear Selection
                </Button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'table' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('table')}
              className="h-8 w-8 p-0"
              title="Table View"
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="h-8 w-8 p-0"
              title="Grid View"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-muted-foreground mb-2">No products found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {getActiveFiltersCount() > 0 
                  ? "Try adjusting your filters to see more results"
                  : "Start by adding your first product"
                }
              </p>
              {getActiveFiltersCount() > 0 ? (
                <Button variant="outline" onClick={clearAllFilters}>
                  Clear Filters
                </Button>
              ) : (
                <Button onClick={() => navigate('/admin/products/new')}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Product
                </Button>
              )}
            </div>
          ) : viewMode === 'table' ? (
            <div className="responsive-table-wrap border-0 rounded-none">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <input
                      type="checkbox"
                      checked={selectedProductIds.length === filteredProducts.length && filteredProducts.length > 0}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                    />
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Final Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Featured</TableHead>
                  <TableHead>New</TableHead>
                  <TableHead>Same Day</TableHead>
                  <TableHead>Visibility</TableHead>
                  {isValentineEnabled && (
                    <>
                      <TableHead>❤️ Valentine Product</TableHead>
                      <TableHead>Valentine Categories</TableHead>
                      <TableHead>Valentine Dates</TableHead>
                      <TableHead>Valentine Status</TableHead>
                    </>
                  )}
                  {activeCampaigns && activeCampaigns.filter(c => c.enabled && c.slug !== 'valentine' && c.slug !== 'valentines-week').map((campaign) => (
                    <React.Fragment key={campaign.slug}>
                      <TableHead>{campaign.name} Product</TableHead>
                      <TableHead>{campaign.name} Categories</TableHead>
                    </React.Fragment>
                  ))}
                  <TableHead>Image</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => {
                  const variants = resolveProductVariants(product);
                  const baseVar = variants[0];
                  const baseVarEff = baseVar ? getProductEffectivePrice(product, Number(baseVar.price), baseVar) : getProductEffectivePrice(product);
                  const baseVarReg = baseVar ? Number(baseVar.comparePrice || baseVar.price || 0) : Number(product.price || 0);
                  const hasBaseVarDiscount = baseVarReg > baseVarEff && baseVarEff > 0;
                  const baseVarDiscDiff = baseVarReg - baseVarEff;
                  const baseVarDiscPct = hasBaseVarDiscount ? Math.round((baseVarDiscDiff / baseVarReg) * 100) : 0;

                  const hasDirect = (product.discountType === 'direct' || product.discountType === 'fixed') && product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price;
                  const finalPrice = variants.length > 0
                    ? convertPrice(baseVarEff)
                    : (hasDirect
                      ? convertPrice(product.discountPrice)
                      : (product.discount
                        ? convertPrice(product.price * (1 - product.discount / 100))
                        : convertPrice(product.price)));

                  // Construct the proper image URL using utility function with minimal cache busting
                  const imageUrl = getImageUrl(product.images?.[0], { bustCache: false });

                  return (
                    <TableRow 
                      key={product._id} 
                      className={`${product.hidden ? "opacity-60 bg-muted/30" : ""} ${selectedProductIds.includes(product._id) ? "bg-pink-50/20" : ""}`}
                      data-product-id={product._id}
                    >
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selectedProductIds.includes(product._id)}
                          onChange={() => toggleSelectProduct(product._id)}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-gray-900">{product.title}</span>
                          {product.hidden && <Badge variant="secondary">Hidden</Badge>}
                          {product.countInStock === 0 && <Badge variant="destructive">Out of Stock</Badge>}
                          {product.countInStock > 0 && product.countInStock <= 5 && <Badge variant="outline" className="border-red-500 text-red-600">Critical Stock</Badge>}
                          {activeCampaigns && activeCampaigns.filter(c => c.enabled && c.slug !== 'valentine' && c.slug !== 'valentines-week').map(campaign => {
                            const isAssigned = (product.seasonalCampaigns || []).includes(campaign.slug);
                            if (!isAssigned) return null;
                            const campSettings = product.campaignSettings?.[campaign.slug] || {};
                            const badgeText = campSettings.badge || campaign.name;
                            return (
                              <Badge key={campaign.slug} className="bg-purple-100 text-purple-700 hover:bg-purple-100 border border-purple-200 text-xs">
                                🎀 {badgeText}
                              </Badge>
                            );
                          })}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="default" className="bg-primary">
                            {product.category}
                          </Badge>
                          {product.categories && product.categories.length > 0 && 
                            product.categories.map((category, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {category}
                              </Badge>
                            ))
                          }
                        </div>
                      </TableCell>
                      <TableCell className={product.discount > 0 || hasBaseVarDiscount ? "text-emerald-700 font-bold" : "text-black font-bold"}>
                        {product.category === 'combos' && product.comboItems && product.comboItems.length > 0 ? (
                          formatPrice(convertPrice(getComboMaxPrice(product)))
                        ) : variants.length > 0 ? (
                          <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground font-normal">Base:</span>
                            <span>{formatPrice(convertPrice(baseVarReg))}</span>
                          </div>
                        ) : (
                          formatPrice(convertPrice(product.price))
                        )}
                      </TableCell>
                      <TableCell>
                        {variants.length > 0 ? (
                          <div className="flex flex-col gap-0.5">
                            <Badge variant="outline" className="w-fit text-[10px] border-amber-300 bg-amber-50 text-amber-900 font-bold">
                              {variants.length} Variants
                            </Badge>
                            {hasBaseVarDiscount ? (
                              <span className="text-[11px] font-bold text-emerald-700">-{baseVarDiscPct}%</span>
                            ) : (
                              <span className="text-[11px] text-muted-foreground">Standard</span>
                            )}
                          </div>
                        ) : hasDirect ? (
                          `₹${product.discountPrice} (${product.discount}%)`
                        ) : (product.discount ? `${product.discount}%` : "0%")}
                      </TableCell>
                      <TableCell className="font-bold text-primary">
                        {variants.length > 0 ? (
                          <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-normal">From</span>
                            <span className="text-emerald-700">{formatPrice(finalPrice)}</span>
                          </div>
                        ) : (
                          formatPrice(finalPrice)
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStockBadge(product.countInStock)}
                          {product.countInStock <= 10 && product.countInStock > 0 && (
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">
                          {product.isFeatured ? "Featured" : "Regular"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={Boolean(product.isNew)}
                            onCheckedChange={() => toggleProductNewStatus(product._id)}
                            className="data-[state=checked]:bg-blue-600"
                          />
                          <span className="text-xs text-muted-foreground">
                            {product.isNew ? "New" : "Regular"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={product.sameDay !== false}
                            onCheckedChange={() => toggleProductSameDayStatus(product._id)}
                            className="data-[state=checked]:bg-emerald-600"
                          />
                          <span className="text-xs text-muted-foreground">
                            {product.sameDay !== false ? "Yes" : "No"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={!product.hidden}
                            onCheckedChange={() => toggleProductVisibility(product._id)}
                            className="data-[state=checked]:bg-green-600"
                          />
                          {product.hidden ? (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Eye className="h-4 w-4 text-green-600" />
                          )}
                        </div>
                      </TableCell>
                      {isValentineEnabled && (
                        <>
                          <TableCell>
                            {product.isValentineProduct ? (
                              <Badge variant="secondary" className="bg-pink-100 text-pink-700 font-semibold border-pink-200 animate-pulse">
                                ❤️ Yes
                              </Badge>
                            ) : (
                              <span className="text-gray-400">No</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="max-w-[200px] truncate" title={product.valentineCategories?.join(', ')}>
                              {product.valentineCategories && product.valentineCategories.length > 0 ? (
                                product.valentineCategories.join(', ')
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-[150px] truncate" title={product.availableDates?.join(', ')}>
                              {product.availableDates && product.availableDates.length > 0 ? (
                                product.availableDates.map(d => d.replace('-day', ' Day')).join(', ')
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {product.isValentineProduct ? (
                              product.showInValentineShop ? (
                                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                  ✓ Active
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                                  ✕ Disabled
                                </Badge>
                              )
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </TableCell>
                        </>
                      )}
                      {activeCampaigns && activeCampaigns.filter(c => c.enabled && c.slug !== 'valentine' && c.slug !== 'valentines-week').map((campaign) => {
                        const isAssigned = (product.seasonalCampaigns || []).includes(campaign.slug);
                        const campSettings = product.campaignSettings?.[campaign.slug] || {};
                        const assignedCats = campSettings.categories || [];
                        return (
                          <React.Fragment key={campaign.slug}>
                            <TableCell>
                              {isAssigned ? (
                                <Badge variant="secondary" className="bg-purple-100 text-purple-700 font-semibold border-purple-200">
                                  ✓ Yes
                                </Badge>
                              ) : (
                                <span className="text-gray-400">No</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="max-w-[150px] truncate" title={assignedCats.join(', ')}>
                                {assignedCats.length > 0 ? assignedCats.join(', ') : <span className="text-gray-400">-</span>}
                              </div>
                            </TableCell>
                          </React.Fragment>
                        );
                      })}
                      <TableCell>
                        <div className="relative w-16 h-16 rounded overflow-hidden border bg-muted">
                          {product.images?.[0] ? (
                            <img 
                              src={imageUrl} 
                              alt={product.title} 
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                // Try different URL constructions if the first one fails
                                if (!target.src.includes('placeholder')) {
                                  if (product.images?.[0]?.startsWith('/uploads/')) {
                                                            target.src = `https://www.sbflorist.in${product.images[0]}`;
                                  } else if (product.images?.[0] && !product.images[0].startsWith('http')) {
                        target.src = `https://www.sbflorist.in/uploads/${product.images[0]}`;
                                  } else {
                                    target.src = "/images/placeholder.jpg";
                                  }
                                } else {
                                  // Already tried alternatives, show placeholder icon
                                  target.style.display = 'none';
                                  const parent = target.parentElement;
                                  if (parent && !parent.querySelector('.fallback-icon')) {
                                    const fallback = document.createElement('div');
                                    fallback.className = 'fallback-icon absolute inset-0 flex items-center justify-center bg-gray-100';
                                    fallback.innerHTML = '<svg class="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>';
                                    parent.appendChild(fallback);
                                  }
                                }
                              }}
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                              <Package className="h-6 w-6 text-gray-400" />
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          <Button variant="ghost" size="sm" onClick={() => navigate(`/admin/products/edit/${product._id}`, { state: { from: '/admin/products/all' } })} className="touch-action-btn">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => requestDeleteProduct(product)} className="touch-action-btn">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredProducts.map((product) => {
                const variants = resolveProductVariants(product);
                const baseVar = variants[0];
                const baseVarEff = baseVar ? getProductEffectivePrice(product, Number(baseVar.price), baseVar) : getProductEffectivePrice(product);
                const baseVarReg = baseVar ? Number(baseVar.comparePrice || baseVar.price || 0) : Number(product.price || 0);
                const hasBaseVarDiscount = baseVarReg > baseVarEff && baseVarEff > 0;
                const baseVarDiscDiff = baseVarReg - baseVarEff;
                const baseVarDiscPct = hasBaseVarDiscount ? Math.round((baseVarDiscDiff / baseVarReg) * 100) : 0;

                const hasDirect = (product.discountType === 'direct' || product.discountType === 'fixed') && product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price;
                const finalPrice = variants.length > 0
                  ? convertPrice(baseVarEff)
                  : (hasDirect
                    ? convertPrice(product.discountPrice)
                    : (product.discount
                      ? convertPrice(product.price * (1 - product.discount / 100))
                      : convertPrice(product.price)));

                // Construct the proper image URL using utility function with minimal cache busting
                const imageUrl = getImageUrl(product.images?.[0], { bustCache: false });

                return (
                  <Card 
                    key={product._id} 
                    className={`overflow-hidden flex flex-col justify-between hover:shadow-md transition-all duration-200 border-slate-100 ${
                      product.hidden ? "opacity-60 bg-muted/30" : ""
                    } ${selectedProductIds.includes(product._id) ? "border-pink-300 bg-pink-50/10" : ""}`}
                  >
                    {/* Top Image area */}
                    <div className="relative aspect-square w-full bg-slate-50 border-b">
                      {product.images?.[0] ? (
                        <img 
                          src={imageUrl} 
                          alt={product.title} 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            if (!target.src.includes('placeholder')) {
                              if (product.images?.[0]?.startsWith('/uploads/')) {
                                target.src = `https://www.sbflorist.in${product.images[0]}`;
                              } else if (product.images?.[0] && !product.images[0].startsWith('http')) {
                                target.src = `https://www.sbflorist.in/uploads/${product.images[0]}`;
                              } else {
                                target.src = "/images/placeholder.jpg";
                              }
                            } else {
                              target.style.display = 'none';
                              const parent = target.parentElement;
                                const fallback = document.createElement('div');
                                fallback.className = 'fallback-icon absolute inset-0 flex items-center justify-center bg-gray-100';
                                fallback.innerHTML = '<svg class="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>';
                                parent.appendChild(fallback);
                            }
                          }}
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                          <Package className="h-8 w-8 text-gray-400" />
                        </div>
                      )}

                      {/* Floating Badges */}
                      <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
                        {product.isFeatured && (
                          <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white border-0 text-[10px] py-0.5 px-1.5 shadow-sm">
                            ★ Featured
                          </Badge>
                        )}
                        {product.isNew && (
                          <Badge className="bg-blue-500 hover:bg-blue-600 text-white border-0 text-[10px] py-0.5 px-1.5 shadow-sm">
                            NEW
                          </Badge>
                        )}
                      </div>

                      {/* Checkbox */}
                      <div className="absolute top-2 right-2 z-10 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm p-1 rounded-lg border shadow-sm">
                        <input
                          type="checkbox"
                          checked={selectedProductIds.includes(product._id)}
                          onChange={() => toggleSelectProduct(product._id)}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Middle Details area */}
                    <CardContent className="p-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-1 max-w-[70%]">
                            <Badge variant="default" className="bg-primary text-[9px] py-0 px-1 truncate max-w-full">
                              {product.category}
                            </Badge>
                            {variants.length > 0 && (
                              <Badge variant="outline" className="text-[9px] py-0 px-1 border-amber-300 bg-amber-50 text-amber-900 font-bold">
                                {variants.length} Sizes
                              </Badge>
                            )}
                          </div>
                          {getStockBadge(product.countInStock)}
                        </div>
                        <h4 className="font-semibold text-xs sm:text-sm text-slate-800 line-clamp-2 min-h-[36px] leading-tight" title={product.title}>
                          {product.title}
                        </h4>

                        {/* Variants Breakdown Pills for Cakes & Hampers */}
                        {variants.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1.5 pb-0.5">
                            {variants.map((v: any, vIdx: number) => {
                              const vEff = getProductEffectivePrice(product, Number(v.price), v);
                              const vRaw = Number(v.price || 0);
                              const vComp = v.comparePrice ? Number(v.comparePrice) : (vEff < vRaw ? vRaw : 0);
                              const hasVDisc = vComp > vEff;
                              return (
                                <span
                                  key={vIdx}
                                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-amber-50 text-amber-950 border border-amber-300 shadow-2xs hover:border-amber-400 hover:bg-amber-100/60 transition-all"
                                >
                                  <span className="font-bold text-amber-900">{formatCakeWeightLabel(v.label || v.size)}:</span>
                                  <span className="text-emerald-700 font-extrabold">₹{vEff}</span>
                                  {hasVDisc && (
                                    <span className="text-stone-400 line-through text-[9.5px]">₹{vComp}</span>
                                  )}
                                </span>
                              );
                            })}
                          </div>
                        )}

                        {/* Hamper Items Summary Badge */}
                        {(product as any).hamperAttributes?.hamperItems?.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            <Badge variant="outline" className="text-[10px] bg-violet-50 text-violet-700 border-violet-200 py-0.5 px-1.5 font-medium">
                              🎁 {(product as any).hamperAttributes.hamperItems.length} Hamper Items Included
                            </Badge>
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t mt-2 flex flex-col gap-1.5">
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                          {variants.length > 0 ? (
                            <>
                              <span className="text-xs font-semibold text-slate-500">From</span>
                              <span className="text-sm font-bold text-emerald-700">
                                {formatPrice(finalPrice)}
                              </span>
                              {hasBaseVarDiscount && (
                                <>
                                  <span className="text-xs text-muted-foreground line-through">
                                    {formatPrice(convertPrice(baseVarReg))}
                                  </span>
                                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1 rounded">
                                    Save ₹{baseVarDiscDiff} ({baseVarDiscPct}% OFF)
                                  </span>
                                </>
                              )}
                            </>
                          ) : (
                            <>
                              <span className="text-sm font-bold text-primary">
                                {formatPrice(finalPrice)}
                              </span>
                              {product.discount > 0 && (
                                <>
                                  <span className="text-xs text-muted-foreground line-through">
                                    {formatPrice(convertPrice(product.price))}
                                  </span>
                                  <span className="text-[10px] font-bold text-red-500 bg-red-50 px-1 rounded">
                                    -{product.discount}%
                                  </span>
                                </>
                              )}
                            </>
                          )}
                        </div>

                        {/* Status Toggles */}
                        <div className="grid grid-cols-1 gap-1.5 pt-1.5 border-t border-slate-50 text-[11px] text-slate-600">
                          <div className="flex items-center gap-1 justify-between">
                            <span>New Status:</span>
                            <Switch
                              checked={Boolean(product.isNew)}
                              onCheckedChange={() => toggleProductNewStatus(product._id)}
                              className="scale-75 origin-right data-[state=checked]:bg-blue-600"
                            />
                          </div>
                          <div className="flex items-center gap-1 justify-between">
                            <span>Same Day:</span>
                            <Switch
                              checked={product.sameDay !== false}
                              onCheckedChange={() => toggleProductSameDayStatus(product._id)}
                              className="scale-75 origin-right data-[state=checked]:bg-emerald-600"
                            />
                          </div>
                          <div className="flex items-center gap-1 justify-between">
                            <span>Visibility:</span>
                            <Switch
                              checked={!product.hidden}
                              onCheckedChange={() => toggleProductVisibility(product._id)}
                              className="scale-75 origin-right data-[state=checked]:bg-green-600"
                            />
                          </div>
                        </div>

                        {/* Seasonal campaign status badges */}
                        {((isValentineEnabled && product.isValentineProduct) || (activeCampaigns && activeCampaigns.some(c => c.enabled && (product.seasonalCampaigns || []).includes(c.slug)))) && (
                          <div className="mt-1 pt-1.5 border-t border-slate-50 flex flex-wrap gap-1">
                            {isValentineEnabled && product.isValentineProduct && (
                              <Badge className="bg-rose-50 text-rose-700 hover:bg-rose-50 border border-rose-100 text-[9px] py-0 px-1 max-w-full truncate" title={product.valentineCategories?.join(', ')}>
                                🌹 Valentine's Product
                              </Badge>
                            )}
                            {activeCampaigns && activeCampaigns.filter(c => c.enabled && c.slug !== 'valentine' && c.slug !== 'valentines-week').map(campaign => {
                              const isAssigned = (product.seasonalCampaigns || []).includes(campaign.slug);
                              if (!isAssigned) return null;
                              const campSettings = product.campaignSettings?.[campaign.slug] || {};
                              const badgeText = campSettings.badge || campaign.name;
                              return (
                                <Badge key={campaign.slug} className="bg-purple-50 text-purple-700 hover:bg-purple-50 border border-purple-100 text-[9px] py-0 px-1 truncate max-w-[120px]" title={badgeText}>
                                  🎀 {badgeText}
                                </Badge>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </CardContent>

                    {/* Bottom Actions area */}
                    <div className="bg-slate-50 border-t px-2 py-1.5 flex items-center justify-between gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/admin/products/edit/${product._id}`, { state: { from: '/admin/products/all' } })}
                        className="flex-1 h-8 text-xs flex items-center justify-center gap-1"
                      >
                        <Edit className="h-3 w-3" /> Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => requestDeleteProduct(product)}
                        className="flex-1 h-8 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 flex items-center justify-center gap-1"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
      )}

      {/* Product Catalog CSV Export Modal */}
      <ProductCatalogExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        selectedProductIds={selectedProductIds}
        products={products}
        categories={categories}
      />

      {/* Two-Step Product Delete Confirmation Modal */}
      <ProductDeleteConfirmDialog
        open={Boolean(productToDelete)}
        targets={productToDelete ? [productToDelete] : []}
        isDeleting={isDeletingProduct}
        onClose={() => setProductToDelete(null)}
        onConfirmDelete={handleConfirmDeleteProduct}
      />
    </div>
  );
};

export default AdminProducts;

