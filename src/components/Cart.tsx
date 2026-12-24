import React from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { X, ShoppingBag, Trash2, Wand2 } from 'lucide-react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

type AddonOption = {
  name: string;
  price: number;
  type: 'flower' | 'chocolate';
};

type CustomizationData = {
  photo?: string;
  number?: string;
  messageCard?: string;
  selectedFlowers?: AddonOption[];
  selectedChocolates?: AddonOption[];
  isGiftBundle?: boolean;
  title?: string;
  images?: string[];
  giftComponents?: Array<{ category: string; name: string; price: number }>;
  customMessage?: string;
  cakeWeight?: string;
  weight?: string;
  cakeFlavor?: string;
  flavor?: string;
  cakeShape?: string;
  shape?: string;
  eggless?: boolean;
  isEggless?: boolean;
  cakeMessage?: string;
};

type CartItem = {
  _id: string;
  title: string;
  price: number;
  images: string[];
  quantity: number;
  discount?: number;
  category?: string;
  description?: string;
  customizations?: CustomizationData;
  selectedVariant?: {
    label: string;
    price: number;
    stock: number;
  };
};

type CartProps = {
  items: CartItem[];
  isOpen: boolean;
  onClose: () => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
};

const Cart = ({ 
  items, 
  isOpen, 
  onClose, 
  onUpdateQuantity, 
  onRemoveItem 
}: CartProps) => {
  const navigate = useNavigate();
  const { formatPrice, convertPrice } = useCurrency();
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Debug logging
  React.useEffect(() => {
    console.log('Cart component rendered with:', {
      isOpen,
      itemsCount: items.length,
      items,
      user: user ? { id: user.id, name: user.name } : null
    });
  }, [isOpen, items, user]);
  
  // Calculate subtotal using actual item selling prices
  const subtotal = items.reduce((total, item) => {
    return total + (Number(item.price) || 0) * (item.quantity || 0);
  }, 0);

  const handleRemoveItem = (id: string) => {
    console.log('Removing item with id:', id);
    onRemoveItem(id);
    toast({
      title: "Item removed",
      description: "Item has been removed from your cart",
      duration: 2000,
    });
  };

  const handleCheckout = () => {
    console.log('Checkout clicked with items:', items);
    
    if (items.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Please add some items to your cart before checkout",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please login or signup to proceed with checkout",
        duration: 3000,
      });
      onClose();
      navigate('/login', { state: { redirect: '/checkout/shipping' } });
      return;
    }

    navigate('/checkout/shipping');
    onClose();
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="flex flex-col w-full sm:w-96">
        <SheetHeader className="px-6 pt-6">
          <SheetTitle className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <ShoppingBag size={20} />
            <span>Shopping Cart</span>
            {items.length > 0 && (
              <span className="ml-2 text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>
        
        <div className="flex-1 overflow-y-auto py-4 px-6">
          {!user ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <ShoppingBag size={48} className="text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Please Login</h3>
              <p className="text-gray-500 mb-8 max-w-xs">
                You need to be logged in to view and manage your cart items.
              </p>
              <Button 
                onClick={() => {
                  onClose();
                  navigate('/login', { state: { redirect: '/cart' } });
                }}
                className="bg-gradient-to-r from-primary to-secondary text-white"
              >
                Login Now
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <ShoppingBag size={48} className="text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Your cart is empty</h3>
              <p className="text-gray-500 mb-8 max-w-xs">
                Discover our beautiful floral arrangements and add them to your cart.
              </p>
              <Button 
                onClick={onClose}
                className="bg-gradient-to-r from-primary to-secondary text-white"
              >
                Continue Shopping
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <CartItem 
                  key={item._id} 
                  item={item} 
                  onUpdateQuantity={onUpdateQuantity} 
                  onRemove={() => handleRemoveItem(item._id)} 
                />
              ))}
            </div>
          )}
        </div>
        
        {items.length > 0 && user && (
          <SheetFooter className="bg-gray-50 px-6 py-4 border-t">
            <div className="w-full space-y-4">
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Subtotal</span>
                <span className="text-primary">{formatPrice(convertPrice(subtotal))}</span>
              </div>
              
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-2 text-blue-700 text-sm">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <span className="font-medium">Have a promo code?</span>
                </div>
                <button 
                  onClick={() => {
                    onClose();
                    navigate('/cart');
                  }}
                  className="text-blue-600 text-xs underline mt-1 hover:text-blue-800 transition-colors"
                >
                  Go to cart page to apply promo codes
                </button>
              </div>
              
              <Button 
                className="w-full h-12 bg-gradient-to-r from-primary to-secondary text-white font-medium"
                onClick={handleCheckout}
              >
                Proceed to Checkout
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
};

const CartItem = ({ 
  item, 
  onUpdateQuantity, 
  onRemove 
}: { 
  item: CartItem; 
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: () => void;
}) => {
  const { formatPrice, convertPrice } = useCurrency();
  
  // Calculate original price if discount exists
  const hasDiscount = Boolean(item.originalPrice && Number(item.originalPrice) > Number(item.price));
  const originalPrice = hasDiscount
    ? Number(item.originalPrice)
    : (item.discount && item.discount > 0 ? Math.round(item.price / (1 - item.discount / 100)) : null);

  // Calculate total add-ons price
  const addonsPrice = item.customizations ? (
    (item.customizations.selectedFlowers?.reduce((sum, flower) => sum + flower.price, 0) || 0) +
    (item.customizations.selectedChocolates?.reduce((sum, chocolate) => sum + chocolate.price, 0) || 0)
  ) : 0;
  
  return (
    <div className="flex flex-col gap-4 p-4 bg-white border border-gray-100 rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 bg-gray-100 relative overflow-hidden rounded-lg flex-shrink-0">
          {item.customizations?.photo ? (
            <img 
              src={item.customizations.photo} 
              alt={item.title || "Customized gift photo"}
              width={64}
              height={64}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          ) : (
            <img 
              src={item.images && item.images.length > 0 ? item.images[0] : '/placeholder.svg'} 
              alt={item.title || "Cart product image"}
              width={64}
              height={64}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = '/placeholder.svg';
              }}
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-medium text-gray-900 line-clamp-2">{item.title}</h4>
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${item.title} from cart`}
              className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>

          {/* Price Section */}
          <div className="text-sm text-gray-500 mt-1">
            {originalPrice && originalPrice > item.price && (
              <span className="line-through mr-2 text-gray-400">
                {formatPrice(convertPrice(originalPrice))}
              </span>
            )}
            <span className="font-medium text-primary">
              {formatPrice(convertPrice(item.price))}
            </span>
            {addonsPrice > 0 && (
              <span className="ml-1 text-gray-500">
                + {formatPrice(convertPrice(addonsPrice))} add-ons
              </span>
            )}
          </div>

          {/* Selected Variant Display */}
          {item.selectedVariant && (
            <div className="text-xs text-gray-600 mt-1">
              Variant: {item.selectedVariant.label}
            </div>
          )}

          {/* Quantity Selector */}
          <div className="flex items-center mt-2">
            <select 
              value={item.quantity}
              onChange={(e) => onUpdateQuantity(item._id, parseInt(e.target.value))}
              className="text-sm h-8 px-2 border border-gray-200 rounded-md bg-white focus:border-primary focus:outline-none"
            >
              {[1, 2, 3, 4, 5].map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Customizations Section */}
      {item.customizations && (
        <div className="border-t pt-3 space-y-2">
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <Wand2 className="h-3 w-3" />
            <span className="font-medium">Customizations:</span>
          </div>
          
          <div className="space-y-1.5 text-sm">
            {/* Cake Specifications & Dietary Preference */}
            {(item.customizations.cakeWeight || item.customizations.weight || item.customizations.cakeFlavor || item.customizations.flavor || item.customizations.eggless !== undefined || item.customizations.isEggless !== undefined) && (
              <div className="flex flex-wrap items-center gap-1.5 pb-1">
                {(item.customizations.eggless !== undefined || item.customizations.isEggless !== undefined) && (
                  <Badge className={cn(
                    "text-[10px] font-bold border-none px-2 py-0.5",
                    (item.customizations.eggless ?? item.customizations.isEggless)
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                  )}>
                    {(item.customizations.eggless ?? item.customizations.isEggless) ? '🍃 100% Eggless' : '🥚 Contains Egg'}
                  </Badge>
                )}
                {(item.customizations.cakeWeight || item.customizations.weight) && (
                  <Badge variant="outline" className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 border-slate-200">
                    ⚖️ {item.customizations.cakeWeight || item.customizations.weight}
                  </Badge>
                )}
                {(item.customizations.cakeFlavor || item.customizations.flavor) && (
                  <Badge variant="outline" className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 border-slate-200">
                    🍰 {item.customizations.cakeFlavor || item.customizations.flavor}
                  </Badge>
                )}
              </div>
            )}

            {item.customizations.cakeMessage && (
              <div className="text-xs text-slate-700 dark:text-slate-300 bg-amber-50/60 dark:bg-amber-950/20 p-1.5 rounded-lg border border-amber-200/50 dark:border-amber-900/30">
                <span className="font-semibold text-amber-800 dark:text-amber-300">✍️ Cake Message:</span> "{item.customizations.cakeMessage}"
              </div>
            )}

            {item.customizations.number && (
              <div className="text-gray-600">
                Number: {item.customizations.number}
              </div>
            )}
            
            {(item.customizations.greetingCard || item.customizations.messageCard || item.customizations.customMessage) && (
              <div className="text-xs text-slate-700 dark:text-slate-300 bg-rose-50/70 dark:bg-rose-950/20 p-2.5 rounded-xl border border-rose-200/60 dark:border-rose-900/40 space-y-1.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs">💌</span>
                    <span className="font-bold text-rose-800 dark:text-rose-300 text-[11px]">
                      Complimentary Greeting Card
                    </span>
                  </div>
                  <span className="text-[9px] uppercase tracking-wider font-bold text-rose-600 bg-rose-100/80 dark:bg-rose-950 px-1.5 py-0.5 rounded">
                    Keepsake Card
                  </span>
                </div>

                {/* To & From */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {item.customizations?.greetingCard?.recipient && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/90 dark:bg-slate-900 border border-rose-100 dark:border-rose-900/30 font-medium text-stone-800 dark:text-slate-200">
                      <strong className="text-rose-600 text-[9px] uppercase">To:</strong> {item.customizations.greetingCard.recipient}
                    </span>
                  )}
                  {item.customizations?.greetingCard?.sender && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/90 dark:bg-slate-900 border border-rose-100 dark:border-rose-900/30 font-medium text-stone-800 dark:text-slate-200">
                      <strong className="text-rose-600 text-[9px] uppercase">From:</strong> {item.customizations.greetingCard.sender}
                    </span>
                  )}
                </div>

                {/* Message */}
                <p className="italic text-stone-700 dark:text-slate-300 font-medium leading-relaxed text-[11px]">
                  "{item.customizations?.greetingCard?.message || item.customizations?.messageCard || item.customizations?.customMessage}"
                </p>
              </div>
            )}
            
            {item.customizations.selectedFlowers && item.customizations.selectedFlowers.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {item.customizations.selectedFlowers.map((flower, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {flower.name} (+{formatPrice(convertPrice(flower.price))})
                  </Badge>
                ))}
              </div>
            )}
            
            {item.customizations.selectedChocolates && item.customizations.selectedChocolates.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {item.customizations.selectedChocolates.map((chocolate, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {chocolate.name} (+{formatPrice(convertPrice(chocolate.price))})
                  </Badge>
                ))}
              </div>
            )}

            {/* Gift Bundle Render */}
            {item.customizations.isGiftBundle && item.customizations.giftComponents && (
              <div className="text-xs text-rose-600 bg-rose-50 border border-rose-100 rounded-lg p-2 mt-1">
                <p className="font-semibold mb-1">🎁 Included Items:</p>
                <ul className="space-y-0.5 text-gray-600 list-none pl-0">
                  {item.customizations.giftComponents.map((comp: any, idx: number) => (
                    <li key={idx} className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                      <span className="capitalize font-semibold text-rose-500">{comp.category.replace('_', ' ')}:</span>
                      <span className="truncate">{comp.name}</span>
                    </li>
                  ))}
                </ul>
                {item.customizations.customMessage && (
                  <div className="mt-1.5 pt-1 border-t border-rose-100/50">
                    <span className="font-semibold">💌 Message:</span>
                    <p className="italic text-gray-500">"{item.customizations.customMessage}"</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
