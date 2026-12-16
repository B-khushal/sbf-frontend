import React from "react";
import { EditorialProductCard } from "@/components/EditorialProductCard";

export interface CakeComboCardProps {
  combo: Record<string, unknown>;
  onAddToCart?: (item: Record<string, unknown>, quantity?: number) => unknown;
  className?: string;
}

/**
 * Unified Combo Product Card — delegates to SBFlorist's EditorialProductCard
 * so combo cards match normal product card sizing, spacing, and visual rhythm identically
 * across homepage carousels, /combos, /cakes, and /shop pages.
 */
export const CakeComboCard: React.FC<CakeComboCardProps> = ({
  combo,
  onAddToCart,
  className,
}) => {
  return (
    <EditorialProductCard
      product={combo}
      contextLabel="Combo Gift Set"
      onAddToCart={onAddToCart}
      className={className}
    />
  );
};

export default CakeComboCard;
