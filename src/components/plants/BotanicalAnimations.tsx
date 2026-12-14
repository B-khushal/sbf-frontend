import React, { useEffect, useRef, useState } from "react";
import Lottie, { LottieRefCurrentProps } from "lottie-react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";
import botanicalGrowthData from "@/assets/lottie/botanicalGrowthLottie.json";
import botanicalLeafLoaderData from "@/assets/lottie/botanicalLeafLoaderLottie.json";

const ORGANIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* -------------------------------------------------------------------------- */
/* Animation 4: Botanical Section Reveal (Intersection Observer + Stagger)    */
/* -------------------------------------------------------------------------- */

interface BotanicalSectionRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export const BotanicalSectionReveal: React.FC<BotanicalSectionRevealProps> = ({
  children,
  className = "",
  delay = 0,
  yOffset = 28,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: yOffset }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset }}
      transition={{ duration: 0.72, delay, ease: ORGANIC_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/* Animation 5: Growing Leaf Loading Animation (Lottie JSON)                  */
/* -------------------------------------------------------------------------- */

interface BotanicalLeafLoaderProps {
  label?: string;
  compact?: boolean;
  className?: string;
}

export const BotanicalLeafLoader: React.FC<BotanicalLeafLoaderProps> = ({
  label = "Curating living greenery...",
  compact = false,
  className = "",
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center text-center ${
        compact ? "py-6" : "py-14"
      } ${className}`}
    >
      <div
        className={`relative flex items-center justify-center rounded-full bg-[#FAF9F4] border border-[#A8C3A0]/40 shadow-sm ${
          compact ? "w-14 h-14" : "w-20 h-20"
        }`}
      >
        <Lottie
          animationData={botanicalLeafLoaderData}
          loop={!prefersReducedMotion}
          autoplay={!prefersReducedMotion}
          className={compact ? "w-12 h-12" : "w-16 h-16"}
          aria-hidden="true"
        />
      </div>
      {label && (
        <p className="mt-3 text-sm font-medium tracking-wide text-[#164B35]/80">
          {label}
        </p>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Animation 2: Floating Botanical Leaves (Parallax + Organic Sway)           */
/* -------------------------------------------------------------------------- */

interface FloatingBotanicalLeavesProps {
  variant?: "light" | "dark";
  density?: "subtle" | "rich";
  className?: string;
}

const LEAF_CONFIGS = [
  {
    id: "leaf-tl",
    posClass: "top-6 left-[3%] w-16 h-16 md:w-24 md:h-24",
    rotateStart: -18,
    rotateEnd: 8,
    yRange: [-14, 14],
    duration: 9.5,
    delay: 0,
    shape: "monstera" as const,
  },
  {
    id: "leaf-tr",
    posClass: "top-10 right-[5%] w-14 h-14 md:w-20 md:h-20",
    rotateStart: 22,
    rotateEnd: -10,
    yRange: [12, -16],
    duration: 11,
    delay: 0.8,
    shape: "ficus" as const,
  },
  {
    id: "leaf-bl",
    posClass: "bottom-8 left-[8%] w-12 h-12 md:w-18 md:h-18",
    rotateStart: 12,
    rotateEnd: -14,
    yRange: [-10, 12],
    duration: 10.5,
    delay: 1.4,
    shape: "olive" as const,
  },
  {
    id: "leaf-br",
    posClass: "bottom-10 right-[4%] w-16 h-16 md:w-22 md:h-22",
    rotateStart: -24,
    rotateEnd: 6,
    yRange: [14, -12],
    duration: 12,
    delay: 0.4,
    shape: "ficus" as const,
  },
  {
    id: "leaf-mid",
    posClass: "top-1/2 left-[46%] w-10 h-10 md:w-14 md:h-14 hidden lg:block",
    rotateStart: -8,
    rotateEnd: 16,
    yRange: [-12, 10],
    duration: 13,
    delay: 2.1,
    shape: "olive" as const,
  },
];

const BotanicalLeafSvg: React.FC<{
  shape: "monstera" | "ficus" | "olive";
  strokeColor: string;
  fillColor: string;
}> = ({ shape, strokeColor, fillColor }) => {
  if (shape === "monstera") {
    return (
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        <path
          d="M40 72 C24 62 12 46 14 28 C16 14 28 8 40 14 C52 8 64 14 66 28 C68 46 56 62 40 72 Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="1.25"
        />
        <path
          d="M40 74 L40 16 M40 52 L24 42 M40 40 L22 29 M40 50 L56 40 M40 37 L57 27"
          stroke={strokeColor}
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (shape === "olive") {
    return (
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        <path
          d="M16 64 C28 52 44 36 66 16"
          stroke={strokeColor}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M30 50 C20 44 20 30 34 28 C38 36 36 44 30 50 Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="1.1"
        />
        <path
          d="M46 34 C54 44 66 42 66 28 C58 26 50 28 46 34 Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="1.1"
        />
        <path
          d="M42 38 C32 30 34 16 48 16 C50 24 48 32 42 38 Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="1.1"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
      <path
        d="M40 72 C22 58 18 32 40 8 C62 32 58 58 40 72 Z"
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="1.25"
      />
      <path
        d="M40 72 L40 12 M40 54 L28 44 M40 42 L52 32 M40 30 L30 22"
        stroke={strokeColor}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const FloatingBotanicalLeaves: React.FC<FloatingBotanicalLeavesProps> = ({
  variant = "light",
  density = "subtle",
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [-18, 22]);

  const leaves = density === "rich" ? LEAF_CONFIGS : LEAF_CONFIGS.slice(0, 4);
  const strokeColor =
    variant === "dark" ? "rgba(168, 195, 160, 0.34)" : "rgba(22, 75, 53, 0.18)";
  const fillColor =
    variant === "dark" ? "rgba(168, 195, 160, 0.08)" : "rgba(168, 195, 160, 0.14)";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {leaves.map((leaf) => (
        <motion.div
          key={leaf.id}
          style={prefersReducedMotion ? undefined : { y: parallaxY }}
          className={`absolute ${leaf.posClass}`}
        >
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    y: [leaf.yRange[0], leaf.yRange[1], leaf.yRange[0]],
                    rotate: [leaf.rotateStart, leaf.rotateEnd, leaf.rotateStart],
                  }
            }
            transition={{
              duration: leaf.duration,
              delay: leaf.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="w-full h-full will-change-transform"
          >
            <BotanicalLeafSvg
              shape={leaf.shape}
              strokeColor={strokeColor}
              fillColor={fillColor}
            />
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Animation 1 & 3: Growing Plant Lottie + Sculptural Glass Botanical Sphere  */
/* -------------------------------------------------------------------------- */

interface GlassBotanicalSphereHeroProps {
  plantCount?: number;
}

const AMBIENT_PARTICLES = [
  { id: "p1", top: "14%", left: "16%", size: 7, delay: 0, dur: 5.5, color: "#C5A46D" },
  { id: "p2", top: "24%", right: "14%", size: 5, delay: 1.1, dur: 6.2, color: "#A8C3A0" },
  { id: "p3", bottom: "26%", left: "10%", size: 6, delay: 0.6, dur: 7.0, color: "#FFFFFF" },
  { id: "p4", bottom: "18%", right: "18%", size: 8, delay: 1.8, dur: 5.8, color: "#C5A46D" },
  { id: "p5", top: "48%", right: "6%", size: 4, delay: 2.4, dur: 6.5, color: "#A8C3A0" },
  { id: "p6", top: "10%", left: "54%", size: 5, delay: 0.9, dur: 7.4, color: "#FFFFFF" },
];

export const GlassBotanicalSphereHero: React.FC<GlassBotanicalSphereHeroProps> = ({
  plantCount,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const lottieRef = useRef<LottieRefCurrentProps | null>(null);
  const isInView = useInView(containerRef, { once: true, margin: "-40px" });
  const prefersReducedMotion = useReducedMotion();

  // Stage transitions: "growing" (seed -> stem -> unfolding leaves Lottie) -> "revealed" (photorealistic plant in glass sphere)
  const [stage, setStage] = useState<"growing" | "revealed">(
    prefersReducedMotion ? "revealed" : "growing"
  );
  const [cycleKey, setCycleKey] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setStage("revealed");
      return;
    }
    if (!isInView) return;

    setStage("growing");
    const timer = window.setTimeout(() => {
      setStage("revealed");
    }, 3200);

    return () => window.clearTimeout(timer);
  }, [isInView, cycleKey, prefersReducedMotion]);

  const handleReplay = () => {
    if (prefersReducedMotion) return;
    setCycleKey((k) => k + 1);
    if (lottieRef.current) {
      lottieRef.current.goToAndPlay(0, true);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative mx-auto flex w-full max-w-[460px] items-center justify-center py-4 sm:py-6"
    >
      {/* Soft Botanical Aura Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(168,195,160,0.42)_0%,rgba(22,75,53,0.14)_48%,transparent_72%)] blur-2xl"
      />

      {/* Ambient Floating Particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {AMBIENT_PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            style={{
              top: p.top,
              left: p.left,
              right: p.right,
              bottom: p.bottom,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
            }}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    y: [-8, 10, -8],
                    opacity: [0.35, 0.9, 0.35],
                    scale: [0.9, 1.25, 0.9],
                  }
            }
            transition={{
              duration: p.dur,
              delay: p.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute rounded-full shadow-[0_0_12px_rgba(197,164,109,0.55)]"
          />
        ))}
      </div>

      {/* Sculptural Transparent Glass Botanical Sphere */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                y: [0, -8, 0],
              }
        }
        transition={{
          duration: 6.4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="relative aspect-square w-[290px] sm:w-[360px] md:w-[400px] rounded-full p-2.5 sm:p-3.5"
      >
        {/* Outer Glass Halo Ring */}
        <motion.div
          initial={prefersReducedMotion ? { scale: 1, opacity: 1 } : { scale: 0.86, opacity: 0 }}
          animate={
            isInView
              ? { scale: 1, opacity: 1 }
              : { scale: 0.86, opacity: 0 }
          }
          transition={{ duration: 1.1, delay: 0.4, ease: ORGANIC_EASE }}
          className="absolute inset-0 rounded-full border border-white/65 bg-gradient-to-br from-white/55 via-[#FAF9F4]/20 to-[#164B35]/15 backdrop-blur-md shadow-[0_28px_70px_-16px_rgba(22,75,53,0.28),inset_0_2px_20px_rgba(255,255,255,0.85)]"
        />

        {/* Delicate Rotating Muted-Gold Orbital Hairline */}
        <motion.div
          aria-hidden="true"
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute -inset-2 rounded-full border border-dashed border-[#C5A46D]/35"
        />

        {/* Inner Sphere Viewport */}
        <div className="relative h-full w-full overflow-hidden rounded-full border border-white/70 bg-gradient-to-b from-[#FAF9F4] via-[#eef3ec] to-[#d9e5d7] shadow-[inset_0_12px_36px_rgba(255,255,255,0.75),inset_0_-18px_36px_rgba(22,75,53,0.16)]">
          {/* Photorealistic Tropical Indoor Plant inside the Glass Sphere */}
          <motion.img
            src="/images/plants/hero-glass-botanical.webp"
            alt="Sculptural tropical indoor plant encased in a transparent glass botanical sphere"
            width={800}
            height={800}
            loading="eager"
            initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0.16, scale: 1.07 }}
            animate={
              stage === "revealed"
                ? { opacity: 1, scale: 1 }
                : { opacity: 0.22, scale: 1.06 }
            }
            transition={{ duration: 1.25, ease: ORGANIC_EASE }}
            className="h-full w-full object-cover object-center"
          />

          {/* Stage 1: Seed-to-Plant Growing Lottie Animation Overlay */}
          <AnimatePresence>
            {stage === "growing" && !prefersReducedMotion && (
              <motion.div
                key={`growth-lottie-${cycleKey}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.65, ease: ORGANIC_EASE }}
                className="absolute inset-0 z-10 flex items-center justify-center bg-[#FAF9F4]/68 backdrop-blur-[3px]"
              >
                <Lottie
                  lottieRef={lottieRef}
                  animationData={botanicalGrowthData}
                  loop={false}
                  autoplay={isInView}
                  className="h-[88%] w-[88%]"
                  aria-label="Animated botanical seed growing into an indoor plant inside a glass sphere"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Glass Sphere Specular Top-Left Reflection Arc */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-full bg-[radial-gradient(ellipse_at_28%_20%,rgba(255,255,255,0.62)_0%,rgba(255,255,255,0.12)_32%,transparent_62%)]"
          />

          {/* Subtle Animated Light Sweep Across the Glass Surface */}
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              animate={{ x: ["-120%", "150%"] }}
              transition={{
                duration: 5.5,
                repeat: Infinity,
                repeatDelay: 4.5,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />
          )}

          {/* Bottom Inner Refraction Rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-full shadow-[inset_0_-14px_24px_rgba(22,75,53,0.18),inset_0_4px_12px_rgba(255,255,255,0.75)]"
          />
        </div>

        {/* Floating Glassmorphic Badge — Top Left */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }}
          animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }}
          transition={{ duration: 0.8, delay: 0.7, ease: ORGANIC_EASE }}
          className="hidden sm:flex items-center gap-2.5 absolute -left-8 top-10 z-30 rounded-2xl border border-white/70 bg-white/78 px-3.5 py-2.5 backdrop-blur-md shadow-[0_12px_30px_rgba(22,75,53,0.12)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#164B35] text-[#FAF9F4]">
            <Sparkles className="h-4 w-4 text-[#C5A46D]" />
          </span>
          <div className="text-left leading-tight">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#164B35]">
              Botanical Atelier
            </p>
            <p className="text-xs text-[#245C42]/80">
              {plantCount && plantCount > 0
                ? `${plantCount} Living Varieties Ready`
                : "Hand-Selected Greenery"}
            </p>
          </div>
        </motion.div>

        {/* Floating Glassmorphic Badge — Bottom Right + Replay Growth Trigger */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: 16 }}
          animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 16 }}
          transition={{ duration: 0.8, delay: 0.9, ease: ORGANIC_EASE }}
          className="absolute -right-2 sm:-right-6 bottom-5 sm:bottom-8 z-30 flex items-center gap-2 rounded-full border border-white/75 bg-white/82 px-3.5 py-2 backdrop-blur-md shadow-[0_12px_30px_rgba(22,75,53,0.14)]"
        >
          <span className="h-2 w-2 rounded-full bg-[#245C42]" />
          <span className="text-xs font-medium text-[#164B35]">
            {stage === "growing" ? "Growing in glass..." : "Designer Ceramic Pots"}
          </span>
          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={handleReplay}
              title="Replay botanical growth animation"
              aria-label="Replay botanical growth animation"
              className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#164B35]/15 bg-[#FAF9F4] text-[#164B35] transition-colors hover:bg-[#164B35] hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Custom Animated Botanical Benefit SVG Icons                                */
/* -------------------------------------------------------------------------- */

export const BotanicalBenefitIcon: React.FC<{
  iconKey: "freshness" | "interiors" | "calming" | "care";
}> = ({ iconKey }) => {
  const ref = useRef<SVGSVGElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-30px" });
  const prefersReducedMotion = useReducedMotion();

  const drawTransition = {
    duration: prefersReducedMotion ? 0 : 1.05,
    ease: ORGANIC_EASE,
  };

  switch (iconKey) {
    case "freshness":
      return (
        <svg ref={ref} viewBox="0 0 48 48" fill="none" className="h-11 w-11">
          <circle cx="24" cy="24" r="21" fill="#FAF9F4" stroke="#A8C3A0" strokeWidth="1.2" />
          <motion.path
            d="M24 36 C24 26 24 18 33 13 C33 23 29 30 24 36 Z"
            fill="rgba(168,195,160,0.35)"
            stroke="#164B35"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={drawTransition}
          />
          <motion.path
            d="M24 34 C19 29 14 25 14 17 C20 18 24 23 24 34 Z"
            fill="rgba(36,92,66,0.16)"
            stroke="#245C42"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={{ ...drawTransition, delay: 0.15 }}
          />
          <motion.path
            d="M12 13 C15 11 18 11 20 13 M29 36 C32 34 35 34 37 36"
            stroke="#C5A46D"
            strokeWidth="1.5"
            strokeLinecap="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={{ ...drawTransition, delay: 0.3 }}
          />
        </svg>
      );

    case "interiors":
      return (
        <svg ref={ref} viewBox="0 0 48 48" fill="none" className="h-11 w-11">
          <circle cx="24" cy="24" r="21" fill="#FAF9F4" stroke="#A8C3A0" strokeWidth="1.2" />
          <motion.path
            d="M16 26 H32 L30 37 H18 L16 26 Z"
            fill="rgba(197,164,109,0.22)"
            stroke="#164B35"
            strokeWidth="1.6"
            strokeLinejoin="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={drawTransition}
          />
          <motion.path
            d="M24 26 V13 M24 22 C18 20 15 16 17 12 C21 12 24 16 24 22 M24 20 C30 18 33 14 31 10 C27 10 24 14 24 20"
            stroke="#245C42"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={{ ...drawTransition, delay: 0.2 }}
          />
          <path d="M18 30 H30" stroke="#C5A46D" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case "calming":
      return (
        <svg ref={ref} viewBox="0 0 48 48" fill="none" className="h-11 w-11">
          <circle cx="24" cy="24" r="21" fill="#FAF9F4" stroke="#A8C3A0" strokeWidth="1.2" />
          <motion.circle
            cx="24"
            cy="24"
            r="13"
            stroke="#C5A46D"
            strokeWidth="1.35"
            strokeDasharray="3 3"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={drawTransition}
          />
          <motion.path
            d="M24 33 C17 28 17 19 24 13 C31 19 31 28 24 33 Z"
            fill="rgba(168,195,160,0.34)"
            stroke="#164B35"
            strokeWidth="1.6"
            strokeLinejoin="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={{ ...drawTransition, delay: 0.15 }}
          />
          <path d="M24 33 V16" stroke="#164B35" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );

    case "care":
      return (
        <svg ref={ref} viewBox="0 0 48 48" fill="none" className="h-11 w-11">
          <circle cx="24" cy="24" r="21" fill="#FAF9F4" stroke="#A8C3A0" strokeWidth="1.2" />
          <motion.path
            d="M24 12 C24 12 16 21 16 27 C16 31.4 19.6 35 24 35 C28.4 35 32 31.4 32 27 C32 21 24 12 24 12 Z"
            fill="rgba(168,195,160,0.32)"
            stroke="#164B35"
            strokeWidth="1.6"
            strokeLinejoin="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={drawTransition}
          />
          <motion.path
            d="M21 27 C21 29 22.5 30.5 24.5 30.5"
            stroke="#C5A46D"
            strokeWidth="1.6"
            strokeLinecap="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={{ ...drawTransition, delay: 0.25 }}
          />
        </svg>
      );
  }
};

/* -------------------------------------------------------------------------- */
/* Custom Animated Plant Care Need SVG Icons                                  */
/* -------------------------------------------------------------------------- */

export const PlantCareNeedIcon: React.FC<{
  iconKey: "sunlight" | "watering" | "placement" | "difficulty" | "pet";
}> = ({ iconKey }) => {
  const ref = useRef<SVGSVGElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-20px" });
  const prefersReducedMotion = useReducedMotion();

  const draw = { duration: prefersReducedMotion ? 0 : 0.9, ease: ORGANIC_EASE };

  switch (iconKey) {
    case "sunlight":
      return (
        <svg ref={ref} viewBox="0 0 44 44" fill="none" className="h-10 w-10">
          <motion.circle
            cx="22"
            cy="22"
            r="7"
            fill="rgba(197,164,109,0.28)"
            stroke="#C5A46D"
            strokeWidth="1.7"
            initial={prefersReducedMotion ? false : { scale: 0.8, opacity: 0 }}
            animate={isInView ? { scale: 1, opacity: 1 } : undefined}
            transition={draw}
          />
          <motion.path
            d="M22 7V11 M22 33V37 M7 22H11 M33 22H37 M11.4 11.4L14.2 14.2 M29.8 29.8L32.6 32.6 M32.6 11.4L29.8 14.2 M14.2 29.8L11.4 32.6"
            stroke="#164B35"
            strokeWidth="1.6"
            strokeLinecap="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={draw}
          />
        </svg>
      );

    case "watering":
      return (
        <svg ref={ref} viewBox="0 0 44 44" fill="none" className="h-10 w-10">
          <motion.path
            d="M22 9 C22 9 13 19.5 13 26 C13 31 17 35 22 35 C27 35 31 31 31 26 C31 19.5 22 9 22 9 Z"
            fill="rgba(168,195,160,0.34)"
            stroke="#164B35"
            strokeWidth="1.7"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={draw}
          />
          <path
            d="M18.5 26.5 C18.5 28.8 20.3 30.5 22.5 30.5"
            stroke="#C5A46D"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case "placement":
      return (
        <svg ref={ref} viewBox="0 0 44 44" fill="none" className="h-10 w-10">
          <motion.path
            d="M9 21 L22 10 L35 21 V34 H9 V21 Z"
            fill="rgba(168,195,160,0.18)"
            stroke="#164B35"
            strokeWidth="1.65"
            strokeLinejoin="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={draw}
          />
          <motion.path
            d="M22 31 V22 M22 25 C18.5 24 17 21 19 18.5 C21 19 22 21.5 22 25 M22 24 C25.5 23 27 20 25 17.5 C23 18 22 20.5 22 24"
            stroke="#245C42"
            strokeWidth="1.6"
            strokeLinecap="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={{ ...draw, delay: 0.2 }}
          />
        </svg>
      );

    case "difficulty":
      return (
        <svg ref={ref} viewBox="0 0 44 44" fill="none" className="h-10 w-10">
          <motion.path
            d="M12 31 H32 M15 27 V21 M22 27 V16 M29 27 V12"
            stroke="#164B35"
            strokeWidth="2"
            strokeLinecap="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={draw}
          />
          <circle cx="29" cy="12" r="2.5" fill="#C5A46D" />
        </svg>
      );

    case "pet":
      return (
        <svg ref={ref} viewBox="0 0 44 44" fill="none" className="h-10 w-10">
          <motion.path
            d="M22 34 C16 34 13 30.2 14.5 26 C15.8 22.6 19 21 22 21 C25 21 28.2 22.6 29.5 26 C31 30.2 28 34 22 34 Z"
            fill="rgba(168,195,160,0.34)"
            stroke="#164B35"
            strokeWidth="1.6"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : undefined}
            transition={draw}
          />
          <circle cx="14.5" cy="17.5" r="2.3" fill="#C5A46D" />
          <circle cx="19.5" cy="13.8" r="2.3" fill="#164B35" />
          <circle cx="24.5" cy="13.8" r="2.3" fill="#164B35" />
          <circle cx="29.5" cy="17.5" r="2.3" fill="#C5A46D" />
        </svg>
      );
  }
};
