import React from "react";
import { EditorialProductCard } from "@/components/EditorialProductCard";

export interface CakeProductCardProps {
  product: Record<string, unknown> & {
    cakeAttributes?: { flavor?: string };
  };
  onAddToCart?: (item: Record<string, unknown>, quantity?: number) => unknown;
  className?: string;
  isCompact?: boolean;
}

/**
 * Unified Cake Product Card — delegates to SBFlorist's EditorialProductCard
 * so cake cards match normal product card dimensions, typography, and spacing identically
 * across every section and category page while preserving cake weight variants, eggless tags,
 * live variant pricing, quick view, wishlist, and cart customizations.
 */
export const CakeProductCard: React.FC<CakeProductCardProps> = ({
  product,
  onAddToCart,
  className,
}) => {
  return (
    <EditorialProductCard
      product={product}
      contextLabel={product?.cakeAttributes?.flavor || "Artisan Cake"}
      onAddToCart={onAddToCart}
      className={className}
    />
  );
};

export default CakeProductCard;
