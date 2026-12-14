import { useEffect, useState } from "react";
import axios from "axios";
import api from "@/services/api";
import { isPlantCatalogProduct } from "@/data/plantsCollectionData";

export interface PlantProduct {
  _id?: string;
  id?: string;
  title?: string;
  name?: string;
  slug?: string;
  description?: string;
  price: number;
  comparePrice?: number;
  discount?: number;
  discountPrice?: number;
  images?: string[];
  image?: string;
  category?: string;
  subcategory?: string;
  categories?: string[];
  tags?: string[];
  catalogType?: string;
  inStock?: boolean;
  countInStock?: number;
  stock?: number;
  hidden?: boolean;
  isFeatured?: boolean;
  featured?: boolean;
  isNew?: boolean;
  rating?: number;
  numReviews?: number;
  salesCount?: number;
  createdAt?: string;
  priceVariants?: Array<{
    label: string;
    price: number;
    stock?: number;
    discountPrice?: number;
    comparePrice?: number;
  }>;
  plantAttributes?: {
    scientificName?: string;
    lightRequirement?: string;
    waterFrequency?: string;
    petFriendly?: boolean;
    indoor?: boolean;
    height?: string;
  };
  [key: string]: unknown;
}

let cachedPlants: PlantProduct[] | null = null;
let cachedAt = 0;
const CACHE_TTL_MS = 3 * 60 * 1000;

export const isProductAvailable = (product: PlantProduct): boolean => {
  if (!product || product.hidden) return false;
  if (Array.isArray(product.priceVariants) && product.priceVariants.length > 0) {
    const anyVariantInStock = product.priceVariants.some(
      (v) => v.stock === undefined || Number(v.stock) > 0
    );
    if (!anyVariantInStock) return false;
  }
  if (product.inStock === false) return false;
  if (typeof product.countInStock === "number" && product.countInStock <= 0) return false;
  if (typeof product.stock === "number" && product.stock <= 0) return false;
  return true;
};

const extractList = (payload: unknown): PlantProduct[] => {
  if (Array.isArray(payload)) return payload as PlantProduct[];
  if (payload && typeof payload === "object") {
    const obj = payload as { products?: unknown; data?: unknown };
    if (Array.isArray(obj.products)) return obj.products as PlantProduct[];
    if (Array.isArray(obj.data)) return obj.data as PlantProduct[];
  }
  return [];
};

export const usePlantsCatalog = () => {
  const [plants, setPlants] = useState<PlantProduct[]>(() =>
    cachedPlants && Date.now() - cachedAt < CACHE_TTL_MS ? cachedPlants : []
  );
  const [loading, setLoading] = useState<boolean>(
    !(cachedPlants && Date.now() - cachedAt < CACHE_TTL_MS)
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cachedPlants && Date.now() - cachedAt < CACHE_TTL_MS) {
      setPlants(cachedPlants);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    let mounted = true;

    const loadPlants = async () => {
      try {
        setLoading(true);
        setError(null);

        const [byCategoryRes, byTypeRes] = await Promise.allSettled([
          api.get("/products", {
            params: { category: "plants" },
            signal: controller.signal,
          }),
          api.get("/products/type/plant", {
            signal: controller.signal,
          }),
        ]);

        const mergedMap = new Map<string, PlantProduct>();
        const collect = (list: PlantProduct[]) => {
          list.forEach((item) => {
            if (!item || item.hidden) return;
            if (!isPlantCatalogProduct(item)) return;
            const key = String(item._id || item.id || item.slug || "");
            if (key && !mergedMap.has(key)) {
              mergedMap.set(key, item);
            }
          });
        };

        if (byCategoryRes.status === "fulfilled") {
          collect(extractList(byCategoryRes.value.data));
        }
        if (byTypeRes.status === "fulfilled") {
          collect(extractList(byTypeRes.value.data));
        }

        // Fallback: if neither targeted query returned items, scan public catalog for plant records
        if (mergedMap.size === 0) {
          const allRes = await api.get("/products", {
            signal: controller.signal,
          });
          collect(extractList(allRes.data));
        }

        const list = Array.from(mergedMap.values()).sort((a, b) => {
          const availDiff = Number(isProductAvailable(b)) - Number(isProductAvailable(a));
          if (availDiff !== 0) return availDiff;
          const featDiff =
            Number(Boolean(b.isFeatured || b.featured)) -
            Number(Boolean(a.isFeatured || a.featured));
          if (featDiff !== 0) return featDiff;
          return (Number(b.salesCount || 0) - Number(a.salesCount || 0));
        });

        if (mounted) {
          cachedPlants = list;
          cachedAt = Date.now();
          setPlants(list);
        }
      } catch (err: unknown) {
        const errName =
          err && typeof err === "object" && "name" in err
            ? String((err as { name?: unknown }).name)
            : "";
        if (
          axios.isCancel(err) ||
          errName === "CanceledError" ||
          errName === "AbortError"
        ) {
          return;
        }
        console.warn("Unable to load plants catalog:", err);
        if (mounted) {
          setError("Unable to load our live plant collection right now.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadPlants();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  return { plants, loading, error };
};
