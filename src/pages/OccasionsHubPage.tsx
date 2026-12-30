import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Heart,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import SEOHead from '@/components/seo/SEOHead';
import RelatedLinksStrip from '@/components/seo/RelatedLinksStrip';
import productService, { type OccasionData } from '@/services/productService';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useValentine } from '@/contexts/ValentineContext';
import { getImageUrl } from '@/config';
import {
  getOccasionCloudinaryImage,
  getOccasionDesignTheme,
  resolveOccasionTargetUrl,
  type OccasionCategoryGroup,
} from '@/data/occasionThemes';

type HubFilterTab = 'all' | 'featured' | OccasionCategoryGroup;

const OCCASION_HUB_FAQS = [
  {
    q: 'Which flowers are best for birthdays and anniversaries in Hyderabad?',
    a: 'For birthdays in Hyderabad, cheerful mixed bouquets, golden sunflowers, pink Oriental lilies, and rose-and-cake combos are top picks. For anniversaries and romantic milestones, 20 to 100 long-stem red Dutch roses, pastel lilies, and Ferrero Rocher chocolate hampers make timeless gifts.',
  },
  {
    q: 'Can I order same-day occasion flowers in Hyderabad and Secunderabad?',
    a: 'Yes. Place your order before 6:00 PM IST for same-day standard delivery (9:00 AM – 9:00 PM) across serviceable Hyderabad and Secunderabad PIN codes—including Gachibowli, Banjara Hills, Jubilee Hills, Madhapur, HITEC City, and Kondapur. First-time orders qualify for free standard delivery.',
  },
  {
    q: 'Do you offer midnight flower delivery for birthdays, anniversaries, and festivals?',
    a: 'Yes. Select our Midnight Express slot (10:00 PM – 12:00 AM, ₹300, order before 8:00 PM IST) during checkout to send fresh bouquets, cakes, or combos right on time.',
  },
  {
    q: 'Can I include a personalised message card with occasion flower gifts?',
    a: 'Yes. Every order from Spring Blossoms Florist includes a complimentary printed keepsake message card—simply enter your personal note at checkout.',
  },
];

export const OccasionsHubPage: React.FC = () => {
  const { formatPrice, convertPrice } = useCurrency();
  const { isValentineEnabled } = useValentine();

  const [occasions, setOccasions] = useState<OccasionData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<HubFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();

    const loadAllOccasions = async () => {
      try {
        setLoading(true);
        const bundle = await productService.getHomepageOccasionsBundle(6, controller.signal);
        if (!mounted || controller.signal.aborted) return;

        const list = Array.isArray(bundle?.occasions)
          ? bundle.occasions.filter((o) => o && o.isActive !== false && o.slug)
          : [];

        if (list.length > 0) {
          setOccasions(list);
          return;
        }
      } catch (err: any) {
        if (controller.signal.aborted) return;
        console.warn('Occasions bundle fallback triggered:', err?.message);
      }

      try {
        const list = await productService.getOccasions(false);
        if (!mounted) return;
        setOccasions(
          Array.isArray(list) ? list.filter((o) => o && o.isActive !== false && o.slug) : []
        );
      } catch (err) {
        if (!mounted) return;
        console.error('Failed to load occasions:', err);
        setOccasions([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadAllOccasions().finally(() => {
      if (mounted) setLoading(false);
    });

    window.scrollTo({ top: 0, behavior: 'auto' });
    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  // Decorate every active DB occasion with its art-directed theme, resolved photo & link
  const decoratedOccasions = useMemo(() => {
    return occasions.map((occ) => {
      const theme = getOccasionDesignTheme(occ.slug, occ);
      const fallbackCloud = getOccasionCloudinaryImage(occ.slug);
      const rawCover = occ.thumbnail || occ.image || occ.banner || occ.coverImage || fallbackCloud || '';
      const rawBanner = occ.banner || occ.image || occ.thumbnail || occ.heroBanner || fallbackCloud || '';
      const href = resolveOccasionTargetUrl(occ.slug, { isValentineEnabled });
      return {
        occ,
        theme,
        href,
        coverUrl: rawCover ? getImageUrl(rawCover, { width: 720, height: 900, crop: 'fill' }) : '',
        thumbUrl: rawCover ? getImageUrl(rawCover, { width: 180, height: 180, crop: 'fill' }) : '',
        bannerUrl: rawBanner ? getImageUrl(rawBanner, { width: 1200, height: 760, crop: 'fill' }) : '',
      };
    });
  }, [occasions, isValentineEnabled]);

  const featuredOccasions = useMemo(() => {
    const flagged = decoratedOccasions.filter(
      (item) => Boolean(item.occ.featured || item.occ.isFeatured || item.theme.isUpcomingPriority)
    );
    return (flagged.length >= 3 ? flagged : decoratedOccasions).slice(0, 6);
  }, [decoratedOccasions]);

  const heroLead = featuredOccasions[0] || decoratedOccasions[0] || null;
  const heroCompanionPhotos = useMemo(() => {
    return decoratedOccasions
      .filter((item) => item.coverUrl && item.occ.slug !== heroLead?.occ.slug)
      .slice(0, 2);
  }, [decoratedOccasions, heroLead]);

  const filteredOccasions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return decoratedOccasions.filter(({ occ, theme }) => {
      if (activeTab === 'featured') {
        if (!occ.featured && !occ.isFeatured && !theme.isUpcomingPriority) return false;
      } else if (activeTab !== 'all') {
        if (theme.categoryGroup !== activeTab) return false;
      }

      if (q) {
        const hay = `${occ.name} ${occ.slug} ${theme.headline} ${theme.cardTagline} ${occ.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [decoratedOccasions, activeTab, searchQuery]);

  const groupCounts = useMemo(() => {
    let featured = 0;
    let popular = 0;
    let seasonal = 0;
    let personal = 0;
    for (const item of decoratedOccasions) {
      if (item.occ.featured || item.occ.isFeatured || item.theme.isUpcomingPriority) featured += 1;
      if (item.theme.categoryGroup === 'popular') popular += 1;
      else if (item.theme.categoryGroup === 'seasonal') seasonal += 1;
      else personal += 1;
    }
    return { all: decoratedOccasions.length, featured, popular, seasonal, personal };
  }, [decoratedOccasions]);

  const occasionsHubSchema = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': 'https://sbflorist.in/occasions#webpage',
        url: 'https://sbflorist.in/occasions',
        name: 'Flowers for All Occasions Hyderabad | Spring Blossoms Florist',
        description:
          'Send flowers for all occasions in Hyderabad — birthday flowers, anniversary roses, wedding baskets, housewarming plants & festive gifts with same-day delivery.',
        isPartOf: { '@id': 'https://sbflorist.in/#website' },
        about: { '@id': 'https://sbflorist.in/#organization' },
        mainEntity: {
          '@type': 'ItemList',
          name: 'Flower & Gifting Occasions in Hyderabad',
          numberOfItems: decoratedOccasions.length,
          itemListElement: decoratedOccasions.map((item, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: `${item.occ.name} Flowers & Gifts in Hyderabad`,
            url: `https://sbflorist.in${item.href}`,
            ...(item.coverUrl ? { image: item.coverUrl } : {}),
          })),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': 'https://sbflorist.in/occasions#faq',
        mainEntity: OCCASION_HUB_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      },
    ],
    [decoratedOccasions]
  );

  const scrollToDirectory = () => {
    document.getElementById('all-occasions-directory')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E1B18]">
      <SEOHead
        title="Flowers for All Occasions Hyderabad | Spring Blossoms Florist"
        description="Send flowers for all occasions in Hyderabad — birthday flowers, anniversary roses, wedding baskets, housewarming plants & festive gifts with same-day delivery."
        keywords="flowers for all occasions hyderabad, birthday flowers hyderabad, anniversary flowers hyderabad, romantic flowers hyderabad, wedding flowers hyderabad, housewarming gifts hyderabad, flower gifts hyderabad"
        canonical="/occasions"
        ogImage={heroLead?.bannerUrl || undefined}
        jsonLd={occasionsHubSchema}
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Occasions', item: '/occasions' },
        ]}
      />

      {/* ===================================================================== */}
      {/* 1. LUXURY EDITORIAL MASTHEAD HERO                                     */}
      {/* ===================================================================== */}
      <section className="relative overflow-hidden border-b border-[#E9E0D6] bg-gradient-to-b from-[#F5EFE8] via-[#FAF6F0] to-[#FAF8F5]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 h-96 w-96 rounded-full bg-rose-200/30 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-8 sm:pb-16 lg:pb-20">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-1.5 text-xs font-medium text-[#6C635A]"
          >
            <Link to="/" className="transition-colors hover:text-[#BE185D]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#A39689]" />
            <span className="font-semibold text-[#1E1B18]" aria-current="page">
              Occasions
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Editorial Title & Value Proposition */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E5D5C5] bg-white/85 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9D174D]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Curated Celebrations • Hyderabad Since 2006</span>
              </div>

              <h1
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="text-3xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.07] tracking-[-0.02em] text-[#1E1B18]"
              >
                Flowers &amp; Luxury Gifts for Every Occasion
              </h1>

              <p className="max-w-xl text-sm sm:text-base lg:text-[17px] leading-relaxed text-[#5D544C]">
                From joyful birthdays and grand weddings to quiet gestures of gratitude and festive
                gatherings—explore art-directed floral campaigns handcrafted daily at our
                Mehdipatnam studio.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={scrollToDirectory}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1E1B18] px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-white shadow-sm transition-colors hover:bg-[#BE185D]"
                >
                  <span>Explore All {decoratedOccasions.length || ''} Occasions</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D9CCC0] bg-white px-5 py-3 text-xs sm:text-sm font-semibold text-[#1E1B18] transition-colors hover:border-[#BE185D] hover:text-[#BE185D]"
                >
                  <span>Shop Full Boutique</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-[#E6DCD1] text-xs font-medium text-[#685E55]">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-[#BE185D]" aria-hidden="true" />
                  Same-Day Hyderabad &amp; Secunderabad
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#BE185D]" aria-hidden="true" />
                  Midnight Express Available
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#164B35]" aria-hidden="true" />
                  Complimentary Note Card
                </span>
              </div>
            </div>

            {/* Asymmetric Editorial Photography Composition */}
            <div className="lg:col-span-6">
              {loading ? (
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-7 aspect-[4/5] rounded-3xl bg-[#EAE2D9] animate-pulse" />
                  <div className="col-span-5 space-y-4">
                    <div className="aspect-[4/4] rounded-3xl bg-[#EAE2D9] animate-pulse" />
                    <div className="aspect-[4/4] rounded-3xl bg-[#EAE2D9] animate-pulse" />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
                  {heroLead && (
                    <Link
                      to={heroLead.href}
                      className="group relative col-span-7 overflow-hidden rounded-[28px] border-4 border-white bg-[#23191D] shadow-[0_24px_60px_-24px_rgba(30,27,24,0.3)] aspect-[4/5]"
                    >
                      {heroLead.coverUrl && (
                        <img
                          src={heroLead.coverUrl}
                          alt={`${heroLead.occ.name} flowers & gifts`}
                          width={720}
                          height={900}
                          loading="eager"
                          decoding="async"
                          fetchPriority="high"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 text-white">
                        <span className="inline-block rounded-full bg-white/20 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em]">
                          Featured Campaign
                        </span>
                        <h2
                          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                          className="mt-2 text-xl sm:text-2xl font-semibold leading-tight"
                        >
                          {heroLead.occ.name}
                        </h2>
                        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-200 group-hover:gap-2 transition-all">
                          <span>Explore Collection</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  )}

                  <div className="col-span-5 flex flex-col gap-3.5 sm:gap-4">
                    {heroCompanionPhotos.map((item) => (
                      <Link
                        key={item.occ.slug}
                        to={item.href}
                        className="group relative flex-1 overflow-hidden rounded-3xl border-4 border-white bg-[#241B1E] shadow-lg min-h-[140px]"
                      >
                        {item.coverUrl && (
                          <img
                            src={item.coverUrl}
                            alt={`${item.occ.name} curated blooms`}
                            width={480}
                            height={480}
                            loading="eager"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                        <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 text-white">
                          <p
                            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                            className="text-base sm:text-lg font-semibold leading-tight"
                          >
                            {item.occ.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-white/80">
                            {item.occ.productCount ? `${item.occ.productCount} gifts` : 'Explore'}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ================================================================= */}
          {/* 2. ALL ACTIVE OCCASIONS VISUAL QUICK-BROWSE STRIP                 */}
          {/* ================================================================= */}
          {decoratedOccasions.length > 0 && (
            <div className="mt-10 pt-8 border-t border-[#E6DCD1]">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7D6E61]">
                  Every Active Occasion ({decoratedOccasions.length})
                </p>
                <span className="hidden sm:inline text-xs text-[#7D6E61]">
                  Click any celebration to open its dedicated campaign
                </span>
              </div>

              <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 no-scrollbar">
                {decoratedOccasions.map(({ occ, href, thumbUrl }) => (
                  <Link
                    key={occ._id || occ.slug}
                    to={href}
                    className="group flex flex-col items-center shrink-0 w-[84px] sm:w-[96px] text-center"
                  >
                    <div className="relative h-16 w-16 sm:h-[74px] sm:w-[74px] rounded-full p-[2.5px] ring-1 ring-[#DECFC1] group-hover:ring-[#BE185D] transition-all bg-white shadow-xs">
                      <div className="h-full w-full overflow-hidden rounded-full bg-[#F2EBE3]">
                        {thumbUrl ? (
                          <img
                            src={thumbUrl}
                            alt={occ.name}
                            width={148}
                            height={148}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs font-bold text-[#9D174D]">
                            {occ.name.charAt(0)}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="mt-2 line-clamp-2 text-[11px] sm:text-xs font-semibold leading-tight text-[#2B241E] group-hover:text-[#BE185D] transition-colors">
                      {occ.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <main className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16 sm:space-y-20">
        {/* =================================================================== */}
        {/* 3. FEATURED & UPCOMING CELEBRATIONS — ASYMMETRICAL BENTO SHOWCASE   */}
        {/* =================================================================== */}
        {!loading && featuredOccasions.length > 0 && (
          <section aria-labelledby="featured-occasions-heading">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-7 sm:mb-9">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#B93860]">
                  Signature Campaigns
                </p>
                <h2
                  id="featured-occasions-heading"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="mt-1.5 text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#1E1B18]"
                >
                  Featured &amp; Upcoming Celebrations
                </h2>
              </div>
              {isValentineEnabled && (
                <Link
                  to="/valentine-special"
                  className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-rose-50 border border-rose-200 px-4 py-2 text-xs font-bold text-[#BE185D] hover:bg-rose-100 transition-colors"
                >
                  <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Visit Valentine&apos;s Special</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
              {featuredOccasions.map((item, index) => {
                const isHeroFeature = index === 0 || index === 3;
                const colSpan =
                  index === 0
                    ? 'md:col-span-7 min-h-[340px] sm:min-h-[400px]'
                    : index === 1
                      ? 'md:col-span-5 min-h-[340px] sm:min-h-[400px]'
                      : index === 2
                        ? 'md:col-span-5 min-h-[300px] sm:min-h-[340px]'
                        : index === 3
                          ? 'md:col-span-7 min-h-[300px] sm:min-h-[340px]'
                          : 'md:col-span-6 min-h-[280px] sm:min-h-[320px]';

                return (
                  <Link
                    key={item.occ._id || item.occ.slug}
                    to={item.href}
                    className={`group relative overflow-hidden rounded-[26px] border border-black/5 bg-[#201A1C] shadow-md hover:shadow-xl transition-all duration-300 ${colSpan}`}
                  >
                    {item.bannerUrl && (
                      <img
                        src={item.bannerUrl}
                        alt={`${item.occ.name} flower delivery campaign`}
                        width={isHeroFeature ? 960 : 680}
                        height={600}
                        loading={index < 2 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

                    <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-7 text-white">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          style={{
                            backgroundColor: item.theme.palette.badgeBg,
                            color: item.theme.palette.badgeText,
                          }}
                          className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em]"
                        >
                          {item.theme.categoryGroup === 'seasonal' ? 'Seasonal Edit' : 'Featured'}
                        </span>
                        {item.occ.productCount ? (
                          <span className="rounded-full bg-black/40 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-white/95">
                            {item.occ.productCount} Gifts
                          </span>
                        ) : null}
                      </div>

                      <div>
                        <h3
                          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                          className={
                            isHeroFeature
                              ? 'text-2xl sm:text-3xl lg:text-[34px] font-semibold leading-tight'
                              : 'text-xl sm:text-2xl font-semibold leading-tight'
                          }
                        >
                          {item.occ.name}
                        </h3>
                        <p className="mt-1.5 max-w-lg text-xs sm:text-sm text-white/85 line-clamp-2">
                          {item.occ.description || item.theme.cardTagline}
                        </p>

                        <div className="mt-4 flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#1E1B18] transition-colors group-hover:bg-[#BE185D] group-hover:text-white">
                            <span>{item.theme.ctaLabel}</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </span>

                          {item.occ.startingPrice ? (
                            <span className="text-xs sm:text-sm font-semibold text-amber-200">
                              From {formatPrice(convertPrice(item.occ.startingPrice))}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* 4. COMPLETE OCCASIONS DIRECTORY (100% DYNAMIC FROM DB)              */}
        {/* =================================================================== */}
        <section id="all-occasions-directory" aria-labelledby="all-occasions-heading" className="scroll-mt-24">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-7 sm:mb-9">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#B93860]">
                Complete Celebration Index
              </p>
              <h2
                id="all-occasions-heading"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="mt-1.5 text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#1E1B18]"
              >
                Explore All Occasions
              </h2>
            </div>

            {/* Filter Pills & Instant Search */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div
                role="tablist"
                aria-label="Filter occasions by category"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
              >
                {(
                  [
                    { id: 'all', label: `All (${groupCounts.all})` },
                    { id: 'popular', label: `Popular (${groupCounts.popular})` },
                    { id: 'seasonal', label: `Seasonal & Festive (${groupCounts.seasonal})` },
                    { id: 'personal', label: `Thoughtful Moments (${groupCounts.personal})` },
                  ] as Array<{ id: HubFilterTab; label: string }>
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={
                        active
                          ? 'shrink-0 rounded-full bg-[#1E1B18] px-4 py-2 text-xs font-semibold text-white shadow-xs'
                          : 'shrink-0 rounded-full border border-[#E2D8CE] bg-white px-4 py-2 text-xs font-medium text-[#554C44] hover:border-[#BE185D] hover:text-[#BE185D] transition-colors'
                      }
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative sm:w-56">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8A7F75]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Find an occasion..."
                  aria-label="Search occasions"
                  className="w-full rounded-full border border-[#E2D8CE] bg-white py-2 pl-9 pr-8 text-xs sm:text-sm text-[#1E1B18] placeholder:text-[#8A7F75] focus:border-[#BE185D] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear occasion search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A7F75] hover:text-[#1E1B18]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] rounded-3xl bg-[#ECE5DD] animate-pulse" />
              ))}
            </div>
          ) : filteredOccasions.length === 0 ? (
            <div className="rounded-3xl border border-[#E7DDD3] bg-white px-6 py-14 text-center">
              <p className="text-base font-semibold text-[#1E1B18]">
                No occasions match &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('all');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1E1B18] px-5 py-2 text-xs font-semibold text-white hover:bg-[#BE185D]"
              >
                Show All Occasions
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
              {filteredOccasions.map(({ occ, theme, href, coverUrl }) => (
                <Link
                  key={occ._id || occ.slug}
                  to={href}
                  className="group flex flex-col overflow-hidden rounded-[24px] border border-[#E8DFD6] bg-white shadow-xs hover:border-[#DEC5D0] hover:shadow-[0_20px_50px_-24px_rgba(30,27,24,0.22)] transition-all duration-300"
                >
                  {/* Visual Portrait Photography */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F2ECE5]">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={`${occ.name} flowers & gifts in Hyderabad`}
                        width={540}
                        height={675}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        style={{ backgroundColor: theme.palette.heroBg }}
                        className="flex h-full w-full items-center justify-center"
                      >
                        <Sparkles className="h-8 w-8 opacity-40" style={{ color: theme.palette.accent }} />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                    {/* Top Pill */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      {occ.productCount ? (
                        <span className="rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-bold text-[#1E1B18]">
                          {occ.productCount} Gifts
                        </span>
                      ) : (
                        <span />
                      )}
                      {occ.startingPrice ? (
                        <span className="rounded-full bg-black/55 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-semibold text-white">
                          From {formatPrice(convertPrice(occ.startingPrice))}
                        </span>
                      ) : null}
                    </div>

                    {/* Title Overlay */}
                    <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 text-white">
                      <h3
                        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                        className="text-lg sm:text-xl font-semibold leading-tight"
                      >
                        {occ.name}
                      </h3>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
                    <p className="text-xs text-[#645C54] leading-relaxed line-clamp-2">
                      {occ.description || theme.cardTagline}
                    </p>
                    <span
                      style={{ color: theme.palette.accent }}
                      className="mt-3 inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] group-hover:gap-2 transition-all"
                    >
                      <span>Explore Collection</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* =================================================================== */}
        {/* 5. OCCASION GIFTING FAQS (MATCHING FAQPAGE JSON-LD)                 */}
        {/* =================================================================== */}
        <section className="rounded-3xl border border-[#E8DFD5] bg-white p-6 sm:p-10 shadow-xs">
          <div className="max-w-2xl mb-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B93860]">
              Gifting Concierge
            </p>
            <h2
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              className="mt-1.5 text-2xl sm:text-3xl font-semibold text-[#1E1B18]"
            >
              Occasion Flower Delivery FAQs in Hyderabad
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {OCCASION_HUB_FAQS.map((faq) => (
              <article
                key={faq.q}
                className="rounded-2xl border border-[#EFE7DE] bg-[#FAF8F5] p-5"
              >
                <h3 className="text-sm sm:text-base font-bold text-[#1E1B18] mb-2">
                  {faq.q}
                </h3>
                <p className="text-xs sm:text-sm text-[#60574F] leading-relaxed">
                  {faq.a}
                </p>
              </article>
            ))}
          </div>
        </section>

        <RelatedLinksStrip
          heading="Shop Popular Collections & Hyderabad Delivery"
          categories={[
            { label: 'Buy Flowers Online Hyderabad', href: '/flowers' },
            { label: 'Shop Flower Bouquets', href: '/shop/flowers' },
            { label: 'Artisan Cakes Hyderabad', href: '/cakes' },
            { label: 'Flower & Cake Combos', href: '/combos' },
            { label: 'Gift Hampers Hyderabad', href: '/gift-hampers' },
            { label: 'Indoor Plants in Hyderabad', href: '/plants' },
            { label: 'Gachibowli Delivery', href: '/flower-delivery-gachibowli' },
            { label: 'Secunderabad Delivery', href: '/flower-delivery-secunderabad' },
          ]}
          guides={[
            { label: 'Best Flowers to Gift on Birthdays in Hyderabad', href: '/blog/best-flowers-to-gift-on-birthdays-in-hyderabad' },
            { label: 'Best Anniversary Flowers in Hyderabad', href: '/blog/best-anniversary-flowers-in-hyderabad' },
            { label: 'Flower Meanings & Symbolism Gifting Guide', href: '/blog/flower-meanings-and-symbolism-gifting-guide' },
          ]}
        />
      </main>
    </div>
  );
};

export default OccasionsHubPage;
