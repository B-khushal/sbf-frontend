import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpDown,
  Check,
  ChevronRight,
  Clock,
  Filter,
  Inbox,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import SEOHead, { SITE_ORIGIN } from '@/components/seo/SEOHead';
import RelatedLinksStrip from '@/components/seo/RelatedLinksStrip';
import {
  EditorialProductCard,
  EditorialProductCardSkeleton,
} from '@/components/EditorialProductCard';
import {
  CAROUSEL_CARD_WIDTH_CLASS,
  HorizontalCarouselTrack,
  useHorizontalCarousel,
} from '@/components/HorizontalProductCarousel';
import { OccasionCampaignHero } from '@/components/occasions/OccasionCampaignHero';
import OccasionsHubPage from './OccasionsHubPage';
import NewYearCampaignPage from './NewYearCampaignPage';
import SeasonalCampaignPage from './SeasonalCampaignPage';
import CategoryResolver from './CategoryResolver';
import NotFound from './NotFound';
import {
  PriceRangeFilterCard,
  PRICE_FILTER_MIN,
  PRICE_FILTER_MAX,
  TARGET_CATEGORY_SEO,
} from './ShopPage';
import productService, { OccasionData, ProductData } from '@/services/productService';
import api from '@/services/api';
import useCart from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useValentine } from '@/contexts/ValentineContext';
import { useSeasonalCampaign } from '@/contexts/SeasonalCampaignContext';
import { promptLoginForAddToCart } from '@/utils/cartAuthHelper';
import { getProductEffectivePrice } from '@/utils/pricing';
import { getImageUrl } from '@/config';
import {
  buildCuratedOccasionCollections,
  getOccasionCloudinaryImage,
  getOccasionDesignTheme,
  resolveOccasionTargetUrl,
} from '@/data/occasionThemes';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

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
    description:
      'Express love with romantic red rose bouquets, luxury floral boxes & chocolate combos in Hyderabad. Same-day & midnight delivery by Spring Blossoms Florist.',
    icon: 'Heart',
    accentColor: '#E11D48',
    primaryKeyword: 'romantic flowers hyderabad',
    keywords: ['romance', 'romantic', 'love', 'rose', 'red rose', 'valentine', 'anniversary'],
    introHeading: 'Handcrafted Romantic Flowers & Midnight Surprises in Hyderabad',
    introBody:
      'Make every romantic gesture unforgettable with long-stemmed Dutch red roses, heart-shaped rose arrangements, Ferrero Rocher chocolate bouquets, and fresh cake combos styled daily at our Mehdipatnam studio. Order before 6:00 PM IST for same-day delivery across Hyderabad and Secunderabad, or choose our midnight delivery slot.',
    faqs: [
      {
        q: 'Which romantic flowers are most popular for delivery in Hyderabad?',
        a: '20-stem and 50-stem red Dutch rose bouquets, heart-shaped rose arrangements, pink Oriental lilies, and Ferrero Rocher rose combos are our top romantic flower choices across Hyderabad.',
      },
      {
        q: 'Can I book midnight romantic flower delivery in Hyderabad?',
        a: 'Yes. Choose our Midnight Express slot (10:00 PM – 12:00 AM, ₹300, order before 8:00 PM IST) at checkout to surprise your partner across serviceable Hyderabad and Secunderabad PIN codes.',
      },
    ],
  },
  birthday: {
    name: 'Birthday',
    h1: 'Birthday Flowers, Bouquets & Cake Combos in Hyderabad',
    title: 'Birthday Flowers Hyderabad | Bouquets & Cakes | SBFlorist',
    description:
      'Order fresh birthday flower bouquets, roses, lilies, celebration cakes & birthday combos in Hyderabad with same-day & midnight delivery from SBFlorist.',
    icon: 'Cake',
    accentColor: '#D97706',
    primaryKeyword: 'birthday flowers hyderabad',
    keywords: ['birthday', 'bday', 'cake', 'celebration', 'bouquet'],
    introHeading: 'Fresh Birthday Flowers, Cakes & Surprise Combos Delivered in Hyderabad',
    introBody:
      'Brighten their special day with cheerful sunflowers, colorful Dutch rose bouquets, fragrant pink lilies, exotic purple orchids, and freshly baked Chocolate, Red Velvet, Black Forest, or Pineapple cakes. Every birthday order includes a complimentary printed message card and free delivery on your first order.',
    faqs: [
      {
        q: 'Can I send birthday flowers and cake together on the same day in Hyderabad?',
        a: 'Yes. Place your order before 6:00 PM IST for same-day standard delivery (9:00 AM – 9:00 PM) across Hyderabad and Secunderabad—or select Midnight Express (order before 8:00 PM IST, ₹300).',
      },
      {
        q: 'What are the best birthday flowers to gift in Hyderabad?',
        a: 'Yellow and pink rose bouquets, golden sunflowers, fragrant Oriental lilies, orchid baskets, and rose-plus-cake combos are customer favorites for birthdays.',
      },
    ],
  },
  sympathy: {
    name: 'Sympathy',
    h1: 'Sympathy Flowers & Condolence Wreaths in Hyderabad',
    title: 'Sympathy Flowers & Condolence Wreaths Hyderabad | SBFlorist',
    description:
      'Send respectful white lily bouquets, chrysanthemum wreaths & condolence flower arrangements across Hyderabad & Secunderabad from Spring Blossoms Florist.',
    icon: 'Flower2',
    accentColor: '#475569',
    primaryKeyword: 'sympathy flowers hyderabad',
    keywords: ['sympathy', 'condolence', 'white', 'lily', 'lilies', 'peace', 'memorial'],
    introHeading: 'Dignified White Floral Tributes & Sympathy Arrangements',
    introBody:
      'Convey quiet comfort and heartfelt respect with serene white rose bouquets, pure white lily and orchid arrangements, and handcrafted carnation-and-chrysanthemum condolence wreaths prepared promptly at our Mehdipatnam studio for respectful same-day delivery across Hyderabad and Secunderabad.',
    faqs: [
      {
        q: 'How quickly can sympathy flowers or condolence wreaths be delivered in Hyderabad?',
        a: 'Orders placed before 6:00 PM IST qualify for same-day delivery across Hyderabad and Secunderabad. For urgent memorial timings, call our studio directly at +91 99496 83222.',
      },
      {
        q: 'Which flowers are appropriate for condolences in Hyderabad?',
        a: 'Pure white lilies, white roses, white chrysanthemums, orchids, and peaceful carnation wreaths are traditional, dignified choices.',
      },
    ],
  },
  anniversary: {
    name: 'Anniversary',
    h1: 'Anniversary Flowers, Luxury Roses & Combos in Hyderabad',
    title: 'Anniversary Flowers Hyderabad | Roses & Combos | SBFlorist',
    description:
      'Celebrate milestones with luxury anniversary rose bouquets, orchids, cakes & gift hampers in Hyderabad. Same-day & midnight delivery by Spring Blossoms Florist.',
    icon: 'Sparkles',
    accentColor: '#BE123C',
    primaryKeyword: 'anniversary flowers hyderabad',
    keywords: ['anniversary', 'romance', 'rose', 'combo', 'couple', 'celebration'],
    introHeading: 'Luxury Anniversary Bouquets, Milestone Stands & Midnight Combos',
    introBody:
      'Honor every year together with timeless 20, 50, or 100 red Dutch rose bouquets, romantic Ferrero Rocher rose wraps, bespoke custom-number floral stands for 25th and 50th anniversaries, and paired Red Velvet or Chocolate cake combos delivered fresh across Hyderabad and Secunderabad.',
    faqs: [
      {
        q: 'What are the best anniversary flowers for delivery in Hyderabad?',
        a: 'Long-stem red Dutch roses, red-and-white rose harmony bouquets, fragrant Oriental lilies, purple orchids, and custom milestone number arrangements are top anniversary picks.',
      },
      {
        q: 'Do you deliver anniversary flowers and cakes at midnight in Hyderabad?',
        a: 'Yes. Select our Midnight Express slot (10:00 PM – 12:00 AM, ₹300, order before 8:00 PM IST) during checkout for punctual midnight anniversary surprises.',
      },
    ],
  },
  'get-well-soon': {
    name: 'Get Well Soon',
    h1: 'Get Well Soon Flowers & Cheerful Bouquets in Hyderabad',
    title: 'Get Well Soon Flowers Hyderabad | Same-Day Delivery | SBFlorist',
    description:
      'Brighten their recovery with cheerful get well soon bouquets, sunflowers, low-pollen orchids & indoor plants delivered to homes & hospitals in Hyderabad.',
    icon: 'Sun',
    accentColor: '#059669',
    primaryKeyword: 'get well soon flowers hyderabad',
    keywords: ['get well', 'get-well-soon', 'recovery', 'cheerful', 'yellow', 'sunflower', 'plant', 'basket'],
    introHeading: 'Uplifting Get Well Soon Blooms & Easy-Care Recovery Gifts',
    introBody:
      'Send warmth and speedy recovery wishes to homes or hospital corridors across Banjara Hills, Jubilee Hills, Somajiguda, Gachibowli, and Secunderabad. Choose cheerful yellow rose and sunflower bouquets, neat ready-to-display glass vase arrangements, or calm indoor ceramic planters.',
    faqs: [
      {
        q: 'Which flowers are best for hospital get well soon delivery in Hyderabad?',
        a: 'Low-pollen yellow roses, sunflowers, carnations, purple orchids in glass vases, and compact tabletop indoor plants are ideal for hospital rooms and home recovery.',
      },
      {
        q: 'Can you deliver get well soon flowers to hospitals in Hyderabad?',
        a: 'Yes. Provide the hospital name, patient/recipient name, room or reception details, and an attendant phone number at checkout for smooth hand-delivery.',
      },
    ],
  },
  congratulations: {
    name: 'Congratulations',
    h1: 'Congratulations Flowers, Bouquets & Hampers in Hyderabad',
    title: 'Congratulations Flowers Hyderabad | Bouquets & Gifts | SBFlorist',
    description:
      'Celebrate promotions, graduations, new ventures & milestones with congratulations flowers, orchids & gift hampers in Hyderabad from Spring Blossoms Florist.',
    icon: 'Award',
    accentColor: '#0F6A47',
    primaryKeyword: 'congratulations flowers hyderabad',
    keywords: ['congratulations', 'congrats', 'success', 'achievement', 'bouquet', 'combo'],
    introHeading: 'Vibrant Congratulations Flowers for Promotions, Graduations & Openings',
    introBody:
      'Applaud career milestones, business openings, graduations, and new homes across HITEC City, Gachibowli, Madhapur, Banjara Hills, and Secunderabad with bold sunflower bouquets, exotic purple orchid vases, grand celebration baskets, and gourmet Ferrero Rocher gift hampers.',
    faqs: [
      {
        q: 'What flowers symbolize success and congratulations?',
        a: 'Bright sunflowers, yellow and orange roses, purple Dendrobium orchids, Bird of Paradise baskets, and grand floral stands are popular congratulations gifts in Hyderabad.',
      },
      {
        q: 'Do you deliver congratulations flowers to offices in HITEC City and Gachibowli?',
        a: 'Yes. We deliver directly to corporate receptions and offices across HITEC City (500081), Gachibowli (500032/500046), Madhapur (500081), Kondapur (500084), and Begumpet (500016).',
      },
    ],
  },
  'love-romance': {
    name: 'Love & Romance',
    h1: 'Love & Romance Flowers & Midnight Gifts in Hyderabad',
    title: 'Love & Romance Flowers Hyderabad | Red Roses | SBFlorist',
    description:
      'Send romantic red rose bouquets, luxury floral boxes & midnight surprises across Hyderabad & Secunderabad with Spring Blossoms Florist.',
    icon: 'Heart',
    accentColor: '#E11D48',
    primaryKeyword: 'love and romance flowers hyderabad',
    keywords: ['romance', 'romantic', 'love', 'rose', 'red rose', 'heart', 'anniversary'],
  },
  wedding: {
    name: 'Wedding',
    h1: 'Wedding Flowers, Luxury Baskets & Floral Stands in Hyderabad',
    title: 'Wedding Flowers Hyderabad | Luxury Baskets & Stands | SBFlorist',
    description:
      'Order grand wedding flower baskets, white & red rose bouquets, floral stands & luxury gifting hampers delivered across Hyderabad by Spring Blossoms Florist.',
    icon: 'Sparkles',
    accentColor: '#9A6F32',
    primaryKeyword: 'wedding flowers hyderabad',
    keywords: ['wedding', 'white', 'orchid', 'lily', 'basket', 'luxury', 'rose'],
    introHeading: 'Grand Wedding Floral Baskets, Celebration Stands & Couple Gifts',
    introBody:
      'Celebrate Hyderabad weddings, engagements, and receptions with showstopping tiered floral stands, ivory-and-crimson rose baskets, exotic white orchid and Oriental lily arrangements, and luxury Ferrero Rocher floral towers handcrafted at our Mehdipatnam studio since 2006.',
    faqs: [
      {
        q: 'Can I order grand wedding flower stands and luxury baskets in Hyderabad?',
        a: 'Yes. We craft multi-tiered floral stands, majestic rose-and-lily pyramids, and luxury woven baskets delivered directly to wedding venues and homes across Hyderabad and Secunderabad.',
      },
      {
        q: 'How far in advance should I book custom wedding floral gifts?',
        a: 'Standard wedding bouquets and baskets are available for same-day delivery before 6:00 PM IST. For large custom floral towers or bespoke event orders, call +91 99496 83222 at least 24 hours ahead.',
      },
    ],
  },
  housewarming: {
    name: 'Housewarming',
    h1: 'Housewarming Flowers & Live Plant Gifts in Hyderabad',
    title: 'Housewarming Flowers & Plant Gifts Hyderabad | SBFlorist',
    description:
      'Send auspicious housewarming flower vase arrangements, live indoor plants & floral baskets across Hyderabad & Secunderabad from Spring Blossoms Florist.',
    icon: 'Home',
    accentColor: '#164B35',
    primaryKeyword: 'housewarming flowers hyderabad',
    keywords: ['housewarming', 'plant', 'zz plant', 'snake plant', 'bonsai', 'vase', 'lily', 'basket'],
  },
  'thank-you': {
    name: 'Thank You',
    h1: 'Thank You Flowers & Gratitude Gifts in Hyderabad',
    title: 'Thank You Flowers & Gratitude Gifts Hyderabad | SBFlorist',
    description:
      'Express heartfelt appreciation with pink rose bouquets, carnation arrangements & gourmet gift hampers delivered across Hyderabad by Spring Blossoms Florist.',
    icon: 'HeartHandshake',
    accentColor: '#7E22CE',
    primaryKeyword: 'thank you flowers hyderabad',
    keywords: ['thank you', 'gratitude', 'pink', 'carnation', 'rose', 'hamper'],
  },
  'baby-shower': {
    name: 'Baby Shower',
    h1: 'Baby Shower & New Baby Flowers in Hyderabad',
    title: 'Baby Shower & New Baby Flowers Hyderabad | SBFlorist',
    description:
      'Welcome little ones with cheerful pastel rose, lily & floral basket bouquets delivered across Hyderabad & Secunderabad by Spring Blossoms Florist.',
    icon: 'Sparkles',
    accentColor: '#E11D48',
    primaryKeyword: 'baby shower flowers hyderabad',
    keywords: ['baby', 'pastel', 'pink', 'white', 'yellow', 'bouquet', 'basket'],
  },
  'mothers-day': {
    name: "Mother's Day",
    h1: "Mother's Day Flowers, Cakes & Gift Hampers in Hyderabad",
    title: "Mother's Day Flowers Hyderabad | Bouquets & Cakes | SBFlorist",
    description:
      "Celebrate Mom in Hyderabad with pink carnations, fragrant lilies, live indoor plants & celebration cakes. Same-day & midnight delivery by Spring Blossoms Florist.",
    icon: 'Heart',
    accentColor: '#BE185D',
    primaryKeyword: "mother's day flowers hyderabad",
    keywords: ['mother', 'carnation', 'lily', 'pink', 'rose', 'cake', 'plant'],
    introHeading: "Thoughtful Mother's Day Bouquets, Carnations & Cake Combos",
    introBody:
      "Show your gratitude with soft pink carnations, fragrant Oriental lilies, blush rose baskets, serene ceramic indoor plants, and freshly baked celebration cakes delivered straight to Mom's doorstep anywhere across serviceable Hyderabad and Secunderabad PIN codes.",
    faqs: [
      {
        q: "Which flowers are most meaningful for Mother's Day?",
        a: "Pink carnations (symbolizing a mother's gratitude and love), fragrant pink Oriental lilies, pastel Dutch roses, and lush indoor ceramic plants are classic Mother's Day favorites.",
      },
      {
        q: "Is same-day Mother's Day delivery available in Hyderabad?",
        a: "Yes. Orders placed before 6:00 PM IST qualify for same-day delivery across Hyderabad and Secunderabad—we recommend booking early on Mother's Day weekend for preferred slots.",
      },
    ],
  },
  'fathers-day': {
    name: "Father's Day",
    h1: "Father's Day Flowers, Plants & Gift Hampers in Hyderabad",
    title: "Father's Day Flowers & Gifts Hyderabad | Plants & Cakes | SBFlorist",
    description:
      "Surprise Dad in Hyderabad with exotic orchids, indoor desk plants, gourmet chocolate hampers & fresh cakes with same-day delivery from SBFlorist.",
    icon: 'Award',
    accentColor: '#1D4ED8',
    primaryKeyword: "father's day gifts hyderabad",
    keywords: ['father', 'orchid', 'plant', 'chocolate', 'hamper', 'cake', 'vase'],
    introHeading: "Refined Father's Day Orchids, Desk Plants & Chocolate Hampers",
    introBody:
      'Celebrate Dad with architectural purple or white orchid vase arrangements, low-maintenance ZZ, snake, and bonsai indoor plants, indulgent Ferrero Rocher chocolate hampers, and freshly baked Chocolate or Butterscotch cakes delivered across Hyderabad and Secunderabad.',
    faqs: [
      {
        q: "What are the best Father's Day gifts to order online in Hyderabad?",
        a: "Indoor desk plants in ceramic planters, purple orchid glass vases, gourmet chocolate hampers, and cake-and-bouquet combos are top Father's Day choices.",
      },
      {
        q: "Do Father's Day orders include a custom greeting message?",
        a: 'Yes. Every order includes a complimentary printed message card where you can add your personal note for Dad at checkout.',
      },
    ],
  },
  'womens-day': {
    name: "Women's Day",
    h1: "Women's Day Flowers & Gifts in Hyderabad",
    title: "Women's Day Flowers & Gifts Hyderabad | SBFlorist",
    description:
      "Celebrate Women's Day with fresh pink roses, fragrant lilies, orchids & curated gift sets delivered across Hyderabad & Secunderabad by SBFlorist.",
    icon: 'Sparkles',
    accentColor: '#A21CAF',
    primaryKeyword: "women's day flowers hyderabad",
    keywords: ['women', 'pink', 'rose', 'orchid', 'lily', 'bouquet', 'chocolate'],
  },
  'friendship-day': {
    name: 'Friendship Day',
    h1: 'Friendship Day Flowers & Gifts in Hyderabad',
    title: 'Friendship Day Flowers & Yellow Roses Hyderabad | SBFlorist',
    description:
      'Celebrate best friends with sunny yellow roses, golden sunflowers, chocolate bouquets & gift combos across Hyderabad & Secunderabad by SBFlorist.',
    icon: 'Sun',
    accentColor: '#CA8A04',
    primaryKeyword: 'friendship day flowers hyderabad',
    keywords: ['friendship', 'yellow', 'sunflower', 'chocolate', 'rose', 'combo'],
  },
  'teachers-day': {
    name: "Teacher's Day",
    h1: "Teacher's Day Flowers & Appreciation Gifts in Hyderabad",
    title: "Teacher's Day Flowers & Gifts Hyderabad | SBFlorist",
    description:
      'Honor mentors and teachers with fresh bouquets, elegant orchids, indoor desk plants & appreciation gift hampers delivered across Hyderabad by SBFlorist.',
    icon: 'Award',
    accentColor: '#0F766E',
    primaryKeyword: "teacher's day flowers hyderabad",
    keywords: ['teacher', 'carnation', 'orchid', 'plant', 'bouquet', 'sunflower', 'thank you'],
  },
  'valentines-day': {
    name: "Valentine's Day",
    h1: "Valentine's Day Flowers, Red Roses & Combos in Hyderabad",
    title: "Valentine's Day Flowers Hyderabad | Red Roses & Gifts | SBFlorist",
    description:
      "Send romantic Dutch red roses, heart-shaped rose arrangements, cakes & midnight Valentine's Day surprises in Hyderabad from Spring Blossoms Florist.",
    icon: 'Heart',
    accentColor: '#E11D48',
    primaryKeyword: "valentine's day flowers hyderabad",
    keywords: ['valentine', 'red rose', 'rose', 'romantic', 'chocolate', 'combo'],
    introHeading: "Valentine's Day Dutch Red Roses, Chocolate Bouquets & Midnight Delivery",
    introBody:
      "Celebrate Valentine's Week across Hyderabad and Secunderabad with premium 20, 50, 100, and 300 red Dutch rose bouquets, Ferrero Rocher romantic hampers, heart-shaped floral arrangements, and fresh Red Velvet or Chocolate cake combos delivered directly from our Mehdipatnam studio.",
    faqs: [
      {
        q: "Can I pre-book Valentine's Day midnight flower delivery in Hyderabad?",
        a: "Yes. You can pre-book Valentine's Day same-day or Midnight Express (10:00 PM – 12:00 AM) slots in advance to guarantee availability of premium red Dutch roses.",
      },
      {
        q: "What Valentine's Day combos are available at SBFlorist?",
        a: 'Choose from red rose bouquets paired with Ferrero Rocher chocolates, Red Velvet or Chocolate cakes, and personalized greeting cards.',
      },
    ],
  },
  diwali: {
    name: 'Diwali',
    h1: 'Diwali Flowers, Festive Hampers & Plant Gifts in Hyderabad',
    title: 'Diwali Flowers & Festive Gift Hampers Hyderabad | SBFlorist',
    description:
      'Send auspicious Diwali floral baskets, gourmet chocolate hampers & indoor gifting plants across Hyderabad & Secunderabad by Spring Blossoms Florist.',
    icon: 'Sparkles',
    accentColor: '#D97706',
    primaryKeyword: 'diwali flowers and gift hampers hyderabad',
    keywords: ['diwali', 'festive', 'hamper', 'chocolate', 'basket', 'plant', 'flower'],
  },
  christmas: {
    name: 'Christmas',
    h1: 'Christmas Flowers, Cakes & Holiday Hampers in Hyderabad',
    title: 'Christmas Flowers & Holiday Cakes Hyderabad | SBFlorist',
    description:
      'Celebrate Christmas in Hyderabad with festive red & white flower bouquets, fresh celebration cakes & holiday chocolate hampers from Spring Blossoms Florist.',
    icon: 'Sparkles',
    accentColor: '#B91C1C',
    primaryKeyword: 'christmas flowers hyderabad',
    keywords: ['christmas', 'holiday', 'red', 'white', 'cake', 'hamper', 'chocolate'],
    introHeading: 'Festive Red & White Christmas Blooms, Cakes & Chocolate Hampers',
    introBody:
      'Bring holiday cheer to homes and offices across Hyderabad and Secunderabad with crimson-and-ivory rose bouquets, fragrant white Oriental lilies, gourmet chocolate celebration hampers, indoor greenery planters, and freshly baked Chocolate or Red Velvet cakes.',
    faqs: [
      {
        q: 'Which flowers are popular for Christmas gifting in Hyderabad?',
        a: 'Red and white rose bouquets, crimson carnation baskets, white Oriental lilies, and holiday chocolate-and-rose hampers are seasonal Christmas favorites.',
      },
      {
        q: 'Is Christmas Eve and Christmas Day delivery available in Hyderabad?',
        a: 'Yes. Our studio operates 7 days a week (8:00 AM – 11:00 PM) with same-day standard delivery (before 6:00 PM IST) and midnight delivery slots across Hyderabad and Secunderabad.',
      },
    ],
  },
  'new-year': {
    name: 'New Year',
    h1: 'New Year Flowers, Cakes & Celebration Gifts in Hyderabad',
    title: 'New Year Flowers, Cakes & Gift Hampers Hyderabad | SBFlorist',
    description:
      'Welcome the New Year in Hyderabad with fresh bouquets, celebration cakes, auspicious indoor plants & midnight gift combos from Spring Blossoms Florist.',
    icon: 'Sparkles',
    accentColor: '#9333EA',
    primaryKeyword: 'new year flowers hyderabad',
    keywords: ['new year', 'celebration', 'cake', 'combo', 'plant', 'bouquet', 'hamper'],
  },
};

const formatSlugLabel = (rawSlug?: string): string => {
  if (!rawSlug) return 'Occasions';
  return rawSlug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const OccasionProductsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const { activeCampaigns } = useSeasonalCampaign();

  const normalizedSlug = (slug || '').trim().toLowerCase();
  const isExplicitOccasionPath = location.pathname.toLowerCase().startsWith('/occasions');

  if (!normalizedSlug) {
    return <OccasionsHubPage />;
  }

  if (normalizedSlug === 'new-year' || normalizedSlug === 'new-year-2027') {
    return <NewYearCampaignPage />;
  }

  const isActiveDirectSeasonalCampaign = Boolean(
    !isExplicitOccasionPath &&
      activeCampaigns.some((c) => c.slug.toLowerCase() === normalizedSlug)
  );

  if (isActiveDirectSeasonalCampaign) {
    return <SeasonalCampaignPage slug={normalizedSlug} />;
  }

  return (
    <OccasionCampaignView
      normalizedSlug={normalizedSlug}
      isExplicitOccasionPath={isExplicitOccasionPath}
    />
  );
};

interface OccasionCampaignViewProps {
  normalizedSlug: string;
  isExplicitOccasionPath: boolean;
}

const OccasionCampaignView: React.FC<OccasionCampaignViewProps> = ({
  normalizedSlug,
  isExplicitOccasionPath,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { formatPrice } = useCurrency();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { isValentineEnabled } = useValentine();

  const canonicalLookupSlug = normalizedSlug === 'weddings' ? 'wedding' : normalizedSlug;
  const staticOccasionConfig = canonicalLookupSlug ? OCCASION_SEO_MAP[canonicalLookupSlug] : undefined;
  const isKnownOccasion = Boolean(
    isExplicitOccasionPath || (staticOccasionConfig && !TARGET_CATEGORY_SEO[normalizedSlug])
  );

  const [occasion, setOccasion] = useState<OccasionData | null>(null);
  const [products, setProducts] = useState<ProductData[]>([]);
  const [siblingOccasions, setSiblingOccasions] = useState<OccasionData[]>([]);
  const [loading, setLoading] = useState(Boolean(normalizedSlug));
  const [error, setError] = useState<string | null>(null);

  // Curated Bucket & Filter States
  const [activeBucketId, setActiveBucketId] = useState<string>('all');
  const [sortOption, setSortOption] = useState<string>('featured');
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([
    PRICE_FILTER_MIN,
    PRICE_FILTER_MAX,
  ]);
  const [sameDayOnly, setSameDayOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [isDesktopPriceOpen, setIsDesktopPriceOpen] = useState(true);
  const [isMobilePriceOpen, setIsMobilePriceOpen] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const loadOccasionData = async () => {
      try {
        setLoading(true);
        setError(null);
        setActiveBucketId('all');
        setSelectedSubcategories([]);
        setPriceRange([PRICE_FILTER_MIN, PRICE_FILTER_MAX]);
        setSameDayOnly(false);
        setSortOption('featured');

        const data = await productService.getProductsByOccasion(
          canonicalLookupSlug,
          controller.signal,
          { compact: true }
        );
        if (!isMounted || controller.signal.aborted) return;
        setOccasion(data.occasion);
        setProducts(data.products || []);
      } catch (err: any) {
        if (controller.signal.aborted || !isMounted) return;
        console.error('Error fetching occasion products:', err);

        if (isKnownOccasion) {
          try {
            const res = await api.get('/products');
            if (!isMounted) return;
            const allProducts: ProductData[] =
              res.data?.products || (Array.isArray(res.data) ? res.data : []);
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
              return keywords.some((kw) => haystack.includes(kw.toLowerCase()));
            });
            setProducts(matched.length > 0 ? matched : allProducts.slice(0, 12));
          } catch (_) {
            setProducts([]);
          }
        } else {
          setError(err.response?.data?.message || 'Failed to load products for this occasion');
        }
      } finally {
        if (isMounted && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    const loadSiblingOccasions = async () => {
      try {
        const bundle = await productService.getHomepageOccasionsBundle(4);
        if (!isMounted) return;
        const list = Array.isArray(bundle?.occasions)
          ? bundle.occasions.filter((o) => o && o.isActive !== false && o.slug)
          : [];
        setSiblingOccasions(list);
      } catch (_) {}
    };

    loadOccasionData();
    loadSiblingOccasions();
    window.scrollTo({ top: 0, behavior: 'auto' });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [canonicalLookupSlug, normalizedSlug, isKnownOccasion, staticOccasionConfig]);

  const displayName =
    occasion?.name || staticOccasionConfig?.name || formatSlugLabel(normalizedSlug);

  const theme = useMemo(
    () => getOccasionDesignTheme(canonicalLookupSlug, occasion),
    [canonicalLookupSlug, occasion]
  );

  // Curated Sub-Collections (ONLY returns buckets with real live products)
  const curatedBuckets = useMemo(
    () => buildCuratedOccasionCollections(products, displayName),
    [products, displayName]
  );

  const bestsellersBucket = useMemo(
    () => curatedBuckets.find((b) => b.id === 'bestsellers') || null,
    [curatedBuckets]
  );

  const {
    trackRef: bestsellersTrackRef,
    canScrollPrev: canScrollBestsellersPrev,
    canScrollNext: canScrollBestsellersNext,
    isDragging: isDraggingBestsellers,
    scrollBy: scrollBestsellers,
    trackProps: bestsellersTrackProps,
  } = useHorizontalCarousel(
    [bestsellersBucket?.products.length || 0, loading],
    canonicalLookupSlug
  );

  // Extract unique product categories for sidebar filter
  const uniqueTypes = useMemo(() => {
    const types = new Set<string>();
    products.forEach((p) => {
      if (p.category) types.add(p.category);
    });
    return Array.from(types);
  }, [products]);

  // Filter & Sort logic (layering curated collection tab + sidebar filters)
  const filteredAndSortedProducts = useMemo(() => {
    const basePool =
      activeBucketId === 'all'
        ? products
        : curatedBuckets.find((b) => b.id === activeBucketId)?.products || products;

    let result = [...basePool];

    if (selectedSubcategories.length > 0) {
      result = result.filter((p) => selectedSubcategories.includes(p.category));
    }

    if (sameDayOnly) {
      result = result.filter((p) => p.sameDay !== false);
    }

    result = result.filter((p) => {
      const effectivePrice = getProductEffectivePrice(p);
      return effectivePrice >= priceRange[0] && effectivePrice <= priceRange[1];
    });

    switch (sortOption) {
      case 'price-asc':
        result.sort((a, b) => getProductEffectivePrice(a) - getProductEffectivePrice(b));
        break;
      case 'price-desc':
        result.sort((a, b) => getProductEffectivePrice(b) - getProductEffectivePrice(a));
        break;
      case 'rating':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'newest':
        result.sort(
          (a, b) =>
            new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()
        );
        break;
      case 'featured':
      default:
        break;
    }

    return result;
  }, [
    products,
    curatedBuckets,
    activeBucketId,
    selectedSubcategories,
    sameDayOnly,
    priceRange,
    sortOption,
  ]);

  // Resolve real photography for hero & editorial storytelling from admin banner or matched products
  const { heroImage, galleryImages, startingPrice } = useMemo(() => {
    const productImgs: string[] = [];
    const seen = new Set<string>();
    let minPrice = Infinity;

    for (const p of products) {
      const eff = getProductEffectivePrice(p);
      if (eff > 0 && eff < minPrice) minPrice = eff;
      const firstImg =
        (Array.isArray(p.images) && p.images.find((u) => typeof u === 'string' && u.trim())) ||
        (p as any).image ||
        '';
      if (firstImg && !seen.has(firstImg)) {
        seen.add(firstImg);
        productImgs.push(firstImg);
      }
      if (productImgs.length >= 6) break;
    }

    const cloudEditorial = getOccasionCloudinaryImage(canonicalLookupSlug);
    const resolvedHero =
      occasion?.banner ||
      occasion?.heroBanner ||
      occasion?.coverImage ||
      occasion?.thumbnail ||
      occasion?.image ||
      cloudEditorial ||
      productImgs[0] ||
      '';

    const resolvedGallery = Array.from(
      new Set(
        [
          ...(Array.isArray(occasion?.galleryImages) ? occasion.galleryImages : []),
          resolvedHero,
          ...productImgs,
        ].filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
      )
    ).slice(0, 5);

    const resolvedMin =
      occasion?.startingPrice && occasion.startingPrice > 0
        ? occasion.startingPrice
        : Number.isFinite(minPrice) && minPrice > 0
          ? minPrice
          : null;

    return {
      heroImage: resolvedHero,
      galleryImages: resolvedGallery,
      startingPrice: resolvedMin,
    };
  }, [occasion, products]);

  const handleSubcategoryToggle = (type: string) => {
    setSelectedSubcategories((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleClearFilters = () => {
    setActiveBucketId('all');
    setSelectedSubcategories([]);
    setPriceRange([PRICE_FILTER_MIN, PRICE_FILTER_MAX]);
    setSameDayOnly(false);
    setSortOption('featured');
  };

  const handleAddToCart = async (item: any, quantity = 1) => {
    const cartItem = {
      ...item,
      quantity: quantity || item?.quantity || 1,
    };
    if (!user) {
      promptLoginForAddToCart(
        navigate,
        cartItem,
        location.pathname + location.search
      );
      return;
    }
    return await addToCart(cartItem);
  };

  const hasActiveFilters =
    activeBucketId !== 'all' ||
    selectedSubcategories.length > 0 ||
    sameDayOnly ||
    priceRange[0] > PRICE_FILTER_MIN ||
    priceRange[1] < PRICE_FILTER_MAX;

  // For root-level /:slug routes that are NOT known occasions, wait for API or delegate to CategoryResolver
  if (!isKnownOccasion) {
    if (normalizedSlug && TARGET_CATEGORY_SEO[normalizedSlug]) {
      return <CategoryResolver />;
    }
    if (loading) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-9 w-9 animate-spin text-[#BE185D]" />
          <p className="text-sm text-[#645C54] font-medium">Loading collection...</p>
        </div>
      );
    }
    if (error || !occasion) {
      return <CategoryResolver />;
    }
  }

  // Render NotFound if unknown slug has zero data
  if (
    normalizedSlug &&
    !staticOccasionConfig &&
    !occasion &&
    !loading &&
    (error || (!isExplicitOccasionPath && products.length === 0))
  ) {
    return <NotFound />;
  }

  const headingText =
    staticOccasionConfig?.h1 ||
    (occasion?.name ? `${occasion.name} Flowers & Gifts in Hyderabad` : `${displayName} Flowers & Gifts`);
  const seoTitle =
    (occasion?.seoTitle && occasion.seoTitle.trim()) ||
    staticOccasionConfig?.title ||
    `${headingText} | Spring Blossoms Florist`;
  const seoDesc =
    (occasion?.seoDescription && occasion.seoDescription.trim()) ||
    staticOccasionConfig?.description ||
    theme.emotionalIntro;
  const canonicalPath =
    isExplicitOccasionPath || staticOccasionConfig ? `/occasions/${normalizedSlug}` : `/${normalizedSlug}`;

  const occasionFaqs = staticOccasionConfig?.faqs || [];

  // Rich structured data: CollectionPage + ItemList + Product/Offer + FAQPage
  const occasionJsonLd = useMemo(() => {
    const schemas: Record<string, unknown>[] = [];
    const itemListElements = products.slice(0, 24).map((p, idx) => {
      const pid = String(p._id || (p as any).id || '');
      const title = String(p.title || (p as any).name || `${displayName} Gift`);
      const price = getProductEffectivePrice(p);
      const rawImg = (Array.isArray(p.images) && p.images[0]) || (p as any).image || '';
      const img = rawImg ? getImageUrl(rawImg) : `${SITE_ORIGIN}/images/og-preview.jpg`;
      return {
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_ORIGIN}/product/${pid}`,
        item: {
          '@type': 'Product',
          name: title,
          image: img,
          url: `${SITE_ORIGIN}/product/${pid}`,
          sku: pid,
          brand: { '@type': 'Brand', name: 'Spring Blossoms Florist' },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price,
            availability:
              p.isAvailable === false || (p.stock !== undefined && Number(p.stock) <= 0)
                ? 'https://schema.org/OutOfStock'
                : 'https://schema.org/InStock',
            url: `${SITE_ORIGIN}/product/${pid}`,
          },
        },
      };
    });

    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${SITE_ORIGIN}${canonicalPath}#webpage`,
      url: `${SITE_ORIGIN}${canonicalPath}`,
      name: seoTitle,
      description: seoDesc,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      about: { '@id': `${SITE_ORIGIN}/#organization` },
      ...(itemListElements.length > 0
        ? {
            mainEntity: {
              '@type': 'ItemList',
              name: headingText,
              numberOfItems: itemListElements.length,
              itemListElement: itemListElements,
            },
          }
        : {}),
    });

    if (occasionFaqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: occasionFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      });
    }

    return schemas;
  }, [products, displayName, canonicalPath, seoTitle, seoDesc, headingText, occasionFaqs]);

  const otherOccasions = useMemo(
    () => siblingOccasions.filter((o) => o.slug.toLowerCase() !== canonicalLookupSlug),
    [siblingOccasions, canonicalLookupSlug]
  );

  const storyPhoto = galleryImages[galleryImages.length > 2 ? 2 : 0] || heroImage;

  const scrollToCollection = () => {
    document.getElementById('occasion-collection-catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div style={{ backgroundColor: theme.palette.pageBg }} className="min-h-screen text-[#1E1B18]">
      <SEOHead
        title={seoTitle}
        description={seoDesc}
        keywords={
          staticOccasionConfig?.primaryKeyword
            ? [
                staticOccasionConfig.primaryKeyword,
                ...(staticOccasionConfig.keywords || []).map((k) => `${k} flowers hyderabad`),
              ]
                .slice(0, 10)
                .join(', ')
            : `${displayName.toLowerCase()} flowers hyderabad, ${displayName.toLowerCase()} gifts hyderabad, flower delivery hyderabad`
        }
        canonical={canonicalPath}
        ogImage={heroImage || undefined}
        jsonLd={occasionJsonLd}
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Occasions', item: '/occasions' },
          { name: displayName, item: canonicalPath },
        ]}
      />

      {/* Slim Editorial Breadcrumb Bar */}
      <div
        style={{
          backgroundColor: theme.palette.heroBg,
          color: theme.palette.darkHero ? 'rgba(255,255,255,0.75)' : '#6C635A',
        }}
        className="border-b border-black/5"
      >
        <div className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8 py-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium">
            <Link to="/" className="transition-opacity hover:opacity-100 opacity-85">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <Link to="/occasions" className="transition-opacity hover:opacity-100 opacity-85">
              Occasions
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <span
              className="font-semibold"
              style={{ color: theme.palette.darkHero ? '#FFFFFF' : '#1E1B18' }}
              aria-current="page"
            >
              {displayName}
            </span>
          </nav>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* A. ART-DIRECTED OCCASION CAMPAIGN HERO                                */}
      {/* ===================================================================== */}
      <OccasionCampaignHero
        occasion={occasion}
        displayName={displayName}
        headingText={headingText}
        theme={theme}
        heroImage={heroImage}
        galleryImages={galleryImages}
        productCount={products.length}
        startingPrice={startingPrice}
        onExploreClick={scrollToCollection}
        showValentineBannerLink={canonicalLookupSlug === 'valentines-day' && isValentineEnabled}
      />

      {/* ===================================================================== */}
      {/* B. BESTSELLERS SPOTLIGHT CAROUSEL (ONLY WHEN PRODUCTS EXIST)          */}
      {/* ===================================================================== */}
      {!loading && bestsellersBucket && bestsellersBucket.products.length >= 4 && (
        <section
          aria-labelledby="occasion-bestsellers-heading"
          className="border-b border-[#EAE1D8] bg-white/70 py-10 sm:py-14"
        >
          <div className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6 sm:mb-8">
              <div>
                <p
                  style={{ color: theme.palette.accent }}
                  className="text-[11px] font-bold uppercase tracking-[0.2em]"
                >
                  Most Ordered in Hyderabad
                </p>
                <h2
                  id="occasion-bestsellers-heading"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="mt-1 text-2xl sm:text-3xl font-semibold text-[#1E1B18]"
                >
                  {displayName} Bestsellers
                </h2>
              </div>
              <button
                type="button"
                onClick={scrollToCollection}
                style={{ color: theme.palette.accent }}
                className="inline-flex items-center gap-1.5 self-start sm:self-auto text-xs font-bold uppercase tracking-[0.14em] hover:underline"
              >
                <span>View Full Collection ({products.length})</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <HorizontalCarouselTrack
              trackRef={bestsellersTrackRef}
              isDragging={isDraggingBestsellers}
              trackProps={bestsellersTrackProps}
              ariaLabel={`${displayName} bestsellers carousel`}
              canScrollPrev={canScrollBestsellersPrev}
              canScrollNext={canScrollBestsellersNext}
              onScrollPrev={() => scrollBestsellers(-1)}
              onScrollNext={() => scrollBestsellers(1)}
              prevLabel={`Previous ${displayName} bestsellers`}
              nextLabel={`Next ${displayName} bestsellers`}
            >
              {bestsellersBucket.products.slice(0, 10).map((product, idx) => (
                <div
                  key={`bestseller-${String(product._id || (product as any).id || idx)}`}
                  className={CAROUSEL_CARD_WIDTH_CLASS}
                >
                  <EditorialProductCard
                    product={product}
                    index={idx}
                    contextLabel={displayName}
                    onAddToCart={handleAddToCart}
                  />
                </div>
              ))}
            </HorizontalCarouselTrack>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* C. CURATED SHOPPING COLLECTIONS + FILTERABLE PRODUCT CATALOG          */}
      {/* ===================================================================== */}
      <main
        id="occasion-collection-catalog"
        className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 sm:py-14 scroll-mt-20"
      >
        {/* Curated Sub-Collection Pills (Only Shows Categories That Have Real Products) */}
        {curatedBuckets.length > 1 && (
          <div className="mb-8">
            <div className="flex items-center justify-between gap-2 mb-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7D6E61]">
                Shop Curated {displayName} Categories
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#BE185D] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>

            <div
              role="tablist"
              aria-label={`Curated ${displayName} collections`}
              className="flex items-center gap-2 overflow-x-auto pb-1.5 no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeBucketId === 'all'}
                onClick={() => setActiveBucketId('all')}
                style={
                  activeBucketId === 'all'
                    ? { backgroundColor: theme.palette.accent, borderColor: theme.palette.accent, color: '#FFFFFF' }
                    : undefined
                }
                className={
                  activeBucketId === 'all'
                    ? 'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold shadow-xs transition-colors'
                    : 'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E2D8CE] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#3D3630] hover:border-[#BE185D] transition-colors'
                }
              >
                <span>All {displayName}</span>
                <span className="text-[11px] opacity-80">({products.length})</span>
              </button>

              {curatedBuckets.map((bucket) => {
                const isActive = activeBucketId === bucket.id;
                return (
                  <button
                    key={bucket.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveBucketId(bucket.id)}
                    style={
                      isActive
                        ? { backgroundColor: theme.palette.accent, borderColor: theme.palette.accent, color: '#FFFFFF' }
                        : undefined
                    }
                    className={
                      isActive
                        ? 'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold shadow-xs transition-colors'
                        : 'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E2D8CE] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#3D3630] hover:border-[#BE185D] transition-colors'
                    }
                  >
                    <span>{bucket.shortLabel}</span>
                    <span className="text-[11px] opacity-80">({bucket.products.length})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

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
              accentColor={theme.palette.accent}
            />
          </aside>

          {/* Main Product Catalog Column */}
          <div className="flex-1 space-y-6">
            {/* Toolbar: Count, Mobile Filter Button & Sort */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#E8DFD6] bg-white px-4 py-3 shadow-xs">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-[#645C54]">
                <span>
                  Showing{' '}
                  <strong className="font-bold text-[#1E1B18]">
                    {filteredAndSortedProducts.length}
                  </strong>{' '}
                  {filteredAndSortedProducts.length === 1 ? 'curated design' : 'curated designs'}
                </span>
                {activeBucketId !== 'all' && (
                  <span
                    style={{
                      backgroundColor: theme.palette.accentSoft,
                      color: theme.palette.accent,
                    }}
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  >
                    {curatedBuckets.find((b) => b.id === activeBucketId)?.shortLabel}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 self-end sm:self-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden h-9 text-xs flex items-center gap-1.5 rounded-full border-[#E2D8CE]"
                >
                  <Filter className="h-3.5 w-3.5" /> Filters
                </Button>

                <div className="flex items-center gap-2">
                  <ArrowUpDown className="h-3.5 w-3.5 text-[#8A7F75]" aria-hidden="true" />
                  <select
                    aria-label="Sort products"
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value)}
                    className="h-9 rounded-full border border-[#E2D8CE] bg-white px-3.5 text-xs font-semibold text-[#1E1B18] cursor-pointer focus:border-[#BE185D] focus:outline-none"
                  >
                    <option value="featured">Sort: Curated Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="newest">New Arrivals</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Responsive Product Grid */}
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <EditorialProductCardSkeleton key={`occ-skel-${idx}`} />
                ))}
              </div>
            ) : filteredAndSortedProducts.length === 0 ? (
              <div className="rounded-3xl border border-[#E8DFD6] bg-white px-6 py-16 text-center">
                <Inbox className="mx-auto h-10 w-10 text-[#A89E94]" />
                <h3 className="mt-3 text-lg font-semibold text-[#1E1B18]">
                  No arrangements match your current filters
                </h3>
                <p className="mt-1 text-sm text-[#645C54]">
                  Try clearing price or category filters to see all {products.length} curated{' '}
                  {displayName} gifts.
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  style={{ backgroundColor: theme.palette.accent }}
                  className="mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:opacity-90"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
                {filteredAndSortedProducts.map((product, index) => (
                  <EditorialProductCard
                    key={String(product._id || (product as any).id || index)}
                    product={product}
                    index={index}
                    contextLabel={displayName}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ================================================================= */}
        {/* D. CAMPAIGN STORYTELLING & GIFTING EDITORIAL                      */}
        {/* ================================================================= */}
        <section
          aria-labelledby="occasion-story-heading"
          style={{
            backgroundColor: theme.palette.cardTint,
            borderColor: theme.palette.accentBorder,
          }}
          className="mt-16 sm:mt-20 overflow-hidden rounded-[28px] border p-6 sm:p-10 lg:p-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p
                style={{ color: theme.palette.accent }}
                className="text-[11px] font-bold uppercase tracking-[0.22em]"
              >
                {theme.storyEyebrow}
              </p>
              <h2
                id="occasion-story-heading"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#1E1B18] leading-tight"
              >
                {staticOccasionConfig?.introHeading || theme.storyHeading}
              </h2>
              <p className="text-sm sm:text-base text-[#595048] leading-relaxed">
                {staticOccasionConfig?.introBody || theme.storyBody}
              </p>

              {/* 3 Curated Occasion-Specific Gifting Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {theme.giftingNotes.map((note) => (
                  <div
                    key={note.title}
                    className="rounded-2xl border border-black/5 bg-white/90 p-4 shadow-2xs"
                  >
                    <span
                      style={{
                        backgroundColor: theme.palette.accentSoft,
                        color: theme.palette.accent,
                      }}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full mb-2.5"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold text-[#1E1B18] mb-1">
                      {note.title}
                    </h3>
                    <p className="text-xs text-[#645C54] leading-relaxed">{note.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Supporting Editorial Photography */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border-4 border-white shadow-xl aspect-[4/4] bg-white">
                {storyPhoto ? (
                  <img
                    src={getImageUrl(storyPhoto, { width: 800, height: 800, crop: 'fill' })}
                    alt={`${displayName} floral craftsmanship by Spring Blossoms Florist Hyderabad`}
                    width={640}
                    height={640}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-[#EFE7DE]" />
                )}
              </div>
            </div>
          </div>

          {/* Tasteful Promotional / Delivery Assurance Strip (toned down for Sympathy) */}
          {!theme.isQuiet && (
            <div className="mt-8 pt-6 border-t border-black/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
              <div className="flex items-center gap-3">
                <span
                  style={{ backgroundColor: theme.palette.accentSoft, color: theme.palette.accent }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                >
                  <Truck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-bold text-[#1E1B18]">Free First-Order Delivery</p>
                  <p className="text-xs text-[#645C54]">Standard Hyderabad delivery ₹150</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span
                  style={{ backgroundColor: theme.palette.accentSoft, color: theme.palette.accent }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                >
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-bold text-[#1E1B18]">Same-Day &amp; Midnight Slots</p>
                  <p className="text-xs text-[#645C54]">Order by 6 PM IST · Midnight by 8 PM</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span
                  style={{ backgroundColor: theme.palette.accentSoft, color: theme.palette.accent }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-bold text-[#1E1B18]">Mehdipatnam Studio Crafted</p>
                  <p className="text-xs text-[#645C54]">Serving Hyderabad &amp; Secunderabad since 2006</p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ================================================================= */}
        {/* E. EXPLORE ALL OTHER ACTIVE OCCASIONS                             */}
        {/* ================================================================= */}
        {otherOccasions.length > 0 && (
          <section aria-labelledby="other-occasions-heading" className="mt-14 sm:mt-16">
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B93860]">
                  Continue Discovering
                </p>
                <h2
                  id="other-occasions-heading"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="mt-1 text-2xl sm:text-3xl font-semibold text-[#1E1B18]"
                >
                  Explore More Occasions
                </h2>
              </div>
              <Link
                to="/occasions"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#BE185D] hover:underline shrink-0"
              >
                <span>All Occasions</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="flex gap-3.5 overflow-x-auto pb-2 no-scrollbar">
              {otherOccasions.map((sib) => {
                const sibThumb = sib.coverImage || sib.thumbnail || sib.image || sib.banner || '';
                const sibHref = resolveOccasionTargetUrl(sib.slug, { isValentineEnabled });
                return (
                  <Link
                    key={sib._id || sib.slug}
                    to={sibHref}
                    className="group relative shrink-0 w-40 sm:w-44 overflow-hidden rounded-2xl border border-[#E8DFD6] bg-[#211B1D] aspect-[4/5] shadow-xs hover:shadow-md transition-all"
                  >
                    {sibThumb && (
                      <img
                        src={getImageUrl(sibThumb, { width: 360, height: 450, crop: 'fill' })}
                        alt={sib.name}
                        width={220}
                        height={275}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                      <p
                        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                        className="text-sm sm:text-base font-semibold leading-tight"
                      >
                        {sib.name}
                      </p>
                      {sib.productCount ? (
                        <p className="mt-0.5 text-[10px] text-white/80">{sib.productCount} Gifts</p>
                      ) : null}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* F. OCCASION-SPECIFIC FAQS (WHEN AVAILABLE)                        */}
        {/* ================================================================= */}
        {occasionFaqs.length > 0 && (
          <section className="mt-14 rounded-3xl border border-[#E8DFD5] bg-white p-6 sm:p-8 shadow-xs">
            <h2
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              className="text-xl sm:text-2xl font-semibold text-[#1E1B18] mb-5"
            >
              {displayName} Delivery FAQs in Hyderabad
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {occasionFaqs.map((faq) => (
                <article
                  key={faq.q}
                  className="rounded-2xl border border-[#EFE7DE] bg-[#FAF8F5] p-4 sm:p-5"
                >
                  <h3 className="text-sm font-bold text-[#1E1B18] mb-1.5">{faq.q}</h3>
                  <p className="text-xs sm:text-sm text-[#60574F] leading-relaxed">{faq.a}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Contextual Internal Links */}
        <RelatedLinksStrip
          className="mt-12"
          heading={`More Ways to Shop ${displayName} & Hyderabad Delivery`}
          categories={[
            { label: 'All Occasions', href: '/occasions' },
            { label: 'Fresh Flower Bouquets', href: '/flowers' },
            { label: 'Rose Bouquets', href: '/roses' },
            { label: 'Artisan Cakes', href: '/cakes' },
            { label: 'Flower & Cake Combos', href: '/combos' },
            { label: 'Gift Hampers', href: '/gift-hampers' },
            { label: 'Indoor Plants Hyderabad', href: '/plants' },
            { label: 'Gachibowli Delivery', href: '/flower-delivery-gachibowli' },
          ]}
          guides={[
            { label: 'Hyderabad & Secunderabad Delivery Guide', href: '/blog/best-flower-delivery-guide-hyderabad-secunderabad' },
            { label: 'Flower Meanings & Symbolism Gifting Guide', href: '/blog/flower-meanings-and-symbolism-gifting-guide' },
          ]}
        />
      </main>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-[80] flex justify-end bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="h-full w-full max-w-xs overflow-y-auto bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-base font-bold text-[#1E1B18]">Filter {displayName}</h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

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
              accentColor={theme.palette.accent}
            />

            <div className="mt-6">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                style={{ backgroundColor: theme.palette.accent }}
                className="w-full rounded-full py-2.5 text-xs font-bold uppercase tracking-wider text-white"
              >
                Apply Filters ({filteredAndSortedProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface CardFiltersProps {
  uniqueTypes: string[];
  selectedSubcategories: string[];
  handleSubcategoryToggle: (type: string) => void;
  priceRange: [number, number];
  setPriceRange: (val: [number, number]) => void;
  sameDayOnly: boolean;
  setSameDayOnly: (val: boolean) => void;
  handleClearFilters: () => void;
  formatPrice: (price: number) => string;
  isPriceOpen: boolean;
  setIsPriceOpen: (val: boolean) => void;
  accentColor: string;
}

const CardFilters: React.FC<CardFiltersProps> = ({
  uniqueTypes,
  selectedSubcategories,
  handleSubcategoryToggle,
  priceRange,
  setPriceRange,
  sameDayOnly,
  setSameDayOnly,
  handleClearFilters,
  formatPrice,
  isPriceOpen,
  setIsPriceOpen,
  accentColor,
}) => {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#E8DFD6] bg-white p-4 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#1E1B18]">
            Refine Selection
          </h3>
          <button
            type="button"
            onClick={handleClearFilters}
            style={{ color: accentColor }}
            className="text-xs font-semibold hover:underline"
          >
            Clear All
          </button>
        </div>

        {/* Same-Day Delivery */}
        <div className="flex items-center gap-2.5 rounded-xl bg-[#FAF8F5] p-3 border border-[#EFE7DE]">
          <Checkbox
            id="occasion-same-day"
            checked={sameDayOnly}
            onCheckedChange={(checked) => setSameDayOnly(Boolean(checked))}
          />
          <Label
            htmlFor="occasion-same-day"
            className="text-xs font-semibold text-[#1E1B18] cursor-pointer flex items-center gap-1.5"
          >
            <Clock className="h-3.5 w-3.5 text-[#BE185D]" />
            <span>Same-Day Delivery</span>
          </Label>
        </div>

        {/* Category Type Filter */}
        {uniqueTypes.length > 1 && (
          <div className="space-y-2.5 pt-2 border-t border-[#EFE7DE]">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7D6E61]">
              Gift Type
            </p>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {uniqueTypes.map((type) => (
                <div key={type} className="flex items-center gap-2.5">
                  <Checkbox
                    id={`occ-type-${type}`}
                    checked={selectedSubcategories.includes(type)}
                    onCheckedChange={() => handleSubcategoryToggle(type)}
                  />
                  <Label
                    htmlFor={`occ-type-${type}`}
                    className="text-xs font-medium text-[#3D3630] capitalize cursor-pointer"
                  >
                    {type.replace(/-/g, ' ')}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Price Range Filter Card */}
      <PriceRangeFilterCard
        priceRange={priceRange}
        setPriceRange={setPriceRange}
        isOpen={isPriceOpen}
        setIsOpen={setIsPriceOpen}
        formatPrice={formatPrice}
      />
    </div>
  );
};

export default OccasionProductsPage;
