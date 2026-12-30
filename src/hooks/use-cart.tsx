import { create } from 'zustand';
import { 
  getCurrentUserId, 
  loadUserCart, 
  saveUserCart, 
  migrateOldCartData,
  type CartItem 
} from '@/utils/cartManager';
import * as cartService from '@/services/cartService';
import { marketingTracker } from '@/services/marketingTracker';
import usePendingReviewStore from './use-pending-review';
import { emitCartAddedAnimation } from '@/utils/cartAnimationBus';

const hasValidAuthSession = (): boolean => {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('isAuthenticated') === 'true' && Boolean(localStorage.getItem('token'));
};

const cleanCustomizations = (raw: any): Record<string, any> | undefined => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (value !== undefined && value !== '') {
      cleaned[key] = value;
    }
  }
  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
};

const normalizeSelectedVariant = (raw: any, fallbackPrice: number) => {
  if (!raw || typeof raw !== 'object') return undefined;
  const label = String(raw.label || raw.title || raw.name || raw.size || '').trim();
  const numericPrice = Number(raw.price);
  const price = Number.isFinite(numericPrice) && numericPrice >= 0 ? numericPrice : fallbackPrice;
  const stock = typeof raw.stock === 'number' && Number.isFinite(raw.stock) ? raw.stock : 50;
  if (!label) return undefined;
  return {
    ...(raw.id || raw._id ? { id: String(raw.id || raw._id) } : {}),
    label,
    price,
    stock,
  };
};

const transformCartItem = (cartItem: any) => ({
  _id: cartItem._id,
  id: cartItem._id,
  productId: cartItem.productId,
  productModel: cartItem.productModel || 'Product',
  title: cartItem.title,
  price: cartItem.price,
  image: cartItem.images?.[0] || '',
  images: cartItem.images,
  quantity: cartItem.quantity,
  category: cartItem.category,
  discount: cartItem.discount,
  description: cartItem.description,
  careInstructions: cartItem.careInstructions ?? [],
  isNewArrival: cartItem.isNewArrival ?? false,
  isFeatured: cartItem.isFeatured ?? false,
  customizations: cartItem.customizations ?? undefined,
  selectedVariant: cartItem.selectedVariant ?? undefined,
  productType: cartItem.productType,
  isValentineProduct: cartItem.isValentineProduct,
  availableDates: cartItem.availableDates,
  dateWiseStock: cartItem.dateWiseStock,
  dateWisePricing: cartItem.dateWisePricing,
  dateWiseOffers: cartItem.dateWiseOffers,
  dateWiseDeliveryCharges: cartItem.dateWiseDeliveryCharges,
  personalizationEnabled: cartItem.personalizationEnabled,
  personalizationType: cartItem.personalizationType,
  fieldLabel: cartItem.fieldLabel,
  placeholder: cartItem.placeholder,
  minCharacters: cartItem.minCharacters,
  maxCharacters: cartItem.maxCharacters,
  allowedCharacters: cartItem.allowedCharacters,
  personalizationRequired: cartItem.personalizationRequired,
  textTransform: cartItem.textTransform,
  helperText: cartItem.helperText,
  pricePerCharacter: cartItem.pricePerCharacter,
  baseIncludedCharacters: cartItem.baseIncludedCharacters,
  maxExtraPrice: cartItem.maxExtraPrice,
  sameDay: cartItem.sameDay !== undefined ? cartItem.sameDay : true,
});

interface CartState {
  items: CartItem[];
  isLoading: boolean;
  addToCart: (item: CartItem) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  updateItemQuantity: (itemId: string, quantity: number) => Promise<void>;
  updateItemCustomizations: (itemId: string, customizations: any, customPrice?: number) => Promise<void>;
  clearCart: () => Promise<void>;
  loadCart: (userId?: string) => Promise<void>;
  saveCart: (cart: CartItem[], userId?: string) => void;
  showContactModal: boolean;
  contactModalProduct: string;
  closeContactModal: () => void;
  showMixedCartModal: boolean;
  conflictingProduct: CartItem | null;
  closeMixedCartModal: () => void;
  clearAndAddConflictingProduct: () => Promise<void>;
}

export const useCart = create<CartState>((set, get) => ({
  items: [],
  isLoading: false,
  showContactModal: false,
  contactModalProduct: '',
  showMixedCartModal: false,
  conflictingProduct: null,

  addToCart: async (item) => {
    const currentItems = get().items;
    
    // Check mixed cart conflicts
    const isIncomingValentine = item.productType === 'valentine' || item.isValentineProduct;
    const hasValentine = currentItems.some(i => i.productType === 'valentine' || i.isValentineProduct);
    const hasRegular = currentItems.some(i => !(i.productType === 'valentine' || i.isValentineProduct));
    
    if ((isIncomingValentine && hasRegular) || (!isIncomingValentine && hasValentine)) {
      set({ showMixedCartModal: true, conflictingProduct: item });
      return;
    }

    // Review Gate: If authenticated and has unreviewed delivered bouquet, lock purchase
    const pendingReviewState = usePendingReviewStore.getState();
    const isAuthenticated = hasValidAuthSession();
    if (isAuthenticated && pendingReviewState.hasPendingReview) {
      pendingReviewState.openDrawer(
        'Please review your previously delivered bouquet first before purchasing another one!'
      );
      return;
    }

    if (!item || typeof item !== 'object') {
      console.error('Invalid cart item:', item);
      throw new Error('Invalid cart item');
    }

    const resolvedProductId = String(item.productId || item._id || (item as any).id || '').trim();
    const resolvedTitle = String(item.title || (item as any).name || 'Product').trim();
    const resolvedPrice = typeof item.price === 'number' ? item.price : Number(item.price || 0);
    const resolvedQuantity =
      typeof item.quantity === 'number' && Number.isFinite(item.quantity) && item.quantity > 0
        ? Math.floor(item.quantity)
        : 1;

    if (!resolvedProductId || !resolvedTitle || !Number.isFinite(resolvedPrice) || resolvedPrice < 0) {
      console.error('Invalid cart item:', item);
      throw new Error('Invalid cart item');
    }

    const normalizedVariant = normalizeSelectedVariant(item.selectedVariant, resolvedPrice);
    const normalizedCustomizations = cleanCustomizations(item.customizations);

    const normalizedItem: CartItem = {
      ...item,
      _id: resolvedProductId,
      id: resolvedProductId,
      productId: resolvedProductId,
      title: resolvedTitle,
      name: resolvedTitle,
      price: resolvedPrice,
      quantity: resolvedQuantity,
      images: Array.isArray(item.images) && item.images.length > 0
        ? item.images
        : item.image
        ? [item.image]
        : [],
      selectedVariant: normalizedVariant,
      customizations: normalizedCustomizations,
    };

    set({ isLoading: true });
    try {
      if (isAuthenticated) {
        // Add to backend with customizations and custom price
        const response = await cartService.addToCart(
          resolvedProductId,
          normalizedItem.quantity,
          normalizedCustomizations,
          normalizedItem.price, // customPrice
          normalizedVariant,
          normalizedItem.productModel || 'Product'
        );
        // Update local state with backend response
        const serverCart = Array.isArray(response?.cart) ? response.cart : [];
        const transformedItems = serverCart.map(transformCartItem);
        set({ items: transformedItems });
        const userId = getCurrentUserId();
        saveUserCart(transformedItems, userId);
      } else {
        // Guest: Add to local cart
        // If same product + variant + customizations exists, increase quantity.
        const matchIndex = currentItems.findIndex(
          i => {
            const currentProductId = i.productId || i._id || (i as any).id;
            const incomingProductId = normalizedItem.productId;
            const sameProduct = currentProductId === incomingProductId;
            const sameModel = (i.productModel || 'Product') === (normalizedItem.productModel || 'Product');
            const sameVariant = JSON.stringify(i.selectedVariant ?? null) === JSON.stringify(normalizedItem.selectedVariant ?? null);
            const sameCustomizations = JSON.stringify(i.customizations ?? null) === JSON.stringify(normalizedItem.customizations ?? null);

            return sameProduct && sameModel && sameVariant && sameCustomizations;
          }
        );
        let newItems;
        if (matchIndex > -1) {
          newItems = [...currentItems];
          newItems[matchIndex].quantity += normalizedItem.quantity;
        } else {
          newItems = [...currentItems, normalizedItem];
        }
        set({ items: newItems });
        const userId = getCurrentUserId();
        saveUserCart(newItems, userId);
      }

      marketingTracker.trackAddToCart({
        id: normalizedItem.productId || normalizedItem.id,
        title: normalizedItem.title,
        price: normalizedItem.price,
        quantity: normalizedItem.quantity,
        category: normalizedItem.category
      });

      emitCartAddedAnimation({
        title: normalizedItem.title,
        image: normalizedItem.images?.[0] || normalizedItem.image,
        price: normalizedItem.price,
        quantity: normalizedItem.quantity,
        variantLabel: normalizedItem.selectedVariant?.label,
      });
    } catch (error: any) {
      const errMsg = error?.message || error?.response?.data?.message || '';
      if (
        errMsg.includes('Valentine Special products') || 
        errMsg.includes('different delivery schedules') || 
        errMsg.includes('cannot be checked out together')
      ) {
        set({ showMixedCartModal: true, conflictingProduct: normalizedItem });
        return;
      }
      console.error('Error adding to cart:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  removeFromCart: async (productId) => {
    const isAuthenticated = hasValidAuthSession();
    if (!isAuthenticated) {
      const nextItems = get().items.filter(
        (i) => i._id !== productId && i.id !== productId && i.productId !== productId
      );
      set({ items: nextItems });
      const userId = getCurrentUserId();
      saveUserCart(nextItems, userId);
      marketingTracker.trackRemoveFromCart(productId);
      return;
    }

    set({ isLoading: true });
    
    try {
      const response = await cartService.removeFromCart(productId);
      
      const transformedItems = response.cart.map(transformCartItem);
      
      set({ items: transformedItems });
      
      const userId = getCurrentUserId();
      saveUserCart(transformedItems, userId);
      marketingTracker.trackRemoveFromCart(productId);

      
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  removeItem: async (itemId) => {
    await get().removeFromCart(itemId);
  },

  updateItemQuantity: async (itemId, quantity) => {
    if (quantity <= 0) {
      await get().removeItem(itemId);
      return;
    }

    const isAuthenticated = hasValidAuthSession();
    if (!isAuthenticated) {
      const nextItems = get().items.map((i) =>
        i._id === itemId || i.id === itemId || i.productId === itemId
          ? { ...i, quantity }
          : i
      );
      set({ items: nextItems });
      const userId = getCurrentUserId();
      saveUserCart(nextItems, userId);
      return;
    }

    set({ isLoading: true });
    
    try {
      const response = await cartService.updateCartItem(itemId, quantity);
      
      const transformedItems = response.cart.map(transformCartItem);
      
      set({ items: transformedItems });
      
      const userId = getCurrentUserId();
      saveUserCart(transformedItems, userId);
      
    } catch (error) {
      console.error('Error updating cart item:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  updateItemCustomizations: async (itemId, customizations, customPrice) => {
    const isAuthenticated = hasValidAuthSession();
    if (!isAuthenticated) {
      const currentItems = get().items;
      const idx = currentItems.findIndex(i => i.id === itemId || i._id === itemId);
      if (idx > -1) {
        const newItems = [...currentItems];
        newItems[idx].customizations = customizations;
        if (customPrice !== undefined) {
          newItems[idx].price = customPrice;
        }
        set({ items: newItems });
        const userId = getCurrentUserId();
        saveUserCart(newItems, userId);
      }
      return;
    }

    set({ isLoading: true });
    
    try {
      const response = await cartService.updateCartItem(itemId, undefined, customizations, customPrice);
      
      const transformedItems = response.cart.map(transformCartItem);
      
      set({ items: transformedItems });
      
      const userId = getCurrentUserId();
      saveUserCart(transformedItems, userId);
      
    } catch (error) {
      console.error('Error updating cart item customizations:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  clearCart: async () => {
    const isAuthenticated = hasValidAuthSession();
    if (!isAuthenticated) {
      set({ items: [] });
      const userId = getCurrentUserId();
      saveUserCart([], userId);
      return;
    }

    set({ isLoading: true });
    
    try {
      await cartService.clearCart();
      set({ items: [] });
      
      const userId = getCurrentUserId();
      saveUserCart([], userId);
      
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  closeContactModal: () => set({ showContactModal: false, contactModalProduct: '' }),
  closeMixedCartModal: () => set({ showMixedCartModal: false, conflictingProduct: null }),
  clearAndAddConflictingProduct: async () => {
    const product = get().conflictingProduct;
    if (!product) return;
    set({ isLoading: true, showMixedCartModal: false, conflictingProduct: null });
    try {
      const isAuthenticated = hasValidAuthSession();
      if (isAuthenticated) {
        await cartService.clearCart();
      }
      set({ items: [] });
      const userId = getCurrentUserId();
      saveUserCart([], userId);
      
      set({ isLoading: true });
      if (isAuthenticated) {
        const resolvedProductId = product.productId || product._id;
        const response = await cartService.addToCart(
          resolvedProductId,
          product.quantity,
          product.customizations,
          product.price,
          product.selectedVariant,
          product.productModel || 'Product'
        );
        const transformedItems = response.cart.map(transformCartItem);
        set({ items: transformedItems });
        saveUserCart(transformedItems, userId);
      } else {
        const newItems = [product];
        set({ items: newItems });
        saveUserCart(newItems, userId);
      }
    } catch (error) {
      console.error('Error in clearAndAddConflictingProduct:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  loadCart: async (userId) => {
    const isAuthenticated = hasValidAuthSession();
    
    if (!isAuthenticated) {
      // For non-authenticated users, load from localStorage
      try {
        if (!userId) {
          userId = getCurrentUserId();
        }
        
        const cartKey = userId ? `cart_${userId}` : 'cart';
        const cartData = localStorage.getItem(cartKey);
        
        if (cartData) {
          const parsedCart = JSON.parse(cartData);
          if (Array.isArray(parsedCart)) {
            const validItems = parsedCart.filter(item => 
              item && item._id && item.title && typeof item.price === 'number' && typeof item.quantity === 'number'
            );
            set({ items: validItems });
            console.log(`🛒 Loaded cart for user: ${userId || 'anonymous'}, items: ${validItems.length}`);
          }
        } else if (userId) {
          const migratedItems = migrateOldCartData(userId);
          if (migratedItems.length > 0) {
            set({ items: migratedItems });
            console.log(`🔄 Loaded migrated cart for user: ${userId}, items: ${migratedItems.length}`);
          } else {
            set({ items: [] });
            console.log(`🧹 Cleared cart for user: ${userId}`);
          }
        } else {
          const genericCartData = localStorage.getItem('cart');
          if (genericCartData) {
            const parsedCart = JSON.parse(genericCartData);
            if (Array.isArray(parsedCart)) {
              const validItems = parsedCart.filter(item => 
                item && item._id && item.title && typeof item.price === 'number' && typeof item.quantity === 'number'
              );
              set({ items: validItems });
              console.log(`🛒 Loaded generic cart for anonymous user, items: ${validItems.length}`);
            }
          } else {
            set({ items: [] });
            console.log(`🧹 Cleared cart for anonymous user`);
          }
        }
      } catch (error) {
        console.error('Error loading cart:', error);
        const cartKey = userId ? `cart_${userId}` : 'cart';
        localStorage.removeItem(cartKey);
      }
      return;
    }

    // For authenticated users, load from backend
    set({ isLoading: true });
    
    try {
      const response = await cartService.getCart();
      
      const transformedItems = response.cart.map(transformCartItem);
      
      set({ items: transformedItems });
      
      // Also save to localStorage as backup
      const currentUserId = getCurrentUserId();
      saveUserCart(transformedItems, currentUserId);
      
      console.log(`🛒 Loaded cart from backend for user: ${currentUserId}, items: ${transformedItems.length}`);
      
    } catch (error) {
      console.error('Error loading cart from backend:', error);
      // Fallback to localStorage
      try {
        const currentUserId = getCurrentUserId();
        const cartData = localStorage.getItem(`cart_${currentUserId}`);
        if (cartData) {
          const parsedCart = JSON.parse(cartData);
          if (Array.isArray(parsedCart)) {
            const validItems = parsedCart.filter(item => 
              item && item._id && item.title && typeof item.price === 'number' && typeof item.quantity === 'number'
            );
            set({ items: validItems });
            console.log(`🛒 Fallback: Loaded cart from localStorage for user: ${currentUserId}, items: ${validItems.length}`);
          }
        }
      } catch (fallbackError) {
        console.error('Error in fallback cart loading:', fallbackError);
        set({ items: [] });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  saveCart: (cart, userId) => {
    try {
      if (!userId) {
        userId = getCurrentUserId();
      }
      
      const cartKey = userId ? `cart_${userId}` : 'cart';
      localStorage.setItem(cartKey, JSON.stringify(cart));
      console.log(`💾 Saved cart for user: ${userId || 'anonymous'}, items: ${cart.length}`);
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  },
}));

// Add computed values as selectors
export const useCartSelectors = () => {
  const items = useCart((state) => state.items);
  
  return {
    itemCount: items.reduce((total, item) => total + (item.quantity || 0), 0),
    subtotal: items.reduce((total, item) => {
      // Always use item.price as the final price (already includes customizations/discounts)
      return total + (item.price || 0) * (item.quantity || 0);
    }, 0),
  };
};

export default useCart;
