import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, useLocation, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import SEOHead from '@/components/seo/SEOHead';
import RelatedLinksStrip from '@/components/seo/RelatedLinksStrip';
import { ProductCard } from '@/components/ProductGrid';
import productService, { OccasionData, ProductData } from '@/services/productService';
import api from '@/services/api';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useSeasonalCampaign } from '@/contexts/SeasonalCampaignContext';
import SeasonalCampaignPage from './SeasonalCampaignPage';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles, Filter, X, ArrowUpDown, ChevronRight, Inbox, Clock } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { cn } from '@/lib/utils';
import CategoryResolver from './CategoryResolver';
import NotFound from './NotFound';
import { PriceRangeFilterCard, PRICE_FILTER_MIN, PRICE_FILTER_MAX, TARGET_CATEGORY_SEO } from './ShopPage';
import { getProductEffectivePrice } from '@/utils/pricing';

export interface OccasionSeoConfig {
  name: string;
  h1: string;
  title: string;
  description: string;
  icon: string;
  accentColor: string;
  keywords: string[];
  primaryKeyword?: string;
  introHeading?: string;
  introBody?: string;
  faqs?: Array<{ q: string; a: string }>;
}

export const OCCASION_SEO_MAP: Record<string, OccasionSeoConfig> = {
  romance: {
    name: 'Romance',
    h1: 'Romantic Flowers & Rose Bouquets in Hyderabad',
    title: 'Romantic Flowers & Rose Bouquets Hyderabad | SBFlorist',
    description: 'Express love with romantic red rose bouquets, luxury floral boxes & chocolate combos in Hyderabad. Same-day & midnight delivery by Spring Blossoms Florist.',
    icon: 'Heart',
    accentColor: '#E11D48',
    primaryKeyword: 'romantic flowers hyderabad',
    keywords: ['romance', 'romantic', 'love', 'rose', 'red rose', 'valentine', 'anniversary'],
    introHeading: 'Handcrafted Romantic Flowers & Midnight Surprises in Hyderabad',
    introBody: 'Make every romantic gesture unforgettable with long-stemmed Dutch red roses, heart-shaped rose arrangements, Ferrero Rocher chocolate bouquets, and fresh cake combos styled daily at our Mehdipatnam studio. Order before 6:00 PM IST for same-day delivery across Hyderabad and Secunderabad, or choose our 11:00 PM – 11:59 PM midnight slot.',
    faqs: [
      { q: 'Which romantic flowers are most popular for delivery in Hyderabad?', a: '20-stem and 50-stem red Dutch rose bouquets, heart-shaped rose arrangements, pink oriental lilies, and Ferrero Rocher rose combos are our top romantic flower choices across Hyderabad.' },
      { q: 'Can I book midnight romantic flower delivery in Hyderabad?', a: 'Yes. Choose our Midnight Express slot (11:00 PM – 11:59 PM, ₹300) at checkout to surprise your partner across serviceable Hyderabad and Secunderabad PIN codes.' },
    ],
  },
  birthday: {
    name: 'Birthday',
    h1: 'Birthday Flowers, Bouquets & Cake Combos in Hyderabad',
    title: 'Birthday Flowers Hyderabad | Bouquets & Cakes | SBFlorist',
    description: 'Order fresh birthday flower bouquets, roses, lilies, celebration cakes & birthday combos in Hyderabad with same-day & midnight delivery from SBFlorist.',
    icon: 'Cake',
    accentColor: '#D97706',
    primaryKeyword: 'birthday flowers hyderabad',
    keywords: ['birthday', 'bday', 'cake', 'celebration', 'bouquet'],
    introHeading: 'Fresh Birthday Flowers, Cakes & Surprise Combos Delivered in Hyderabad',
    introBody: 'Brighten their special day with cheerful sunflowers, colorful Dutch rose bouquets, fragrant pink lilies, exotic purple orchids, and freshly baked Chocolate, Red Velvet, Black Forest, or Pineapple cakes. Every birthday order includes a complimentary printed message card and free standard delivery on your first order or orders ₹999+.',
    faqs: [
      { q: 'Can I send birthday flowers and cake together on the same day in Hyderabad?', a: 'Yes. Place your order before 6:00 PM IST for same-day standard delivery (9:00 AM – 9:00 PM) across Hyderabad and Secunderabad—or select Midnight Delivery (11:00 PM – 11:59 PM, ₹300).' },
      { q: 'What are the best birthday flowers to gift in Hyderabad?', a: 'Yellow and pink rose bouquets, golden sunflowers, fragrant oriental lilies, orchid baskets, and rose-plus-cake combos are customer favorites for birthdays.' },
    ],
  },
  sympathy: {
    name: 'Sympathy',
    h1: 'Sympathy Flowers & Condolence Wreaths in Hyderabad',
    title: 'Sympathy Flowers & Condolence Wreaths Hyderabad | SBFlorist',
    description: 'Send respectful white lily bouquets, chrysanthemum wreaths & condolence flower arrangements across Hyderabad & Secunderabad from Spring Blossoms Florist.',
    icon: 'Flower2',
    accentColor: '#475569',
    primaryKeyword: 'sympathy flowers hyderabad',
    keywords: ['sympathy', 'condolence', 'white', 'lily', 'lilies', 'peace', 'memorial'],
    introHeading: 'Dignified White Floral Tributes & Sympathy Arrangements',
    introBody: 'Convey quiet comfort and heartfelt respect with serene white rose bouquets, pure white lily and orchid arrangements, and handcrafted carnation-and-chrysanthemum condolence wreaths prepared promptly at our Mehdipatnam studio for respectful same-day delivery across Hyderabad and Secunderabad.',
    faqs: [
      { q: 'How quickly can sympathy flowers or condolence wreaths be delivered in Hyderabad?', a: 'Orders placed before 6:00 PM IST qualify for same-day delivery across Hyderabad and Secunderabad. For urgent memorial timings, call our studio directly at +91 99496 83222.' },
      { q: 'Which flowers are appropriate for condolences in Hyderabad?', a: 'Pure white lilies, white roses, white chrysanthemums, orchids, and peaceful carnation wreaths are traditional, dignified choices.' },
    ],
  },
  anniversary: {
    name: 'Anniversary',
    h1: 'Anniversary Flowers, Luxury Roses & Combos in Hyderabad',
    title: 'Anniversary Flowers Hyderabad | Roses & Combos | SBFlorist',
    description: 'Celebrate milestones with luxury anniversary rose bouquets, orchids, cakes & gift hampers in Hyderabad. Same-day & midnight delivery by Spring Blossoms Florist.',
    icon: 'Sparkles',
    accentColor: '#BE123C',
    primaryKeyword: 'anniversary flowers hyderabad',
    keywords: ['anniversary', 'romance', 'rose', 'combo', 'couple', 'celebration'],
    introHeading: 'Luxury Anniversary Bouquets, Milestone Stands & Midnight Combos',
    introBody: 'Honor every year together with timeless 20, 50, or 100 red Dutch rose bouquets, romantic Ferrero Rocher rose wraps, bespoke custom-number floral stands for 25th and 50th anniversaries, and paired Red Velvet or Chocolate cake combos delivered fresh across Hyderabad and Secunderabad.',
    faqs: [
      { q: 'What are the best anniversary flowers for delivery in Hyderabad?', a: 'Long-stem red Dutch roses, red-and-white rose harmony bouquets, fragrant Oriental lilies, purple orchids, and custom milestone number arrangements are top anniversary picks.' },
      { q: 'Do you deliver anniversary flowers and cakes at midnight in Hyderabad?', a: 'Yes. Select our Midnight Express slot (11:00 PM – 11:59 PM, ₹300) during checkout for punctual midnight anniversary surprises.' },
    ],
  },
  'get-well-soon': {
    name: 'Get Well Soon',
    h1: 'Get Well Soon Flowers & Cheerful Bouquets in Hyderabad',
    title: 'Get Well Soon Flowers Hyderabad | Same-Day Delivery | SBFlorist',
    description: 'Brighten their recovery with cheerful get well soon bouquets, sunflowers, low-pollen orchids & indoor plants delivered to homes & hospitals in Hyderabad.',
    icon: 'Sun',
    accentColor: '#059669',
    primaryKeyword: 'get well soon flowers hyderabad',
    keywords: ['get well', 'get-well-soon', 'recovery', 'cheerful', 'yellow', 'sunflower', 'plant', 'basket'],
    introHeading: 'Uplifting Get Well Soon Blooms & Easy-Care Recovery Gifts',
    introBody: 'Send warmth and speedy recovery wishes to homes or hospital corridors across Banjara Hills, Jubilee Hills, Somajiguda, Gachibowli, and Secunderabad. Choose cheerful yellow rose and sunflower bouquets, neat ready-to-display glass vase arrangements, or calm indoor peace lily and jade planters.',
    faqs: [
      { q: 'Which flowers are best for hospital get well soon delivery in Hyderabad?', a: 'Low-pollen yellow roses, sunflowers, carnations, purple orchids in glass vases, and compact tabletop indoor plants are ideal for hospital rooms and home recovery.' },
      { q: 'Can you deliver get well soon flowers to hospitals in Hyderabad?', a: 'Yes. Provide the hospital name, patient/recipient name, room or reception details, and an attendant phone number at checkout for smooth hand-delivery.' },
    ],
  },
  congratulations: {
    name: 'Congratulations',
    h1: 'Congratulations Flowers, Bouquets & Hampers in Hyderabad',
    title: 'Congratulations Flowers Hyderabad | Bouquets & Gifts | SBFlorist',
    description: 'Celebrate promotions, graduations, new ventures & milestones with congratulations flowers, orchids & gift hampers in Hyderabad from Spring Blossoms Florist.',
    icon: 'Award',
    accentColor: '#7C3AED',
    primaryKeyword: 'congratulations flowers hyderabad',
    keywords: ['congratulations', 'congrats', 'success', 'achievement', 'bouquet', 'combo'],
    introHeading: 'Vibrant Congratulations Flowers for Promotions, Graduations & Openings',
    introBody: 'Applaud career milestones, business openings, graduations, and new homes across HITEC City, Gachibowli, Madhapur, Banjara Hills, and Secunderabad with bold sunflower bouquets, exotic purple orchid vases, grand celebration baskets, and gourmet Ferrero Rocher gift hampers.',
    faqs: [
      { q: 'What flowers symbolize success and congratulations?', a: 'Bright sunflowers, yellow and orange roses, purple Dendrobium orchids, Bird of Paradise baskets, and grand floral stands are popular congratulations gifts in Hyderabad.' },
      { q: 'Do you deliver congratulations flowers to offices in HITEC City and Gachibowli?', a: 'Yes. We deliver directly to corporate receptions and offices across HITEC City (500081), Gachibowli (500046), Madhapur (500081), Kondapur (500084), and Begumpet (500016).' },
    ],
  },
  'love-romance': {
    name: 'Love & Romance',
    h1: 'Love & Romance Flowers & Midnight Gifts in Hyderabad',
    title: 'Love & Romance Flowers Hyderabad | Red Roses | SBFlorist',
    description: 'Send romantic red rose bouquets, luxury floral boxes & midnight surprises across Hyderabad & Secunderabad with Spring Blossoms Florist.',
    icon: 'Heart',
    accentColor: '#E11D48',
    primaryKeyword: 'love and romance flowers hyderabad',
    keywords: ['romance', 'romantic', 'love', 'rose', 'red rose', 'heart', 'anniversary'],
  },
  wedding: {
    name: 'Wedding',
    h1: 'Wedding Flowers, Luxury Baskets & Floral Stands in Hyderabad',
    title: 'Wedding Flowers Hyderabad | Luxury Baskets & Stands | SBFlorist',
    description: 'Order grand wedding flower baskets, white & red rose bouquets, floral stands & luxury gifting hampers delivered across Hyderabad by Spring Blossoms Florist.',
    icon: 'Sparkles',
    accentColor: '#DB2777',
    primaryKeyword: 'wedding flowers hyderabad',
    keywords: ['wedding', 'white', 'orchid', 'lily', 'basket', 'luxury', 'rose'],
    introHeading: 'Grand Wedding Floral Baskets, Celebration Stands & Couple Gifts',
    introBody: 'Celebrate Hyderabad weddings, engagements, and receptions with showstopping tiered floral stands, ivory-and-crimson rose baskets, exotic white orchid and Oriental lily arrangements, and luxury Ferrero Rocher floral towers handcrafted at our Mehdipatnam studio since 2006.',
    faqs: [
      { q: 'Can I order grand wedding flower stands and luxury baskets in Hyderabad?', a: 'Yes. We craft multi-tiered floral stands, majestic rose-and-lily pyramids, and luxury woven baskets delivered directly to wedding venues and homes across Hyderabad and Secunderabad.' },
      { q: 'How far in advance should I book custom wedding floral gifts?', a: 'Standard wedding bouquets and baskets are available for same-day delivery before 6:00 PM IST. For large custom floral towers or bespoke event orders, call +91 99496 83222 at least 24 hours ahead.' },
    ],
  },
  housewarming: {
    name: 'Housewarming',
    h1: 'Housewarming Flowers & Live Plant Gifts in Hyderabad',
    title: 'Housewarming Flowers & Plant Gifts Hyderabad | SBFlorist',
    description: 'Send auspicious housewarming flower vase arrangements, live indoor plants & floral baskets across Hyderabad & Secunderabad from Spring Blossoms Florist.',
    icon: 'Home',
    accentColor: '#059669',
    primaryKeyword: 'housewarming flowers hyderabad',
    keywords: ['housewarming', 'plant', 'jade', 'money plant', 'vase', 'lily', 'basket'],
  },
  'thank-you': {
    name: 'Thank You',
    h1: 'Thank You Flowers & Gratitude Gifts in Hyderabad',
    title: 'Thank You Flowers & Gratitude Gifts Hyderabad | SBFlorist',
    description: 'Express heartfelt appreciation with pink rose bouquets, carnation arrangements & gourmet gift hampers delivered across Hyderabad by Spring Blossoms Florist.',
    icon: 'HeartHandshake',
    accentColor: '#EC4899',
    primaryKeyword: 'thank you flowers hyderabad',
    keywords: ['thank you', 'gratitude', 'pink', 'carnation', 'rose', 'hamper'],
  },
  'baby-shower': {
    name: 'Baby Shower',
    h1: 'Baby Shower & New Baby Flowers in Hyderabad',
    title: 'Baby Shower & New Baby Flowers Hyderabad | SBFlorist',
    description: 'Welcome little ones with cheerful pastel rose, lily & floral basket bouquets delivered across Hyderabad & Secunderabad by Spring Blossoms Florist.',
    icon: 'Sparkles',
    accentColor: '#F472B6',
    primaryKeyword: 'baby shower flowers hyderabad',
    keywords: ['baby', 'pastel', 'pink', 'white', 'yellow', 'bouquet', 'basket'],
  },
  'mothers-day': {
    name: "Mother's Day",
    h1: "Mother's Day Flowers, Cakes & Gift Hampers in Hyderabad",
    title: "Mother's Day Flowers Hyderabad | Bouquets & Cakes | SBFlorist",
    description: "Celebrate Mom in Hyderabad with pink carnations, fragrant lilies, live indoor plants & celebration cakes. Same-day & midnight delivery by Spring Blossoms Florist.",
    icon: 'Heart',
    accentColor: '#DB2777',
    primaryKeyword: "mother's day flowers hyderabad",
    keywords: ['mother', 'carnation', 'lily', 'pink', 'rose', 'cake', 'plant'],
    introHeading: "Thoughtful Mother's Day Bouquets, Carnations & Cake Combos",
    introBody: "Show your gratitude with soft pink carnations, fragrant Oriental lilies, blush rose baskets, serene indoor peace lily plants, and freshly baked celebration cakes delivered straight to Mom's doorstep anywhere across serviceable Hyderabad and Secunderabad PIN codes.",
    faqs: [
      { q: "Which flowers are most meaningful for Mother's Day?", a: "Pink carnations (symbolizing a mother's gratitude and love), fragrant pink Oriental lilies, pastel Dutch roses, and blooming peace lily indoor plants are classic Mother's Day favorites." },
      { q: "Is same-day Mother's Day delivery available in Hyderabad?", a: "Yes. Orders placed before 6:00 PM IST qualify for same-day delivery across Hyderabad and Secunderabad—we recommend booking early on Mother's Day weekend for preferred slots." },
    ],
  },
  'fathers-day': {
    name: "Father's Day",
    h1: "Father's Day Flowers, Plants & Gift Hampers in Hyderabad",
    title: "Father's Day Flowers & Gifts Hyderabad | Plants & Cakes | SBFlorist",
    description: "Surprise Dad in Hyderabad with exotic orchids, indoor desk plants, gourmet chocolate hampers & fresh cakes with same-day delivery from SBFlorist.",
    icon: 'Award',
    accentColor: '#0284C7',
    primaryKeyword: "father's day gifts hyderabad",
    keywords: ['father', 'orchid', 'plant', 'chocolate', 'hamper', 'cake', 'vase'],
    introHeading: "Refined Father's Day Orchids, Desk Plants & Chocolate Hampers",
    introBody: "Celebrate Dad with architectural purple or white orchid vase arrangements, low-maintenance jade, snake, and bonsai indoor plants, indulgent Ferrero Rocher chocolate hampers, and freshly baked Chocolate or Butterscotch cakes delivered across Hyderabad and Secunderabad.",
    faqs: [
      { q: "What are the best Father's Day gifts to order online in Hyderabad?", a: "Indoor desk plants in gold-tone planters, purple orchid glass vases, gourmet chocolate hampers, and cake-and-bouquet combos are top Father's Day choices." },
      { q: "Do Father's Day orders include a custom greeting message?", a: "Yes. Every order includes a complimentary printed message card where you can add your personal note for Dad at checkout." },
    ],
  },
  'womens-day': {
    name: "Women's Day",
    h1: "Women's Day Flowers & Gifts in Hyderabad",
    title: "Women's Day Flowers & Gifts Hyderabad | SBFlorist",
    description: "Celebrate Women's Day with fresh pink roses, fragrant lilies, orchids & curated gift sets delivered across Hyderabad & Secunderabad by SBFlorist.",
    icon: 'Sparkles',
    accentColor: '#C026D3',
    primaryKeyword: "women's day flowers hyderabad",
    keywords: ['women', 'pink', 'rose', 'orchid', 'lily', 'bouquet', 'chocolate'],
  },
  'friendship-day': {
    name: 'Friendship Day',
    h1: 'Friendship Day Flowers & Gifts in Hyderabad',
    title: 'Friendship Day Flowers & Yellow Roses Hyderabad | SBFlorist',
    description: 'Celebrate best friends with sunny yellow roses, golden sunflowers, chocolate bouquets & gift combos across Hyderabad & Secunderabad by SBFlorist.',
    icon: 'Sun',
    accentColor: '#D97706',
    primaryKeyword: 'friendship day flowers hyderabad',
    keywords: ['friendship', 'yellow', 'sunflower', 'chocolate', 'rose', 'combo'],
  },
  'teachers-day': {
    name: "Teacher's Day",
    h1: "Teacher's Day Flowers & Appreciation Gifts in Hyderabad",
    title: "Teacher's Day Flowers & Gifts Hyderabad | SBFlorist",
    description: "Honor mentors and teachers with fresh bouquets, elegant orchids, indoor desk plants & appreciation gift hampers delivered across Hyderabad by SBFlorist.",
    icon: 'Award',
    accentColor: '#0D9488',
    primaryKeyword: "teacher's day flowers hyderabad",
    keywords: ['teacher', 'carnation', 'orchid', 'plant', 'bouquet', 'sunflower', 'thank you'],
  },
  'valentines-day': {
    name: "Valentine's Day",
    h1: "Valentine's Day Flowers, Red Roses & Combos in Hyderabad",
    title: "Valentine's Day Flowers Hyderabad | Red Roses & Gifts | SBFlorist",
    description: "Send romantic Dutch red roses, heart-shaped rose arrangements, cakes & midnight Valentine's Day surprises in Hyderabad from Spring Blossoms Florist.",
    icon: 'Heart',
    accentColor: '#E11D48',
    primaryKeyword: "valentine's day flowers hyderabad",
    keywords: ['valentine', 'red rose', 'rose', 'romantic', 'chocolate', 'combo'],
    introHeading: "Valentine's Day Dutch Red Roses, Chocolate Bouquets & Midnight Delivery",
    introBody: "Celebrate Valentine's Week across Hyderabad and Secunderabad with premium 20, 50, 100, and 300 red Dutch rose bouquets, Ferrero Rocher romantic hampers, heart-shaped floral arrangements, and fresh Red Velvet or Chocolate cake combos delivered directly from our Mehdipatnam studio.",
    faqs: [
      { q: "Can I pre-book Valentine's Day midnight flower delivery in Hyderabad?", a: "Yes. You can pre-book Valentine's Day same-day or Midnight Express (11:00 PM – 11:59 PM) slots in advance to guarantee availability of premium red Dutch roses." },
      { q: "What Valentine's Day combos are available at SBFlorist?", a: "Choose from red rose bouquets paired with Ferrero Rocher chocolates, Red Velvet or Chocolate cakes, and personalized greeting cards." },
    ],
  },
  diwali: {
    name: 'Diwali',
    h1: 'Diwali Flowers, Festive Hampers & Plant Gifts in Hyderabad',
    title: 'Diwali Flowers & Festive Gift Hampers Hyderabad | SBFlorist',
    description: 'Send auspicious Diwali floral baskets, gourmet chocolate hampers & indoor gifting plants across Hyderabad & Secunderabad by Spring Blossoms Florist.',
    icon: 'Sparkles',
    accentColor: '#D97706',
    primaryKeyword: 'diwali flowers and gift hampers hyderabad',
    keywords: ['diwali', 'festive', 'hamper', 'chocolate', 'basket', 'plant', 'flower'],
  },
  christmas: {
    name: 'Christmas',
    h1: 'Christmas Flowers, Cakes & Holiday Hampers in Hyderabad',
    title: 'Christmas Flowers & Holiday Cakes Hyderabad | SBFlorist',
    description: 'Celebrate Christmas in Hyderabad with festive red & white flower bouquets, fresh celebration cakes & holiday chocolate hampers from Spring Blossoms Florist.',
    icon: 'Sparkles',
    accentColor: '#DC2626',
    primaryKeyword: 'christmas flowers hyderabad',
    keywords: ['christmas', 'holiday', 'red', 'white', 'cake', 'hamper', 'chocolate'],
    introHeading: 'Festive Red & White Christmas Blooms, Cakes & Chocolate Hampers',
    introBody: 'Bring holiday cheer to homes and offices across Hyderabad and Secunderabad with crimson-and-ivory rose bouquets, fragrant white Oriental lilies, gourmet chocolate celebration hampers, indoor greenery planters, and freshly baked Chocolate or Red Velvet cakes.',
    faqs: [
      { q: 'Which flowers are popular for Christmas gifting in Hyderabad?', a: 'Red and white rose bouquets, crimson carnation baskets, white Oriental lilies, and holiday chocolate-and-rose hampers are seasonal Christmas favorites.' },
      { q: 'Is Christmas Eve and Christmas Day delivery available in Hyderabad?', a: 'Yes. Our studio operates 7 days a week (8:00 AM – 11:00 PM) with same-day standard delivery (before 6:00 PM IST) and midnight delivery slots across Hyderabad and Secunderabad.' },
    ],
  },
  'new-year': {
    name: 'New Year',
    h1: 'New Year Flowers, Cakes & Celebration Gifts in Hyderabad',
    title: 'New Year Flowers, Cakes & Gift Hampers Hyderabad | SBFlorist',
    description: 'Welcome the New Year in Hyderabad with fresh bouquets, celebration cakes, auspicious indoor plants & midnight gift combos from Spring Blossoms Florist.',
    icon: 'Sparkles',
    accentColor: '#7C3AED',
    primaryKeyword: 'new year flowers hyderabad',
    keywords: ['new year', 'celebration', 'cake', 'combo', 'plant', 'bouquet', 'hamper'],
  },
};

const formatSlugLabel = (rawSlug?: string): string => {
  if (!rawSlug) return 'Occasions';
  return rawSlug
    .split('-')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const OccasionProductsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { formatPrice } = useCurrency();

  const normalizedSlug = (slug || '').trim().toLowerCase();
  const canonicalLookupSlug = normalizedSlug === 'weddings' ? 'wedding' : normalizedSlug;
  const isExplicitOccasionPath = location.pathname.toLowerCase().startsWith('/occasions');
  const staticOccasionConfig = canonicalLookupSlug ? OCCASION_SEO_MAP[canonicalLookupSlug] : undefined;
  const isKnownOccasion = Boolean(isExplicitOccasionPath || (staticOccasionConfig && !TARGET_CATEGORY_SEO[normalizedSlug]));

  const { isSeasonalCampaignSlug } = useSeasonalCampaign();
  const isSeasonal = Boolean(normalizedSlug && isSeasonalCampaignSlug(normalizedSlug));

  // If this route corresponds to a Seasonal Campaign:
  // 1. If reached via /occasions/:slug (e.g. /occasions/diwali), redirect cleanly to /diwali direct
  // 2. If reached via /:slug (e.g. /diwali), render the dedicated Seasonal Campaign page directly
  if (isSeasonal) {
    if (isExplicitOccasionPath) {
      return <Navigate to={`/${normalizedSlug}`} replace />;
    }
    return <SeasonalCampaignPage slug={normalizedSlug} />;
  }

  const [occasion, setOccasion] = useState<OccasionData | null>(null);
  const [products, setProducts] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(Boolean(normalizedSlug));
  const [error, setError] = useState<string | null>(null);

  // Filter States
  const [sortOption, setSortOption] = useState<string>('featured');
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([PRICE_FILTER_MIN, PRICE_FILTER_MAX]);
  const [sameDayOnly, setSameDayOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [isDesktopPriceOpen, setIsDesktopPriceOpen] = useState(true);
  const [isMobilePriceOpen, setIsMobilePriceOpen] = useState(true);

  useEffect(() => {
    if (!normalizedSlug) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const loadOccasionData = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await productService.getProductsByOccasion(canonicalLookupSlug, undefined, { compact: true });
        if (!isMounted) return;
        setOccasion(data.occasion);
        setProducts(data.products || []);
      } catch (err: any) {
        console.error('Error fetching occasion products:', err);
        if (!isMounted) return;

        // If this is a known occasion route (/occasions/* or in OCCASION_SEO_MAP), try fallback product matching
        if (isKnownOccasion) {
          try {
            const res = await api.get('/products');
            if (!isMounted) return;
            const allProducts: ProductData[] = res.data?.products || (Array.isArray(res.data) ? res.data : []);
            const keywords = staticOccasionConfig?.keywords || [normalizedSlug.replace(/-/g, ' ')];
            const matched = allProducts.filter((p: any) => {
              const haystack = [
                p.title,
                p.name,
                p.description,
                p.category,
                ...(Array.isArray(p.categories) ? p.categories : []),
                ...(Array.isArray(p.occasions) ? p.occasions : []),
                ...(Array.isArray(p.tags) ? p.tags : []),
              ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();
              return keywords.some(kw => haystack.includes(kw.toLowerCase()));
            });
            setProducts(matched.length > 0 ? matched : allProducts.slice(0, 12));
          } catch (_) {
            setProducts([]);
          }
        } else {
          setError(err.response?.data?.message || 'Failed to load products for this occasion');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadOccasionData();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    return () => {
      isMounted = false;
    };
  }, [normalizedSlug, isKnownOccasion, staticOccasionConfig]);

  // Extract all unique categories/types available in these products to build filters
  const uniqueTypes = useMemo(() => {
    const types = new Set<string>();
    products.forEach(p => {
      if (p.category) types.add(p.category);
    });
    return Array.from(types);
  }, [products]);

  // Filter & Sort logic
  const filteredAndSortedProducts = useMemo(() => {
    let result = [...products];

    // Filter by type/category
    if (selectedSubcategories.length > 0) {
      result = result.filter(p => selectedSubcategories.includes(p.category));
    }

    // Filter by delivery speed
    if (sameDayOnly) {
      result = result.filter(p => p.sameDay !== false);
    }

    // Filter by price (accounting for currency conversions)
    result = result.filter(p => {
      const discountedPrice = getProductEffectivePrice(p);
      return discountedPrice >= priceRange[0] && discountedPrice <= priceRange[1];
    });

    // Sort options
    switch (sortOption) {
      case 'price-asc':
        result.sort((a, b) => {
          const priceA = getProductEffectivePrice(a);
          const priceB = getProductEffectivePrice(b);
          return priceA - priceB;
        });
        break;
      case 'price-desc':
        result.sort((a, b) => {
          const priceA = getProductEffectivePrice(a);
          const priceB = getProductEffectivePrice(b);
          return priceB - priceA;
        });
        break;
      case 'rating':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'newest':
        result.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
        break;
      case 'featured':
      default:
        break;
    }

    return result;
  }, [products, selectedSubcategories, sameDayOnly, priceRange, sortOption]);

  const handleSubcategoryToggle = (type: string) => {
    setSelectedSubcategories(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleClearFilters = () => {
    setSelectedSubcategories([]);
    setPriceRange([PRICE_FILTER_MIN, PRICE_FILTER_MAX]);
    setSameDayOnly(false);
    setSortOption('featured');
  };

  // For root-level /:slug routes that are NOT known occasions, wait for API or delegate to CategoryResolver
  if (!isKnownOccasion) {
    if (normalizedSlug && TARGET_CATEGORY_SEO[normalizedSlug]) {
      return <CategoryResolver />;
    }
    if (loading) {
      return (
        <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-slate-500 font-medium">Loading collection...</p>
        </div>
      );
    }
    if (error || !occasion) {
      return <CategoryResolver />;
    }
  }

  // Handle /occasions index hub when no slug is provided
  if (!normalizedSlug) {
    const occasionHubFaqs = [
      {
        q: 'Which flowers are best for birthdays and anniversaries in Hyderabad?',
        a: 'For birthdays in Hyderabad, cheerful mixed bouquets, golden sunflowers, pink lilies, and rose-and-cake combos are the most popular choices. For anniversaries and romantic milestones, 12 to 100 long-stem red Dutch roses, pastel Oriental lilies, and luxury chocolate gift hampers make timeless expressions.',
      },
      {
        q: 'Can I order same-day occasion flowers in Hyderabad and Secunderabad?',
        a: 'Yes. Place your order before 6:00 PM IST for same-day standard delivery (9:00 AM – 9:00 PM) across eligible Hyderabad and Secunderabad PIN codes, including Gachibowli, Banjara Hills, Jubilee Hills, and Madhapur. First-time orders and orders ₹999+ qualify for free standard delivery.',
      },
      {
        q: 'Do you offer midnight flower delivery for birthdays and anniversaries?',
        a: 'Yes. Select our Midnight Surprise slot (11:00 PM – 11:59 PM, ₹300) during checkout to send fresh bouquets, cakes, or combos right at midnight.',
      },
      {
        q: 'Can I include a personal message card with occasion flower gifts?',
        a: 'Yes. Every order includes a complimentary printed message card—simply add your birthday, anniversary, romantic, or sympathy note at checkout.',
      },
    ];

    const occasionsHubSchema = [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': 'https://sbflorist.in/occasions#webpage',
        url: 'https://sbflorist.in/occasions',
        name: 'Flowers for All Occasions Hyderabad | Spring Blossoms Florist',
        description:
          'Send flowers for all occasions in Hyderabad — birthday flowers, anniversary roses, romantic bouquets & wedding gifts with same-day delivery. Shop now.',
        isPartOf: { '@id': 'https://sbflorist.in/#website' },
        about: { '@id': 'https://sbflorist.in/#organization' },
        mainEntity: {
          '@type': 'ItemList',
          name: 'Flower Gifting Occasions in Hyderabad',
          numberOfItems: Object.keys(OCCASION_SEO_MAP).length,
          itemListElement: Object.entries(OCCASION_SEO_MAP).map(([occSlug, cfg], idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: cfg.h1,
            url: `https://sbflorist.in/occasions/${occSlug}`,
          })),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': 'https://sbflorist.in/occasions#faq',
        mainEntity: occasionHubFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      },
    ];

    return (
      <div className="bg-slate-50/30 min-h-screen py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <SEOHead
          title="Flowers for All Occasions Hyderabad | Spring Blossoms Florist"
          description="Send flowers for all occasions in Hyderabad — birthday flowers, anniversary roses, romantic bouquets & wedding gifts with same-day delivery. Shop now."
          keywords="flowers for all occasions hyderabad, birthday flowers hyderabad, anniversary flowers hyderabad, romantic flowers hyderabad, flower gifts hyderabad"
          canonical="/occasions"
          jsonLd={occasionsHubSchema}
          breadcrumbs={[
            { name: 'Home', item: '/' },
            { name: 'Flowers for All Occasions', item: '/occasions' },
          ]}
        />

        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-6">
          <Link to="/" className="hover:text-rose-700 transition-colors">Home</Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-slate-900">Flowers for All Occasions</span>
        </nav>

        {/* Primary H1 & Occasion Overview */}
        <header className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Handcrafted in Hyderabad Since 2006
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-slate-900 tracking-tight mb-4">
            Flowers for All Occasions in Hyderabad
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Whether you are sending joyful birthday flowers, milestone anniversary roses, romantic bouquets, festive
            flower gifts, or peaceful sympathy tributes across Hyderabad and Secunderabad, Spring Blossoms Florist
            handcrafts every arrangement fresh at our Mehdipatnam studio.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm font-semibold">
            <Link to="/occasions/birthday" className="px-4 py-2 rounded-full bg-rose-700 text-white hover:bg-rose-800 transition-colors">
              Birthday Flowers Hyderabad
            </Link>
            <Link to="/occasions/anniversary" className="px-4 py-2 rounded-full bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 transition-colors">
              Anniversary Flowers
            </Link>
            <Link to="/occasions/romance" className="px-4 py-2 rounded-full bg-white text-slate-800 border border-slate-200 hover:border-rose-300 transition-colors">
              Romantic Flowers
            </Link>
            <Link to="/flowers" className="px-4 py-2 rounded-full bg-white text-slate-800 border border-slate-200 hover:border-rose-300 transition-colors">
              Buy Flowers Online
            </Link>
            <Link to="/gift-hampers" className="px-4 py-2 rounded-full bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition-colors">
              Gift Hampers Hyderabad
            </Link>
          </div>
        </header>

        {/* Occasion Cards Grid */}
        <section aria-label="Browse Flower Collections by Occasion">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(OCCASION_SEO_MAP).map(([occSlug, cfg]) => (
              <Link
                key={occSlug}
                to={`/occasions/${occSlug}`}
                className="group bg-white rounded-2xl border border-slate-200/80 hover:border-rose-300 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <h2 className="text-xl font-bold text-slate-900 group-hover:text-rose-700 transition-colors mb-2">
                    {cfg.h1}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{cfg.description}</p>
                </div>
                <span className="mt-4 inline-flex items-center text-xs font-bold text-rose-700">
                  Explore {cfg.name} Collection <ChevronRight className="w-4 h-4 ml-1" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Occasion Flower Shopping FAQs (Visible DOM matching FAQPage JSON-LD) */}
        <section className="mt-14 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-xs">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mb-6">
            Occasion Flower Gifting FAQs in Hyderabad
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {occasionHubFaqs.map((faq) => (
              <article key={faq.q} className="rounded-2xl bg-[#FAF8F5] border border-stone-200/70 p-5">
                <h3 className="text-base font-bold text-slate-900 mb-2">{faq.q}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
              </article>
            ))}
          </div>
        </section>

        <RelatedLinksStrip
          className="mt-10"
          heading="Shop Popular Flower Collections & Hyderabad Delivery"
          categories={[
            { label: 'Buy Flowers Online Hyderabad', href: '/flowers' },
            { label: 'Shop Flower Bouquets Online', href: '/shop/flowers' },
            { label: 'Birthday Flowers', href: '/birthday' },
            { label: 'Anniversary Gifts', href: '/anniversary-gifts' },
            { label: 'Love Arrangements', href: '/love-arrangements' },
            { label: 'Gift Hampers Hyderabad', href: '/gift-hampers' },
            { label: 'Flower & Cake Combos', href: '/combos' },
            { label: 'Buy Live Plants', href: '/plants' },
          ]}
          guides={[
            { label: 'Best Flowers to Gift on Birthdays in Hyderabad', href: '/blog/best-flowers-to-gift-on-birthdays-in-hyderabad' },
            { label: 'Best Anniversary Flowers in Hyderabad', href: '/blog/best-anniversary-flowers-in-hyderabad' },
            { label: 'Flower Meanings & Symbolism Gifting Guide', href: '/blog/flower-meanings-and-symbolism-gifting-guide' },
          ]}
        />
      </div>
    );
  }

  // If the slug is not a known static occasion, and failed to fetch a valid occasion or has 0 products on non-occasion paths, render NotFound with noindex
  if (normalizedSlug && !staticOccasionConfig && !occasion && !loading && (error || (!isExplicitOccasionPath && products.length === 0))) {
    return <NotFound />;
  }

  const displayName = staticOccasionConfig?.name || occasion?.name || formatSlugLabel(normalizedSlug);
  const headingText = staticOccasionConfig?.h1 || (occasion?.name ? `${occasion.name} Flowers & Gifts` : `${displayName} Flowers & Gifts`);
  const seoTitle = staticOccasionConfig?.title || occasion?.seoTitle || `${headingText} | Spring Blossoms Florist`;
  const seoDesc =
    staticOccasionConfig?.description ||
    occasion?.seoDescription ||
    `Explore handcrafted flowers, bouquets, cakes, and gift sets for ${displayName} at Spring Blossoms Florist.`;
  const canonicalPath = isExplicitOccasionPath || staticOccasionConfig ? `/occasions/${normalizedSlug}` : `/${normalizedSlug}`;
  const accentColor = occasion?.accentColor || staticOccasionConfig?.accentColor || '#D4AF37';
  const iconName = occasion?.icon || staticOccasionConfig?.icon || 'Sparkles';
  const bannerUrl = occasion?.banner;

  const occasionFaqs = staticOccasionConfig?.faqs || [];
  const occasionJsonLd = occasionFaqs.length > 0
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: occasionFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      }
    : undefined;

  return (
    <div className="bg-slate-50/30 min-h-screen">
      <SEOHead
        title={seoTitle}
        description={seoDesc}
        keywords={staticOccasionConfig?.primaryKeyword
          ? [staticOccasionConfig.primaryKeyword, ...(staticOccasionConfig.keywords || []).map((k) => `${k} flowers hyderabad`)].slice(0, 10).join(', ')
          : undefined}
        canonical={canonicalPath}
        ogImage={occasion?.thumbnail}
        jsonLd={occasionJsonLd}
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Occasions', item: '/occasions' },
          { name: displayName, item: canonicalPath },
        ]}
      />

      {/* Breadcrumb Nav */}
      <div className="w-full max-w-7xl 2xl:max-w-9xl 3xl:max-w-11xl 4xl:max-w-qhd mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 pt-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Link to="/" className="hover:text-slate-800 transition-colors">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/occasions" className="hover:text-slate-800 transition-colors">Occasions</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-slate-800">{displayName}</span>
        </nav>
      </div>

      {/* Main content grid */}
      <div className="w-full max-w-7xl 2xl:max-w-9xl 3xl:max-w-11xl 4xl:max-w-qhd mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* Desktop Filter Sidebar */}
          <aside className="w-full lg:w-64 flex-shrink-0 hidden lg:block space-y-6">
            <CardFilters
              uniqueTypes={uniqueTypes}
              selectedSubcategories={selectedSubcategories}
              handleSubcategoryToggle={handleSubcategoryToggle}
              priceRange={priceRange}
              setPriceRange={setPriceRange}
              sameDayOnly={sameDayOnly}
              setSameDayOnly={setSameDayOnly}
              handleClearFilters={handleClearFilters}
              formatPrice={formatPrice}
              isPriceOpen={isDesktopPriceOpen}
              setIsPriceOpen={setIsDesktopPriceOpen}
            />
          </aside>

          {/* Grid Area */}
          <div className="flex-1 space-y-6">
            {/* Sorting and Mobile Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
              <span className="text-xs sm:text-sm font-semibold text-slate-500">
                Showing <span className="text-slate-900 font-bold">{filteredAndSortedProducts.length}</span> products
              </span>

              <div className="flex items-center gap-2.5 self-end sm:self-auto">
                {/* Mobile Filter Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden h-9 text-xs flex items-center gap-1.5 border-slate-200"
                >
                  <Filter className="h-3.5 w-3.5" /> Filters
                </Button>

                {/* Sort dropdown */}
                <div className="flex items-center gap-2">
                  <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                  <select
                    value={sortOption}
                    onChange={e => setSortOption(e.target.value)}
                    className="h-9 text-xs border rounded-md px-2.5 bg-white font-semibold text-slate-700 cursor-pointer focus:outline-none"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="newest">New Arrivals</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4 md:gap-5">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={`occ-skel-${idx}`}
                    className="h-80 rounded-2xl bg-white border border-slate-100 p-4 animate-pulse space-y-3"
                  >
                    <div className="w-full h-44 bg-slate-100 rounded-xl" />
                    <div className="h-4 bg-slate-100 rounded w-3/4" />
                    <div className="h-3 bg-slate-50 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : filteredAndSortedProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white border rounded-2xl p-6 text-center gap-3">
                <Inbox className="h-10 w-10 text-slate-350" />
                <h3 className="font-semibold text-lg text-slate-800">No Matching Gifts</h3>
                <p className="text-slate-500 text-sm max-w-xs">
                  Try clearing your filters or widening your budget price range to find items.
                </p>
                <Button onClick={handleClearFilters} size="sm" className="bg-slate-900 text-white font-semibold mt-1">
                  Reset All Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-2.5 sm:gap-4 md:gap-5 2xl:gap-6">
                {filteredAndSortedProducts.map(product => (
                  <ProductCard key={product._id} product={product as any} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Occasion Page Banner Hero (Editorial Bottom Intro) */}
      <div className="w-full max-w-7xl 2xl:max-w-9xl 3xl:max-w-11xl 4xl:max-w-qhd mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 pb-16">
        <div
          className="relative rounded-2xl overflow-hidden min-h-[220px] md:min-h-[280px] flex items-center justify-center p-6 bg-gradient-to-r from-bloom-pink-500/20 via-rose-500/5 to-amber-500/10 border border-slate-100 shadow-sm"
          style={{
            backgroundImage: bannerUrl ? `url(${bannerUrl})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          {bannerUrl && <div className="absolute inset-0 bg-black/35 z-10" />}

          <div className={cn(
            "relative z-20 text-center max-w-2xl px-4",
            bannerUrl ? "text-white" : "text-slate-900"
          )}>
            <div
              className={cn(
                "inline-flex p-3 rounded-full mx-auto shadow-inner mb-3.5",
                bannerUrl ? "bg-white/10 backdrop-blur-md text-white" : "bg-white text-slate-850"
              )}
            >
              {React.createElement((LucideIcons as any)[iconName] || Sparkles, {
                className: "h-6 w-6",
                style: { color: bannerUrl ? '#FFFFFF' : accentColor }
              })}
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">{headingText}</h1>
            <p className={cn(
              "text-xs sm:text-sm md:text-base mt-2.5 max-w-xl mx-auto font-medium",
              bannerUrl ? "text-slate-200" : "text-slate-600"
            )}>
              {seoDesc}
            </p>
          </div>
        </div>

        {/* Occasion Editorial Guide & FAQs (Matches FAQPage Schema) */}
        {(staticOccasionConfig?.introBody || occasionFaqs.length > 0) && (
          <section className="mt-10 rounded-2xl border border-slate-100 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            {staticOccasionConfig?.introBody && (
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {staticOccasionConfig.introHeading || `About ${headingText}`}
                </h2>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600">
                  {staticOccasionConfig.introBody}
                </p>
              </div>
            )}

            {occasionFaqs.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-4">
                  Frequently Asked Questions — {displayName} Flowers in Hyderabad
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {occasionFaqs.map((faq, idx) => (
                    <div key={idx} className="rounded-xl bg-slate-50/80 border border-slate-100 p-4">
                      <h3 className="text-sm font-bold text-slate-900">{faq.q}</h3>
                      <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Occasion-to-Category, Guide & Local Delivery Internal Links */}
        <RelatedLinksStrip
          className="mt-10"
          heading={`Explore Related ${headingText} Collections & Guides`}
          categories={[
            { label: 'Fresh Flower Bouquets', href: '/bouquets' },
            { label: 'Rose Bouquets', href: '/roses' },
            { label: 'Flower & Cake Combos', href: '/combos' },
            { label: 'Combo Packs', href: '/combo-packs' },
            { label: 'Celebration Cakes', href: '/cakes' },
            { label: 'Anniversary Gifts', href: '/anniversary-gifts' },
            { label: 'Love Arrangements', href: '/love-arrangements' },
            { label: 'Kids Birthday Gifts', href: '/kids-birthday' },
            { label: 'Party Arrangements', href: '/party-arrangements' },
            { label: "Valentine's Gift Shop", href: '/valentine-shop' },
            { label: 'Chocolate Baskets', href: '/chocolate-baskets' },
            { label: 'Premium Chocolates', href: '/premium-chocolates' },
            { label: 'Buy Live Plants', href: '/plants' },
            { label: 'All Occasions', href: '/occasions' },
          ]}
          guides={[
            { label: 'Best Flowers for Birthday & Anniversary Gifting', href: '/blog/best-flowers-for-birthday-and-anniversary-gifting' },
            { label: 'Flower Meanings & Symbolism Gifting Guide', href: '/blog/flower-meanings-and-symbolism-gifting-guide' },
            { label: 'Flower & Cake Combo Ideas for Midnight Surprises', href: '/blog/flower-and-cake-combo-ideas-for-midnight-surprises' },
          ]}
        />
      </div>

      {/* Mobile Filter Sheet/Drawer Overlay */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setMobileFiltersOpen(false)} />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="relative z-10 w-full max-w-xs h-full bg-white shadow-2xl p-6 flex flex-col justify-between overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b">
                <h2 className="font-black text-lg text-slate-950 flex items-center gap-1.5">
                  <Filter className="h-4.5 w-4.5" /> Filter Options
                </h2>
                <Button variant="ghost" size="icon" onClick={() => setMobileFiltersOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="py-6 space-y-6">
                <CardFilters
                  uniqueTypes={uniqueTypes}
                  selectedSubcategories={selectedSubcategories}
                  handleSubcategoryToggle={handleSubcategoryToggle}
                  priceRange={priceRange}
                  setPriceRange={setPriceRange}
                  sameDayOnly={sameDayOnly}
                  setSameDayOnly={setSameDayOnly}
                  handleClearFilters={handleClearFilters}
                  formatPrice={formatPrice}
                  isPriceOpen={isMobilePriceOpen}
                  setIsPriceOpen={setIsMobilePriceOpen}
                />
              </div>
            </div>

            <div className="border-t pt-4">
              <Button onClick={() => setMobileFiltersOpen(false)} className="w-full bg-slate-900 text-white font-bold h-11">
                Apply Filters
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

// Sub-component for filters fields (keeps layouts DRY)
const CardFilters = ({
  uniqueTypes,
  selectedSubcategories,
  handleSubcategoryToggle,
  priceRange,
  setPriceRange,
  sameDayOnly,
  setSameDayOnly,
  handleClearFilters,
  isPriceOpen,
  setIsPriceOpen
}: {
  uniqueTypes: string[];
  selectedSubcategories: string[];
  handleSubcategoryToggle: (type: string) => void;
  priceRange: [number, number];
  setPriceRange: (range: [number, number]) => void;
  sameDayOnly: boolean;
  setSameDayOnly: (val: boolean) => void;
  handleClearFilters: () => void;
  formatPrice: (price: number) => string;
  isPriceOpen: boolean;
  setIsPriceOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  return (
    <div className="space-y-6">
      {/* Clear Filters Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Filters</h3>
        {(selectedSubcategories.length > 0 || sameDayOnly || priceRange[0] > PRICE_FILTER_MIN || priceRange[1] < PRICE_FILTER_MAX) && (
          <button
            onClick={handleClearFilters}
            className="text-xs text-rose-600 hover:text-rose-700 font-semibold hover:underline flex items-center gap-0.5"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Delivery Speed */}
      <div className="space-y-3">
        <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Delivery Speed</h4>
        <div className="flex items-center gap-2">
          <Checkbox
            id="same-day"
            checked={sameDayOnly}
            onCheckedChange={checked => setSameDayOnly(Boolean(checked))}
          />
          <Label htmlFor="same-day" className="text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer">
            <Clock className="h-3.5 w-3.5 text-emerald-600" />
            Same Day Delivery
          </Label>
        </div>
      </div>

      {/* Filter by Category/Gifting Type */}
      {uniqueTypes.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Gift Category</h4>
          <div className="flex flex-col gap-2.5">
            {uniqueTypes.map(type => (
              <div key={type} className="flex items-center gap-2">
                <Checkbox
                  id={`type-${type}`}
                  checked={selectedSubcategories.includes(type)}
                  onCheckedChange={() => handleSubcategoryToggle(type)}
                />
                <Label htmlFor={`type-${type}`} className="text-xs font-semibold text-slate-700 capitalize cursor-pointer">
                  {type}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Price Range Slider */}
      <PriceRangeFilterCard
        isOpen={isPriceOpen}
        onToggle={() => setIsPriceOpen(prev => !prev)}
        minValue={priceRange[0]}
        maxValue={priceRange[1]}
        onMinChange={minVal => setPriceRange([minVal, priceRange[1]])}
        onMaxChange={maxVal => setPriceRange([priceRange[0], maxVal])}
      />
    </div>
  );
};

export default OccasionProductsPage;
