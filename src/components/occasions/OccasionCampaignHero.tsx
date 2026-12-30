import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Clock,
  Heart,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import type { OccasionData } from '@/services/productService';
import type { OccasionDesignTheme } from '@/data/occasionThemes';
import { getImageUrl } from '@/config';
import { useCurrency } from '@/contexts/CurrencyContext';

interface OccasionCampaignHeroProps {
  occasion: OccasionData | null;
  displayName: string;
  headingText: string;
  theme: OccasionDesignTheme;
  heroImage: string;
  galleryImages: string[];
  productCount: number;
  startingPrice: number | null;
  onExploreClick: () => void;
  showValentineBannerLink?: boolean;
}

export const OccasionCampaignHero: React.FC<OccasionCampaignHeroProps> = ({
  occasion,
  displayName,
  headingText,
  theme,
  heroImage,
  galleryImages,
  productCount,
  startingPrice,
  onExploreClick,
  showValentineBannerLink = false,
}) => {
  const { formatPrice, convertPrice } = useCurrency();
  const { palette, layoutVariant } = theme;

  const descriptionCopy =
    (occasion?.description && occasion.description.trim()) ||
    theme.emotionalIntro;

  const primaryPhoto = heroImage
    ? getImageUrl(heroImage, { width: 1400, height: 960, crop: 'fill' })
    : '';
  const secondaryPhotos = galleryImages
    .filter((u) => u && u !== heroImage)
    .slice(0, 3)
    .map((u) => getImageUrl(u, { width: 720, height: 900, crop: 'fill' }));

  const priceBadgeText =
    startingPrice && startingPrice > 0
      ? `Starting from ${formatPrice(convertPrice(startingPrice))}`
      : null;

  // =========================================================================
  // LAYOUT 1: FULL-BLEED CINEMA (Anniversary, Valentine's, Diwali, Christmas, New Year, Father's Day)
  // =========================================================================
  if (layoutVariant === 'full-bleed-cinema') {
    return (
      <section
        aria-label={`${displayName} campaign hero`}
        style={{ backgroundColor: palette.heroBg, color: palette.heroText }}
        className="relative overflow-hidden border-b border-white/10"
      >
        {/* Atmospheric Photography Layer */}
        {primaryPhoto && (
          <div className="absolute inset-0">
            <img
              src={primaryPhoto}
              alt={`${displayName} luxury floral arrangement — Spring Blossoms Florist Hyderabad`}
              width={1400}
              height={960}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover object-center opacity-35 scale-[1.02]"
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(105deg, ${palette.heroBg}F2 0%, ${palette.heroBg}CC 48%, ${palette.heroBg}7A 100%)`,
              }}
            />
          </div>
        )}

        <div className="relative mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Editorial Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2.5">
                <span
                  style={{
                    backgroundColor: palette.badgeBg,
                    color: palette.badgeText,
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em]"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{theme.eyebrow}</span>
                </span>
                {productCount > 0 && (
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm">
                    {productCount} Curated Designs
                  </span>
                )}
              </div>

              <h1
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="text-3xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-[-0.02em] text-white"
              >
                {theme.headline}
              </h1>

              <p
                style={{ color: palette.heroMuted }}
                className="max-w-2xl text-sm sm:text-base lg:text-[17px] leading-relaxed"
              >
                {descriptionCopy}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={onExploreClick}
                  style={{
                    backgroundColor: palette.badgeBg,
                    color: palette.badgeText,
                  }}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] shadow-lg transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>{theme.ctaLabel}</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>

                {showValentineBannerLink && (
                  <Link
                    to="/valentine-special"
                    className="inline-flex items-center gap-2 rounded-full border border-pink-300/50 bg-pink-500/20 px-5 py-3 text-xs sm:text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-pink-500/35"
                  >
                    <Heart className="h-4 w-4 fill-current text-pink-300" aria-hidden="true" />
                    <span>Open Valentine&apos;s Special Boutique</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}

                {priceBadgeText && (
                  <span className="text-xs sm:text-sm font-medium text-white/85 pl-1">
                    {priceBadgeText}
                  </span>
                )}
              </div>

              {/* Trust Strip */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t border-white/15 text-xs text-white/80">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  Same-Day Hyderabad Delivery
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  Order before 6 PM IST
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  Handcrafted Fresh Since 2006
                </span>
              </div>
            </div>

            {/* Framed Portrait Visual Composition */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="grid grid-cols-12 gap-3 sm:gap-4 items-end">
                  <div className="col-span-8 overflow-hidden rounded-[28px] border border-white/20 bg-white/5 shadow-2xl aspect-[4/5]">
                    {primaryPhoto ? (
                      <img
                        src={primaryPhoto}
                        alt={headingText}
                        width={640}
                        height={800}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full bg-white/10" />
                    )}
                  </div>
                  <div className="col-span-4 space-y-3 sm:space-y-4">
                    {secondaryPhotos.slice(0, 2).map((src, i) => (
                      <div
                        key={i}
                        className="overflow-hidden rounded-2xl border border-white/20 bg-white/5 shadow-xl aspect-[4/5]"
                      >
                        <img
                          src={src}
                          alt={`${displayName} curated gift ${i + 1}`}
                          width={320}
                          height={400}
                          loading="eager"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // LAYOUT 2: ARCHED GALLERY (Love & Romance, Mother's Day, Thank You, Baby Shower)
  // =========================================================================
  if (layoutVariant === 'arched-gallery') {
    return (
      <section
        aria-label={`${displayName} campaign hero`}
        style={{ backgroundColor: palette.heroBg, color: palette.heroText }}
        className="relative overflow-hidden border-b border-stone-200/70"
      >
        <div className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-5">
              <span
                style={{
                  backgroundColor: palette.accentSoft,
                  color: palette.accent,
                  borderColor: palette.accentBorder,
                }}
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{theme.eyebrow}</span>
              </span>

              <h1
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  color: palette.heroText,
                }}
                className="text-3xl sm:text-5xl lg:text-[52px] font-semibold leading-[1.08] tracking-[-0.02em]"
              >
                {theme.headline}
              </h1>

              <p
                style={{ color: palette.heroMuted }}
                className="max-w-xl text-sm sm:text-base lg:text-[17px] leading-relaxed"
              >
                {descriptionCopy}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={onExploreClick}
                  style={{
                    backgroundColor: palette.accent,
                    color: '#FFFFFF',
                  }}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] shadow-md transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>{theme.ctaLabel}</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                {priceBadgeText && (
                  <span
                    style={{
                      borderColor: palette.accentBorder,
                      color: palette.heroText,
                    }}
                    className="rounded-full border bg-white/80 px-4 py-2.5 text-xs font-semibold"
                  >
                    {priceBadgeText} · {productCount} Gifts
                  </span>
                )}
              </div>

              <div
                style={{ color: palette.heroMuted }}
                className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 border-t border-black/10 text-xs font-medium"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5" style={{ color: palette.accent }} aria-hidden="true" />
                  Hand-Delivered in Hyderabad &amp; Secunderabad
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" style={{ color: palette.accent }} aria-hidden="true" />
                  Complimentary Printed Note Card
                </span>
              </div>
            </div>

            {/* Right Arched Botanical Composition */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-3.5 sm:gap-5 items-center">
                <div className="col-span-7 overflow-hidden rounded-t-[160px] rounded-b-[24px] border-4 border-white shadow-[0_24px_60px_-24px_rgba(30,27,24,0.28)] aspect-[4/5] bg-white">
                  {primaryPhoto && (
                    <img
                      src={primaryPhoto}
                      alt={headingText}
                      width={640}
                      height={800}
                      loading="eager"
                      decoding="async"
                      fetchPriority="high"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="col-span-5 space-y-3.5 sm:space-y-4">
                  {(secondaryPhotos.length > 0 ? secondaryPhotos.slice(0, 2) : [primaryPhoto]).map(
                    (src, idx) =>
                      src ? (
                        <div
                          key={idx}
                          className={
                            idx === 0
                              ? 'overflow-hidden rounded-2xl border-4 border-white shadow-lg aspect-[4/3] bg-white'
                              : 'overflow-hidden rounded-t-[90px] rounded-b-2xl border-4 border-white shadow-lg aspect-[4/5] bg-white'
                          }
                        >
                          <img
                            src={src}
                            alt={`${displayName} floral inspiration ${idx + 1}`}
                            width={420}
                            height={420}
                            loading="eager"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : null
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // LAYOUT 3: TRIPTYCH ATELIER (Birthday, Congratulations, Women's Day, Friendship Day)
  // =========================================================================
  if (layoutVariant === 'triptych-atelier') {
    const triptychImages = [primaryPhoto, ...secondaryPhotos].filter(Boolean).slice(0, 3);
    return (
      <section
        aria-label={`${displayName} campaign hero`}
        style={{ backgroundColor: palette.heroBg, color: palette.heroText }}
        className="relative overflow-hidden border-b border-stone-200/70"
      >
        <div className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-18">
          {/* Centered Editorial Masthead */}
          <div className="mx-auto max-w-3xl text-center space-y-4 mb-9 sm:mb-11">
            <span
              style={{
                backgroundColor: palette.badgeBg,
                color: palette.badgeText,
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-[11px] font-bold uppercase tracking-[0.2em]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{theme.eyebrow}</span>
            </span>

            <h1
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                color: palette.heroText,
              }}
              className="text-3xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-[-0.02em]"
            >
              {theme.headline}
            </h1>

            <p
              style={{ color: palette.heroMuted }}
              className="mx-auto max-w-2xl text-sm sm:text-base lg:text-[17px] leading-relaxed"
            >
              {descriptionCopy}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onExploreClick}
                style={{ backgroundColor: palette.accent, color: '#FFFFFF' }}
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] shadow-md transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>{theme.ctaLabel}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
              {priceBadgeText && (
                <span
                  style={{ borderColor: palette.accentBorder, color: palette.heroText }}
                  className="rounded-full border bg-white/85 px-4 py-2.5 text-xs font-semibold"
                >
                  {priceBadgeText} · {productCount} Live Designs
                </span>
              )}
            </div>
          </div>

          {/* 3-Photo Editorial Triptych */}
          {triptychImages.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 sm:gap-5">
              {triptychImages.map((imgSrc, idx) => (
                <div
                  key={idx}
                  className={
                    idx === 1
                      ? 'sm:col-span-6 overflow-hidden rounded-3xl border-4 border-white shadow-xl aspect-[16/10] sm:aspect-[16/11] bg-white'
                      : 'sm:col-span-3 overflow-hidden rounded-3xl border-4 border-white shadow-lg aspect-[4/3] sm:aspect-[3/4] bg-white hidden sm:block'
                  }
                >
                  <img
                    src={imgSrc}
                    alt={`${displayName} handcrafted arrangement ${idx + 1}`}
                    width={idx === 1 ? 800 : 420}
                    height={idx === 1 ? 550 : 560}
                    loading="eager"
                    decoding="async"
                    fetchPriority={idx === 0 || idx === 1 ? 'high' : 'auto'}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // LAYOUT 4: EDITORIAL SPLIT (Wedding, Housewarming, Get Well Soon, Sympathy, Teacher's Day)
  // =========================================================================
  return (
    <section
      aria-label={`${displayName} campaign hero`}
      style={{ backgroundColor: palette.heroBg, color: palette.heroText }}
      className="relative overflow-hidden border-b border-stone-200/70"
    >
      <div className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Clean Editorial Left Column */}
          <div className="lg:col-span-6 space-y-5">
            <p
              style={{ color: palette.accent }}
              className="text-[11px] font-bold uppercase tracking-[0.22em]"
            >
              {theme.eyebrow}
            </p>

            <h1
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                color: palette.heroText,
              }}
              className="text-3xl sm:text-5xl lg:text-[52px] font-semibold leading-[1.08] tracking-[-0.02em]"
            >
              {theme.headline}
            </h1>

            <p
              style={{ color: palette.heroMuted }}
              className="max-w-xl text-sm sm:text-base lg:text-[17px] leading-relaxed"
            >
              {descriptionCopy}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onExploreClick}
                style={{ backgroundColor: palette.accent, color: '#FFFFFF' }}
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] shadow-sm transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>{theme.ctaLabel}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>

              {priceBadgeText && (
                <span
                  style={{ borderColor: palette.accentBorder, color: palette.heroText }}
                  className="rounded-full border bg-white/85 px-4 py-2.5 text-xs font-semibold"
                >
                  {priceBadgeText} · {productCount} Designs
                </span>
              )}
            </div>

            <div
              style={{ color: palette.heroMuted }}
              className="grid grid-cols-2 gap-3 pt-4 border-t border-black/10 text-xs font-medium max-w-md"
            >
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 shrink-0" style={{ color: palette.accent }} aria-hidden="true" />
                Same-Day Hyderabad
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: palette.accent }} aria-hidden="true" />
                {theme.isQuiet ? 'Respectful Hand-Delivery' : 'Fresh Studio Guarantee'}
              </span>
            </div>
          </div>

          {/* Right Framed Asymmetric Feature Photo */}
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="overflow-hidden rounded-[28px] border border-black/5 bg-white shadow-[0_24px_64px_-24px_rgba(30,27,24,0.22)] aspect-[16/11] sm:aspect-[5/4]">
                {primaryPhoto && (
                  <img
                    src={primaryPhoto}
                    alt={headingText}
                    width={900}
                    height={720}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              {secondaryPhotos[0] && (
                <div className="hidden sm:block absolute -bottom-5 -left-5 w-36 md:w-44 overflow-hidden rounded-2xl border-4 border-white shadow-xl aspect-[4/5] bg-white">
                  <img
                    src={secondaryPhotos[0]}
                    alt={`${displayName} secondary showcase`}
                    width={240}
                    height={300}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OccasionCampaignHero;
