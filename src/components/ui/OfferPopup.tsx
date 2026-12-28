import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Gift,
  Tag,
  Calendar,
  Sparkles,
  Heart,
  Flame,
  Snowflake,
  Check,
  Copy,
  Truck,
  Award,
  ShieldCheck,
  Flower2,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { getImageUrl } from '@/config';
import type { Offer, OfferTheme } from '@/hooks/use-offer-popup';

interface OfferPopupProps {
  isOpen: boolean;
  onClose: () => void;
  offer: Partial<Offer> & {
    _id: string;
    title: string;
    description: string;
  } | null;
  trackCtaClick?: () => void;
  trackCouponCopy?: () => void;
}

interface ThemePreset {
  gradient: string;
  accentGlow: string;
  badgeBg: string;
  badgeText: string;
  ctaClass: string;
  borderClass: string;
  codeAccent: string;
  icon: React.ComponentType<{ className?: string }>;
}

const THEME_PRESETS: Record<OfferTheme, ThemePreset> = {
  newyear: {
    gradient: 'linear-gradient(145deg, #0b1020 0%, #171f36 52%, #24192a 100%)',
    accentGlow: 'radial-gradient(circle at 80% 10%, rgba(251, 191, 36, 0.24), transparent 55%)',
    badgeBg: 'bg-amber-400/15 border-amber-300/35',
    badgeText: 'text-amber-200',
    ctaClass:
      'bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 text-slate-950 hover:brightness-105 shadow-[0_8px_24px_rgba(251,191,36,0.28)]',
    borderClass: 'border-amber-300/25',
    codeAccent: 'text-amber-300',
    icon: Sparkles,
  },
  valentines: {
    gradient: 'linear-gradient(145deg, #4c0519 0%, #881337 52%, #9f1239 100%)',
    accentGlow: 'radial-gradient(circle at 85% 15%, rgba(251, 113, 133, 0.28), transparent 55%)',
    badgeBg: 'bg-rose-300/15 border-rose-200/35',
    badgeText: 'text-rose-100',
    ctaClass:
      'bg-gradient-to-r from-rose-100 via-white to-amber-100 text-rose-950 hover:brightness-105 shadow-[0_8px_24px_rgba(244,63,94,0.28)]',
    borderClass: 'border-rose-300/30',
    codeAccent: 'text-rose-200',
    icon: Heart,
  },
  diwali: {
    gradient: 'linear-gradient(145deg, #1e1b4b 0%, #451a03 55%, #78350f 100%)',
    accentGlow: 'radial-gradient(circle at 80% 15%, rgba(251, 191, 36, 0.28), transparent 55%)',
    badgeBg: 'bg-amber-400/15 border-amber-300/35',
    badgeText: 'text-amber-200',
    ctaClass:
      'bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 text-slate-950 hover:brightness-105 shadow-[0_8px_24px_rgba(245,158,11,0.3)]',
    borderClass: 'border-amber-300/30',
    codeAccent: 'text-amber-300',
    icon: Flame,
  },
  christmas: {
    gradient: 'linear-gradient(145deg, #052e16 0%, #14532d 50%, #7f1d1d 100%)',
    accentGlow: 'radial-gradient(circle at 80% 15%, rgba(252, 211, 77, 0.22), transparent 55%)',
    badgeBg: 'bg-emerald-300/15 border-emerald-200/35',
    badgeText: 'text-emerald-100',
    ctaClass:
      'bg-gradient-to-r from-amber-200 via-yellow-200 to-amber-300 text-emerald-950 hover:brightness-105 shadow-[0_8px_24px_rgba(16,185,129,0.25)]',
    borderClass: 'border-emerald-300/25',
    codeAccent: 'text-amber-200',
    icon: Snowflake,
  },
  rakhi: {
    gradient: 'linear-gradient(145deg, #3b0764 0%, #6b21a8 48%, #9a3412 100%)',
    accentGlow: 'radial-gradient(circle at 85% 15%, rgba(251, 191, 36, 0.25), transparent 55%)',
    badgeBg: 'bg-amber-300/15 border-amber-200/35',
    badgeText: 'text-amber-100',
    ctaClass:
      'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-950 hover:brightness-105 shadow-[0_8px_24px_rgba(245,158,11,0.28)]',
    borderClass: 'border-amber-300/25',
    codeAccent: 'text-amber-200',
    icon: Flower2,
  },
  mothersday: {
    gradient: 'linear-gradient(145deg, #4a044e 0%, #831843 55%, #9d174d 100%)',
    accentGlow: 'radial-gradient(circle at 80% 15%, rgba(244, 114, 182, 0.26), transparent 55%)',
    badgeBg: 'bg-pink-300/15 border-pink-200/35',
    badgeText: 'text-pink-100',
    ctaClass:
      'bg-gradient-to-r from-pink-100 via-white to-amber-100 text-fuchsia-950 hover:brightness-105 shadow-[0_8px_24px_rgba(236,72,153,0.26)]',
    borderClass: 'border-pink-300/30',
    codeAccent: 'text-pink-200',
    icon: Gift,
  },
  fathersday: {
    gradient: 'linear-gradient(145deg, #0f172a 0%, #1e3a8a 58%, #1d4ed8 100%)',
    accentGlow: 'radial-gradient(circle at 80% 15%, rgba(147, 197, 253, 0.24), transparent 55%)',
    badgeBg: 'bg-sky-300/15 border-sky-200/35',
    badgeText: 'text-sky-100',
    ctaClass:
      'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-950 hover:brightness-105 shadow-[0_8px_24px_rgba(59,130,246,0.28)]',
    borderClass: 'border-sky-300/25',
    codeAccent: 'text-amber-200',
    icon: Award,
  },
  sale: {
    gradient: 'linear-gradient(145deg, #1e1b4b 0%, #312e81 52%, #581c87 100%)',
    accentGlow: 'radial-gradient(circle at 82% 15%, rgba(192, 132, 252, 0.26), transparent 55%)',
    badgeBg: 'bg-amber-300/15 border-amber-200/35',
    badgeText: 'text-amber-200',
    ctaClass:
      'bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 text-slate-950 hover:brightness-105 shadow-[0_8px_24px_rgba(251,191,36,0.28)]',
    borderClass: 'border-violet-300/25',
    codeAccent: 'text-amber-300',
    icon: Tag,
  },
  holiday: {
    gradient: 'linear-gradient(145deg, #064e3b 0%, #065f46 52%, #0f766e 100%)',
    accentGlow: 'radial-gradient(circle at 80% 15%, rgba(110, 231, 183, 0.24), transparent 55%)',
    badgeBg: 'bg-emerald-300/15 border-emerald-200/35',
    badgeText: 'text-emerald-100',
    ctaClass:
      'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-emerald-950 hover:brightness-105 shadow-[0_8px_24px_rgba(16,185,129,0.26)]',
    borderClass: 'border-emerald-300/25',
    codeAccent: 'text-amber-200',
    icon: Calendar,
  },
  festive: {
    gradient: 'linear-gradient(145deg, #2e1065 0%, #701a75 52%, #9a3412 100%)',
    accentGlow: 'radial-gradient(circle at 82% 15%, rgba(251, 191, 36, 0.25), transparent 55%)',
    badgeBg: 'bg-amber-300/15 border-amber-200/35',
    badgeText: 'text-amber-100',
    ctaClass:
      'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-950 hover:brightness-105 shadow-[0_8px_24px_rgba(251,191,36,0.26)]',
    borderClass: 'border-amber-300/25',
    codeAccent: 'text-amber-200',
    icon: Sparkles,
  },
  general: {
    gradient: 'linear-gradient(145deg, #18181b 0%, #3b1126 55%, #500724 100%)',
    accentGlow: 'radial-gradient(circle at 82% 12%, rgba(244, 114, 182, 0.24), transparent 55%)',
    badgeBg: 'bg-rose-300/15 border-rose-200/30',
    badgeText: 'text-rose-100',
    ctaClass:
      'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-950 hover:brightness-105 shadow-[0_8px_24px_rgba(251,191,36,0.25)]',
    borderClass: 'border-rose-300/25',
    codeAccent: 'text-amber-200',
    icon: Sparkles,
  },
};

// Detect if a custom hex background is visually light so text contrast stays crisp
const isLightSurface = (bg?: string): boolean => {
  if (!bg) return false;
  const trimmed = bg.trim().toLowerCase();
  if (trimmed === 'white' || trimmed === '#fff' || trimmed === '#ffffff') return true;
  const hexMatch = trimmed.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!hexMatch) return false;
  let hex = hexMatch[1];
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.68;
};

const copyTextSafe = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
};

const OfferPopup: React.FC<OfferPopupProps> = ({
  isOpen,
  onClose,
  offer,
  trackCtaClick,
  trackCouponCopy,
}) => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const copyResetTimerRef = useRef<number | null>(null);

  const [copied, setCopied] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  const themeKey: OfferTheme =
    offer?.theme && offer.theme in THEME_PRESETS ? offer.theme : 'general';
  const theme = THEME_PRESETS[themeKey];
  const ThemeIcon = theme.icon;

  // Reset image error state when offer changes
  useEffect(() => {
    setImageFailed(false);
    setCopied(false);
  }, [offer?._id]);

  // Lightweight media-query listener (avoids firing on every pixel resize)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  // Scroll lock, Escape key close, and accessible focus restore
  useEffect(() => {
    if (!isOpen) return;
    const prevFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Move focus into dialog without scrolling background
    dialogRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      prevFocused?.focus?.({ preventScroll: true });
    };
  }, [isOpen, onClose]);

  // Cleanup copy timer on unmount
  useEffect(() => {
    return () => {
      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }
    };
  }, []);

  // Live countdown timer — only active when offer has a real future expiry date
  useEffect(() => {
    if (!isOpen || !offer || offer.showCountdown === false) {
      setTimeLeft(null);
      return;
    }

    const expiryString = offer.expiryDate || offer.endDate;
    if (!expiryString) {
      setTimeLeft(null);
      return;
    }

    const expiryTime = new Date(expiryString).getTime();
    if (!Number.isFinite(expiryTime) || expiryTime <= Date.now()) {
      setTimeLeft(null);
      return;
    }

    const compute = () => {
      const diff = expiryTime - Date.now();
      if (diff <= 0) {
        setTimeLeft(null);
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / 86_400_000),
        hours: Math.floor((diff / 3_600_000) % 24),
        minutes: Math.floor((diff / 60_000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    compute();
    const interval = window.setInterval(compute, 1000);
    return () => window.clearInterval(interval);
  }, [isOpen, offer]);

  const navigateImmediately = useCallback(
    (link?: string) => {
      if (!link) return;
      if (/^https?:\/\//i.test(link)) {
        window.open(link, '_blank', 'noopener,noreferrer');
      } else {
        navigate(link);
      }
    },
    [navigate]
  );

  const handlePrimaryCta = useCallback(() => {
    trackCtaClick?.();
    const target = offer?.buttonLink || '/shop';
    onClose();
    navigateImmediately(target);
  }, [offer?.buttonLink, onClose, navigateImmediately, trackCtaClick]);

  const handleSecondaryCta = useCallback(() => {
    const target = offer?.secondaryCtaLink;
    onClose();
    if (target) navigateImmediately(target);
  }, [offer?.secondaryCtaLink, onClose, navigateImmediately]);

  const handleCopyCode = useCallback(async () => {
    if (!offer?.code) return;
    const cleanCode = offer.code.trim().toUpperCase();
    const ok = await copyTextSafe(cleanCode);
    if (ok) {
      setCopied(true);
      trackCouponCopy?.();
      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }
      copyResetTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2200);
    }
  }, [offer?.code, trackCouponCopy]);

  const rawImage = useMemo(() => {
    if (!offer) return undefined;
    return isMobile ? offer.mobileImageUrl || offer.imageUrl : offer.imageUrl;
  }, [offer, isMobile]);

  const optimizedImageUrl = useMemo(() => {
    if (!rawImage || imageFailed) return undefined;
    return getImageUrl(rawImage, {
      width: isMobile ? 480 : 640,
      quality: 'auto:eco',
    });
  }, [rawImage, imageFailed, isMobile]);

  const hasImage = Boolean(optimizedImageUrl);

  const customBg = offer?.background || offer?.backgroundColor;
  const lightSurface = useMemo(() => isLightSurface(customBg), [customBg]);

  const cardSurfaceStyle = useMemo<React.CSSProperties>(() => {
    if (customBg) {
      const isGradient = customBg.includes('gradient');
      return {
        ...(isGradient ? { background: customBg } : { backgroundColor: customBg }),
        color: offer?.textColor || (lightSurface ? '#0f172a' : '#ffffff'),
      };
    }
    return {
      background: theme.gradient,
      color: offer?.textColor || '#ffffff',
    };
  }, [customBg, lightSurface, offer?.textColor, theme.gradient]);

  if (!offer) return null;

  const badgeLabel =
    offer.badgeText ||
    (offer.discountPercent && offer.discountPercent > 0
      ? `FLAT ${offer.discountPercent}% OFF`
      : 'EXCLUSIVE OFFER');

  const motionEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

  const cardTransition = prefersReducedMotion
    ? { duration: 0.14 }
    : isMobile
      ? { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.72 }
      : { type: 'spring' as const, stiffness: 440, damping: 32, mass: 0.7 };

  const itemVariants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 8 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: prefersReducedMotion ? 0 : i * 0.035,
        duration: prefersReducedMotion ? 0.12 : 0.22,
        ease: motionEase,
      },
    }),
  };

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-end md:items-center justify-center md:p-5 overflow-hidden"
          role="presentation"
        >
          {/* GPU-only opacity backdrop (static backdrop-blur-md prevents non-composited repaint jank) */}
          <motion.div
            key="offer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.2, ease: motionEase }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Modal Card — strictly transform + opacity GPU-composited */}
          <motion.div
            key="offer-modal"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="offer-popup-title"
            aria-describedby="offer-popup-description"
            tabIndex={-1}
            initial={
              isMobile
                ? { y: '100%', opacity: 0.96 }
                : { opacity: 0, scale: 0.94, y: 16 }
            }
            animate={
              isMobile
                ? { y: 0, opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              isMobile
                ? { y: '100%', opacity: 0.92 }
                : { opacity: 0, scale: 0.96, y: 10 }
            }
            transition={cardTransition}
            drag={isMobile && !prefersReducedMotion ? 'y' : false}
            dragConstraints={{ top: 0, bottom: 420 }}
            dragElastic={{ top: 0.05, bottom: 0.45 }}
            onDragEnd={(_, info) => {
              if (isMobile && (info.offset.y > 110 || info.velocity.y > 500)) {
                onClose();
              }
            }}
            style={cardSurfaceStyle}
            className={`relative z-10 w-full outline-none overflow-hidden shadow-[0_28px_80px_-16px_rgba(0,0,0,0.65)] ${
              isMobile
                ? 'rounded-t-[28px] max-h-[90dvh] border-t'
                : `${hasImage ? 'max-w-[680px]' : 'max-w-[500px]'} rounded-[28px] border`
            } ${lightSurface ? 'border-slate-200' : theme.borderClass}`}
          >
            {/* Subtle luminous top rim & static radial ambient light (0 CPU cost) */}
            {!lightSurface && (
              <>
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ background: theme.accentGlow }}
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/60 to-transparent"
                  aria-hidden="true"
                />
              </>
            )}

            {/* Close button — 44x44 WCAG touch target */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close special offer"
              className={`absolute right-3 top-3 z-30 flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                lightSurface
                  ? 'bg-slate-900/10 text-slate-900 hover:bg-slate-900/15'
                  : 'bg-black/35 text-white hover:bg-black/55 border border-white/15 backdrop-blur-sm'
              }`}
            >
              <X className="h-5 w-5" />
            </button>

            <div
              className={`relative z-10 flex flex-col ${
                hasImage ? 'md:grid md:grid-cols-12' : ''
              } max-h-[90dvh] overflow-y-auto no-scrollbar`}
            >
              {/* Mobile drag handle */}
              {isMobile && (
                <div
                  className={`flex w-full justify-center pt-2.5 pb-1 shrink-0 ${
                    hasImage ? 'absolute top-0 inset-x-0 z-20' : ''
                  }`}
                  aria-hidden="true"
                >
                  <div
                    className={`h-1.5 w-11 rounded-full ${
                      lightSurface && !hasImage ? 'bg-slate-900/20' : 'bg-white/45 shadow-sm'
                    }`}
                  />
                </div>
              )}

              {/* Visual Column (only when image exists and loads) */}
              {hasImage && (
                <div className="relative md:col-span-5 h-44 sm:h-52 md:h-auto md:min-h-[380px] overflow-hidden shrink-0 group">
                  <img
                    src={optimizedImageUrl}
                    alt={offer.title}
                    width={isMobile ? 480 : 640}
                    height={isMobile ? 208 : 420}
                    loading="eager"
                    decoding="async"
                    onError={() => setImageFailed(true)}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  {/* Smooth editorial edge vignette */}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/55 via-black/15 to-transparent"
                    aria-hidden="true"
                  />
                  {/* Floating glass badge */}
                  <div className="absolute bottom-3 left-3 md:top-4 md:bottom-auto md:left-4 z-10">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-950 shadow-lg">
                      <Sparkles className="h-3 w-3 text-amber-600" />
                      {badgeLabel}
                    </span>
                  </div>
                </div>
              )}

              {/* Content Column */}
              <div
                className={`relative flex flex-col justify-between p-5 sm:p-6 md:p-7 ${
                  hasImage ? 'md:col-span-7' : 'w-full'
                } ${isMobile ? 'pb-[max(1.25rem,env(safe-area-inset-bottom))]' : ''}`}
              >
                <div>
                  {/* Eyebrow pill */}
                  <motion.div
                    custom={0}
                    initial="hidden"
                    animate="visible"
                    variants={itemVariants}
                    className="mb-3 pr-10 flex flex-wrap items-center gap-2"
                  >
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${
                        lightSurface
                          ? 'bg-amber-500/15 border-amber-600/25 text-amber-900'
                          : `${theme.badgeBg} ${theme.badgeText}`
                      }`}
                    >
                      <ThemeIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>{badgeLabel}</span>
                    </span>
                    {offer.minimumOrderAmount && offer.minimumOrderAmount > 0 ? (
                      <span
                        className={`text-[11px] font-semibold ${
                          lightSurface ? 'text-slate-600' : 'text-white/75'
                        }`}
                      >
                        Min. order ₹{offer.minimumOrderAmount}
                      </span>
                    ) : null}
                  </motion.div>

                  {/* Title */}
                  <motion.h2
                    custom={1}
                    initial="hidden"
                    animate="visible"
                    variants={itemVariants}
                    id="offer-popup-title"
                    className="font-serif text-2xl sm:text-[28px] font-bold leading-[1.18] tracking-tight mb-1.5 pr-6"
                  >
                    {offer.title}
                  </motion.h2>

                  {/* Subtitle */}
                  {offer.subtitle && (
                    <motion.p
                      custom={1.5}
                      initial="hidden"
                      animate="visible"
                      variants={itemVariants}
                      className={`text-xs font-semibold uppercase tracking-[0.12em] mb-2.5 ${
                        lightSurface ? 'text-amber-800' : theme.codeAccent
                      }`}
                    >
                      {offer.subtitle}
                    </motion.p>
                  )}

                  {/* Description */}
                  <motion.p
                    custom={2}
                    initial="hidden"
                    animate="visible"
                    variants={itemVariants}
                    id="offer-popup-description"
                    className={`text-sm leading-relaxed mb-4 ${
                      lightSurface ? 'text-slate-700' : 'text-white/85'
                    }`}
                  >
                    {offer.description}
                  </motion.p>

                  {/* Perforated Boutique Coupon Ticket */}
                  {offer.code && (
                    <motion.div
                      custom={3}
                      initial="hidden"
                      animate="visible"
                      variants={itemVariants}
                      className="mb-4"
                    >
                      <span
                        className={`block text-[10px] font-bold uppercase tracking-[0.16em] mb-1.5 ${
                          lightSurface ? 'text-slate-600' : 'text-white/70'
                        }`}
                      >
                        Use Promo Code at Checkout
                      </span>
                      <div
                        className={`relative flex items-center gap-2 rounded-2xl border border-dashed p-1.5 pl-4 ${
                          lightSurface
                            ? 'bg-slate-900/[0.04] border-slate-900/25'
                            : 'bg-black/30 border-white/25'
                        }`}
                      >
                        <code
                          className={`flex-1 font-mono text-base sm:text-lg font-extrabold tracking-[0.18em] uppercase select-all ${
                            lightSurface ? 'text-slate-950' : theme.codeAccent
                          }`}
                        >
                          {offer.code.trim().toUpperCase()}
                        </code>
                        <button
                          type="button"
                          onClick={handleCopyCode}
                          aria-label={`Copy promo code ${offer.code}`}
                          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                            copied
                              ? 'bg-emerald-500 text-white shadow-sm'
                              : lightSurface
                                ? 'bg-slate-900 text-white hover:bg-slate-800'
                                : 'bg-white text-slate-950 hover:bg-amber-50 shadow-sm'
                          }`}
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* Real Countdown Timer (only shown when genuine future expiry exists) */}
                  {timeLeft && (
                    <motion.div
                      custom={3.5}
                      initial="hidden"
                      animate="visible"
                      variants={itemVariants}
                      className="mb-4"
                    >
                      <div
                        className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] mb-1.5 ${
                          lightSurface ? 'text-slate-600' : 'text-white/75'
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        <span>Offer Ends In</span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-center">
                        {[
                          { label: 'Days', val: timeLeft.days },
                          { label: 'Hrs', val: timeLeft.hours },
                          { label: 'Min', val: timeLeft.minutes },
                          { label: 'Sec', val: timeLeft.seconds },
                        ].map((unit) => (
                          <div
                            key={unit.label}
                            className={`rounded-xl border py-2 px-1 ${
                              lightSurface
                                ? 'bg-slate-900/[0.04] border-slate-900/10'
                                : 'bg-black/25 border-white/10'
                            }`}
                          >
                            <span className="block font-mono text-base font-extrabold leading-none tabular-nums">
                              {unit.val.toString().padStart(2, '0')}
                            </span>
                            <span
                              className={`mt-1 block text-[9px] font-bold uppercase tracking-widest ${
                                lightSurface ? 'text-slate-500' : 'text-white/65'
                              }`}
                            >
                              {unit.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* CTAs & Verified Trust Strip */}
                <motion.div
                  custom={4}
                  initial="hidden"
                  animate="visible"
                  variants={itemVariants}
                  className="pt-1"
                >
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={handlePrimaryCta}
                      className={`group relative flex-1 inline-flex min-h-[48px] items-center justify-center gap-2 overflow-hidden rounded-xl px-5 py-3 text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${theme.ctaClass}`}
                    >
                      <span
                        className="offer-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                        aria-hidden="true"
                      />
                      <span className="relative z-10">
                        {offer.buttonText || 'Shop Now'}
                      </span>
                      <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>

                    {offer.secondaryCtaText && (
                      <button
                        type="button"
                        onClick={handleSecondaryCta}
                        className={`inline-flex min-h-[48px] items-center justify-center rounded-xl border px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                          lightSurface
                            ? 'border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200'
                            : 'border-white/20 bg-white/10 text-white hover:bg-white/15'
                        }`}
                      >
                        {offer.secondaryCtaText}
                      </button>
                    )}
                  </div>

                  {/* Verified Studio Trust Highlights */}
                  <div
                    className={`mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5 text-[11px] font-medium ${
                      lightSurface
                        ? 'border-slate-200 text-slate-700'
                        : 'border-white/12 text-white/80'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                      <span>Same-Day Hyderabad</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Flower2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                      <span>Fresh Handcrafted</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                      <span>Secure Checkout</span>
                    </span>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default OfferPopup;
