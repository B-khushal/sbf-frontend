import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Heart, Share2, Minus, Plus, ChevronLeft, ChevronRight, Star, Eye, ShoppingBag, Wand2, Gift, ClipboardList, Leaf, Info, Truck, Tag, Sparkles, AlertCircle, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useAuth } from '@/hooks/use-auth';
import { getImageUrl, getProductImageUrl } from '@/config';
import ContactModal from '@/components/ui/ContactModal';
import { InlineProductCustomizer } from '@/components/ui/InlineProductCustomizer';
import useCart from '@/hooks/use-cart';
import useWishlist from '@/hooks/use-wishlist';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import productService, { ProductData, ComboItem, ProductVideo } from '@/services/productService';
import { ProductCard } from './ProductGrid';
import ProductReviews from '@/components/ProductReviews';
import RecommendedProducts from '@/components/RecommendedProducts';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Card } from '@/components/ui/card';
import { X, MapPin, Play, Pause, Volume2, VolumeX, Maximize2, Minimize2, Sliders, Film } from 'lucide-react';
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { detectProductIntent, generateProductSeo } from '@/utils/seoGenerator';
import { normalizeCategoryKey } from '@/utils/categoryTaxonomy';
import { buildProductReviewUrl } from '@/utils/reviewUrls';
import PinCodeInput from '@/components/ui/PinCodeInput';
import ProtectedImage from './ui/ProtectedImage';
import { useValentine } from '@/contexts/ValentineContext';
import { promptLoginForAddToCart } from '@/utils/cartAuthHelper';
import { getProductEffectivePrice } from '@/utils/pricing';
import usePendingReviewStore from '@/hooks/use-pending-review';

const MotionProtectedImage = motion(ProtectedImage);


type AddonOption = {
  name: string;
  price: number;
  type: 'flower' | 'chocolate';
  image?: string;
};

type CustomizationOptions = {
  allowPhotoUpload: boolean;
  allowNumberInput: boolean;
  numberInputLabel: string;
  allowMessageCard: boolean;
  messageCardPrice: number;
  addons: {
    flowers: AddonOption[];
    chocolates: AddonOption[];
  };
  previewImage: string;
  allowVariants?: boolean;
  variants?: { name: string; price: number }[];
  variantLabel?: string;
  useSameFlowerImage?: boolean;
  flowerGroupImage?: string;
  useSameChocolateImage?: boolean;
  chocolateGroupImage?: string;
};

type CustomizationData = {
  photo?: string;
  number?: string;
  messageCard?: string;
  selectedFlowers: AddonOption[];
  selectedChocolates: AddonOption[];
};

type PriceVariant = {
  label: string;
  price: number;
  stock: number;
  discountPrice?: number;
  comparePrice?: number;
  detail?: string;
  description?: string;
  badge?: string;
};

type ProductDetailProps = {
  product: ProductData & {
    _id: string;
    countInStock: number;
  };
  onAddToCart: (item: {
    id: string;
    productId: string;
    title: string;
    price: number;
    originalPrice: number;
    image: string;
    quantity: number;
    selectedVariant?: PriceVariant;
    customizations?: CustomizationData;
  }) => void;
  onReviewSubmit: () => void;
};

const getComboMaxPrice = (product: ProductData) => {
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

const ProductDetail = ({ product, onAddToCart, onReviewSubmit }: ProductDetailProps) => {
  console.log("ProductDetail component product prop:", product);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const productCategoryName = typeof product.category === 'string'
    ? product.category
    : ((product.category as any)?.name || 'Luxury Gifting');

  const productIntent = React.useMemo(
    () =>
      detectProductIntent({
        ...product,
        name: product.title,
        category: productCategoryName,
      }),
    [product, productCategoryName]
  );

  const computedHeroImageAlt = React.useMemo(() => {
    const existingAlt = (product as any).seoSettings?.imageAlt;
    if (existingAlt) return existingAlt;
    const generated = generateProductSeo(
      { ...product, name: product.title, category: productCategoryName },
      (product as any).seoSettings
    );
    return generated.imageAlt;
  }, [product, productCategoryName]);

  const plantSpecItems = React.useMemo(() => {
    const attrs = (product as any).plantAttributes;
    if (!attrs || typeof attrs !== 'object' || Array.isArray(attrs)) return [];
    const labelMap: Record<string, string> = {
      plantSize: 'Plant Size',
      size: 'Plant Size',
      height: 'Plant Height',
      potSize: 'Pot / Planter Size',
      planterMaterial: 'Planter Material',
      potMaterial: 'Planter Material',
      planterColor: 'Planter Color',
      sunlight: 'Sunlight',
      lightRequirement: 'Light Requirement',
      watering: 'Watering',
      wateringFrequency: 'Watering Frequency',
      placement: 'Placement',
      indoorOutdoor: 'Suitability',
      careLevel: 'Care Level',
      airPurifying: 'Air Purifying',
      petFriendly: 'Pet Friendly',
    };
    return Object.entries(attrs)
      .filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== '' && value !== false)
      .map(([key, value]) => ({
        label: labelMap[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
        value: value === true ? 'Yes' : String(value),
      }));
  }, [product]);

  const categoryBreadcrumbPath = productIntent.isPlant
    ? '/shop/plants'
    : `/shop/${normalizeCategoryKey(productCategoryName) || 'flowers'}`;

  // Combine images and videos into a single gallery array
  const galleryItems = React.useMemo(() => {
    const items: Array<
      | { type: 'image'; url: string; index: number }
      | { type: 'video'; video: ProductVideo; index: number }
    > = [];

    // 1. Add all images
    const rawImages = (product.images && product.images.length > 0)
      ? product.images
      : ((product as any).image ? [(product as any).image] : ((product as any).details?.images || []));

    if (rawImages && rawImages.length > 0) {
      rawImages.forEach((img: string, idx: number) => {
        if (img && typeof img === 'string') {
          items.push({
            type: 'image',
            url: img,
            index: idx
          });
        }
      });
    }

    // 2. Add all videos (sorted by order, featured videos first)
    const sortedVideos = product.videos ? [...product.videos] : [];
    sortedVideos.sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      return (a.order || 0) - (b.order || 0);
    });

    sortedVideos.forEach((vid, idx) => {
      items.push({
        type: 'video',
        video: vid,
        index: (product.images?.length || 0) + idx
      });
    });

    return items;
  }, [product.images, product.videos]);

  // Video Player state variables
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [videoCurrentTime, setVideoCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState(1);
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  // Video Thumbnail Generator (to get poster image)
  const getVideoPosterUrl = (videoUrl: string): string => {
    if (!videoUrl) return '';
    if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
      const ytId = videoUrl.split('/embed/')[1] || videoUrl.split('v=')[1];
      if (ytId) return `https://img.youtube.com/vi/${ytId.split('?')[0]}/hqdefault.jpg`;
    }
    if (videoUrl.includes('cloudinary.com')) {
      const lastSlashIdx = videoUrl.lastIndexOf('.');
      if (lastSlashIdx !== -1) {
        const base = videoUrl.substring(0, lastSlashIdx);
        return base.replace('/video/upload/', '/video/upload/w_800,h_600,c_fill,so_1/') + '.jpg';
      }
    }
    return '';
  };

  // Auto-play the video when selected
  useEffect(() => {
    const activeItem = galleryItems[selectedImage];
    if (activeItem?.type === 'video') {
      setTimeout(() => {
        const videoEl = videoRef.current;
        if (videoEl) {
          videoEl.muted = isVideoMuted;
          videoEl.play()
            .then(() => {
              setIsVideoPlaying(true);
            })
            .catch(err => {
              console.log('Video autoplay prevented or failed:', err);
              setIsVideoPlaying(false);
            });
        }
      }, 100);
    } else {
      setIsVideoPlaying(false);
    }
  }, [selectedImage, galleryItems, isVideoMuted]);

  // Video Handlers
  const handlePlayPause = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (isVideoPlaying) {
      videoEl.pause();
      setIsVideoPlaying(false);
    } else {
      videoEl.play()
        .then(() => setIsVideoPlaying(true))
        .catch(err => console.error(err));
    }
  };

  const handleMuteUnmute = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.muted = !videoEl.muted;
    setIsVideoMuted(videoEl.muted);
  };

  const handleVideoTimeUpdate = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    setVideoCurrentTime(videoEl.currentTime);
  };

  const handleVideoLoadedMetadata = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    setVideoDuration(videoEl.duration);
  };

  const handleVideoSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const seekTime = parseFloat(e.target.value);
    videoEl.currentTime = seekTime;
    setVideoCurrentTime(seekTime);
  };

  const handlePlaybackRateChange = (rate: number) => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.playbackRate = rate;
    setVideoPlaybackRate(rate);
    setShowSpeedMenu(false);
  };

  const handleToggleFullscreen = () => {
    const container = videoContainerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen()
        .then(() => setIsVideoFullscreen(true))
        .catch(err => console.error('Error enabling fullscreen:', err));
    } else {
      document.exitFullscreen()
        .then(() => setIsVideoFullscreen(false))
        .catch(err => console.error('Error exiting fullscreen:', err));
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsVideoFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Format time (seconds to M:SS)
  const formatVideoTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const [selectedVariant, setSelectedVariant] = useState<PriceVariant | null>(
    product.hasPriceVariants && product.priceVariants?.length ? product.priceVariants[0] : null
  );

  useEffect(() => {
    setSelectedVariant(
      product.hasPriceVariants && product.priceVariants?.length ? product.priceVariants[0] : null
    );
    setQuantity(1);
    setSelectedImage(0);
    setPersonalizationText('');
    setCustomizations(undefined);
    setSelectedVariants([]);
  }, [product._id, product.hasPriceVariants, product.priceVariants]);
  const { toast } = useToast();
  const { formatPrice, convertPrice } = useCurrency();
  const { user } = useAuth();
  const { isValentineEnabled } = useValentine();
  const { addToCart } = useCart();
  const { addItem: addToWishlist, removeItem: removeFromWishlist, items: wishlistItems } = useWishlist();
  const currentProductId = String(product._id || product.id || '');
  const isInWishlist = wishlistItems?.some(i => String(i.id) === currentProductId || String((i as any).productId) === currentProductId);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isCustomizerExpanded, setIsCustomizerExpanded] = useState(false);
  const [customizations, setCustomizations] = useState<CustomizationData | undefined>();
  const [selectedVariants, setSelectedVariants] = useState<string[]>([]);
  const [personalizationText, setPersonalizationText] = useState('');

  const validatePersonalizedText = (text: string) => {
    if (!product.personalizationEnabled) return { valid: true, error: "" };
    
    let transformed = text;
    const transform = product.textTransform || 'original';
    if (transform === 'uppercase') transformed = text.toUpperCase();
    else if (transform === 'lowercase') transformed = text.toLowerCase();
    else if (transform === 'titlecase') transformed = text.replace(/\b\w/g, c => c.toUpperCase());
    
    const allowed = product.allowedCharacters || {
      alphabets: true,
      numbers: false,
      spaces: true,
      hyphen: false,
      ampersand: false,
      period: false,
      emoji: false
    };

    const trimmedLength = transformed.trim().length;
    
    if (product.personalizationRequired && trimmedLength === 0) {
      return { valid: false, error: `${product.fieldLabel || 'Custom text'} is required.` };
    }
    
    if (trimmedLength > 0 && trimmedLength < (product.minCharacters || 1)) {
      return { valid: false, error: `Minimum ${product.minCharacters || 1} characters required.` };
    }
    
    if (trimmedLength > (product.maxCharacters || 10)) {
      return { valid: false, error: `Maximum ${product.maxCharacters || 10} characters allowed.` };
    }

    const emojiRegex = /[\uD800-\uDBFF][\uDC00-\uDFFF]|\u2600-\u27BF|[\uE000-\uF8FF]|\u2010-\u201f|[\u2000-\u3300]/;

    for (let i = 0; i < transformed.length; i++) {
      const char = transformed[i];
      
      if (char === ' ') {
        if (!allowed.spaces) return { valid: false, error: "Spaces are not allowed." };
        continue;
      }
      
      if (char === '-') {
        if (!allowed.hyphen) return { valid: false, error: "Hyphens are not allowed." };
        continue;
      }
      
      if (char === '&') {
        if (!allowed.ampersand) return { valid: false, error: "Ampersands (&) are not allowed." };
        continue;
      }
      
      if (char === '.') {
        if (!allowed.period) return { valid: false, error: "Periods (.) are not allowed." };
        continue;
      }
      
      if (char >= '0' && char <= '9') {
        if (!allowed.numbers) return { valid: false, error: "Numbers are not allowed." };
        continue;
      }

      const isEmoji = emojiRegex.test(char) || (i + 1 < transformed.length && emojiRegex.test(transformed.substring(i, i + 2)));
      if (isEmoji) {
        if (!allowed.emoji) return { valid: false, error: "Emojis are not allowed." };
        if (emojiRegex.test(char)) continue;
        i++; 
        continue;
      }

      const isLetter = (char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z');
      if (isLetter) {
        if (!allowed.alphabets) return { valid: false, error: "Alphabets are not allowed." };
        continue;
      }

      return { valid: false, error: `Character "${char}" is not allowed.` };
    }

    return { valid: true, error: "" };
  };

  const personalizationCost = React.useMemo(() => {
    if (!product.personalizationEnabled || !personalizationText.trim()) return 0;
    const charCount = personalizationText.trim().length;
    const extraChars = Math.max(0, charCount - (product.baseIncludedCharacters || 0));
    const extraPrice = extraChars * (product.pricePerCharacter || 0);
    return Math.min(product.maxExtraPrice || Infinity, extraPrice);
  }, [personalizationText, product]);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Pincode Availability Section States
  const [pincodeCheckVal, setPincodeCheckVal] = useState('');
  const [isPincodeExpanded, setIsPincodeExpanded] = useState(false);
  const [pincodeLocation, setPincodeLocation] = useState<any>(null);
  const [pincodeMessage, setPincodeMessage] = useState('');
  const [isPincodeValid, setIsPincodeValid] = useState(false);

  const productInfoRef = useRef<HTMLDivElement>(null);

  // Sync pincode selection with localStorage / sessionStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('sbf_delivery_location');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPincodeLocation(parsed);
        setPincodeCheckVal(parsed.code);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Handle location update from external events (e.g. navbar change)
  useEffect(() => {
    const handleLocationUpdate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setPincodeLocation(customEvent.detail);
        setPincodeCheckVal(customEvent.detail.code);
      }
    };
    window.addEventListener('sbf-location-updated', handleLocationUpdate);
    return () => window.removeEventListener('sbf-location-updated', handleLocationUpdate);
  }, []);

  const handleTogglePincode = () => {
    const nextState = !isPincodeExpanded;
    setIsPincodeExpanded(nextState);

    if (nextState) {
      // Smooth scroll to the top of the product info section
      setTimeout(() => {
        const yOffset = -90; // account for sticky header height
        const element = productInfoRef.current;
        if (element) {
          const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 150);
    }
  };

  // Redesign Luxury Interaction States
  const [isMobile, setIsMobile] = useState(false);
  const [defaultExpanded, setDefaultExpanded] = useState<string[]>([]);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [showLens, setShowLens] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleResize = () => {
        const mobileCheck = window.innerWidth < 1024;
        setIsMobile(mobileCheck);

        // Expand accordions by default on desktop
        if (!mobileCheck) {
          setDefaultExpanded(["details", "description", "combo", "care", "delivery", "faqs"]);
        } else {
          setDefaultExpanded(["details"]);
        }
      };

      handleResize();
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

  // Lock body scroll and listen for Escape key when lightbox is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      }
    };

    if (isLightboxOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLightboxOpen]);


  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { currentTarget, clientX, clientY } = e;
    const rect = currentTarget.getBoundingClientRect();

    // Parallax mouse position
    const px = (clientX - rect.left) / rect.width - 0.5;
    const py = (clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x: px, y: py });

    // Lens zoom mouse position
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    setZoomPos({ x: lx, y: ly });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isLightboxOpen) {
        if (e.key === 'ArrowLeft') {
          prevImage();
        } else if (e.key === 'ArrowRight') {
          nextImage();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, selectedImage, product.images]);


  // Scroll handler to toggle sticky bottom checkout bar
  useEffect(() => {
    const handleScroll = () => {
      const ctaSection = document.getElementById('main-cta-section');
      if (ctaSection) {
        const rect = ctaSection.getBoundingClientRect();
        setShowStickyBar(rect.bottom < 0);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Reset image loading status when selected image changes
  useEffect(() => {
    setIsImageLoading(true);
  }, [selectedImage]);

  // Check for customize parameter and expand inline customizer if present
  useEffect(() => {
    const shouldCustomize = searchParams.get('customize') === 'true';
    if (shouldCustomize && product.isCustomizable) {
      // Small delay to ensure the page is fully loaded
      setTimeout(() => {
        setIsCustomizerExpanded(true);
        document.getElementById('customize-section')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }, 500);
    }
  }, [searchParams, product.isCustomizable]);

  const handleVariantChange = (itemIdx: number, variantName: string) => {
    setSelectedVariants(prev => {
      const updated = [...prev];
      updated[itemIdx] = variantName;
      return updated;
    });
  };
  const comboTotalPrice = React.useMemo(() => {
    if (product.category !== 'combos' || !product.comboItems) return product.price;
    let total = product.price;
    product.comboItems.forEach((item, idx) => {
      const variant = item.customizationOptions && item.customizationOptions.allowVariants && item.customizationOptions.variants
        ? item.customizationOptions.variants.find(v => v.name === selectedVariants[idx])
        : null;
      total += variant ? variant.price : item.price;
    });
    return total;
  }, [product, selectedVariants]);

  // Debug log to check properties
  console.log(`Product Detail ${product.title}:`, {
    isNewArrival: product.isNewArrival,
    isFeatured: product.isFeatured,
    discount: product.discount
  });

  // Calculate prices in base currency (INR)
  const originalPrice = product.price;

  const isOutOfStock = Boolean(
    (product as any).isOutOfStock === true ||
    (product as any).isAvailable === false ||
    (typeof (product as any).stock === 'number' && (product as any).stock <= 0) ||
    (typeof (product as any).countInStock === 'number' && (product as any).countInStock <= 0)
  );

  const currentPrice = React.useMemo(() => {
    if (product.hasPriceVariants && selectedVariant) {
      return selectedVariant.price;
    }
    return product.price;
  }, [product.hasPriceVariants, selectedVariant, product.price]);
  const discountedPrice = React.useMemo(() => {
    return getProductEffectivePrice(product, selectedVariant?.price, selectedVariant);
  }, [product, selectedVariant]);

  // Handle image URL using utility function with optimization for product detail view
  const currentGalleryItem = galleryItems[selectedImage];
  const imageUrl = currentGalleryItem?.type === 'image'
    ? getProductImageUrl(currentGalleryItem.url, 800, false)
    : (currentGalleryItem ? getVideoPosterUrl(currentGalleryItem?.video?.url || '') : getProductImageUrl(undefined, 800, false));

  // Image Navigation
  const prevImage = () => {
    setSelectedImage((prev) => (prev === 0 ? galleryItems.length - 1 : prev - 1));
  };

  const nextImage = () => {
    setSelectedImage((prev) => (prev === galleryItems.length - 1 ? 0 : prev + 1));
  };

  const incrementQuantity = () => {
    if (quantity >= 5) {
      toast({
        title: "Quantity Limit Reached",
        description: "Maximum 5 items allowed per product. Contact us for bulk orders.",
        type: "warning",
        duration: 4000,
      });
      return;
    }
    setQuantity((prev) => prev + 1);
  };

  const decrementQuantity = () => quantity > 1 && setQuantity((prev) => prev - 1);

  const handleCustomize = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();

    if (product.hasPriceVariants && !selectedVariant) {
      toast({
        title: "Please select a variant",
        description: "You need to select a size/quantity variant before customizing",
        type: "warning",
      });
      return;
    }

    setIsCustomizerExpanded(true);
    setTimeout(() => {
      document.getElementById('customize-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  };

  const handleVariantSelect = (variant: PriceVariant) => {
    setSelectedVariant(variant);
  };

  const handleAddToCart = async () => {
    try {
      if (isOutOfStock) {
        toast({
          title: "Product Out of Stock",
          description: "This arrangement is currently out of stock",
          type: "warning",
        });
        return;
      }

      if (product.hasPriceVariants && !selectedVariant) {
        toast({
          title: "Please select a variant",
          description: "You need to select a size/quantity variant before adding to cart",
          type: "warning",
        });
        return;
      }

      // Check stock
      const variantStock = selectedVariant?.stock ?? product.countInStock;
      if (variantStock < quantity) {
        toast({
          title: "Not enough stock",
          description: "The selected quantity is not available",
          type: "error",
        });
        return;
      }

      if (product.personalizationEnabled) {
        const valResult = validatePersonalizedText(personalizationText);
        if (!valResult.valid) {
          toast({
            title: "Personalization Error",
            description: valResult.error || "Please enter valid personalization text.",
            type: "warning",
          });
          return;
        }
      }

      const customizationsObj = {
        ...customizations,
        personalization: product.personalizationEnabled ? {
          type: product.personalizationType || 'name',
          label: product.fieldLabel || 'Recipient Name',
          value: (() => {
            const transform = product.textTransform || 'original';
            let txt = personalizationText.trim();
            if (transform === 'uppercase') return txt.toUpperCase();
            if (transform === 'lowercase') return txt.toLowerCase();
            if (transform === 'titlecase') return txt.replace(/\b\w/g, c => c.toUpperCase());
            return txt;
          })(),
          characterCount: personalizationText.trim().length
        } : undefined
      };

      const cartItem = {
        _id: product._id,
        id: `${product._id}${selectedVariant ? `-${selectedVariant.label}` : ''}`,
        productId: product._id,
        title: product.title,
        price: displayDiscountedPrice,
        originalPrice: displayPrice,
        image: product.images[0],
        images: product.images,
        quantity,
        selectedVariant,
        customizations: customizationsObj,
      };

      await onAddToCart(cartItem);

      if (useCart.getState().showMixedCartModal || usePendingReviewStore.getState().hasPendingReview) {
        return;
      }
    } catch (error: any) {
      console.error('Error adding to cart:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to add product to cart",
        type: "error",
      });
    }
  };

  const handleAddToWishlist = async () => {
    try {
      const prodId = String(product._id || product.id || '');
      const prodTitle = product.title || product.name || '';
      const rawPrice = product.price ?? product.costPrice ?? 0;
      const prodPrice = typeof rawPrice === 'number' ? rawPrice : parseFloat(rawPrice || '0');

      if (!prodId || !prodTitle) {
        toast({
          title: "Invalid product data",
          description: "Cannot update wishlist for this product",
          type: "error",
          duration: 3000,
        });
        return;
      }

      // Use utility function for consistent image URL construction
      const imageUrl = getImageUrl(product.images?.[0], { bustCache: true });

      // Create wishlist item with proper ID
      const wishlistItem = {
        id: prodId,
        title: prodTitle,
        image: imageUrl,
        price: prodPrice
      };

      const isCurrentlyInWishlist = wishlistItems?.some(
        i => String(i.id) === prodId || String((i as any).productId) === prodId
      );

      if (isCurrentlyInWishlist) {
        await removeFromWishlist(prodId);
      } else {
        await addToWishlist(wishlistItem);
      }
    } catch (error) {
      console.error("Error updating wishlist:", error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to update wishlist';

      toast({
        title: "Error",
        description: errorMessage,
        type: "error",
        duration: 3000,
      });
    }
  };

  const handleShare = async () => {
    const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
    const isRenderOrLocal = !currentOrigin || currentOrigin.includes('onrender.com') || currentOrigin.includes('localhost') || currentOrigin.includes('127.0.0.1');
    const targetBase = isRenderOrLocal ? 'https://sbflorist.in' : currentOrigin;
    const shareUrl = `${targetBase}/product/${(product as any).slug || product._id || product.id || ''}`;

    const shareData = {
      title: `${product.title} - SBF Florist`,
      text: `Check out this beautiful ${product.title} from SBF Florist! ${formatPrice(convertPrice(discountedPrice))}`,
      url: shareUrl,
    };

    try {
      // Check if Web Share API is supported
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
        toast({
          title: "Shared successfully",
          description: "Product shared successfully!",
          type: "success",
          duration: 3000,
        });
      } else {
        // Fallback: Copy to clipboard
        await navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareUrl}`);
        toast({
          title: "Link copied",
          description: "Product link copied to clipboard!",
          type: "success",
          duration: 3000,
        });
      }
    } catch (error) {
      console.error("Error sharing:", error);
      // Final fallback: Copy URL only
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast({
          title: "Link copied",
          description: "Product link copied to clipboard!",
          duration: 3000,
        });
      } catch (clipboardError) {
        console.error("Error copying to clipboard:", clipboardError);
        toast({
          title: "Error",
          description: "Failed to share or copy link",
          type: "error",
          duration: 3000,
        });
      }
    }
  };

  // Update price display based on selected variant + personalization cost
  const baseProductPrice = Number((product.hasPriceVariants && selectedVariant) ? selectedVariant.price : product.price) || 0;
  const baseDiscountedPrice = React.useMemo(() => {
    return getProductEffectivePrice(product, selectedVariant?.price, selectedVariant);
  }, [product, selectedVariant]);

  const displayPrice = Number(baseProductPrice) + Number(personalizationCost || 0);
  const displayDiscountedPrice = Number(baseDiscountedPrice) + Number(personalizationCost || 0);

  // Price Variants Section
  const renderVariantSelection = () => {
    if (!product.hasPriceVariants || !product.priceVariants?.length) return null;

    return (
      <div className="mt-7 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base">🌸</span>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Select Size & Quantity
            </h3>
          </div>
          {selectedVariant && (
            <span className="text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-0.5 rounded-full border border-rose-200/80 dark:border-rose-900/40">
              {selectedVariant.label}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <AnimatePresence>
            {product.priceVariants.map((variant, index) => {
              const isSelected = selectedVariant?.label === variant.label;
              const effP = getProductEffectivePrice(product, variant.price, variant);
              const hasVarDisc = effP > 0 && variant.price > effP;
              const savingsAmount = hasVarDisc ? variant.price - effP : 0;

              // Extract smart detail fallback if detail field wasn't set explicitly
              let displayDetail = variant.detail || variant.description || '';
              if (!displayDetail) {
                const labelLower = (variant.label || '').toLowerCase();
                const titleLower = String(product.title || '').toLowerCase();
                if (titleLower.includes('orchid')) {
                  displayDetail = labelLower.includes('deluxe') ? '8 Orchids' : '6 Orchids';
                } else if (titleLower.includes('rose')) {
                  displayDetail = labelLower.includes('deluxe') ? '15 Red Roses & Fillers' : '10 Fresh Roses';
                } else if (titleLower.includes('lily') || titleLower.includes('lilies')) {
                  displayDetail = labelLower.includes('deluxe') ? '5 Asiatic Lilies' : '3 Asiatic Lilies';
                } else if (labelLower.includes('deluxe')) {
                  displayDetail = 'Extra Stems & Lush Fillers';
                } else if (labelLower.includes('standard')) {
                  displayDetail = 'Standard Fresh Bouquet';
                }
              }

              const isDeluxe = (variant.label || '').toLowerCase().includes('deluxe') || index === 1;

              return (
                <motion.div
                  key={variant.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  whileHover={variant.stock > 0 ? { y: -2 } : {}}
                  className="h-full"
                >
                  <div
                    className={cn(
                      "relative h-full flex flex-col justify-between rounded-2xl p-4 cursor-pointer transition-all duration-200 select-none overflow-hidden",
                      isSelected
                        ? "border-2 border-rose-500 bg-gradient-to-br from-rose-50/80 via-white to-pink-50/50 dark:from-rose-950/40 dark:via-slate-900/60 dark:to-pink-950/20 shadow-md shadow-rose-500/10 ring-2 ring-rose-400/20"
                        : "border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/70 hover:border-rose-300 dark:hover:border-slate-700 hover:shadow-xs",
                      variant.stock === 0 && "opacity-50 cursor-not-allowed bg-slate-50 dark:bg-slate-900/30"
                    )}
                    onClick={() => variant.stock > 0 && setSelectedVariant(variant)}
                  >
                    {/* Top Row: Title, Badge & Radio Check */}
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-slate-900 dark:text-slate-100 text-sm tracking-tight">
                              {variant.label}
                            </span>
                            {(variant.badge || isDeluxe) && (
                              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-rose-500 text-white px-2 py-0.5 rounded-full shadow-xs">
                                {variant.badge || "Deluxe Bloom"}
                              </span>
                            )}
                          </div>

                          {/* Subtitle / Detail (e.g. 6 Orchids, 8 Orchids) */}
                          {displayDetail && (
                            <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-1 pt-0.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0"></span>
                              <span>{displayDetail}</span>
                            </p>
                          )}
                        </div>

                        {/* Selected Indicator Checkmark */}
                        <div className={cn(
                          "w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all",
                          isSelected
                            ? "bg-rose-600 text-white shadow-xs scale-105"
                            : "border border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800"
                        )}>
                          {isSelected ? (
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Row: Price, Strikethrough & Savings Tag */}
                    <div className="mt-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-lg font-black text-slate-900 dark:text-white tabular-nums tracking-tight font-sans">
                          {formatPrice(convertPrice(effP))}
                        </span>
                        {hasVarDisc && (
                          <span className="text-xs text-slate-400 line-through tabular-nums font-medium">
                            {formatPrice(convertPrice(variant.price))}
                          </span>
                        )}
                      </div>

                      {hasVarDisc && (
                        <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800 tabular-nums shrink-0">
                          Save {formatPrice(convertPrice(savingsAmount))}
                        </span>
                      )}
                    </div>

                    {/* Low Stock Callout */}
                    {variant.stock > 0 && variant.stock <= 5 && (
                      <div className="mt-2 text-[10px] font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                        <span>⚡ Only {variant.stock} left</span>
                      </div>
                    )}
                    {variant.stock === 0 && (
                      <div className="mt-2 text-[10px] font-bold text-red-600 flex items-center gap-1">
                        <span>Out of stock</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Variant Selection Notice */}
        {!selectedVariant && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="text-xs font-semibold text-amber-800 flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-amber-600" />
              Please select a bouquet size to continue
            </p>
          </div>
        )}
      </div>
    );
  };

  // Emit VideoObject JSON-LD only when videos exist (Product JSON-LD is owned by ProductPage SEOHead)
  const videoSchemaMarkup = React.useMemo(() => {
    const rawVideos = Array.isArray(product.videos) ? product.videos : [];
    if (rawVideos.length === 0) return null;

    const videosSchema = rawVideos.map((vid) => {
      const durationSec = vid.duration || 30;
      const m = Math.floor(durationSec / 60);
      const s = durationSec % 60;
      const isoDuration = `PT${m}M${s}S`;

      return {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        "name": vid.title || product.title,
        "description": vid.description || product.description || `Watch our handcrafted arrangement ${product.title} in motion.`,
        "thumbnailUrl": vid.thumbnailUrl || (product.images && getImageUrl(product.images[0])) || "https://sbflorist.in/images/og-preview.jpg",
        "uploadDate": product.createdAt || new Date().toISOString(),
        "duration": isoDuration,
        "contentUrl": vid.url,
        "embedUrl": vid.source === "youtube" || vid.source === "vimeo" ? vid.url : undefined,
      };
    });

    return JSON.stringify(videosSchema.length === 1 ? videosSchema[0] : videosSchema);
  }, [product]);

  return (
    <section className="pt-12 sm:pt-16 pb-24 px-4 sm:px-6 md:px-8 bg-gradient-to-b from-[#FAF9F6] via-[#F5EFE6]/30 to-[#FAF8F5] dark:from-[#141517] dark:via-[#1B1C1F] dark:to-[#141517] relative overflow-visible lg:overflow-visible">
      {/* Dynamic SEO Video Schema Markup (only when product has videos) */}
      {videoSchemaMarkup && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: videoSchemaMarkup }}
        />
      )}

      {/* Elegant low-opacity radial ambient glow behind main sections */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        {/* Soft pink top-right glow */}
        <div className="absolute -top-40 right-[10%] w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.035)_0%,transparent_70%)] blur-[80px]" />
        {/* Soft champagne/warm center glow */}
        <div className="absolute top-[20%] left-[5%] w-[800px] h-[800px] rounded-full bg-[radial-gradient(circle_at_center,rgba(245,239,230,0.3)_0%,transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.012)_0%,transparent_70%)] blur-[100px]" />
        {/* Soft blue-green middle-left glow */}
        <div className="absolute top-[45%] -left-[10%] w-[700px] h-[700px] rounded-full bg-[radial-gradient(circle_at_center,rgba(14,165,233,0.02)_0%,rgba(34,197,94,0.015)_50%,transparent_70%)] blur-[90px]" />
        {/* Soft pink/rose bottom-right glow */}
        <div className="absolute bottom-[10%] right-[-10%] w-[800px] h-[800px] rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.025)_0%,transparent_70%)] blur-[100px]" />
      </div>

      <div className="w-full max-w-[1440px] 2xl:max-w-9xl 3xl:max-w-11xl 4xl:max-w-qhd mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 pb-32 md:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-[560px_minmax(0,1fr)] 2xl:grid-cols-[640px_minmax(0,1fr)] 3xl:grid-cols-[720px_minmax(0,1fr)] lg:gap-[72px] 2xl:gap-20 gap-8 items-start relative">

          {/* LEFT SIDE: Immersive Sticky Product Gallery */}
          <div className="lg:sticky lg:top-[120px] lg:self-start w-full relative">

            <div className="flex flex-col md:flex-row gap-6 lg:w-full">

              {/* 1. Vertical Thumbnail Strip (Desktop) */}
              {galleryItems.length > 1 && (
                <div className="hidden md:flex md:flex-col gap-3 w-20 max-h-[520px] overflow-y-auto no-scrollbar pr-1 py-1 flex-shrink-0">
                  {galleryItems.map((item, index) => {
                    const isVideo = item.type === 'video';
                    const thumbUrl = isVideo 
                      ? (item.video.thumbnailUrl || getVideoPosterUrl(item.video.url) || '/images/placeholder.svg')
                      : getImageUrl(item.url, { bustCache: false });

                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={cn(
                          "aspect-[4/5] w-full relative overflow-hidden rounded-xl bg-white dark:bg-slate-950 border transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm",
                          selectedImage === index
                            ? "border-slate-800 dark:border-slate-100 shadow-[0_0_15px_rgba(0,0,0,0.06)] ring-2 ring-slate-800/10 dark:ring-slate-100/20 scale-102"
                            : "border-slate-200/60 opacity-60 hover:opacity-100"
                        )}
                      >
                        <ProtectedImage
                          src={thumbUrl}
                          alt={`${product.title} thumbnail ${index + 1}`}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        
                        {isVideo && (
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center transition-opacity hover:bg-black/25">
                            <div className="p-1 rounded-full bg-white/25 backdrop-blur-sm border border-white/20">
                              <Play size={14} className="text-white fill-current ml-0.5" />
                            </div>
                            <span className="absolute bottom-1 right-1 bg-black/75 px-1 py-0.5 rounded text-[8px] font-mono text-white">
                              {item.video.duration ? `${Math.floor(item.video.duration / 60)}:${String(item.video.duration % 60).padStart(2, '0')}` : '0:30'}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 2. Main Large Cinematic Image / Video Viewer */}
              <div className="relative flex-1">
                <div className="relative w-full">
                  <div
                    ref={containerRef}
                    className={cn(
                      "relative w-full group rounded-[28px] bg-white/40 dark:bg-white/[0.02] border border-slate-200/30 dark:border-slate-800/40 shadow-[0_24px_60px_rgba(0,0,0,0.03)] overflow-hidden aspect-[4/5] lg:max-w-[calc((100vh-160px)*4/5)] lg:max-h-[calc(100vh-160px)] mx-auto flex items-center justify-center p-0 backdrop-blur-md",
                      ""
                    )}
                  >
                    {/* Soft ambient background glow inside container for premium look */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(236,72,153,0.04)_0%,rgba(14,165,233,0.03)_50%,transparent_100%)] pointer-events-none" />

                    {/* Floating Out of Stock Luxury Badge */}
                    {isOutOfStock && (
                      <div className="absolute top-4 left-4 z-20 backdrop-blur-md bg-stone-900/85 text-white border border-white/20 px-3.5 py-1.5 rounded-full flex items-center gap-2 shadow-xl pointer-events-none">
                        <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                        <span className="text-[11px] sm:text-xs font-bold tracking-widest uppercase text-stone-100">
                          Out of Stock
                        </span>
                      </div>
                    )}

                    <div
                      className={cn(
                        "relative w-full h-full flex items-center justify-center",
                        currentGalleryItem?.type === 'image' ? 'cursor-zoom-in' : ''
                      )}
                      onMouseMove={currentGalleryItem?.type === 'image' ? handleMouseMove : undefined}
                      onMouseEnter={currentGalleryItem?.type === 'image' ? () => {
                        setIsHovered(true);
                        setShowLens(true);
                      } : undefined}
                      onMouseLeave={currentGalleryItem?.type === 'image' ? () => {
                        setIsHovered(false);
                        setShowLens(false);
                        setMousePos({ x: 0, y: 0 });
                      } : undefined}
                      onClick={currentGalleryItem?.type === 'image' ? () => setIsLightboxOpen(true) : undefined}
                    >
                      {/* Image/Video Loading Skeleton */}
                      {isImageLoading && currentGalleryItem?.type === 'image' && (
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-100 via-slate-200 to-slate-100 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800 animate-pulse flex items-center justify-center">
                          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      )}

                      {/* Main Media Dispatcher */}
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={selectedImage}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.35 }}
                          className="w-full h-full flex items-center justify-center"
                        >
                          {currentGalleryItem?.type === 'image' ? (
                            <MotionProtectedImage
                              src={imageUrl}
                              alt={computedHeroImageAlt}
                              width={800}
                              height={1000}
                              loading="eager"
                              fetchPriority="high"
                              onLoad={() => setIsImageLoading(false)}
                              className={cn(
                                "w-full h-full object-cover rounded-[28px] transition-transform duration-700 ease-out",
                                isOutOfStock && "grayscale-[20%] opacity-90"
                              )}
                              style={{
                                transform: isHovered && !isMobile
                                  ? `scale(1.08) translate(${mousePos.x * 12}px, ${mousePos.y * 12}px)`
                                  : 'scale(1) translate(0px, 0px)',
                                transition: isHovered ? 'transform 0.05s ease-out' : 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)'
                              }}
                            />
                          ) : currentGalleryItem?.type === 'video' ? (
                            /* Premium Video Player */
                            <div className="relative w-full h-full bg-slate-950 flex items-center justify-center rounded-[28px] overflow-hidden group/video-container">
                              {currentGalleryItem.video.source === 'youtube' ? (
                                <iframe
                                  src={`${currentGalleryItem.video.url}?autoplay=1&mute=1&controls=1&rel=0&modestbranding=1&enablejsapi=1`}
                                  title={currentGalleryItem.video.title || 'Product YouTube Showcase'}
                                  className="w-full h-full rounded-[28px] border-0 pointer-events-auto"
                                  allow="autoplay; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                />
                              ) : currentGalleryItem.video.source === 'vimeo' ? (
                                <iframe
                                  src={`${currentGalleryItem.video.url}?autoplay=1&muted=1&controls=1&loop=1`}
                                  title={currentGalleryItem.video.title || 'Product Vimeo Showcase'}
                                  className="w-full h-full rounded-[28px] border-0 pointer-events-auto"
                                  allow="autoplay; fullscreen; picture-in-picture"
                                  allowFullScreen
                                />
                              ) : (
                                /* Custom styled HTML5 player for uploads / MP4 links */
                                <div ref={videoContainerRef} className="relative w-full h-full flex items-center justify-center bg-black group/player">
                                  <video
                                    ref={videoRef}
                                    src={currentGalleryItem.video.url}
                                    className="w-full h-full object-contain cursor-pointer pointer-events-auto"
                                    loop
                                    playsInline
                                    muted={isVideoMuted}
                                    onTimeUpdate={handleVideoTimeUpdate}
                                    onLoadedMetadata={handleVideoLoadedMetadata}
                                    onClick={handlePlayPause}
                                    poster={getVideoPosterUrl(currentGalleryItem.video.url)}
                                  />
                                  
                                  {/* Glassmorphic Dark Overlay for Controls */}
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35 opacity-0 group-hover/player:opacity-100 transition-opacity duration-300 pointer-events-none z-10" />

                                  {/* Top HUD */}
                                  <div className="absolute top-4 inset-x-4 flex justify-between items-center opacity-0 group-hover/player:opacity-100 transition-opacity duration-300 z-20">
                                    <span className="text-[10px] tracking-wider uppercase font-semibold text-white/95 backdrop-blur-md bg-black/40 border border-white/10 px-3 py-1.5 rounded-full">
                                      {currentGalleryItem.video.title || 'Product Video'}
                                    </span>
                                    
                                    <button
                                      onClick={handleToggleFullscreen}
                                      className="p-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white hover:bg-black/60 hover:scale-105 active:scale-95 transition-all pointer-events-auto"
                                      title="Toggle Fullscreen"
                                    >
                                      {isVideoFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                                    </button>
                                  </div>

                                  {/* Giant Center Play HUD */}
                                  {!isVideoPlaying && (
                                    <div onClick={handlePlayPause} className="absolute inset-0 flex items-center justify-center z-15 cursor-pointer pointer-events-auto">
                                      <div className="p-4 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white transform scale-95 hover:scale-100 transition-all duration-500 shadow-2xl hover:bg-white/25">
                                        <Play className="h-8 w-8 fill-white ml-0.5" />
                                      </div>
                                    </div>
                                  )}

                                  {/* Bottom controls panel */}
                                  <div className="absolute bottom-4 inset-x-4 flex flex-col gap-2 opacity-0 group-hover/player:opacity-100 transition-opacity duration-300 z-20 pointer-events-auto">
                                    
                                    {/* Progress track */}
                                    <input
                                      type="range"
                                      min="0"
                                      max={videoDuration || 100}
                                      value={videoCurrentTime}
                                      onChange={handleVideoSeek}
                                      className="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-pink-500"
                                    />

                                    {/* HUD buttons row */}
                                    <div className="flex items-center justify-between backdrop-blur-md bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl text-white text-xs">
                                      <div className="flex items-center gap-3">
                                        <button onClick={handlePlayPause} className="hover:text-pink-400 transition-colors">
                                          {isVideoPlaying ? <Pause size={16} /> : <Play size={16} className="fill-current" />}
                                        </button>
                                        <span className="text-[10px] font-mono text-slate-350">
                                          {formatVideoTime(videoCurrentTime)} / {formatVideoTime(videoDuration)}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-3">
                                        {/* Speed */}
                                        <div className="relative">
                                          <button
                                            onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                                            className="text-[9px] font-bold border border-white/20 hover:border-white/40 px-1.5 py-0.5 rounded tracking-wider hover:bg-white/10"
                                          >
                                            {videoPlaybackRate}x
                                          </button>
                                          {showSpeedMenu && (
                                            <div className="absolute bottom-full right-0 mb-1.5 bg-slate-900 border border-slate-800 rounded-lg shadow-xl py-1 w-16 flex flex-col text-left z-30">
                                              {[0.5, 1, 1.5, 2].map((r) => (
                                                <button
                                                  key={r}
                                                  onClick={() => handlePlaybackRateChange(r)}
                                                  className={cn(
                                                    "text-[10px] px-2 py-1 hover:bg-slate-800 text-left transition-colors",
                                                    videoPlaybackRate === r ? "text-pink-400 font-bold" : "text-white"
                                                  )}
                                                >
                                                  {r}x
                                                </button>
                                              ))}
                                            </div>
                                          )}
                                        </div>

                                        {/* Mute */}
                                        <button onClick={handleMuteUnmute} className="hover:text-pink-400 transition-colors">
                                          {isVideoMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                                        </button>
                                      </div>
                                    </div>

                                  </div>
                                </div>
                              )}
                            </div>
                          ) : null}

                          {/* Swipe Area for Mobile */}
                          <motion.div
                            drag="x"
                            dragConstraints={{ left: 0, right: 0 }}
                            onDragEnd={(e, { offset, velocity }) => {
                              const swipeThreshold = 50;
                              if (offset.x < -swipeThreshold) {
                                nextImage();
                              } else if (offset.x > swipeThreshold) {
                                prevImage();
                              }
                            }}
                            className="absolute inset-0 cursor-grab active:cursor-grabbing md:hidden z-10"
                          />
                        </motion.div>
                      </AnimatePresence>

                      {/* Magnifying Lens (Desktop Only - Image Only) */}
                      {showLens && !isMobile && containerRef.current && currentGalleryItem?.type === 'image' && (
                        <div
                          className="absolute pointer-events-none border border-white/30 shadow-[0_25px_60px_rgba(0,0,0,0.35)] rounded-full overflow-hidden hidden lg:block"
                          style={{
                            width: '180px',
                            height: '180px',
                            left: `${zoomPos.x - 90}px`,
                            top: `${zoomPos.y - 90}px`,
                            backgroundImage: `url(${imageUrl})`,
                            backgroundPosition: `${(zoomPos.x / containerRef.current.getBoundingClientRect().width) * 100}% ${(zoomPos.y / containerRef.current.getBoundingClientRect().height) * 100}%`,
                            backgroundSize: '250%',
                            backgroundRepeat: 'no-repeat',
                            zIndex: 30,
                          }}
                        />
                      )}

                      {/* Floating Glassmorphic WATCH VIDEO Button Overlay */}
                      {product.videos && product.videos.length > 0 && currentGalleryItem?.type === 'image' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const videoIdx = galleryItems.findIndex(item => item.type === 'video');
                            if (videoIdx !== -1) {
                              setSelectedImage(videoIdx);
                            }
                          }}
                          className="absolute bottom-4 left-4 z-20 flex items-center gap-2 px-4 py-2 bg-white/75 dark:bg-slate-900/75 hover:bg-white dark:hover:bg-slate-900 backdrop-blur-md border border-slate-200/20 text-slate-800 dark:text-slate-100 rounded-full font-semibold text-xs tracking-wider shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-md cursor-pointer pointer-events-auto"
                        >
                          <Play size={12} className="fill-current text-slate-800 dark:text-slate-100" />
                          <span>WATCH VIDEO</span>
                        </button>
                      )}

                      {/* Badges for New / Featured */}
                      <div className="absolute top-4 left-4 flex flex-col gap-2 z-20 pointer-events-none">
                        {(product.isNewArrival || (product as { isNew?: boolean }).isNew) && (
                          <span className="bg-slate-900/90 dark:bg-white/90 text-white dark:text-slate-900 text-[9px] font-bold tracking-[0.15em] uppercase px-2.5 py-1 rounded shadow-sm">
                            New Arrival
                          </span>
                        )}
                        {product.isFeatured && (
                          <span className="bg-amber-500/90 text-white text-[9px] font-bold tracking-[0.15em] uppercase px-2.5 py-1 rounded shadow-sm">
                            Featured
                          </span>
                        )}
                      </div>

                      {displayDiscountedPrice < displayPrice && (
                        <span className="absolute bottom-4 right-4 bg-rose-600/90 text-white text-[9px] font-bold tracking-[0.15em] uppercase px-2.5 py-1 rounded shadow-sm z-20">
                          -{Math.round(((displayPrice - displayDiscountedPrice) / displayPrice) * 100)}% Off
                        </span>
                      )}

                      {/* Hover UI Overlay hints */}
                      {currentGalleryItem?.type === 'image' && (
                        <>
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 dark:group-hover:bg-black/10 transition-colors pointer-events-none duration-300" />
                          <div className="absolute bottom-4 left-4 text-xs font-semibold bg-white/70 backdrop-blur-md text-slate-800 dark:bg-slate-950/70 dark:text-slate-200 px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-sm pointer-events-none">
                            🔍 Hover to inspect • Click to expand
                          </div>
                        </>
                      )}

                      {/* Left/Right Controls (Visible on touch mobile, hover-reveal on desktop) */}
                      {galleryItems.length > 1 && (
                        <div className="absolute inset-x-2.5 sm:inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none opacity-95 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 z-20">
                          <button
                            type="button"
                            aria-label="Previous image"
                            onClick={(e) => {
                              e.stopPropagation();
                              prevImage();
                            }}
                            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/85 dark:bg-slate-900/85 backdrop-blur-md flex items-center justify-center text-slate-800 dark:text-slate-200 shadow-sm pointer-events-auto hover:bg-white dark:hover:bg-slate-900 active:scale-95 transition-all"
                          >
                            <ChevronLeft size={20} />
                          </button>
                          <button
                            type="button"
                            aria-label="Next image"
                            onClick={(e) => {
                              e.stopPropagation();
                              nextImage();
                            }}
                            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/85 dark:bg-slate-900/85 backdrop-blur-md flex items-center justify-center text-slate-800 dark:text-slate-200 shadow-sm pointer-events-auto hover:bg-white dark:hover:bg-slate-900 active:scale-95 transition-all"
                          >
                            <ChevronRight size={20} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Horizontal Thumbnail Strip (Mobile, below image — justify-start prevents left-clipping) */}
              {galleryItems.length > 1 && (
                <div className="flex md:hidden gap-2 overflow-x-auto no-scrollbar py-2 col-span-1 justify-start px-1">
                  {galleryItems.map((item, index) => {
                    const isVideo = item.type === 'video';
                    const thumbUrl = isVideo 
                      ? (item.video.thumbnailUrl || getVideoPosterUrl(item.video.url) || '/images/placeholder.svg')
                      : getImageUrl(item.url, { bustCache: false });

                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={cn(
                          "h-16 aspect-[4/5] relative overflow-hidden rounded-lg bg-white border flex-shrink-0 transition-all duration-300",
                          selectedImage === index
                            ? "border-slate-800 ring-2 ring-slate-800/10 scale-102"
                            : "border-slate-200/80 opacity-60"
                        )}
                      >
                        <ProtectedImage
                          src={thumbUrl}
                          alt={`${product.title} - view ${index + 1}`}
                          width={64}
                          height={80}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        
                        {isVideo && (
                          <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                            <div className="p-0.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/20">
                              <Play size={10} className="text-white fill-current ml-0.5" />
                            </div>
                            <span className="absolute bottom-0.5 right-0.5 bg-black/75 px-1 py-0.5 rounded text-[7px] font-mono text-white">
                              {item.video.duration ? `${Math.floor(item.video.duration / 60)}:${String(item.video.duration % 60).padStart(2, '0')}` : '0:30'}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDE: Scrollable luxury product content panel */}
          <div className="min-w-0 flex flex-col space-y-6 lg:pb-12">

            {/* 1. Product Name */}
            <div>
              <h1
                className="text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-slate-100 font-serif break-words"
                style={!isMobile ? { fontSize: 'clamp(2.25rem, 3vw, 3.25rem)', lineHeight: '1.08', maxWidth: '100%', wordBreak: 'normal' } : undefined}
              >
                {product.title}
              </h1>
            </div>

            {/* 2. Category Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold tracking-[0.15em] text-slate-400 dark:text-slate-500 uppercase">
              <Link to="/shop" className="hover:text-primary transition-colors">Shop</Link>
              <span>/</span>
              <Link to={categoryBreadcrumbPath} className="hover:text-primary transition-colors">
                {productIntent.isPlant ? 'Plants' : productCategoryName}
              </Link>
            </nav>

            {/* 3. Rating & Reviews */}
            <div className="flex items-center gap-3">
              {((product.reviewCount && product.reviewCount > 0) || (product.numReviews && product.numReviews > 0)) ? (
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('reviews-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center gap-2 hover:opacity-85 transition-opacity text-left cursor-pointer group"
                >
                  <div className="flex items-center text-amber-400 gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={15}
                        className={cn(
                          i < Math.round(product.rating || 0)
                            ? "fill-current text-amber-400"
                            : "text-slate-200 dark:text-slate-800"
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-semibold group-hover:text-rose-600 transition-colors">
                    {Number(product.rating || 0).toFixed(1)}{' '}
                    <span className="text-slate-400 font-normal">
                      ({(product.reviewCount || product.numReviews)} {(product.reviewCount || product.numReviews) === 1 ? 'review' : 'reviews'})
                    </span>
                  </span>
                </button>
              ) : (
                <>
                  <div className="flex items-center text-slate-200 dark:text-slate-800 gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={15} />
                    ))}
                  </div>
                  <span className="text-xs text-slate-400 font-medium">No reviews yet</span>
                </>
              )}
              <span className="h-3 w-px bg-slate-200 dark:bg-slate-800" />
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('reviews-section');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    navigate(buildProductReviewUrl(product._id, product.title));
                  }
                }}
                className="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 font-semibold underline underline-offset-2"
              >
                {((product.reviewCount && product.reviewCount > 0) || (product.numReviews && product.numReviews > 0)) ? 'Read reviews' : 'Write a review'}
              </button>
            </div>

            {/* 4. Price Section */}
            <div className="py-4 border-y border-slate-200/40 dark:border-slate-800/40">
              <div className="flex items-baseline gap-3">
                {product.category === 'combos' && product.comboItems && product.comboItems.length > 0 ? (
                  <span className="text-3xl lg:text-[2.75rem] font-extrabold font-sans text-slate-900 dark:text-slate-100 tracking-tight tabular-nums">
                    {formatPrice(convertPrice(getComboMaxPrice(product)))}
                  </span>
                ) : (
                  <>
                    <motion.span
                      key={displayDiscountedPrice}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-3xl lg:text-[2.75rem] font-extrabold font-sans text-slate-900 dark:text-slate-100 tracking-tight tabular-nums"
                    >
                      {formatPrice(convertPrice(displayDiscountedPrice))}
                    </motion.span>
                    {displayDiscountedPrice < displayPrice && (
                      <span className="text-lg text-slate-400 line-through font-medium font-sans tabular-nums">
                        {formatPrice(convertPrice(displayPrice))}
                      </span>
                    )}
                  </>
                )}
              </div>

              {/* Availability Indicator */}
              <div className="mt-2.5 flex items-center gap-2">
                {isOutOfStock ? (
                  <>
                    <span className="relative flex h-2 w-2">
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-stone-400"></span>
                    </span>
                    <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      Currently Out of Stock • Reserve by Contacting Us
                    </span>
                  </>
                ) : (
                  <>
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {product.countInStock > 0 ? 'In Stock • Handcrafted & Dispatched Today' : 'Out of Stock • Reserve by Contacting Us'}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* 5. Offer Details (Luxury Coupon Info) */}
            {/*<div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50/50 via-pink-50/30 to-slate-50/10 dark:from-slate-900/40 dark:via-pink-950/5 dark:to-slate-900/20 border border-slate-200/50 dark:border-slate-800/80 space-y-2.5 shadow-sm">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs">
                <Tag size={14} />
                <span>Exclusive Store Offers</span>
              </div>
              <ul className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1.5 list-disc pl-4 font-medium leading-relaxed">
                <li>Use coupon <strong className="font-extrabold text-slate-800 dark:text-slate-200">SBF100</strong> for Flat ₹100 discount on your first order.</li>
                <li>Free temperature-controlled premium gift wrapping box included.</li>
                <li>Same-day urgent dispatch available across Hyderabad city bounds.</li>
              </ul>
            </div> */}

            {/* 6. Delivery Availability (Pincode checker) */}
            <div className="py-2 border-b border-slate-200/40 dark:border-slate-800/40">
              <button
                type="button"
                onClick={handleTogglePincode}
                className="flex items-center justify-between w-full py-2.5 text-left text-sm font-semibold text-slate-700 dark:text-slate-350 hover:text-primary transition-colors group"
              >
                <span className="flex items-center gap-2">
                  <MapPin size={16} className="text-primary group-hover:scale-110 transition-transform" />
                  {pincodeLocation ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      Delivering to: <strong className="font-bold">{pincodeLocation.area.split('/')[0]} ({pincodeLocation.code})</strong>
                    </span>
                  ) : (
                    <span className="text-slate-700 dark:text-slate-300">Check delivery availability in your area</span>
                  )}
                </span>
                <span className="text-xs text-primary underline underline-offset-2 font-medium">
                  {pincodeLocation ? 'Change' : 'Check Pincode'}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isPincodeExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden mt-2"
                  >
                    <div className="p-4 bg-white/20 dark:bg-[#1E2024]/10 backdrop-blur-sm border border-slate-200/30 dark:border-slate-800/30 rounded-2xl space-y-3">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Enter a Hyderabad pincode to see if this luxury arrangement can be dispatched to your location.
                      </p>

                      <div className="relative">
                        <PinCodeInput
                          value={pincodeCheckVal}
                          onChange={(val) => {
                            setPincodeCheckVal(val);
                            if (!val) {
                              setPincodeLocation(null);
                              setPincodeMessage('');
                            }
                          }}
                          placeholder="Enter 6-digit Pincode"
                          onSelectPinCode={(selection) => {
                            if (selection) {
                              setPincodeLocation(selection);
                              setIsPincodeValid(true);
                              setPincodeMessage(`Deliverable: Dispatched via premium climate-controlled courier.`);
                              localStorage.setItem('sbf_delivery_location', JSON.stringify(selection));
                              sessionStorage.setItem('sbf_entered_pincode', selection.code);
                              window.dispatchEvent(new CustomEvent('sbf-location-updated', { detail: selection }));
                            } else {
                              setPincodeLocation(null);
                              setIsPincodeValid(false);
                            }
                          }}
                          onValidationChange={(isValid, msg) => {
                            if (!isValid && msg) {
                              setPincodeMessage(msg);
                            }
                          }}
                          className="w-full"
                          inputClassName="h-11 text-sm rounded-xl focus-visible:ring-1 focus-visible:ring-primary bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                        />
                      </div>

                      {pincodeMessage && (
                        <div className={cn(
                          "text-xs px-3 py-2 rounded-xl flex items-start gap-1.5 leading-relaxed font-medium animate-fade-in",
                          isPincodeValid
                            ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100/30"
                            : "bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border border-red-100/30"
                        )}>
                          <span className="text-[14px] leading-none">{isPincodeValid ? '✓' : '⚠'}</span>
                          <span>{pincodeMessage}</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 7. Product Variants */}
            {renderVariantSelection()}

            {/* Personalization Section */}
            {product.personalizationEnabled && (
              <div className="p-5 rounded-[24px] border border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-[#1E2024]/20 backdrop-blur-md shadow-sm space-y-4">
                <div className="flex items-center space-x-2">
                  <Sparkles className="h-5 w-5 text-bloom-pink-500" />
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {product.fieldLabel || 'Enter Name / Word'}
                    {product.personalizationRequired && <span className="text-red-500 ml-1">*</span>}
                  </h4>
                </div>

                <div className="space-y-1.5">
                  <Input
                    placeholder={product.placeholder || 'Example: KHUSHAL, LOVE, MOM'}
                    value={personalizationText}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const maxLimit = product.maxCharacters || 10;
                      if (raw.length <= maxLimit) {
                        setPersonalizationText(raw);
                      }
                    }}
                    className="border-slate-200 dark:border-slate-800 rounded-xl focus-visible:ring-bloom-pink-500"
                  />
                  
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{product.helperText || `Enter text for personalization.`}</span>
                    <span className={cn(
                      "font-semibold",
                      personalizationText.length > (product.maxCharacters || 10) ? "text-red-505" : "text-slate-500"
                    )}>
                      Characters: {personalizationText.length} / {product.maxCharacters || 10}
                    </span>
                  </div>

                  {/* Real-time Validation Message */}
                  {(() => {
                    const validation = validatePersonalizedText(personalizationText);
                    if (!validation.valid && personalizationText.length > 0) {
                      return (
                        <p className="text-[10px] text-red-500 font-medium flex items-center gap-1">
                          <AlertCircle className="h-3 w-3 animate-pulse" />
                          <span>{validation.error}</span>
                        </p>
                      );
                    }
                    return null;
                  })()}
                </div>

                {/* Live Preview */}
                {personalizationText.trim().length > 0 && (
                  <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/10 border border-slate-200/30 dark:border-slate-800/20 text-center space-y-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Your Bouquet Will Spell</span>
                    <div className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1">
                      <span>❤️</span>
                      <span className="tracking-wide">
                        {(() => {
                          const transform = product.textTransform || 'original';
                          let txt = personalizationText.trim();
                          if (transform === 'uppercase') return txt.toUpperCase();
                          if (transform === 'lowercase') return txt.toLowerCase();
                          if (transform === 'titlecase') return txt.replace(/\b\w/g, c => c.toUpperCase());
                          return txt;
                        })()}
                      </span>
                      <span>❤️</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 8. Add-ons Customize Banner */}
            {product.isCustomizable && (
              <div className="p-4 rounded-2xl border border-dashed border-slate-200/40 dark:border-slate-800/40 bg-white/20 dark:bg-[#1E2024]/10 backdrop-blur-sm flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-2">
                  <Wand2 className="h-5 w-5 text-primary animate-pulse" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Customizations & Add-ons</h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">Include message card, dry fruits, or chocolates.</p>
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={handleCustomize}
                  variant="outline"
                  size="sm"
                  className="border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-xs rounded-xl"
                >
                  Customize
                </Button>
              </div>
            )}

            {/* 9. Quantity Selector (Desktop/Mobile Non-sticky version) */}
            <div className="flex items-center gap-4 lg:hidden">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Quantity</span>
              <div className="flex items-center h-11 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-950/50 shadow-sm max-w-[140px]">
                <button
                  type="button"
                  onClick={decrementQuantity}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="w-11 h-full flex items-center justify-center text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors disabled:opacity-30 rounded-l-xl"
                >
                  <Minus size={14} aria-hidden="true" />
                </button>
                <span className="w-10 text-center font-bold text-sm text-slate-800 dark:text-slate-200">{quantity}</span>
                <button
                  type="button"
                  onClick={incrementQuantity}
                  aria-label="Increase quantity"
                  className="w-11 h-full flex items-center justify-center text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors rounded-r-xl"
                >
                  <Plus size={14} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 10. Normal CTA Buttons (Only visible on mobile/tablet) */}
            <div className="flex gap-3 lg:hidden">
              {isOutOfStock ? (
                <Button
                  type="button"
                  disabled
                  className="flex-1 h-12 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-400 dark:text-stone-500 font-semibold cursor-not-allowed border border-stone-200 dark:border-stone-700 flex items-center justify-center gap-2 opacity-90 shadow-none pointer-events-none"
                >
                  Out of Stock
                </Button>
              ) : product.isCustomizable ? (
                <Button
                  type="button"
                  className="flex-1 h-12 rounded-xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white font-bold hover:shadow-[0_10px_30px_rgba(0,0,0,0.12)] hover:scale-[1.01] transition-all duration-300 dark:from-white dark:to-slate-100 dark:text-slate-900 border-none"
                  onClick={handleCustomize}
                  disabled={product.hasPriceVariants && !selectedVariant}
                >
                  <Wand2 className="mr-2 h-4 w-4" />
                  Customize Bouquet
                </Button>
              ) : (
                <Button
                  type="button"
                  className="flex-1 h-12 rounded-xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white font-bold hover:shadow-[0_10px_30px_rgba(0,0,0,0.12)] hover:scale-[1.01] transition-all duration-300 dark:from-white dark:to-slate-100 dark:text-slate-900 border-none"
                  onClick={handleAddToCart}
                  disabled={product.hasPriceVariants && !selectedVariant}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Add to Cart
                </Button>
              )}

              <button
                type="button"
                onClick={handleAddToWishlist}
                aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={isInWishlist}
                className="h-12 w-12 border border-slate-200 dark:border-slate-800 flex items-center justify-center rounded-xl bg-white dark:bg-slate-950 hover:bg-slate-50 hover:scale-105 active:scale-95 transition-transform duration-200 text-slate-700 dark:text-slate-350 shadow-sm"
                title={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart size={18} className={cn("transition-colors", isInWishlist ? "fill-rose-500 text-rose-500" : "")} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product"
                className="h-12 w-12 border border-slate-200 dark:border-slate-800 flex items-center justify-center rounded-xl bg-white dark:bg-slate-950 hover:bg-slate-50 hover:scale-105 active:scale-95 transition-transform duration-200 text-slate-700 dark:text-slate-350 shadow-sm"
                title="Share product"
              >
                <Share2 size={18} aria-hidden="true" />
              </button>
            </div>

            {/* 10. Sticky Luxury Purchase Box (Desktop Only) */}
            <div className="sticky bottom-6 z-30 bg-white/70 dark:bg-[#1E2024]/70 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/50 p-5 rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.05)] hidden lg:flex flex-col gap-4.5 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  {/* Quantity selector inside desktop sticky box */}
                  <div className="flex items-center h-9 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-950/50 shadow-inner">
                    <button
                      onClick={decrementQuantity}
                      disabled={quantity <= 1}
                      type="button"
                      aria-label="Decrease quantity"
                      className="w-9 h-full flex items-center justify-center text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors disabled:opacity-30 rounded-l-xl"
                    >
                      <Minus size={12} aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center font-bold text-xs text-slate-800 dark:text-slate-200">{quantity}</span>
                    <button
                      onClick={incrementQuantity}
                      type="button"
                      aria-label="Increase quantity"
                      className="w-9 h-full flex items-center justify-center text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors rounded-r-xl"
                    >
                      <Plus size={12} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Total price</span>
                  <span className="text-xl font-extrabold text-slate-900 dark:text-slate-100 font-sans tabular-nums">
                    {formatPrice(convertPrice(displayDiscountedPrice * quantity))}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                {isOutOfStock ? (
                  <Button
                    type="button"
                    disabled
                    className="flex-1 h-11 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-400 dark:text-stone-500 font-semibold cursor-not-allowed border border-stone-200 dark:border-stone-700 flex items-center justify-center gap-2 opacity-90 shadow-none pointer-events-none"
                  >
                    Currently Out of Stock
                  </Button>
                ) : product.isCustomizable ? (
                  <Button
                    type="button"
                    className="flex-1 h-11 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold hover:shadow-md transition-all border-none"
                    onClick={handleCustomize}
                    disabled={product.hasPriceVariants && !selectedVariant}
                  >
                    <Wand2 className="mr-2 h-4 w-4" />
                    Customize & Add to Cart
                  </Button>
                ) : (
                  <>
                    <Button
                      type="button"
                      className="flex-1 h-11 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold hover:shadow-md transition-all border-none"
                      onClick={handleAddToCart}
                      disabled={product.hasPriceVariants && !selectedVariant}
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Add to Cart
                    </Button>
                    <Button
                      type="button"
                      className="flex-1 h-11 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 text-white font-bold hover:opacity-95 transition-all shadow-[0_4px_15px_rgba(225,29,72,0.15)] border-none"
                      onClick={async () => {
                        await handleAddToCart();
                        navigate('/cart');
                      }}
                      disabled={product.hasPriceVariants && !selectedVariant}
                    >
                      <ShoppingBag className="mr-2 h-4 w-4" />
                      Buy Now
                    </Button>
                  </>
                )}

                {/* Wishlist & Share in sticky container */}
                <button
                  type="button"
                  onClick={handleAddToWishlist}
                  aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
                  aria-pressed={isInWishlist}
                  className="h-11 w-11 border border-slate-200 dark:border-slate-800 flex items-center justify-center rounded-xl bg-white dark:bg-slate-950 hover:bg-slate-50 hover:scale-105 active:scale-95 transition-transform text-slate-700 dark:text-slate-350 shadow-sm"
                  title={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <Heart size={16} className={cn("transition-colors", isInWishlist ? "fill-rose-500 text-rose-500" : "")} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share product"
                  className="h-11 w-11 border border-slate-200 dark:border-slate-800 flex items-center justify-center rounded-xl bg-white dark:bg-slate-950 hover:bg-slate-50 hover:scale-105 active:scale-95 transition-transform text-slate-700 dark:text-slate-350 shadow-sm"
                  title="Share product"
                >
                  <Share2 size={16} aria-hidden="true" />
                </button>
              </div>

              {/* Trust & promise badges */}
              <div className="flex justify-between items-center pt-2 text-[8px] sm:text-[9px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-widest border-t border-slate-100 dark:border-slate-800/80">
                <span className="flex items-center gap-1.5">{productIntent.isPlant ? '🌿 Live Healthy Plant' : '🌸 Fresh Flowers'}</span>
                <span className="flex items-center gap-1.5">🚚 Same Day</span>
                <span className="flex items-center gap-1.5">{productIntent.isPlant ? '🪴 Gift Planter' : '🎁 Premium Pack'}</span>
              </div>
            </div>



            {/* Luxury Trust Indicators Grid (Non-sticky details) */}
            <div className="grid grid-cols-2 gap-3 pt-6 border-t border-slate-100 dark:border-slate-900/60 lg:hidden">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/40 dark:bg-[#1E2024]/30 backdrop-blur-md border border-slate-200/40 dark:border-slate-850/40 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-pink-50 dark:bg-pink-950/20 text-pink-500 dark:text-pink-400 flex items-center justify-center flex-shrink-0">
                  <Leaf size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-250">{productIntent.isPlant ? 'Nursery Fresh' : 'Fresh Blooms'}</h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">{productIntent.isPlant ? 'Healthy Live Foliage' : '100% Freshness'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/40 dark:bg-[#1E2024]/30 backdrop-blur-md border border-slate-200/40 dark:border-slate-850/40 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-500 dark:text-blue-400 flex items-center justify-center flex-shrink-0">
                  <Gift size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-250">Same Day</h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Order before 6 PM</p>
                </div>
              </div>
            </div>

            {/* Overhauled Product Details Accordion Section */}
            <Accordion
              type="multiple"
              className="w-full space-y-3 pt-4 border-t border-slate-100 dark:border-slate-900/60"
              value={defaultExpanded}
              onValueChange={setDefaultExpanded}
            >

              {/* 11. Product Contents (Details) */}
              <AccordionItem value="details" className="border-none">
                <AccordionTrigger className="w-full flex items-center justify-between py-3 px-4 font-bold text-sm text-slate-850 dark:text-slate-200 bg-white/40 dark:bg-[#1E2024]/30 backdrop-blur-md hover:bg-white/60 dark:hover:bg-[#1E2024]/50 border border-slate-200/40 dark:border-slate-850/40 rounded-xl hover:no-underline transition-all">
                  <span className="flex items-center gap-2.5">
                    <ClipboardList className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                    Product Contents
                  </span>
                </AccordionTrigger>
                <AccordionContent className="p-4 bg-white/20 dark:bg-[#1E2024]/10 backdrop-blur-md border border-t-0 border-slate-200/40 dark:border-slate-850/40 rounded-b-xl -mt-1 shadow-inner text-xs text-slate-650 dark:text-slate-400 space-y-3">
                  <div className="bg-amber-50/50 dark:bg-amber-950/10 p-3.5 rounded-xl border border-amber-100/70 dark:border-amber-950/40">
                    <div className="flex items-start gap-3">
                      <span className="text-amber-500 text-sm flex-shrink-0">📸</span>
                      <p className="text-amber-800 dark:text-amber-400 text-[11px] leading-relaxed font-semibold">
                        The visual displayed serves as a luxury baseline. Minor seasonal variations in flower types or exact foliage might occur based on premium local availability.
                      </p>
                    </div>
                  </div>
                  {product.details && product.details.map((detail, index) => (
                    <div key={index} className="flex items-start gap-2.5 py-1 text-slate-700 dark:text-slate-350">
                      <span className="text-primary text-xs mt-0.5 flex-shrink-0">✦</span>
                      <p className="text-[11px] leading-relaxed font-medium">{detail}</p>
                    </div>
                  ))}
                </AccordionContent>
              </AccordionItem>

              {/* 11. Product Description (Always rendered consistently for every product) */}
              {(() => {
                const rawDesc = String(product.description || '')
                  .replace(/\*([^*\n]+)\*/g, '$1')
                  .trim();
                const studioNote = productIntent.isPlant
                  ? `${product.title} is hand-selected, groomed, and potted fresh at Spring Blossoms Florist (Mehdipatnam studio, Hyderabad 500006). Includes a complimentary printed message card and hand-delivery across Hyderabad & Secunderabad (order before 6:00 PM IST for same-day standard delivery; free on your 1st order).`
                  : `${product.title} is freshly handcrafted to order at Spring Blossoms Florist's Mehdipatnam studio (Hyderabad 500006) using seasonal blooms and protective hydration wrapping. Includes a complimentary printed message card with same-day delivery across Hyderabad & Secunderabad (order before 6:00 PM IST) and Midnight Express delivery (10:00 PM – 12:00 AM IST, order before 8:00 PM IST).`;
                const fullDescription =
                  rawDesc.length >= 100
                    ? rawDesc
                    : rawDesc
                      ? `${rawDesc.replace(/\.+$/, '')}. ${studioNote}`
                      : studioNote;

                return (
                  <AccordionItem value="description" className="border-none">
                    <AccordionTrigger className="w-full flex items-center justify-between py-3 px-4 font-bold text-sm text-slate-850 dark:text-slate-200 bg-white/40 dark:bg-[#1E2024]/30 backdrop-blur-md hover:bg-white/60 dark:hover:bg-[#1E2024]/50 border border-slate-200/40 dark:border-slate-850/40 rounded-xl hover:no-underline transition-all">
                      <span className="flex items-center gap-2.5">
                        <Info className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                        Product Description
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="p-4 bg-white/20 dark:bg-[#1E2024]/10 backdrop-blur-md border border-t-0 border-slate-200/40 dark:border-slate-850/40 rounded-b-xl -mt-1 shadow-inner text-xs text-slate-650 dark:text-slate-400">
                      <p className="leading-relaxed font-medium text-slate-700 dark:text-slate-350">{fullDescription}</p>
                    </AccordionContent>
                  </AccordionItem>
                );
              })()}

              {/* Combo Contents */}
              {product.category === "combos" && product.comboItems && product.comboItems.length > 0 && (
                <AccordionItem value="combo" className="border-none">
                  <AccordionTrigger className="w-full flex items-center justify-between py-3 px-4 font-bold text-sm text-slate-850 dark:text-slate-200 bg-white/40 dark:bg-[#1E2024]/30 backdrop-blur-md hover:bg-white/60 dark:hover:bg-[#1E2024]/50 border border-slate-200/40 dark:border-slate-850/40 rounded-xl hover:no-underline transition-all">
                    <span className="flex items-center gap-2.5">
                      <Gift className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                      Combo Contents
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="p-4 bg-white/20 dark:bg-[#1E2024]/10 backdrop-blur-md border border-t-0 border-slate-200/40 dark:border-slate-850/40 rounded-b-xl -mt-1 shadow-inner text-xs text-slate-650 dark:text-slate-400">
                    {product.comboName && (
                      <div className="mb-4 pb-2 border-b border-slate-100 dark:border-slate-900">
                        <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">{product.comboName}</h4>
                        {product.comboDescription && (
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">{product.comboDescription}</p>
                        )}
                      </div>
                    )}
                    <div className="space-y-3">
                      {product.comboItems.map((item, index) => (
                        <div key={index} className="flex gap-3 p-2.5 rounded-xl border border-slate-100 dark:border-slate-900/60 bg-slate-50/50 dark:bg-slate-900/20">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-12 h-12 object-cover rounded-lg border border-slate-200/50"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          )}
                          <div>
                            <h5 className="font-bold text-slate-800 dark:text-slate-250 text-xs">{item.name}</h5>
                            {item.description && (
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">{item.description}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}

              {/* Verified Plant Specifications & Collection Links */}
              {productIntent.isPlant && (
                <div className="rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/15 border border-emerald-200/70 dark:border-emerald-900/40 p-4 space-y-4">
                  <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 font-bold text-sm">
                    <Leaf className="h-4 w-4 text-emerald-600" />
                    <h2>Plant Specifications &amp; Related Collections</h2>
                  </div>

                  {plantSpecItems.length > 0 && (
                    <dl className="grid grid-cols-2 gap-2.5">
                      {plantSpecItems.map((spec) => (
                        <div
                          key={spec.label}
                          className="rounded-xl bg-white/80 dark:bg-slate-900/50 border border-emerald-100 dark:border-emerald-900/30 p-2.5"
                        >
                          <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            {spec.label}
                          </dt>
                          <dd className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      to="/shop/plants"
                      className="px-3 py-1.5 rounded-full bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100/70 text-[11px] font-semibold transition-colors"
                    >
                      All Plants Online
                    </Link>
                    <Link
                      to="/shop/indoor-plants"
                      className="px-3 py-1.5 rounded-full bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100/70 text-[11px] font-semibold transition-colors"
                    >
                      Indoor Plants
                    </Link>
                    <Link
                      to="/shop/outdoor-plants"
                      className="px-3 py-1.5 rounded-full bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100/70 text-[11px] font-semibold transition-colors"
                    >
                      Outdoor Plants
                    </Link>
                    <Link
                      to="/shop/live-plants"
                      className="px-3 py-1.5 rounded-full bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100/70 text-[11px] font-semibold transition-colors"
                    >
                      Live Plants Nursery
                    </Link>
                  </div>
                </div>
              )}

              {/* 12. Artisanal Care Instructions */}
              {product.careInstructions && product.careInstructions.length > 0 && (
                <AccordionItem value="care" className="border-none">
                  <AccordionTrigger className="w-full flex items-center justify-between py-3 px-4 font-bold text-sm text-slate-850 dark:text-slate-200 bg-white/40 dark:bg-[#1E2024]/30 backdrop-blur-md hover:bg-white/60 dark:hover:bg-[#1E2024]/50 border border-slate-200/40 dark:border-slate-850/40 rounded-xl hover:no-underline transition-all">
                    <span className="flex items-center gap-2.5">
                      <Leaf className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                      Artisanal Care Instructions
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="p-4 bg-white/20 dark:bg-[#1E2024]/10 backdrop-blur-md border border-t-0 border-slate-200/40 dark:border-slate-850/40 rounded-b-xl -mt-1 shadow-inner text-xs text-slate-650 dark:text-slate-400 space-y-2">
                    {product.careInstructions.map((instruction, index) => (
                      <div key={index} className="flex items-start gap-2.5 py-1 text-slate-700 dark:text-slate-350">
                        <span className="text-emerald-500 text-xs flex-shrink-0">🌿</span>
                        <p className="text-[11px] leading-relaxed font-medium">{instruction}</p>
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              )}

              <AccordionItem value="delivery" className="border-none">
                <AccordionTrigger className="w-full flex items-center justify-between py-3.5 px-4 font-bold text-sm text-slate-850 dark:text-slate-200 bg-white/40 dark:bg-[#1E2024]/30 backdrop-blur-md hover:bg-white/60 dark:hover:bg-[#1E2024]/50 border border-slate-200/40 dark:border-slate-850/40 rounded-xl hover:no-underline transition-all">
                  <span className="flex items-center gap-2.5">
                    <Truck className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                    Delivery Information
                  </span>
                </AccordionTrigger>
                <AccordionContent className="p-4 bg-white/20 dark:bg-[#1E2024]/10 backdrop-blur-md border border-t-0 border-slate-200/40 dark:border-slate-850/40 rounded-b-xl -mt-1 shadow-inner text-xs text-slate-650 dark:text-slate-400 space-y-4.5">
                  <div className="bg-primary/5 dark:bg-primary/10 p-3.5 rounded-xl border border-primary/10 dark:border-primary/20">
                    <p className="font-bold text-slate-800 dark:text-slate-250 text-xs mb-1">
                      Important Notes When Using SBF Delivery Service:
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-start gap-2.5 text-slate-750 dark:text-slate-350">
                      <span className="text-primary text-xs mt-0.5 flex-shrink-0">🚚</span>
                      <p className="text-[11px] leading-relaxed font-medium">
                        <strong className="text-slate-850 dark:text-slate-200 font-bold">Delivery Method:</strong> All flowers are hand-delivered to ensure freshness and quality. We do not use couriers for perishable items.
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5 text-slate-750 dark:text-slate-350">
                      <span className="text-primary text-xs mt-0.5 flex-shrink-0">📸</span>
                      <p className="text-[11px] leading-relaxed font-medium">
                        <strong className="text-slate-850 dark:text-slate-200 font-bold">Images on the Website:</strong> The images on the website give a general idea of how the flowers will look, but the actual product may slightly differ in shape and size. Rest assured, SBF strives to replicate the design closely.
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5 text-slate-750 dark:text-slate-350">
                      <span className="text-primary text-xs mt-0.5 flex-shrink-0">⏰</span>
                      <p className="text-[11px] leading-relaxed font-medium">
                        <strong className="text-slate-850 dark:text-slate-200 font-bold">Delivery Timing:</strong> While we strive to deliver within the selected time window, delivery times may vary based on your location and the specific flowers ordered. Please allow some flexibility.
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5 text-slate-750 dark:text-slate-350">
                      <span className="text-primary text-xs mt-0.5 flex-shrink-0">📍</span>
                      <p className="text-[11px] leading-relaxed font-medium">
                        <strong className="text-slate-850 dark:text-slate-200 font-bold">One Delivery Attempt:</strong> As flowers are perishable, only one delivery attempt will be made. Please ensure someone is available at the delivery address to receive the order. If re-delivery is required, additional charges will apply.
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5 text-slate-750 dark:text-slate-350">
                      <span className="text-primary text-xs mt-0.5 flex-shrink-0">🚫</span>
                      <p className="text-[11px] leading-relaxed font-medium">
                        <strong className="text-slate-850 dark:text-slate-200 font-bold">No Redirection of Address:</strong> Once an order has been dispatched, it cannot be redirected to a different address. Please double-check the delivery address during checkout.
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5 text-slate-750 dark:text-slate-350">
                      <span className="text-primary text-xs mt-0.5 flex-shrink-0">🌿</span>
                      <p className="text-[11px] leading-relaxed font-medium">
                        <strong className="text-slate-850 dark:text-slate-200 font-bold">Blooming Stage:</strong> Flowers may arrive fully bloomed, semi-bloomed, or in buds depending on availability and freshness.
                      </p>
                    </div>
                  </div>

                  <div className="bg-emerald-50/50 dark:bg-emerald-950/10 p-3 rounded-xl border border-emerald-100/70 dark:border-emerald-950/40 mt-1">
                    <p className="text-emerald-800 dark:text-emerald-400 text-[11px] leading-relaxed font-semibold">
                      By following these care and delivery guidelines, you can enjoy your flowers at their best for as long as possible!
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* 14. Frequently Asked Questions (FAQs) */}
              <AccordionItem value="faqs" className="border-none">
                <AccordionTrigger className="w-full flex items-center justify-between py-3.5 px-4 font-bold text-sm text-slate-850 dark:text-slate-200 bg-white/40 dark:bg-[#1E2024]/30 backdrop-blur-md hover:bg-white/60 dark:hover:bg-[#1E2024]/50 border border-slate-200/40 dark:border-slate-850/40 rounded-xl hover:no-underline transition-all">
                  <span className="flex items-center gap-2.5">
                    <Star className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                    Frequently Asked Questions
                  </span>
                </AccordionTrigger>
                <AccordionContent className="p-4 bg-white/20 dark:bg-[#1E2024]/10 backdrop-blur-md border border-t-0 border-slate-200/40 dark:border-slate-850/40 rounded-b-xl -mt-1 shadow-inner text-xs text-slate-650 dark:text-slate-400 space-y-3.5">
                  <div>
                    <h5 className="font-bold text-slate-855 dark:text-slate-200 text-xs">Q: Will my flowers look exactly like the image?</h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-450 mt-1 leading-relaxed">
                      Our master florists craft each bouquet by hand. While we preserve the design, volume, and color palette, minor seasonal substitutions of flower types may occur to guarantee maximum freshness.
                    </p>
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-850 dark:text-slate-200 text-xs">Q: Can I add a custom card or select a specific delivery date?</h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-450 mt-1 leading-relaxed">
                      Yes. During checkout, you can select your preferred delivery date, time slot, and write a personalized message card.
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>

            </Accordion>

            {/* Inline Product Customizer */}
            {(product.isCustomizable || product.personalizationEnabled) && product.customizationOptions && (
              <InlineProductCustomizer
                isOpen={isCustomizerExpanded}
                onToggleOpen={() => setIsCustomizerExpanded(!isCustomizerExpanded)}
                personalizationText={personalizationText}
                setPersonalizationText={setPersonalizationText}
                product={{
                  _id: product._id,
                  title: product.title,
                  price: discountedPrice,
                  images: product.images,
                  category: product.category,
                  customizationOptions: product.customizationOptions,
                  hasPriceVariants: product.hasPriceVariants,
                  comboItems: product.comboItems,
                  comboName: product.comboName,
                  comboDescription: product.comboDescription,
                  discount: product.discount,
                  personalizationEnabled: product.personalizationEnabled,
                  personalizationType: product.personalizationType,
                  fieldLabel: product.fieldLabel,
                  placeholder: product.placeholder,
                  minCharacters: product.minCharacters,
                  maxCharacters: product.maxCharacters,
                  allowedCharacters: product.allowedCharacters,
                  helperText: product.helperText,
                  baseIncludedCharacters: product.baseIncludedCharacters,
                  pricePerCharacter: product.pricePerCharacter,
                  maxExtraPrice: product.maxExtraPrice,
                  textTransform: product.textTransform,
                  personalizationRequired: product.personalizationRequired
                }}
                selectedVariant={selectedVariant}
                onAddToCart={async (customizations, customTotalPrice) => {
                  setCustomizations(customizations);
                  // Use the customTotalPrice as the unit price for the cart item
                  const cartItem = {
                    _id: product._id,
                    id: `${product._id}${selectedVariant ? `-${selectedVariant.label}` : ''}`,
                    productId: product._id,
                    title: product.title,
                    price: customTotalPrice, // unit price only
                    originalPrice: originalPrice,
                    image: imageUrl,
                    quantity: quantity, // quantity is handled by cart
                    category: product.category,
                    discount: product.discount,
                    images: product.images,
                    description: product.description,
                    details: product.details,
                    careInstructions: product.careInstructions,
                    isNewArrival: Boolean(
                      product.isNewArrival || (product as { isNew?: boolean }).isNew
                    ),
                    isFeatured: product.isFeatured,
                    selectedVariant,
                    customizations: customizations
                  };

                  if (!user) {
                    promptLoginForAddToCart(navigate, cartItem, window.location.pathname + window.location.search);
                    return;
                  }

                  try {
                    await addToCart(cartItem);
                  } catch (error: any) {
                    const statusCode = error?.status || error?.response?.status;
                    const errMsg = String(error?.message || '');
                    if (
                      statusCode === 401 ||
                      errMsg.toLowerCase().includes('please log in') ||
                      errMsg.toLowerCase().includes('not authorized')
                    ) {
                      promptLoginForAddToCart(navigate, cartItem, window.location.pathname + window.location.search);
                      return;
                    }
                    toast({
                      title: "Error",
                      description: errMsg || "Failed to add customized product to cart",
                      type: "error",
                    });
                  }
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Customer Reviews Section — Full Width Below Product Image & Details, Above Bespoke Floral Curations */}
      <div
        id="reviews-section"
        className="w-full max-w-7xl 2xl:max-w-9xl 3xl:max-w-11xl 4xl:max-w-qhd mx-auto px-4 sm:px-6 md:px-8 2xl:px-12 mb-10 scroll-mt-24"
      >
        <ProductReviews
          productId={product._id}
          productTitle={product.title}
          onReviewSubmit={onReviewSubmit}
        />
      </div>

      {/* Recommended Products Section */}
      <div className="w-full max-w-7xl 2xl:max-w-9xl 3xl:max-w-11xl 4xl:max-w-qhd mx-auto px-4 sm:px-6 md:px-8 2xl:px-12 pb-16">
        <RecommendedProducts
          productId={product._id}
          category={product.category}
          limit={10}
        />
      </div>

      {/* Contact Modal */}
      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        productTitle={product.title}
      />

      {/* Sticky Bottom Purchase Bar */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200/50 dark:border-slate-800/80 z-40 py-3.5 px-4 shadow-[0_-10px_35px_rgba(0,0,0,0.08)] pb-[calc(0.85rem+env(safe-area-inset-bottom))]"
          >
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ProtectedImage
                  src={getImageUrl(product.images[0]) || '/images/placeholder.svg'}
                  alt={product.title}
                  className="w-11 h-11 object-cover rounded-xl border border-slate-100 dark:border-slate-800"
                />
                <div className="hidden xs:block">
                  <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 line-clamp-1">{product.title}</h4>
                  <p className="text-[11px] text-primary font-bold mt-0.5">
                    {formatPrice(convertPrice(displayDiscountedPrice))}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {product.hasPriceVariants && (
                  <span className="hidden sm:inline-block text-[11px] font-semibold text-slate-400">
                    Size: {selectedVariant?.label || 'None selected'}
                  </span>
                )}
                {product.isCustomizable ? (
                  <Button
                    onClick={handleCustomize}
                    className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold px-5 h-10 rounded-xl hover:shadow-md transition-all active:scale-95"
                    disabled={product.hasPriceVariants && !selectedVariant}
                  >
                    Customize
                  </Button>
                ) : (
                  <Button
                    onClick={handleAddToCart}
                    className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold px-5 h-10 rounded-xl hover:shadow-md transition-all active:scale-95"
                    disabled={product.hasPriceVariants && !selectedVariant}
                  >
                    Add to Cart
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Lightbox Gallery */}
      {typeof window !== 'undefined' && createPortal(
        <AnimatePresence>
          {isLightboxOpen && (
            <motion.div
              key="product-lightbox"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLightboxOpen(false)}
              className="fixed inset-0 flex flex-col justify-between p-6 select-none"
              style={{
                position: 'fixed',
                inset: 0,
                width: '100vw',
                height: '100vh',
                zIndex: 99999,
                background: 'rgba(0, 0, 0, 0.75)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
              }}
            >
              {/* Lightbox header */}
              <div
                className="flex justify-center items-center text-white/80"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="text-xs font-bold tracking-[0.1em] uppercase">
                  {selectedImage + 1} / {galleryItems.length} • {product.title}
                </span>
              </div>

              {/* Lightbox Main Content (Image or Video) */}
              <div className="relative flex-1 flex items-center justify-center max-w-5xl mx-auto w-full">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    prevImage();
                  }}
                  className="absolute left-0 w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-all z-10"
                >
                  <ChevronLeft size={24} />
                </button>

                <div
                  className="relative max-w-full mx-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  {currentGalleryItem?.type === 'video' ? (
                    <div className="w-[85vw] max-w-4xl aspect-[16/9] bg-black rounded-2xl overflow-hidden flex items-center justify-center relative shadow-2xl">
                      {currentGalleryItem.video.source === 'youtube' ? (
                        <iframe
                          src={`${currentGalleryItem.video.url}?autoplay=1&mute=0&controls=1`}
                          title={currentGalleryItem.video.title || 'Product Video'}
                          className="w-full h-full border-0"
                          allow="autoplay; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : currentGalleryItem.video.source === 'vimeo' ? (
                        <iframe
                          src={`${currentGalleryItem.video.url}?autoplay=1&muted=0&controls=1`}
                          title={currentGalleryItem.video.title || 'Product Video'}
                          className="w-full h-full border-0"
                          allow="autoplay; fullscreen; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          src={currentGalleryItem.video.url}
                          controls
                          autoPlay
                          className="w-full h-full object-contain"
                        />
                      )}
                      
                      <button
                        onClick={() => setIsLightboxOpen(false)}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/80 hover:bg-black text-white flex items-center justify-center border border-white/20 shadow-xl z-20 hover:scale-105 active:scale-95 transition-all"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="relative max-w-fit mx-auto">
                      <MotionProtectedImage
                        key={selectedImage}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3 }}
                        src={getImageUrl(currentGalleryItem?.url || '', { bustCache: false })}
                        alt={`${product.title} - Spring Blossoms Florist Hyderabad`}
                        className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl"
                      />

                      <button
                        onClick={() => setIsLightboxOpen(false)}
                        className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-black/85 hover:bg-black text-white flex items-center justify-center border border-white/40 shadow-xl hover:scale-110 active:scale-95 transition-all z-20"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    nextImage();
                  }}
                  className="absolute right-0 w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-all z-10"
                >
                  <ChevronRight size={24} />
                </button>
              </div>

              {/* Lightbox Thumbnails Strip */}
              {galleryItems.length > 1 && (
                <div
                  className="flex gap-2.5 justify-center py-4 overflow-x-auto no-scrollbar"
                  onClick={(e) => e.stopPropagation()}
                >
                  {galleryItems.map((item, index) => {
                    const isVideo = item.type === 'video';
                    const thumbUrl = isVideo 
                      ? (item.video.thumbnailUrl || getVideoPosterUrl(item.video.url) || '/images/placeholder.svg')
                      : getImageUrl(item.url, { bustCache: false });

                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={cn(
                          "w-12 h-16 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 relative",
                          selectedImage === index
                            ? "border-white scale-105"
                            : "border-transparent opacity-40 hover:opacity-100"
                        )}
                      >
                        <ProtectedImage
                          src={thumbUrl}
                          alt="preview thumb"
                          className="w-full h-full object-cover"
                        />
                        {isVideo && (
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                            <Play size={10} className="text-white fill-current" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
};

export default ProductDetail;
