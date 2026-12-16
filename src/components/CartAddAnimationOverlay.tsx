import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, ShoppingBag, Sparkles, X } from "lucide-react";
import {
  subscribeCartAddedAnimation,
  triggerCartIconPulse,
  type CartAddedAnimationEvent,
} from "@/utils/cartAnimationBus";
import { useCartSelectors } from "@/hooks/use-cart";
import { useCurrency } from "@/contexts/CurrencyContext";
import { getImageUrl } from "@/config";

interface FlyingItem extends CartAddedAnimationEvent {
  targetX: number;
  targetY: number;
  midX: number;
  midY: number;
}

interface ArrivalBurst {
  id: string;
  x: number;
  y: number;
}

const findVisibleCartTarget = (): { x: number; y: number } => {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return { x: 0, y: 0 };
  }

  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>('[data-cart-target="true"]')
  );

  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom >= 0 &&
      rect.top <= window.innerHeight &&
      rect.right >= 0 &&
      rect.left <= window.innerWidth
    ) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }

  // Fallback: top-right on desktop, bottom-right on mobile
  if (window.innerWidth < 768) {
    return { x: window.innerWidth * 0.72, y: window.innerHeight - 32 };
  }
  return { x: window.innerWidth - 96, y: 36 };
};

export const CartAddAnimationOverlay: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { itemCount } = useCartSelectors();
  const { formatPrice, convertPrice } = useCurrency();

  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);
  const [bursts, setBursts] = useState<ArrivalBurst[]>([]);
  const [activeConfirmation, setActiveConfirmation] =
    useState<CartAddedAnimationEvent | null>(null);
  const [isCardHovered, setIsCardHovered] = useState(false);

  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleDismiss = (delayMs = 3400) => {
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    dismissTimerRef.current = setTimeout(() => {
      setActiveConfirmation(null);
    }, delayMs);
  };

  useEffect(() => {
    const unsubscribe = subscribeCartAddedAnimation((event) => {
      const target = findVisibleCartTarget();

      // Show sleek confirmation card immediately (or right after flight starts)
      setActiveConfirmation(event);
      scheduleDismiss(3600);

      if (prefersReducedMotion) {
        triggerCartIconPulse();
        return;
      }

      // Compute graceful parabolic arc control point lifted above the flight chord
      const midX = (event.originX + target.x) / 2;
      const arcLift = Math.min(140, Math.max(55, Math.abs(event.originY - target.y) * 0.25 + 60));
      const midY = Math.min(event.originY, target.y) - arcLift;

      const flying: FlyingItem = {
        ...event,
        targetX: target.x,
        targetY: target.y,
        midX,
        midY: Math.max(24, midY),
      };

      setFlyingItems((prev) => [...prev.slice(-3), flying]);

      // Trigger arrival ripple + cart icon magnetic pop when thumbnail lands
      window.setTimeout(() => {
        triggerCartIconPulse();
        setBursts((prev) => [...prev.slice(-2), { id: event.id, x: target.x, y: target.y }]);
        window.setTimeout(() => {
          setBursts((prev) => prev.filter((b) => b.id !== event.id));
        }, 550);
      }, 540);

      // Remove flying element after completion
      window.setTimeout(() => {
        setFlyingItems((prev) => prev.filter((item) => item.id !== event.id));
      }, 680);
    });

    return () => {
      unsubscribe();
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!activeConfirmation) return;
    if (isCardHovered) {
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    } else {
      scheduleDismiss(2600);
    }
  }, [isCardHovered, activeConfirmation]);

  if (typeof document === "undefined") return null;

  const resolvedConfirmationImg = activeConfirmation?.image
    ? activeConfirmation.image.startsWith("/")
      ? activeConfirmation.image
      : getImageUrl(activeConfirmation.image, { width: 120, height: 120, crop: "fill" })
    : null;

  return createPortal(
    <>
      {/* 1. Parabolic Flying Product Thumbnails */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[10050] overflow-hidden"
      >
        <AnimatePresence>
          {flyingItems.map((item) => {
            const thumb = item.image
              ? item.image.startsWith("/")
                ? item.image
                : getImageUrl(item.image, { width: 140, height: 140, crop: "fill" })
              : null;

            return (
              <motion.div
                key={item.id}
                initial={{
                  x: item.originX - 28,
                  y: item.originY - 28,
                  scale: 0.65,
                  opacity: 0.95,
                  rotate: -8,
                }}
                animate={{
                  x: [item.originX - 28, item.midX - 28, item.targetX - 28],
                  y: [item.originY - 28, item.midY - 28, item.targetY - 28],
                  scale: [0.65, 1.12, 0.24],
                  opacity: [0.95, 1, 0.25],
                  rotate: [-8, 6, 14],
                }}
                exit={{ opacity: 0, scale: 0.15 }}
                transition={{
                  duration: 0.6,
                  times: [0, 0.45, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="fixed left-0 top-0 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-white bg-white shadow-[0_14px_34px_-6px_rgba(190,24,93,0.45)] ring-2 ring-[#C5A46D]/60 overflow-hidden"
              >
                {thumb ? (
                  <img
                    src={thumb}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-rose-50 text-[#BE185D]">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                )}
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#BE185D] text-white shadow-xs">
                  <Sparkles className="h-2.5 w-2.5" />
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* 2. Magnetic Arrival Ripple Burst at Cart Icon */}
        <AnimatePresence>
          {bursts.map((burst) => (
            <motion.span
              key={`burst-${burst.id}`}
              initial={{
                x: burst.x - 24,
                y: burst.y - 24,
                scale: 0.35,
                opacity: 0.9,
              }}
              animate={{
                scale: 1.9,
                opacity: 0,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.48, ease: "easeOut" }}
              className="fixed left-0 top-0 h-12 w-12 rounded-full border-2 border-[#BE185D]/70 bg-rose-400/15"
            />
          ))}
        </AnimatePresence>
      </div>

      {/* 3. Luxury Non-Blocking Confirmation Pill (No Forced Redirect!) */}
      <AnimatePresence>
        {activeConfirmation && (
          <motion.div
            key={activeConfirmation.id}
            role="status"
            aria-live="polite"
            onMouseEnter={() => setIsCardHovered(true)}
            onMouseLeave={() => setIsCardHovered(false)}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            style={{
              backdropFilter: "blur(24px) saturate(180%)",
              WebkitBackdropFilter: "blur(24px) saturate(180%)",
            }}
            className="fixed bottom-20 left-3 right-3 mx-auto md:bottom-6 md:left-auto md:right-6 md:mx-0 z-[10040] w-auto max-w-[380px] overflow-hidden rounded-2xl border border-stone-200/90 bg-white/95 shadow-[0_24px_60px_-14px_rgba(30,27,24,0.28)]"
          >
            <div className="flex items-center gap-3 p-3">
              {/* Product Thumbnail + Animated Emerald Check Badge */}
              <div className="relative h-12 w-12 shrink-0">
                <div className="h-12 w-12 overflow-hidden rounded-xl border border-stone-100 bg-[#FAF9F4]">
                  {resolvedConfirmationImg ? (
                    <img
                      src={resolvedConfirmationImg}
                      alt={activeConfirmation.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#164B35]">
                      <ShoppingBag className="h-5 w-5" />
                    </div>
                  )}
                </div>
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 520, damping: 24, delay: 0.08 }}
                  className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#164B35] text-white shadow-xs"
                >
                  <Check className="h-3 w-3 stroke-[3]" />
                </motion.span>
              </div>

              {/* Copy */}
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#164B35]">
                  Added to Your Bag
                </p>
                <p className="truncate text-xs sm:text-[13px] font-semibold text-stone-900">
                  {activeConfirmation.title}
                </p>
                <p className="mt-0.5 text-[11px] text-stone-500 tabular-nums">
                  {activeConfirmation.quantity > 1 ? `${activeConfirmation.quantity} × ` : ""}
                  <span className="font-semibold text-stone-800">
                    {formatPrice(convertPrice(activeConfirmation.price))}
                  </span>
                  {activeConfirmation.variantLabel ? (
                    <span className="ml-1 text-stone-400">
                      • {activeConfirmation.variantLabel}
                    </span>
                  ) : null}
                </p>
              </div>

              {/* Optional 1-Click View Cart + Dismiss */}
              <div className="flex shrink-0 items-center gap-1">
                <Link
                  to="/cart"
                  onClick={() => setActiveConfirmation(null)}
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-[#1E1B18] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#BE185D]"
                >
                  <span>Bag{itemCount > 0 ? ` (${itemCount})` : ""}</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveConfirmation(null)}
                  aria-label="Dismiss notification"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Subtle Auto-Dismiss Progress Bar */}
            {!prefersReducedMotion && !isCardHovered && (
              <motion.div
                key={`progress-${activeConfirmation.id}`}
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 3.4, ease: "linear" }}
                style={{ transformOrigin: "left" }}
                className="h-[2.5px] w-full bg-gradient-to-r from-[#164B35] via-[#C5A46D] to-[#BE185D]"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
};

export default CartAddAnimationOverlay;
