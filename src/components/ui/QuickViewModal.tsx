import React, { useState } from 'react';
import { ShoppingBag, Heart, Star, X, Check, ArrowRight, Loader2 } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useAuth } from '@/hooks/use-auth';
import useCart from '@/hooks/use-cart';
import useWishlist from '@/hooks/use-wishlist';
import usePendingReviewStore from '@/hooks/use-pending-review';
import { getImageUrl } from '@/config';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import ProtectedImage from './ProtectedImage';
import { promptLoginForAddToCart } from '@/utils/cartAuthHelper';
import { getProductEffectivePrice } from '@/utils/pricing';
import { useValentine } from '@/contexts/ValentineContext';
import { getProductDetailsPath } from '@/utils/productRouting';

import { Product } from '../ProductGrid';

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart?: (item: any, quantity?: number) => any;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
}) => {
  const { formatPrice, convertPrice } = useCurrency();
  const { addToCart } = useCart();
  const { addItem: addToWishlist, removeItem: removeFromWishlist, items: wishlistItems } = useWishlist();
  const { user } = useAuth();
  const { isValentineEnabled } = useValentine();
  const navigate = useNavigate();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isAdding, setIsAdding] = useState(false);

  if (!product) return null;

  const prodId = String(product._id || (product as any).id || '');
  const isInWishlist = wishlistItems.some(item => String(item.id) === prodId || String((item as any).productId) === prodId);

  const isOutOfStock = Boolean(
    product.isOutOfStock === true ||
    product.isAvailable === false ||
    (typeof product.stock === 'number' && product.stock <= 0) ||
    (typeof (product as any).countInStock === 'number' && (product as any).countInStock <= 0)
  );

  const discountedPrice = getProductEffectivePrice(product);

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      const prodTitle = product.title || product.name || '';
      const rawPrice = product.price ?? product.costPrice ?? 0;
      const prodPrice = typeof rawPrice === 'number' ? rawPrice : parseFloat(rawPrice || '0');

      if (!prodId || !prodTitle) {
        toast.error("Invalid product data");
        return;
      }

      const wishlistItem = {
        id: prodId,
        title: prodTitle,
        image: product.images?.[0] || (typeof product.image === 'string' ? product.image : '/images/placeholder.svg'),
        price: prodPrice
      };

      if (isInWishlist) {
        await removeFromWishlist(prodId);
      } else {
        await addToWishlist(wishlistItem);
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to update wishlist");
    }
  };

  const handleAddToCart = async () => {
    if (isOutOfStock) {
      toast.error("This item is currently out of stock");
      return;
    }

    if (isAdding) return;

    const regularPrice = Number(product.price || 0);
    const hasDiscount = discountedPrice > 0 && regularPrice > discountedPrice;
    const discountPct = hasDiscount
      ? Math.round(((regularPrice - discountedPrice) / regularPrice) * 100)
      : (product.discount || 0);
    const primaryImg =
      (Array.isArray(product.images) && product.images[0]) ||
      (typeof (product as any).image === 'string' ? (product as any).image : '') ||
      '';

    const cartItem = {
      _id: prodId,
      id: prodId,
      productId: prodId,
      title: product.title || (product as any).name || 'Product',
      name: product.title || (product as any).name || 'Product',
      price: Math.round(discountedPrice),
      originalPrice: regularPrice || Math.round(discountedPrice),
      image: primaryImg,
      images: Array.isArray(product.images) && product.images.length > 0 ? product.images : (primaryImg ? [primaryImg] : []),
      quantity: 1,
      discount: discountPct,
      category: product.category,
      description: product.description,
    };

    if (!user) {
      promptLoginForAddToCart(navigate, cartItem, window.location.pathname + window.location.search);
      onClose();
      return;
    }

    setIsAdding(true);
    try {
      if (onAddToCart) {
        await Promise.resolve(onAddToCart(cartItem, 1));
      } else {
        await addToCart(cartItem);
      }

      if (
        useCart.getState().showMixedCartModal ||
        usePendingReviewStore.getState().hasPendingReview
      ) {
        onClose();
        return;
      }

      toast.success("Added to cart!", {
        description: `${cartItem.title} has been added to your cart`,
        duration: 2000,
      });
      onClose();
    } catch (e: any) {
      console.error(e);
      const statusCode = e?.status || e?.response?.status;
      const errMsg = String(e?.message || '');
      if (
        statusCode === 401 ||
        errMsg.toLowerCase().includes('please log in') ||
        errMsg.toLowerCase().includes('not authorized')
      ) {
        promptLoginForAddToCart(navigate, cartItem, window.location.pathname + window.location.search);
        onClose();
        return;
      }
      toast.error(errMsg || "Failed to add to cart");
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[95vw] md:max-w-4xl rounded-2xl overflow-hidden p-0 bg-white shadow-2xl border-0">
        <div className="flex flex-col md:flex-row max-h-[90vh] overflow-y-auto md:overflow-visible">
          {/* Close button handled by Dialog, but we can customize or let it be */}
          
          {/* Images Section */}
          <div className="w-full md:w-1/2 bg-gray-50 flex flex-col justify-between p-4 md:p-6 border-r border-gray-100">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-white shadow-sm flex-1 flex items-center justify-center">
              <ProtectedImage
                src={getImageUrl(product.images?.[activeImageIndex]) || '/images/placeholder.svg'}
                alt={product.title}
                className={cn(
                  "w-full h-full object-cover",
                  isOutOfStock && "grayscale-[20%] opacity-90"
                )}
              />
              {isOutOfStock ? (
                <div className="absolute top-4 left-4 z-20 backdrop-blur-md bg-stone-900/85 text-white border border-white/20 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                  <span className="text-[10px] font-bold tracking-widest uppercase text-stone-100">
                    Out of Stock
                  </span>
                </div>
              ) : (discountedPrice > 0 && Number(product.price || 0) > discountedPrice) ? (
                <span className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                  -{Math.round(((Number(product.price) - discountedPrice) / Number(product.price)) * 100)}% OFF
                </span>
              ) : null}
            </div>
            
            {/* Thumbnails */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2.5 mt-4 overflow-x-auto py-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={cn(
                      "w-14 h-14 rounded-lg overflow-hidden border-2 bg-white flex-shrink-0 transition-all shadow-sm",
                      activeImageIndex === idx ? "border-primary scale-105" : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  >
                    <ProtectedImage src={getImageUrl(img)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="w-full md:w-1/2 p-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-primary uppercase bg-primary/10 px-2.5 py-1 rounded-full">
                  {product.category}
                </span>
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-2.5 leading-tight">
                  {product.title}
                </h2>
              </div>

              {/* Price */}
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black text-gray-900">
                  {formatPrice(convertPrice(discountedPrice))}
                </span>
                {discountedPrice > 0 && Number(product.price || 0) > discountedPrice && (
                  <span className="text-base text-gray-400 line-through">
                    {formatPrice(convertPrice(product.price))}
                  </span>
                )}
              </div>

              <div className="border-t border-gray-100 my-4" />

              {/* Description */}
              <div className="space-y-1">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Description</p>
                <p className="text-sm text-gray-600 leading-relaxed max-h-40 overflow-y-auto">
                  {product.description || "Fresh and premium flowers arranged beautifully to convey your heartfelt emotions. Handcrafted with love and care by our expert florists."}
                </p>
              </div>

              {/* Tag features */}
              <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-medium text-gray-600">
                <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-2 rounded-xl">
                  <span className="text-base">🚀</span>
                  Same-Day Delivery
                </div>
                <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-2 rounded-xl">
                  <span className="text-base">🌸</span>
                  Freshness Guaranteed
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <div className="flex gap-3">
                {/* Add to Cart Button */}
                {isOutOfStock ? (
                  <Button 
                    disabled
                    className="flex-1 bg-stone-100 dark:bg-stone-800 text-stone-400 dark:text-stone-500 border border-stone-200 dark:border-stone-700 h-12 rounded-xl text-base font-bold flex items-center justify-center gap-2 cursor-not-allowed opacity-90 shadow-none pointer-events-none"
                  >
                    Out of Stock
                  </Button>
                ) : (
                  <Button 
                    onClick={handleAddToCart}
                    disabled={isAdding}
                    className="flex-1 bg-primary text-white hover:bg-primary/95 hover:shadow-lg transition-all h-12 rounded-xl text-base font-bold flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {isAdding ? <Loader2 size={18} className="animate-spin" /> : <ShoppingBag size={18} />}
                    {isAdding ? 'Adding...' : 'Add to Cart'}
                  </Button>
                )}
                
                {/* Wishlist Button */}
                <Button
                  onClick={handleWishlistToggle}
                  variant="outline"
                  className={cn(
                    "w-12 h-12 p-0 rounded-xl border-2 transition-all flex items-center justify-center",
                    isInWishlist ? "border-red-100 bg-red-50 text-red-500" : "border-gray-200 text-gray-500 hover:border-gray-300"
                  )}
                >
                  <Heart size={20} className={isInWishlist ? "fill-current" : ""} />
                </Button>
              </div>
              
              <button 
                onClick={() => {
                  onClose();
                  navigate(getProductDetailsPath(product, isValentineEnabled));
                }}
                className="w-full text-center text-xs font-semibold text-gray-400 hover:text-primary transition-colors flex items-center justify-center gap-1.5 mt-2"
              >
                View full product details
                <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
