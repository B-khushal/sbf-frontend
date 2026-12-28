import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import api from '@/services/api';
import { getImageUrl } from '@/config';
import { getActivePromoCodes, type PublicActivePromoCode } from '@/services/promoCodeService';

export type OfferTheme =
  | 'festive'
  | 'sale'
  | 'holiday'
  | 'general'
  | 'rakhi'
  | 'valentines'
  | 'mothersday'
  | 'fathersday'
  | 'diwali'
  | 'christmas'
  | 'newyear';

export interface Offer {
  _id: string;
  title: string;
  description: string;
  subtitle?: string;
  imageUrl?: string;
  mobileImageUrl?: string;
  background?: string;
  backgroundColor?: string;
  textColor?: string;
  buttonText: string;
  buttonLink: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  theme: OfferTheme;
  showOnlyOnce?: boolean;
  showCountdown?: boolean;
  discountPercent?: number;
  discountType?: 'percentage' | 'fixed';
  minimumOrderAmount?: number;
  code?: string;
  badgeText?: string;

  // Smart triggers & targeting
  triggerType?: 'timeDelay' | 'scroll' | 'exitIntent' | 'immediately' | 'combined';
  triggerDelay?: number;
  triggerScrollPercent?: number;
  frequencyCap?: 'always' | 'oncePerSession' | 'oncePerDay' | 'oncePerWeek' | 'oncePerMonth' | 'onceEver';
  deviceTargeting?: 'desktop' | 'mobile' | 'both';

  // A/B Testing
  isABTesting?: boolean;
  assignedVariantId?: string;
  variants?: Array<{
    _id: string;
    title: string;
    description: string;
    imageUrl?: string;
    mobileImageUrl?: string;
    discountPercent?: number;
    code?: string;
    buttonText: string;
    buttonLink: string;
    background?: string;
    textColor?: string;
    badgeText?: string;
    theme?: OfferTheme;
  }>;

  endDate?: string;
  expiryDate?: string;
  startDate?: string;
  priority?: number;
}

const SYNTHETIC_OFFER_ID_RE = /^(?:promo_|campaign_offer_|val_offer_|default_)/;
const isTrackableOfferId = (id?: string): boolean => Boolean(id && !SYNTHETIC_OFFER_ID_RE.test(id));

// In-memory session cache so repeated visits to Home resolve in 0ms
let cachedOffers: Offer[] | null = null;
let cachedOffersAt = 0;
let inFlightFetch: Promise<Offer[]> | null = null;
const OFFERS_CACHE_TTL_MS = 60_000;

const KNOWN_THEMES: ReadonlySet<string> = new Set([
  'festive',
  'sale',
  'holiday',
  'general',
  'rakhi',
  'valentines',
  'mothersday',
  'fathersday',
  'diwali',
  'christmas',
  'newyear',
]);

const normalizeTheme = (raw?: string): OfferTheme => {
  if (!raw) return 'general';
  const cleaned = raw.toLowerCase().replace(/[^a-z]/g, '');
  if (KNOWN_THEMES.has(cleaned)) return cleaned as OfferTheme;
  if (cleaned.includes('newyear')) return 'newyear';
  if (cleaned.includes('valentine')) return 'valentines';
  if (cleaned.includes('diwali')) return 'diwali';
  if (cleaned.includes('christmas')) return 'christmas';
  if (cleaned.includes('rakhi')) return 'rakhi';
  if (cleaned.includes('mother')) return 'mothersday';
  if (cleaned.includes('father')) return 'fathersday';
  return 'general';
};

const mapPromoToOffer = (promo: PublicActivePromoCode): Offer => {
  const isNewYear = Boolean(promo.isNewYear);
  const headlineDiscount =
    promo.discountType === 'percentage'
      ? `${promo.discountValue}% OFF`
      : `₹${promo.discountValue} OFF`;

  return {
    _id: `promo_${promo.code}`,
    title: isNewYear
      ? `New Year Celebration — ${headlineDiscount}`
      : promo.campaignName
        ? `${promo.campaignName} — ${headlineDiscount}`
        : `Exclusive Offer — ${headlineDiscount}`,
    subtitle: isNewYear
      ? 'Spring Blossoms Florist · Hyderabad'
      : 'Limited-Time Boutique Savings',
    description:
      promo.description ||
      `Save ${headlineDiscount} on handcrafted bouquets, cakes & gifts with same-day delivery across Hyderabad & Secunderabad.`,
    code: promo.code,
    discountPercent: promo.discountType === 'percentage' ? promo.discountValue : undefined,
    discountType: promo.discountType,
    minimumOrderAmount: promo.minimumOrderAmount,
    badgeText: promo.badge || (isNewYear ? 'New Year Special' : headlineDiscount),
    buttonText: isNewYear ? 'Shop New Year Collection' : 'Shop Now & Save',
    buttonLink: '/shop',
    theme: isNewYear ? 'newyear' : 'sale',
    showCountdown: Boolean(promo.validUntil),
    expiryDate: promo.validUntil || undefined,
    endDate: promo.validUntil || undefined,
    triggerType: 'immediately',
    triggerDelay: 0,
    frequencyCap: 'oncePerSession',
    deviceTargeting: 'both',
    priority: isNewYear ? 50 : 10,
  };
};

// Fetch all potential offer sources in PARALLEL (zero sequential waterfall)
const fetchAllOfferSources = async (): Promise<Offer[]> => {
  if (cachedOffers && Date.now() - cachedOffersAt < OFFERS_CACHE_TTL_MS) {
    return cachedOffers;
  }
  if (inFlightFetch) {
    return inFlightFetch;
  }

  inFlightFetch = (async () => {
    const [generalRes, campaignRes, valentineStatusRes, activePromosRes] = await Promise.allSettled([
      api.get('/offers/active'),
      api.get('/seasonal-campaigns/status'),
      api.get('/valentine/status'),
      getActivePromoCodes(),
    ]);

    // 1. Primary: Admin-managed active offers
    if (generalRes.status === 'fulfilled' && Array.isArray(generalRes.value?.data) && generalRes.value.data.length > 0) {
      cachedOffers = generalRes.value.data as Offer[];
      cachedOffersAt = Date.now();
      return cachedOffers;
    }

    // 2. Fallback 1: Active Seasonal Campaigns with configured offers
    if (
      campaignRes.status === 'fulfilled' &&
      campaignRes.value?.data?.success &&
      Array.isArray(campaignRes.value.data.campaigns)
    ) {
      const campaignOffers: Offer[] = [];
      const activeCampaigns = campaignRes.value.data.campaigns.filter(
        (c: any) => c.enabled || c.isActive
      );
      for (const campaign of activeCampaigns) {
        if (Array.isArray(campaign.offers)) {
          const activeOffers = campaign.offers.filter((o: any) => o.enabled !== false);
          for (const o of activeOffers) {
            campaignOffers.push({
              _id: o._id || `campaign_offer_${campaign.slug}_${o.code || 'main'}`,
              title: o.title || `${campaign.name} Special Offer`,
              subtitle: o.subtitle || `${campaign.name} · Hyderabad Delivery`,
              description:
                o.description ||
                `Enjoy exclusive savings on handcrafted ${campaign.name} arrangements & gifts.`,
              imageUrl: o.imageUrl || o.image,
              mobileImageUrl: o.mobileImageUrl,
              code: o.code || '',
              discountPercent: o.discountPercent || o.discountValue || undefined,
              badgeText:
                o.badgeText ||
                (o.discountPercent ? `${o.discountPercent}% OFF` : `${campaign.name} Exclusive`),
              buttonText: o.buttonText || `Shop ${campaign.name}`,
              buttonLink: o.buttonLink || `/campaign/${campaign.slug}`,
              theme: normalizeTheme(o.theme || campaign.slug),
              background: o.background || campaign.theme?.backgroundGradient || undefined,
              textColor: o.textColor || '#ffffff',
              endDate: o.endDate || campaign.endDate,
              expiryDate: o.expiryDate || o.endDate || campaign.endDate,
              showCountdown: o.showCountdown,
              triggerType: 'immediately',
              triggerDelay: 0,
              frequencyCap: 'oncePerSession',
            });
          }
        }
      }
      if (campaignOffers.length > 0) {
        cachedOffers = campaignOffers;
        cachedOffersAt = Date.now();
        return cachedOffers;
      }
    }

    // 3. Fallback 2: Valentine offers ONLY when Valentine campaign is enabled
    if (valentineStatusRes.status === 'fulfilled' && valentineStatusRes.value?.data?.enabled) {
      try {
        const { data: valOffers } = await api.get('/valentine/offers');
        if (Array.isArray(valOffers) && valOffers.length > 0) {
          const activeValOffers = valOffers.filter((o: any) => o.enabled !== false);
          if (activeValOffers.length > 0) {
            const mapped: Offer[] = activeValOffers.map((valOffer: any) => ({
              _id: valOffer._id || `val_offer_${valOffer.code || 'main'}`,
              title: valOffer.title || "Valentine's Special Offer",
              description:
                valOffer.description ||
                'Exclusive savings on handcrafted Valentine bouquets, luxury roses & romantic gifts.',
              subtitle: valOffer.subtitle || 'Season of Love · Hyderabad',
              imageUrl: valOffer.imageUrl || valOffer.image,
              code: valOffer.code || '',
              discountPercent: valOffer.discountValue || valOffer.discountPercent || undefined,
              badgeText:
                valOffer.badgeText ||
                (valOffer.discountValue ? `${valOffer.discountValue}% OFF` : 'Valentine Special'),
              buttonText: 'Explore Valentine Specials',
              buttonLink: '/valentine-special',
              theme: 'valentines',
              textColor: '#ffffff',
              triggerType: 'immediately',
              triggerDelay: 0,
              frequencyCap: 'oncePerSession',
            }));
            cachedOffers = mapped;
            cachedOffersAt = Date.now();
            return cachedOffers;
          }
        }
      } catch {
        // Ignore valentine offer fetch errors silently
      }
    }

    // 4. Fallback 3: Live active promo codes (e.g. active New Year promo from PromoCode database)
    if (
      activePromosRes.status === 'fulfilled' &&
      Array.isArray(activePromosRes.value) &&
      activePromosRes.value.length > 0
    ) {
      const mapped = activePromosRes.value.map(mapPromoToOffer);
      cachedOffers = mapped;
      cachedOffersAt = Date.now();
      return cachedOffers;
    }

    cachedOffers = [];
    cachedOffersAt = Date.now();
    return [];
  })().finally(() => {
    inFlightFetch = null;
  });

  return inFlightFetch;
};

// Preload popup chunk & decode image quickly (capped so slow images never stall opening)
const preloadPopupAssets = (imageUrl?: string): Promise<void> => {
  const tasks: Promise<unknown>[] = [
    import('../components/ui/OfferPopup').catch(() => undefined),
  ];

  if (imageUrl) {
    tasks.push(
      new Promise<void>((resolve) => {
        const img = new Image();
        const done = () => resolve();
        img.onload = done;
        img.onerror = done;
        img.decoding = 'async';
        img.src = imageUrl;
        // Cap image preload wait at 180ms so popup always opens instantaneously
        window.setTimeout(done, 180);
      })
    );
  }

  return Promise.all(tasks).then(() => undefined);
};

export const useOfferPopup = () => {
  const [currentOffer, setCurrentOffer] = useState<Offer | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const triggerFiredRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  const persistActiveCoupon = useCallback((offer: Offer) => {
    if (!offer.code) return;
    try {
      sessionStorage.setItem(
        'activeOfferCoupon',
        JSON.stringify({
          offerId: offer._id,
          code: offer.code.trim().toUpperCase(),
          variantId: offer.assignedVariantId,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const trackCtaClick = useCallback(() => {
    if (!currentOffer) return;
    persistActiveCoupon(currentOffer);
    if (!isTrackableOfferId(currentOffer._id)) return;
    void api
      .post(`/offers/${currentOffer._id}/cta-click`, {
        variantId: currentOffer.assignedVariantId,
      })
      .catch(() => undefined);
  }, [currentOffer, persistActiveCoupon]);

  const trackCouponCopy = useCallback(() => {
    if (!currentOffer) return;
    persistActiveCoupon(currentOffer);
    if (!isTrackableOfferId(currentOffer._id)) return;
    void api
      .post(`/offers/${currentOffer._id}/coupon-copy`, {
        variantId: currentOffer.assignedVariantId,
      })
      .catch(() => undefined);
  }, [currentOffer, persistActiveCoupon]);

  const trackConversion = useCallback(() => {
    if (!currentOffer || !isTrackableOfferId(currentOffer._id)) return;
    void api
      .post(`/offers/${currentOffer._id}/conversion`, {
        variantId: currentOffer.assignedVariantId,
      })
      .catch(() => undefined);
  }, [currentOffer]);

  useEffect(() => {
    let cancelled = false;
    let rafId: number | null = null;
    let scrollHandler: (() => void) | null = null;
    let mouseLeaveHandler: ((e: MouseEvent) => void) | null = null;

    const cleanupListeners = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (scrollHandler) {
        window.removeEventListener('scroll', scrollHandler);
        scrollHandler = null;
      }
      if (mouseLeaveHandler) {
        document.removeEventListener('mouseleave', mouseLeaveHandler);
        mouseLeaveHandler = null;
      }
    };

    const isMobileDevice = () => window.innerWidth < 768;

    const checkFrequencyCap = (offer: Offer): boolean => {
      const cap = offer.frequencyCap || 'oncePerSession';
      const offerId = offer._id;
      if (cap === 'always') return true;

      try {
        if (cap === 'oncePerSession') {
          return !sessionStorage.getItem(`offer_shown_session_${offerId}`);
        }
        const lastShownTime = localStorage.getItem(`offer_shown_time_${offerId}`);
        if (!lastShownTime) return true;

        const diffHours = (Date.now() - parseInt(lastShownTime, 10)) / (1000 * 60 * 60);
        switch (cap) {
          case 'oncePerDay':
            return diffHours >= 24;
          case 'oncePerWeek':
            return diffHours >= 24 * 7;
          case 'oncePerMonth':
            return diffHours >= 24 * 30;
          case 'onceEver':
            return !localStorage.getItem(`offer_shown_ever_${offerId}`);
          default:
            return true;
        }
      } catch {
        return true;
      }
    };

    const recordOfferShown = (offer: Offer) => {
      const offerId = offer._id;
      const cap = offer.frequencyCap || 'oncePerSession';
      try {
        sessionStorage.setItem(`offer_shown_session_${offerId}`, 'true');
        localStorage.setItem(`offer_shown_time_${offerId}`, Date.now().toString());
        if (cap === 'onceEver') {
          localStorage.setItem(`offer_shown_ever_${offerId}`, 'true');
        }
      } catch {
        // Ignore storage errors
      }
    };

    const initOffers = async () => {
      triggerFiredRef.current = false;
      setIsOpen(false);
      setCurrentOffer(null);

      try {
        const offers = await fetchAllOfferSources();
        if (cancelled || !offers.length) return;

        const now = Date.now();
        const mobile = isMobileDevice();

        const validOffers = offers.filter((offer) => {
          const expiry = offer.endDate || offer.expiryDate;
          if (expiry && new Date(expiry).getTime() < now) return false;
          if (offer.startDate && new Date(offer.startDate).getTime() > now) return false;

          const targeting = offer.deviceTargeting || 'both';
          if (targeting === 'mobile' && !mobile) return false;
          if (targeting === 'desktop' && mobile) return false;

          return checkFrequencyCap(offer);
        });

        if (!validOffers.length) return;

        const selectedOffer = [...validOffers].sort(
          (a, b) => (b.priority ?? 0) - (a.priority ?? 0)
        )[0];
        if (!selectedOffer) return;

        let transformedOffer: Offer = {
          ...selectedOffer,
          theme: normalizeTheme(selectedOffer.theme),
          backgroundColor: selectedOffer.background || selectedOffer.backgroundColor,
          expiryDate: selectedOffer.endDate || selectedOffer.expiryDate,
        };

        // Resolve A/B testing variant if configured
        if (
          selectedOffer.isABTesting &&
          Array.isArray(selectedOffer.variants) &&
          selectedOffer.variants.length > 0
        ) {
          const abStorageKey = `offer_variant_assigned_${selectedOffer._id}`;
          let assignedVariantId: string | null = null;
          try {
            assignedVariantId = localStorage.getItem(abStorageKey);
          } catch {
            assignedVariantId = null;
          }

          let variantToServe = assignedVariantId
            ? selectedOffer.variants.find((v) => v._id === assignedVariantId)
            : undefined;

          if (!variantToServe) {
            const randomIndex = Math.floor(Math.random() * selectedOffer.variants.length);
            variantToServe = selectedOffer.variants[randomIndex];
            try {
              localStorage.setItem(abStorageKey, variantToServe._id);
            } catch {
              // Ignore storage error
            }
          }

          if (variantToServe) {
            transformedOffer = {
              ...transformedOffer,
              assignedVariantId: variantToServe._id,
              title: variantToServe.title || transformedOffer.title,
              description: variantToServe.description || transformedOffer.description,
              imageUrl: variantToServe.imageUrl || transformedOffer.imageUrl,
              mobileImageUrl: variantToServe.mobileImageUrl || transformedOffer.mobileImageUrl,
              discountPercent: variantToServe.discountPercent ?? transformedOffer.discountPercent,
              code: variantToServe.code || transformedOffer.code,
              buttonText: variantToServe.buttonText || transformedOffer.buttonText,
              buttonLink: variantToServe.buttonLink || transformedOffer.buttonLink,
              background: variantToServe.background || transformedOffer.background,
              backgroundColor: variantToServe.background || transformedOffer.backgroundColor,
              textColor: variantToServe.textColor || transformedOffer.textColor,
              badgeText: variantToServe.badgeText || transformedOffer.badgeText,
              theme: normalizeTheme(variantToServe.theme || transformedOffer.theme),
            };
          }
        }

        // Preload chunk + optimized hero image BEFORE opening so display is 1-frame instant
        const rawImage = mobile
          ? transformedOffer.mobileImageUrl || transformedOffer.imageUrl
          : transformedOffer.imageUrl;
        const optimizedImage = rawImage
          ? getImageUrl(rawImage, { width: mobile ? 480 : 640, quality: 'auto:eco' })
          : undefined;

        setCurrentOffer(transformedOffer);
        await preloadPopupAssets(optimizedImage);
        if (cancelled) return;

        const fireTrigger = () => {
          if (cancelled || triggerFiredRef.current) return;
          triggerFiredRef.current = true;
          cleanupListeners();
          setIsOpen(true);
          recordOfferShown(transformedOffer);

          if (isTrackableOfferId(transformedOffer._id)) {
            void api
              .post(`/offers/${transformedOffer._id}/impression`, {
                variantId: transformedOffer.assignedVariantId,
              })
              .catch(() => undefined);
          }
        };

        const triggerType = transformedOffer.triggerType || 'immediately';

        // Honor explicit scroll-only trigger if configured by admin
        if (triggerType === 'scroll') {
          const scrollPercent = transformedOffer.triggerScrollPercent ?? 20;
          scrollHandler = () => {
            if (triggerFiredRef.current) return;
            const scrollTotal = document.documentElement.scrollHeight - window.innerHeight;
            if (scrollTotal <= 0) return;
            if ((window.scrollY / scrollTotal) * 100 >= scrollPercent) {
              fireTrigger();
            }
          };
          window.addEventListener('scroll', scrollHandler, { passive: true });
          return;
        }

        // Honor explicit exit-intent-only trigger on desktop if configured by admin
        if (triggerType === 'exitIntent' && !mobile) {
          mouseLeaveHandler = (e: MouseEvent) => {
            if (e.clientY <= 20) {
              fireTrigger();
            }
          };
          document.addEventListener('mouseleave', mouseLeaveHandler);
          return;
        }

        // Default / immediately / timeDelay / combined: fire on next animation frame with ZERO delay
        rafId = requestAnimationFrame(() => {
          fireTrigger();
        });
      } catch {
        // Never disrupt storefront rendering if offer fetch fails
      }
    };

    // Start immediately — 0ms startup delay
    void initOffers();

    return () => {
      cancelled = true;
      cleanupListeners();
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setIsOpen(false);
    };
  }, [location.pathname]);

  const closeOffer = useCallback(() => {
    setIsOpen(false);
    try {
      sessionStorage.setItem('sbf_offer_popup_closed', 'true');
      if (currentOffer) {
        sessionStorage.setItem(`offer_shown_session_${currentOffer._id}`, 'true');
      }
    } catch {
      // Ignore storage errors
    }

    if (currentOffer && isTrackableOfferId(currentOffer._id)) {
      void api
        .post(`/offers/${currentOffer._id}/close`, {
          variantId: currentOffer.assignedVariantId,
        })
        .catch(() => undefined);
    }

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    // Keep component mounted just long enough for the 200ms exit animation to finish smoothly
    closeTimerRef.current = window.setTimeout(() => {
      setCurrentOffer(null);
      closeTimerRef.current = null;
    }, 240);
  }, [currentOffer]);

  return {
    currentOffer,
    isOpen,
    closeOffer,
    trackCtaClick,
    trackCouponCopy,
    trackConversion,
  };
};
