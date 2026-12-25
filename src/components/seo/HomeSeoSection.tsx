import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Sparkles,
  Gift,
  Truck,
  Heart,
  Cake,
  ArrowRight,
  Flower2,
  Leaf,
  CheckCircle2,
  CreditCard,
  PhoneCall,
} from 'lucide-react';
import { HOME_FAQS } from './floristSchema';
import { HYDERABAD_LOCATIONS } from '@/data/hyderabadLocationsData';
import { HYDERABAD_CAKE_LOCATIONS } from '@/data/hyderabadCakeLocationsData';
import { normalizeClientPath, usePublicStaticPages } from '@/components/DynamicSeoOverride';

const CATEGORY_GUIDE_ITEMS = [
  {
    title: 'Flower Bouquets',
    href: '/bouquets',
    description:
      'Hand-tied fresh seasonal bouquets arranged daily at our Mehdipatnam studio for everyday expressions and celebrations.',
  },
  {
    title: 'Rose Bouquets',
    href: '/roses',
    description:
      'Red, pink, yellow, and white Dutch roses available in classic 10-stem wraps through grand 50-stem presentations.',
  },
  {
    title: 'Tulips & Exotic Orchids',
    href: '/orchids',
    description:
      'Long-lasting purple and white Dendrobium orchids alongside seasonal tulips for luxury and corporate gifting.',
  },
  {
    title: 'Lilies & Hydrangeas',
    href: '/lilies',
    description:
      'Fragrant Oriental lilies, pastel hydrangeas, and ruffled lisianthus arranged in wraps, baskets, and glass vases.',
  },
  {
    title: 'Flower Baskets & Vases',
    href: '/flower-baskets',
    description:
      'Ready-to-display woven flower baskets and sleek glass vase arrangements requiring zero extra setup from the recipient.',
  },
  {
    title: 'Cakes & Flower Combos',
    href: '/combos',
    description:
      'Freshly crafted Chocolate Truffle, Red Velvet, Black Forest, and Pineapple cakes paired with flowers and chocolates.',
  },
  {
    title: 'Chocolates & Gift Hampers',
    href: '/gift-hampers',
    description:
      'Curated gift hampers and Ferrero Rocher chocolate bouquets suited for birthdays, anniversaries, and festive visits.',
  },
  {
    title: 'Indoor & Outdoor Plants',
    href: '/plants',
    description:
      'Live indoor plants, outdoor balcony greens, jade plants, money plants, and aglaonema planters for homes and offices.',
  },
];

const OCCASION_GUIDE_ITEMS = [
  {
    title: 'Birthday Flowers',
    href: '/occasions/birthday',
    description: 'Vibrant mixed bouquets, sunflowers, roses, and birthday cake combos.',
  },
  {
    title: 'Anniversary Flowers',
    href: '/occasions/anniversary',
    description: 'Romantic red and blush rose bouquets, fragrant lilies, and celebration sets.',
  },
  {
    title: "Valentine's Day",
    href: '/occasions/valentines-day',
    description: 'Long-stem red Dutch roses, heart arrangements, and midnight gift surprises.',
  },
  {
    title: 'Wedding Flowers',
    href: '/occasions/wedding',
    description: 'Grand flower baskets, white roses, and pastel hydrangea arrangements.',
  },
  {
    title: 'Congratulations',
    href: '/occasions/congratulations',
    description: 'Exotic purple orchids, lily bouquets, and executive gift hampers.',
  },
  {
    title: 'Thank You',
    href: '/occasions/thank-you',
    description: 'Graceful pink roses, carnations, and thoughtful appreciation bouquets.',
  },
  {
    title: 'Friendship Day',
    href: '/occasions/friendship-day',
    description: 'Cheerful yellow roses, golden sunflowers, and chocolate gift bundles.',
  },
  {
    title: "Mother's & Father's Day",
    href: '/occasions/mothers-day',
    description: 'Fragrant carnations, oriental lilies, orchids, cakes, and desktop planters.',
  },
  {
    title: 'Get Well Soon',
    href: '/occasions/get-well-soon',
    description: 'Bright, uplifting blooms and fresh fruit baskets to brighten recovery.',
  },
  {
    title: 'Housewarming & Sympathy',
    href: '/occasions/housewarming',
    description: 'Ready-to-display vase arrangements, indoor plants, and serene white tributes.',
  },
];

const ORDER_STEPS = [
  {
    step: '01',
    title: 'Explore Flowers, Cakes & Plants',
    body: 'Browse fresh flower bouquets, rose collections, celebration cakes, combos, gift hampers, and indoor or outdoor plants by category or occasion.',
  },
  {
    step: '02',
    title: 'Select Your Preferred Gift',
    body: 'Choose your arrangement, stem count, cake flavor or weight, and optional add-ons such as chocolates or greeting cards on the product page.',
  },
  {
    step: '03',
    title: 'Enter Delivery Details & Message',
    body: 'Add the Hyderabad or Secunderabad delivery address, pick your date and time slot (same-day 9 AM – 9 PM, fixed-time, or midnight), and write a personal note.',
  },
  {
    step: '04',
    title: 'Complete Secure Checkout & Track',
    body: 'Pay securely via Razorpay (UPI, cards, net banking, or wallets) and receive instant order confirmation with status tracking in your account.',
  },
];

const POPULAR_LOCALITIES_HYD = [
  'Banjara Hills',
  'Jubilee Hills',
  'Gachibowli',
  'Madhapur',
  'Kondapur',
  'Mehdipatnam',
  'HITEC City',
  'Kukatpally',
  'Somajiguda',
  'Himayatnagar',
  'Begumpet',
  'Manikonda',
  'Miyapur',
  'Tolichowki',
  'Dilsukhnagar',
];

const POPULAR_LOCALITIES_SEC = [
  'Secunderabad HO',
  'Sainikpuri',
  'Marredpally',
  'Bowenpally',
  'ECIL',
  'AS Rao Nagar',
  'Neredmet',
  'Bolaram',
  'Sitaphalmandi',
  'Rail Nilayam',
  'Lallaguda',
  'Kompally',
  'Alwal',
  'Malkajgiri',
];

export const HomeSeoSection: React.FC = () => {
  const { data: staticPages } = usePublicStaticPages();
  const homeOverride = React.useMemo(
    () =>
      (staticPages || []).find(
        (p) => p.isPublished !== false && p.hasCustomOverride && normalizeClientPath(p.path) === '/'
      ) || null,
    [staticPages]
  );

  const mergedFaqs = React.useMemo(() => {
    const customFaqs = (homeOverride?.faqs || []).filter((f) => f?.question && f?.answer);
    if (customFaqs.length === 0) return HOME_FAQS;
    const seen = new Set(customFaqs.map((f) => f.question.trim().toLowerCase()));
    return [...customFaqs, ...HOME_FAQS.filter((f) => !seen.has(f.question.trim().toLowerCase()))];
  }, [homeOverride]);

  return (
    <section
      aria-label="About Spring Blossoms Florist, Categories, Delivery and FAQs"
      className="relative overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-rose-50/20 to-white py-14 md:py-20 border-t border-rose-100/70"
    >
      <div className="w-full max-w-7xl 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Section 1: Brand Summary & Introduction */}
        <div className="rounded-3xl bg-white border border-rose-100/90 p-6 sm:p-10 shadow-xs">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-50 text-rose-800 text-xs font-semibold uppercase tracking-wider border border-rose-200/70 mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Hyderabad Florist Since July 2006
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-slate-900 tracking-tight mb-4">
              {homeOverride?.h1?.trim() || 'Your Trusted Florist & Flower Shop in Hyderabad Since 2006'}
            </h2>
            {homeOverride?.heroSubtitle?.trim() && (
              <p className="text-base sm:text-lg font-medium text-rose-800/90 mb-3">
                {homeOverride.heroSubtitle}
              </p>
            )}
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              <strong className="font-semibold text-slate-900">Spring Blossoms Florist (SBFlorist)</strong> is a
              dedicated local florist and online flower shop in Hyderabad, operating from our Mehdipatnam studio since
              July 2006. Whether you are looking for a dependable online florist in Hyderabad for fresh flower
              bouquets, long-stem Dutch roses, exotic orchids, freshly baked cakes, luxury gift hampers, or live indoor
              and outdoor plants, every order is handcrafted fresh. Enjoy reliable same-day flower delivery (order
              before 6:00 PM IST), fixed-time slots, and midnight delivery across Hyderabad and Secunderabad including
              Gachibowli, Banjara Hills, Jubilee Hills, and Madhapur.
            </p>
            {homeOverride?.bodySections && homeOverride.bodySections.length > 0 && (
              <div className="mt-6 grid grid-cols-1 gap-4 text-left">
                {homeOverride.bodySections.map((sec, idx) => (
                  <div key={`${sec.heading}-${idx}`} className="rounded-2xl bg-[#FAF8F5] border border-rose-100/80 p-5">
                    {sec.heading && (
                      <h3 className="text-base sm:text-lg font-serif font-bold text-slate-900 mb-2">{sec.heading}</h3>
                    )}
                    <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{sec.body}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-semibold">
              <Link
                to="/flowers"
                className="px-4 py-2 rounded-full bg-rose-700 text-white hover:bg-rose-800 transition-colors"
              >
                Buy Flowers Online
              </Link>
              <Link
                to="/shop/flowers"
                className="px-4 py-2 rounded-full bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 transition-colors"
              >
                Shop Flower Bouquets
              </Link>
              <Link
                to="/flower-delivery-gachibowli"
                className="px-4 py-2 rounded-full bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 transition-colors"
              >
                Florist in Gachibowli
              </Link>
              <Link
                to="/occasions"
                className="px-4 py-2 rounded-full bg-white text-slate-700 border border-slate-200 hover:border-rose-300 hover:text-rose-700 transition-colors"
              >
                Flowers for All Occasions
              </Link>
              <Link
                to="/gift-hampers"
                className="px-4 py-2 rounded-full bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition-colors"
              >
                Gift Hampers Hyderabad
              </Link>
              <Link
                to="/flower-delivery-hyderabad"
                className="px-4 py-2 rounded-full bg-white text-rose-800 border border-rose-200 hover:bg-rose-50 transition-colors"
              >
                Hyderabad Service Areas
              </Link>
              <Link
                to="/plants"
                className="px-4 py-2 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors"
              >
                Buy Live Plants Online
              </Link>
            </div>
          </div>
        </div>

        {/* Section 2: Shop by Category */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                Shop Flowers, Cakes, Hampers &amp; Plants by Category
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Explore real catalog collections handcrafted at our Mehdipatnam studio—from classic rose bouquets and
                exotic orchids to cakes, gift hampers, and indoor or outdoor plants.
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-rose-800 whitespace-nowrap"
            >
              Browse Full Catalog <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORY_GUIDE_ITEMS.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="group rounded-2xl bg-white border border-stone-200/80 hover:border-rose-300 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3"
              >
                <div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-rose-700 transition-colors mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700">
                  Explore {item.title} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
            <Link to="/flowers" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Fresh Flowers Online
            </Link>
            <Link to="/birthday" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Birthday Flowers
            </Link>
            <Link to="/kids-birthday" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Kids Birthday Gifts
            </Link>
            <Link to="/party-arrangements" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Party Arrangements
            </Link>
            <Link to="/anniversary-gifts" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Anniversary Gifts
            </Link>
            <Link to="/love-arrangements" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Love Arrangements
            </Link>
            <Link to="/valentine-shop" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Valentine&apos;s Gift Shop
            </Link>
            <Link to="/baskets" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Flower &amp; Gift Baskets
            </Link>
            <Link to="/chocolate-baskets" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Chocolate Baskets
            </Link>
            <Link to="/shop/chocolates" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Shop Chocolates
            </Link>
            <Link to="/premium-chocolates" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Premium Chocolates
            </Link>
            <Link to="/combo-packs" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Gift Combo Packs
            </Link>
            <Link to="/hydrangea" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Hydrangea Arrangements
            </Link>
            <Link to="/lavender-lisianthus" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Lisianthus (Eustoma)
            </Link>
            <Link to="/carnation" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Carnation Bouquets
            </Link>
            <Link to="/sunflowers" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Sunflower Bouquets
            </Link>
            <Link to="/vase" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Glass Vase Arrangements
            </Link>
            <Link to="/cakes" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Celebration Cakes
            </Link>
            <Link to="/shop/indoor-plants" className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100">
              Indoor Plants
            </Link>
            <Link to="/shop/outdoor-plants" className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100">
              Outdoor Plants
            </Link>
            <Link to="/shop/succulents" className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100">
              Succulents &amp; Jade Plants
            </Link>
            <Link to="/shop/budget-friendly" className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-slate-700 hover:border-rose-300 hover:text-rose-700">
              Budget Friendly Under ₹1,000
            </Link>
          </div>
        </div>

        {/* Section 2.5: Valentine's Day Flowers, Roses & Gifts in Hyderabad */}
        <div className="rounded-3xl bg-gradient-to-br from-rose-50/70 via-white to-pink-50/40 border border-rose-200/80 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-semibold uppercase tracking-wider mb-3">
                <Heart className="w-3.5 h-3.5" />
                Romantic Roses &amp; Gifting
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                Valentine Flowers in Hyderabad — Fresh Roses, Bouquets &amp; Gifts
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                Celebrate love with handcrafted <strong className="font-semibold text-slate-900">Valentine bouquets in Hyderabad</strong> arranged
                fresh at our Mehdipatnam studio. Whether you want to{' '}
                <Link to="/valentine-special" className="font-semibold text-rose-700 hover:underline">
                  buy Valentine flowers online
                </Link>{' '}
                for a signature <strong className="font-semibold text-slate-900">red roses bouquet Hyderabad</strong> loves,
                premium long-stem <strong className="font-semibold text-slate-900">Valentine roses in Hyderabad</strong>,
                or thoughtful <strong className="font-semibold text-slate-900">Valentines Day gifts Hyderabad</strong> shoppers
                pair with chocolates and freshly baked cakes, every bouquet is crafted to order.
              </p>
            </div>
            <Link
              to="/valentine-special"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-rose-700 text-white hover:bg-rose-800 text-xs sm:text-sm font-semibold whitespace-nowrap self-start lg:self-auto transition-colors"
            >
              Buy Valentine Flowers Online <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            <div className="rounded-2xl bg-white border border-rose-100 p-5">
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                Valentine Roses &amp; Red Roses Bouquet
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                Explore long-stem Dutch <strong className="font-semibold text-slate-800">Valentine day flowers Hyderabad</strong> couples
                choose most—from 12-stem classics to grand 50-stem red rose bouquets, heart-shaped boxes, and luxury floral wraps.
              </p>
              <Link
                to="/roses"
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-800"
              >
                Shop Red Roses Bouquet Hyderabad <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl bg-white border border-rose-100 p-5">
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                Same-Day &amp; Midnight Valentine Delivery
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                Dependable <strong className="font-semibold text-slate-800">Valentine flower delivery Hyderabad</strong> and
                Secunderabad wide. Order before 6:00 PM IST for{' '}
                <strong className="font-semibold text-slate-800">same day Valentine flower delivery Hyderabad</strong> (9 AM – 9 PM)
                or before 9:00 PM IST for Midnight Express surprises.
              </p>
              <Link
                to="/valentine-shop"
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-800"
              >
                Explore Valentine&apos;s Gift Shop <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl bg-white border border-rose-100 p-5">
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                Valentine Flowers in Gachibowli &amp; West Hyderabad
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                Dedicated doorstep dispatch for{' '}
                <strong className="font-semibold text-slate-800">Valentine flowers in Gachibowli</strong>, HITEC City,
                Madhapur, Jubilee Hills, Banjara Hills, Kondapur, and Mehdipatnam with personalized gift message cards.
              </p>
              <Link
                to="/flower-delivery-gachibowli"
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-800"
              >
                Order Valentine Flowers in Gachibowli <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <Link
              to="/occasions/valentines-day"
              className="px-3.5 py-1.5 rounded-full bg-white border border-rose-200 text-rose-800 hover:bg-rose-50 transition-colors"
            >
              Valentine&apos;s Day Flowers Collection
            </Link>
            <Link
              to="/valentine-shop"
              className="px-3.5 py-1.5 rounded-full bg-white border border-rose-200 text-rose-800 hover:bg-rose-50 transition-colors"
            >
              Valentines Day Gifts Hyderabad
            </Link>
            <Link
              to="/roses"
              className="px-3.5 py-1.5 rounded-full bg-white border border-rose-200 text-rose-800 hover:bg-rose-50 transition-colors"
            >
              Valentine Roses in Hyderabad
            </Link>
            <Link
              to="/combos"
              className="px-3.5 py-1.5 rounded-full bg-white border border-rose-200 text-rose-800 hover:bg-rose-50 transition-colors"
            >
              Flowers &amp; Cake Combos
            </Link>
            <Link
              to="/flower-delivery-gachibowli"
              className="px-3.5 py-1.5 rounded-full bg-white border border-rose-200 text-rose-800 hover:bg-rose-50 transition-colors"
            >
              Gachibowli Flower Delivery
            </Link>
          </div>
        </div>

        {/* Section 3: Flowers for Every Occasion */}
        <div className="rounded-3xl bg-white border border-stone-200/80 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                Flowers and Gifts for Every Occasion
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Choose blooms matched to your celebration—whether sending birthday bouquets, milestone anniversary
                roses, wedding baskets, festive gifts, or peaceful sympathy tributes.
              </p>
            </div>
            <Link
              to="/occasions"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-rose-800 whitespace-nowrap"
            >
              View All Occasions <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {OCCASION_GUIDE_ITEMS.map((occ) => (
              <Link
                key={occ.href}
                to={occ.href}
                className="group rounded-2xl bg-[#FAF8F5] hover:bg-rose-50/60 border border-stone-200/70 hover:border-rose-200 p-4 transition-colors"
              >
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-rose-700 mb-1">
                  {occ.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{occ.description}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Section 4: Flower Delivery in Hyderabad & Secunderabad */}
        <div>
          <div className="text-center max-w-3xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              How Does Flower Delivery in Hyderabad &amp; Secunderabad Work?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
              Operating from our studio in Mehdipatnam, Hyderabad since July 2006, Spring Blossoms Florist delivers
              orders directly across serviceable Hyderabad and Secunderabad pin codes. Orders placed before 6:00 PM IST
              are eligible for same-day standard delivery (9:00 AM – 9:00 PM), subject to availability and location.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl p-6 sm:p-8 bg-white border border-rose-200/70 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-800 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> Hyderabad City
                  </span>
                  <span className="text-xs font-medium text-slate-500">Same-Day Before 6 PM IST</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">
                  Flower, Cake &amp; Plant Delivery in Hyderabad
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  Direct local dispatch from our Rethi Bowli Road, Mehdipatnam studio across residential neighborhoods
                  and IT corridors including Banjara Hills, Jubilee Hills, Gachibowli, Madhapur, HITEC City, Kondapur,
                  Kukatpally, Miyapur, Manikonda, and Dilsukhnagar.
                </p>
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {HYDERABAD_LOCATIONS.map((loc) => (
                    <Link
                      key={loc.slug}
                      to={loc.route}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-[#FAF8F5] hover:bg-rose-50 border border-stone-200 hover:border-rose-300 text-slate-700 hover:text-rose-800 font-medium transition-colors"
                    >
                      {loc.naturalAnchor || loc.name}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Link
                  to="/flower-delivery-hyderabad"
                  className="inline-flex items-center justify-between px-4 py-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-semibold text-xs sm:text-sm transition-colors group"
                >
                  <span>Hyderabad Flower Delivery</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/cake-delivery-hyderabad"
                  className="inline-flex items-center justify-between px-4 py-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-semibold text-xs sm:text-sm transition-colors group"
                >
                  <span>Hyderabad Cake Delivery</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            <div className="rounded-3xl p-6 sm:p-8 bg-white border border-sky-200/70 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> Secunderabad &amp; Local Cake Hubs
                  </span>
                  <span className="text-xs font-medium text-slate-500">9 AM – 9 PM &amp; Midnight Slots</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">
                  Flower &amp; Cake Delivery in Secunderabad &amp; Key Localities
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  Reliable doorstep delivery across Secunderabad HO, Sainikpuri, Begumpet, Marredpally, Bowenpally,
                  ECIL, AS Rao Nagar, Neredmet, Kompally, and dedicated neighborhood cake hubs across Hyderabad,
                  with free standard delivery on your first order and orders ₹999+.
                </p>
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {HYDERABAD_CAKE_LOCATIONS.map((loc) => (
                    <Link
                      key={loc.slug}
                      to={loc.route}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-[#FAF8F5] hover:bg-amber-50 border border-stone-200 hover:border-amber-300 text-slate-700 hover:text-amber-900 font-medium transition-colors"
                    >
                      {loc.naturalAnchor}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Link
                  to="/flower-delivery-secunderabad"
                  className="inline-flex items-center justify-between px-4 py-3 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 font-semibold text-xs sm:text-sm transition-colors group"
                >
                  <span>Secunderabad Flowers</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/cake-delivery-secunderabad"
                  className="inline-flex items-center justify-between px-4 py-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-semibold text-xs sm:text-sm transition-colors group"
                >
                  <span>Secunderabad Cakes</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Section 5: Why Choose Spring Blossoms Florist */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              Why Choose Spring Blossoms Florist?
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              A dedicated Hyderabad floral studio combining handcrafted arrangements with convenient online ordering and
              local hand delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl p-5 bg-white border border-stone-200/80 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center mb-3">
                <Heart className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Established Since 2006</h3>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Operating our physical floral studio in Mehdipatnam, Hyderabad since July 2006 with experienced florists
                preparing arrangements to order.
              </p>
            </div>

            <div className="rounded-2xl p-5 bg-white border border-stone-200/80 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                <Truck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Local Hand Delivery</h3>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Same-day (order before 6:00 PM IST), fixed-time, and midnight delivery across Hyderabad and Secunderabad
                with free delivery on first orders and ₹999+.
              </p>
            </div>

            <div className="rounded-2xl p-5 bg-white border border-stone-200/80 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-3">
                <Gift className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Complete Gifting Range</h3>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Fresh bouquets, celebration cakes, flower-and-cake combos, chocolate hampers, live plants, and
                personalized message cards in one checkout.
              </p>
            </div>

            <div className="rounded-2xl p-5 bg-white border border-stone-200/80 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-3">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Secure Online Ordering</h3>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                PIN code serviceability verification, saved delivery addresses, SSL-encrypted Razorpay checkout, and
                direct studio phone support at +91 99496 83222.
              </p>
            </div>
          </div>
        </div>

        {/* Section 6: How to Order */}
        <div className="rounded-3xl bg-[#FFFDF9] border border-rose-100/90 p-6 sm:p-8 shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              How to Order Flowers, Cakes &amp; Plants Online
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Four straightforward steps from browsing our Hyderabad catalog to doorstep delivery.
            </p>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ORDER_STEPS.map((item) => (
              <li
                key={item.step}
                className="rounded-2xl bg-white border border-stone-200/80 p-5 flex flex-col gap-2"
              >
                <span className="text-xs font-extrabold tracking-widest text-rose-700 uppercase">
                  Step {item.step}
                </span>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.body}</p>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-600">
            <Link to="/shipping" className="hover:text-rose-700 underline underline-offset-4">
              Delivery &amp; Shipping Policy
            </Link>
            <Link to="/refund-policy" className="hover:text-rose-700 underline underline-offset-4">
              Refund Policy
            </Link>
            <Link to="/cancellation-policy" className="hover:text-rose-700 underline underline-offset-4">
              Cancellation Policy
            </Link>
            <Link to="/contact" className="hover:text-rose-700 underline underline-offset-4">
              Contact Studio Support
            </Link>
          </div>
        </div>

        {/* Floral Care & Gifting Journal (Verified Live Blog Slugs) */}
        <div className="rounded-3xl p-6 sm:p-8 bg-white border border-stone-200/80 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/60 mb-2">
                <Flower2 className="w-3.5 h-3.5" /> Spring Blossoms Floral Journal
              </span>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                Flower Meanings, Care Tips &amp; Gifting Guides
              </h2>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-rose-800 whitespace-nowrap"
            >
              Visit Flower &amp; Gifting Blog <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/blog/meaning-of-different-rose-colors-complete-guide"
              className="p-4 rounded-2xl bg-[#FAF8F5] hover:bg-rose-50/60 border border-stone-200/70 transition-all group"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">Flower Guide</span>
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-rose-700 mt-1 mb-1.5">
                Meaning of Red, Pink, Yellow &amp; White Rose Colors
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Choose the right rose shade and stem count for birthdays, anniversaries, and romantic milestones.
              </p>
            </Link>

            <Link
              to="/blog/complete-guide-to-tulip-flowers-in-india"
              className="p-4 rounded-2xl bg-[#FAF8F5] hover:bg-amber-50/60 border border-stone-200/70 transition-all group"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">Exotic Blooms</span>
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-800 mt-1 mb-1.5">
                Tulip Flowers in India: Colors, Symbolism &amp; Care
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Learn what tulip shades symbolize and how cold-water care keeps cut tulips fresh longer.
              </p>
            </Link>

            <Link
              to="/blog/orchid-flower-care-and-gifting-guide"
              className="p-4 rounded-2xl bg-[#FAF8F5] hover:bg-purple-50/60 border border-stone-200/70 transition-all group"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-800">Luxury Florals</span>
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-purple-800 mt-1 mb-1.5">
                Purple &amp; Exotic Orchids: Care &amp; Gifting Guide
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Explore Dendrobium and Cymbidium orchid bouquets and vase tips for Indian climates.
              </p>
            </Link>

            <Link
              to="/blog/how-to-keep-cut-flowers-fresh-at-home"
              className="p-4 rounded-2xl bg-[#FAF8F5] hover:bg-emerald-50/60 border border-stone-200/70 transition-all group"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">Care Tips</span>
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-800 mt-1 mb-1.5">
                7 Florist Secrets to Keep Cut Flowers Fresh Longer
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Practical stem-trimming and vase hydration steps tailored for warm Indian weather.
              </p>
            </Link>
          </div>
        </div>

        {/* Section 7: Always-Visible Frequently Asked Questions (100% Parity With FAQPage JSON-LD) */}
        <div id="homepage-faq" className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              Frequently Asked Questions About Spring Blossoms Florist
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Direct answers about our Hyderabad studio, same-day delivery cutoff, cakes, plants, tracking, and payments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mergedFaqs.map((faq) => (
              <article
                key={faq.question}
                className="rounded-2xl bg-white border border-stone-200/80 p-5 shadow-xs"
              >
                <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-2 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{faq.question}</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
              </article>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/faq"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-rose-800"
            >
              Read All Customer FAQs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Verified Physical Studio Credentials Bar */}
        <div className="pt-8 border-t border-stone-200/80 text-center text-xs text-slate-600 max-w-3xl mx-auto space-y-1.5">
          <p className="font-semibold text-slate-800">
            Spring Blossoms Florist Studio (Est. July 2006): Pillar Number 32, Najam Centre, A/B, Door No. 12-2, 786,
            Rethi Bowli Road, Mehdipatnam, Hyderabad, Telangana 500006
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>Open Daily: 8:00 AM – 11:00 PM</span>
            <span>•</span>
            <a href="tel:+919949683222" className="text-rose-700 font-semibold hover:underline inline-flex items-center gap-1">
              <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" /> +91 99496 83222
            </a>
            <span>•</span>
            <a href="mailto:contact@sbflorist.in" className="text-rose-700 font-semibold hover:underline">
              contact@sbflorist.in
            </a>
            <span>•</span>
            <Link to="/plants" className="text-emerald-700 font-semibold hover:underline inline-flex items-center gap-1">
              <Leaf className="w-3.5 h-3.5" aria-hidden="true" /> Plants Nursery
            </Link>
            <span>•</span>
            <Link to="/cakes" className="text-rose-700 font-semibold hover:underline inline-flex items-center gap-1">
              <Cake className="w-3.5 h-3.5" aria-hidden="true" /> Cakes
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default HomeSeoSection;
