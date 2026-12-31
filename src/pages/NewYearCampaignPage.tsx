import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import SEOHead, { SITE_ORIGIN } from '@/components/seo/SEOHead';
import {
  EditorialProductCard,
  EditorialProductCardSkeleton,
} from '@/components/EditorialProductCard';
import productService, {
  type OccasionData,
  type ProductData,
} from '@/services/productService';
import useCart from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { useCurrency } from '@/contexts/CurrencyContext';
import { promptLoginForAddToCart } from '@/utils/cartAuthHelper';
import { getProductEffectivePrice } from '@/utils/pricing';
import { getImageUrl } from '@/config';
import { getOccasionCloudinaryImage } from '@/data/occasionThemes';

type NewYearFilterTab =
  | 'all'
  | 'bouquets'
  | 'cakes'
  | 'combos'
  | 'hampers'
  | 'plants';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

const classifyNewYearProduct = (p: ProductData): NewYearFilterTab[] => {
  const hay = [
    p.title,
    (p as any).name,
    p.category,
    ...(Array.isArray(p.categories) ? p.categories : []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const buckets: NewYearFilterTab[] = [];
  const isPlant =
    /\b(plant|bonsai|succulent|zz\s*plant|snake\s*plant|peperomia|planter|ceramic\s*pot|foliage)\b/i.test(
      hay
    ) || String(p.category || '').toLowerCase() === 'plants';
  const isCombo =
    /\b(combo|with\s+.*cake|with\s+red\s*velvet|with\s+black\s*forest)\b/i.test(hay) ||
    String(p.category || '').toLowerCase().includes('combo');
  const isCake =
    !isCombo &&
    (/\b(cake|red\s*velvet|black\s*forest|butterscotch)\b/i.test(hay) ||
      String(p.category || '').toLowerCase() === 'cakes');
  const isHamper =
    /\b(ferrero|chocolate|hamper|hatbox|tower|silk|kitkat|snickers)\b/i.test(hay) ||
    String(p.category || '').toLowerCase().includes('chocolate');

  if (isPlant) buckets.push('plants');
  if (isCombo) buckets.push('combos');
  if (isCake) buckets.push('cakes');
  if (isHamper) buckets.push('hampers');
  if (!isPlant && !isCake && !isCombo && !isHamper) {
    buckets.push('bouquets');
  }

  return buckets;
};

export const NewYearCampaignPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { formatPrice, convertPrice } = useCurrency();

  const [occasion, setOccasion] = useState<OccasionData | null>(null);
  const [products, setProducts] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<NewYearFilterTab>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();

    const loadNewYear = async () => {
      try {
        setLoading(true);
        const res = await productService.getProductsByOccasion('new-year', controller.signal, {
          compact: true,
        });
        if (!mounted || controller.signal.aborted) return;
        setOccasion(res.occasion || null);
        setProducts(Array.isArray(res.products) ? res.products : []);
      } catch (err) {
        if (!mounted || controller.signal.aborted) return;
        console.error('Error loading New Year collection:', err);
        setProducts([]);
      } finally {
        if (mounted && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadNewYear();
    window.scrollTo({ top: 0, behavior: 'auto' });

    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  const tabsWithCounts = useMemo(() => {
    const defs: Array<{ id: NewYearFilterTab; label: string }> = [
      { id: 'all', label: 'All New Year' },
      { id: 'bouquets', label: 'Signature Bouquets' },
      { id: 'hampers', label: 'Luxury Hampers' },
      { id: 'cakes', label: 'Celebration Cakes' },
      { id: 'combos', label: 'Flower & Cake Combos' },
      { id: 'plants', label: 'Auspicious Plants' },
    ];
    return defs
      .map((tab) => ({
        ...tab,
        count:
          tab.id === 'all'
            ? products.length
            : products.filter((p) => classifyNewYearProduct(p).includes(tab.id)).length,
      }))
      .filter((t) => t.id === 'all' || t.count > 0);
  }, [products]);

  const displayedProducts = useMemo(() => {
    const pool =
      activeTab === 'all'
        ? products
        : products.filter((p) => classifyNewYearProduct(p).includes(activeTab));

    const sorted = [...pool];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => getProductEffectivePrice(a) - getProductEffectivePrice(b));
        break;
      case 'price-desc':
        sorted.sort((a, b) => getProductEffectivePrice(b) - getProductEffectivePrice(a));
        break;
      case 'newest':
        sorted.sort(
          (a, b) =>
            new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()
        );
        break;
      case 'featured':
      default:
        break;
    }
    return sorted;
  }, [products, activeTab, sortBy]);

  const heroImageUrl = useMemo(() => {
    const raw =
      occasion?.banner ||
      occasion?.heroBanner ||
      occasion?.coverImage ||
      occasion?.thumbnail ||
      occasion?.image ||
      getOccasionCloudinaryImage('new-year') ||
      (products[0]?.images && products[0].images[0]) ||
      '';
    return raw ? getImageUrl(raw, { width: 1200, height: 960, crop: 'fill' }) : '';
  }, [occasion, products]);

  const startingPrice = useMemo(() => {
    if (occasion?.startingPrice && occasion.startingPrice > 0) return occasion.startingPrice;
    let min = Infinity;
    for (const p of products) {
      const eff = getProductEffectivePrice(p);
      if (eff > 0 && eff < min) min = eff;
    }
    return Number.isFinite(min) ? min : null;
  }, [occasion, products]);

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

  const handleCopyPromo = async () => {
    try {
      await navigator.clipboard.writeText('NY2027');
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const scrollToEdit = () => {
    document.getElementById('new-year-edit')?.scrollIntoView({ behavior: 'smooth' });
  };

  const canonicalPath = '/occasions/new-year';
  const seoTitle =
    (occasion?.seoTitle && occasion.seoTitle.trim()) ||
    'New Year 2027 Flowers, Cakes & Luxury Hampers Hyderabad | SBFlorist';
  const seoDescription =
    (occasion?.seoDescription && occasion.seoDescription.trim()) ||
    'Welcome New Year 2027 in Hyderabad with minimalist luxury bouquets, midnight celebration cakes, Ferrero hampers & auspicious indoor plants from Spring Blossoms Florist.';

  const structuredData = useMemo(() => {
    const itemListElement = products.slice(0, 24).map((p, idx) => {
      const pid = String(p._id || (p as any).id || '');
      const title = String(p.title || (p as any).name || 'New Year Gift');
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

    return [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${SITE_ORIGIN}${canonicalPath}#webpage`,
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: seoTitle,
        description: seoDescription,
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        about: { '@id': `${SITE_ORIGIN}/#organization` },
        ...(itemListElement.length > 0
          ? {
              mainEntity: {
                '@type': 'ItemList',
                name: 'New Year 2027 Flowers, Cakes & Gift Hampers in Hyderabad',
                numberOfItems: itemListElement.length,
                itemListElement,
              },
            }
          : {}),
      },
    ];
  }, [products, seoTitle, seoDescription]);

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#171513]">
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords="new year flowers hyderabad, new year 2027 gifts hyderabad, new year cake delivery hyderabad, new year gift hampers hyderabad, midnight flower delivery hyderabad, auspicious indoor plants new year hyderabad"
        canonical={canonicalPath}
        ogImage={heroImageUrl || undefined}
        jsonLd={structuredData}
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Occasions', item: '/occasions' },
          { name: 'New Year', item: canonicalPath },
        ]}
      />

      {/* =================================================================== */}
      {/* 1. QUIET LUXURY MINIMALIST HERO                                     */}
      {/* =================================================================== */}
      <header className="border-b border-[#EAE3D8] bg-[#F6F2EA]">
        <div className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-8 sm:pb-16 lg:pb-20">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex items-center gap-1.5 text-xs font-medium text-[#746C63]"
          >
            <Link to="/" className="transition-colors hover:text-[#171513]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#AEA499]" />
            <Link to="/occasions" className="transition-colors hover:text-[#171513]">
              Occasions
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#AEA499]" />
            <span className="text-[#171513]" aria-current="page">
              New Year
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Minimal Editorial Left Column */}
            <div className="lg:col-span-6 space-y-6">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A783C]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Year 2027 · Hyderabad Edit</span>
              </p>

              <h1
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="text-4xl sm:text-5xl lg:text-[58px] font-medium leading-[1.06] tracking-[-0.02em] text-[#171513]"
              >
                Fresh Blooms for a New Beginning
              </h1>

              <p className="max-w-lg text-sm sm:text-base leading-relaxed text-[#625A52]">
                {occasion?.description?.trim() ||
                  'Curated ivory and crimson arrangements, midnight celebration cakes, Ferrero hampers, and ceramic-potted indoor plants — hand-delivered across Hyderabad & Secunderabad.'}
              </p>

              {/* Single Primary CTA + Subtle Promo Code Pill */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={scrollToEdit}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#171513] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF8F4] transition-colors hover:bg-[#3A322B]"
                >
                  <span>Shop the Edit</span>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleCopyPromo}
                  className="inline-flex items-center gap-2 rounded-full border border-[#DDD4C6] bg-white/90 px-4 py-3 text-xs font-medium text-[#171513] transition-colors hover:border-[#9A783C]"
                  title="Copy New Year promo code"
                >
                  <span className="text-[#746C63]">20% Off · Code</span>
                  <span className="font-mono font-bold tracking-wider text-[#9A783C]">
                    NY2027
                  </span>
                  {copiedCode ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#8D8377]" aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* Whisper-Quiet Metadata Row */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-5 border-t border-[#E6DDD0] text-xs text-[#70675E]">
                {products.length > 0 && (
                  <span>
                    <strong className="font-semibold text-[#171513]">{products.length}</strong>{' '}
                    Curated Pieces
                  </span>
                )}
                {startingPrice && (
                  <span>
                    From{' '}
                    <strong className="font-semibold text-[#171513]">
                      {formatPrice(convertPrice(startingPrice))}
                    </strong>
                  </span>
                )}
                <span>Same-Day &amp; Midnight Delivery · Hyderabad</span>
              </div>
            </div>

            {/* Clean Full-Frame Editorial Photograph */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[26px] border border-[#E6DDD0] bg-[#ECE6DC] shadow-[0_28px_64px_-32px_rgba(23,21,19,0.28)] aspect-[5/4]">
                {heroImageUrl ? (
                  <img
                    src={heroImageUrl}
                    alt="New Year 2027 luxury floral arrangement — Spring Blossoms Florist Hyderabad"
                    width={960}
                    height={768}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full animate-pulse bg-[#EAE3D8]" />
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* 2. MINIMAL CURATED PRODUCT EDIT                                     */}
      {/* =================================================================== */}
      <main
        id="new-year-edit"
        className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 sm:py-16 scroll-mt-16"
      >
        {/* Hairline Filter Tabs + Minimal Sort */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 mb-8 border-b border-[#EAE3D8]">
          <div
            role="tablist"
            aria-label="Filter New Year collection"
            className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar"
          >
            {tabsWithCounts.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={
                    isActive
                      ? 'inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#171513] px-4 py-2 text-xs sm:text-[13px] font-medium text-[#FAF8F4] transition-colors'
                      : 'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E5DDD1] bg-white px-4 py-2 text-xs sm:text-[13px] font-medium text-[#5A524A] hover:border-[#171513] hover:text-[#171513] transition-colors'
                  }
                >
                  <span>{tab.label}</span>
                  <span className={isActive ? 'text-[11px] text-white/70' : 'text-[11px] text-[#948A7F]'}>
                    ({tab.count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto shrink-0">
            {activeTab !== 'all' && (
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#746C63] hover:text-[#171513]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
            <select
              aria-label="Sort New Year gifts"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-full border border-[#E5DDD1] bg-white px-4 py-2 text-xs font-medium text-[#171513] cursor-pointer focus:border-[#171513] focus:outline-none"
            >
              <option value="featured">Curated Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>

        {/* Airy 4-Column Product Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <EditorialProductCardSkeleton key={`ny-skel-${idx}`} />
            ))}
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="rounded-3xl border border-[#EAE3D8] bg-white px-6 py-16 text-center">
            <p className="text-base font-medium text-[#171513]">
              No items found in this New Year filter.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#171513] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
            >
              View All New Year Gifts
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {displayedProducts.map((product, index) => (
              <EditorialProductCard
                key={String(product._id || (product as any).id || index)}
                product={product}
                index={index}
                contextLabel="New Year 2027"
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}

        {/* ================================================================= */}
        {/* 3. QUIET MINIMAL DELIVERY & STUDIO NOTE                           */}
        {/* ================================================================= */}
        <section
          aria-label="New Year Delivery Details"
          className="mt-16 sm:mt-20 border-t border-[#EAE3D8] pt-10 sm:pt-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6"
        >
          <div className="max-w-2xl space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A783C]">
              Mehdipatnam Studio · Since 2006
            </p>
            <h2
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              className="text-2xl sm:text-3xl font-medium text-[#171513]"
            >
              Hand-Delivered Across Hyderabad &amp; Secunderabad
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-[#665E56]">
              Order before 8:00 PM IST for same-day standard delivery (9:00 AM – 9:00 PM) or before
              8:00 PM IST for Midnight Express (10:00 PM – 12:00 AM) across Gachibowli, Jubilee
              Hills, Banjara Hills, Madhapur, HITEC City, Kondapur, and Secunderabad. Every order
              includes a complimentary printed New Year message card.
            </p>
          </div>

          <Link
            to="/occasions"
            className="group inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-[#DDD4C6] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#171513] transition-colors hover:border-[#171513]"
          >
            <span>All Occasions</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </section>
      </main>
    </div>
  );
};

export default NewYearCampaignPage;
