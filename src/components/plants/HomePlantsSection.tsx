import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Leaf, Sparkles } from "lucide-react";
import { EditorialProductCard } from "@/components/EditorialProductCard";
import {
  BOTANICAL_BENEFITS,
  PLANT_VISUAL_CATEGORIES,
} from "@/data/plantsCollectionData";
import { usePlantsCatalog } from "@/hooks/usePlantsCatalog";
import {
  BotanicalBenefitIcon,
  BotanicalLeafLoader,
  BotanicalSectionReveal,
  FloatingBotanicalLeaves,
  GlassBotanicalSphereHero,
} from "./BotanicalAnimations";

interface HomePlantsSectionProps {
  onAddToCart?: (item: Record<string, unknown>, quantity?: number) => unknown;
}

export const HomePlantsSection: React.FC<HomePlantsSectionProps> = ({
  onAddToCart,
}) => {
  const { plants, loading } = usePlantsCatalog();
  const featuredPlants = plants.slice(0, 4);

  return (
    <div className="relative overflow-hidden bg-[#FAF9F4] text-[#164B35]">
      {/* =================================================================== */}
      {/* 1. COMPACT BOTANICAL HERO — GLASS SPHERE & LOTTIE GROWTH            */}
      {/* =================================================================== */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#FAF9F4] via-[#f2f6f0] to-[#FAF9F4] border-y border-[#A8C3A0]/30">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-0 h-[300px] w-[300px] rounded-full bg-[#A8C3A0]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -left-20 h-[260px] w-[260px] rounded-full bg-[#164B35]/8 blur-3xl"
        />

        <FloatingBotanicalLeaves variant="light" density="subtle" />

        <div className="relative z-10 mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8">
            {/* Editorial Copy Column */}
            <BotanicalSectionReveal className="lg:col-span-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A46D]/45 bg-white/80 px-3 py-1 backdrop-blur-md shadow-sm">
                <Leaf className="h-3 w-3 text-[#164B35]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#164B35]">
                  New Botanical Collection
                </span>
              </div>

              <h2
                className="mt-3 sm:mt-4 text-2xl sm:text-4xl lg:text-[44px] font-serif font-semibold tracking-tight text-[#164B35] leading-[1.1]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Bring Nature Into{" "}
                <span className="italic font-normal text-[#245C42]">
                  Your Space
                </span>
              </h2>

              <p className="mt-2.5 sm:mt-3.5 max-w-lg mx-auto lg:mx-0 text-xs sm:text-base leading-relaxed text-[#245C42]/85">
                Discover our curated collection of beautiful indoor plants,
                thoughtfully selected to bring freshness, elegance and life into
                every corner.
              </p>

              {/* Compact Editorial Highlights */}
              <div className="mt-3.5 sm:mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1.5 text-[11px] sm:text-xs font-medium text-[#164B35]/80">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />
                  Ceramic Planters
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />
                  Nursery-Fresh Foliage
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />
                  Hyderabad Delivery
                </span>
              </div>

              {/* Compact Side-by-Side CTAs */}
              <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                <Link
                  to="/plants"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#164B35] px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold tracking-wide text-[#FAF9F4] shadow-[0_10px_24px_-8px_rgba(22,75,53,0.4)] transition-all duration-300 hover:bg-[#245C42] hover:-translate-y-0.5"
                >
                  <span>Explore Plants</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>

                <Link
                  to="/plants"
                  className="group inline-flex items-center justify-center gap-1.5 rounded-full border border-[#164B35]/25 bg-white/80 px-4 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold tracking-wide text-[#164B35] backdrop-blur-md transition-all duration-300 hover:border-[#C5A46D] hover:bg-white hover:-translate-y-0.5"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" />
                  <span>Discover Your Green Space</span>
                </Link>
              </div>
            </BotanicalSectionReveal>

            {/* Glassmorphic Botanical Sphere + Lottie Growth Animation */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <GlassBotanicalSphereHero plantCount={plants.length} />
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. SHOP BY PLANT CATEGORY — 4 SIDE-BY-SIDE ON MOBILE, 6 ON DESKTOP  */}
      {/* =================================================================== */}
      <div className="bg-white/85 border-b border-[#A8C3A0]/25 py-7 sm:py-11">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <BotanicalSectionReveal className="flex items-end justify-between gap-3 mb-4 sm:mb-7">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
                Botanical Edit
              </p>
              <h3
                className="mt-1 text-lg sm:text-2xl md:text-3xl font-serif font-semibold text-[#164B35]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Shop by Plant Category
              </h3>
            </div>
            <Link
              to="/plants"
              className="group inline-flex shrink-0 items-center gap-1 text-xs sm:text-sm font-semibold text-[#164B35] border-b border-[#C5A46D] pb-0.5 transition-colors hover:text-[#245C42]"
            >
              <span>All Plants</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </BotanicalSectionReveal>

          {/* 4 side-by-side on mobile, 3 per row on sm/md, all 6 in one row on lg */}
          <div className="grid grid-cols-4 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3.5">
            {PLANT_VISUAL_CATEGORIES.map((cat, idx) => (
              <BotanicalSectionReveal
                key={cat.id}
                delay={Math.min(idx * 0.04, 0.2)}
                yOffset={14}
              >
                <Link
                  to={`/plants?category=${cat.querySlug}`}
                  className="group block overflow-hidden rounded-xl sm:rounded-2xl border border-[#A8C3A0]/35 bg-[#FAF9F4] shadow-[0_4px_14px_-8px_rgba(22,75,53,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C5A46D]/80 hover:shadow-md"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-[#eef3ec]">
                    <img
                      src={cat.image}
                      alt={cat.alt}
                      width={900}
                      height={675}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-[#164B35]/75 via-[#164B35]/10 to-transparent" />
                    <span className="hidden lg:inline-block absolute left-2 top-2 rounded-full border border-white/40 bg-white/80 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#164B35] backdrop-blur-sm">
                      {cat.badge}
                    </span>
                    <div className="hidden sm:flex absolute inset-x-0 bottom-0 p-2.5 items-end justify-between gap-1.5 text-white">
                      <h4
                        className="text-xs md:text-sm font-serif font-semibold leading-tight text-white"
                        style={{
                          fontFamily: "'Playfair Display', Georgia, serif",
                        }}
                      >
                        {cat.title}
                      </h4>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/15 backdrop-blur-sm transition-colors group-hover:bg-[#C5A46D] group-hover:border-[#C5A46D] group-hover:text-[#164B35]">
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>

                  {/* Crisp compact title below thumbnail on mobile for 4-across clarity */}
                  <div className="sm:hidden px-1 py-1.5 text-center bg-white">
                    <h4 className="text-[10px] font-semibold leading-[1.2] text-[#164B35] line-clamp-2 min-h-[24px] flex items-center justify-center">
                      {cat.title.replace(" Plants", "")}
                    </h4>
                  </div>
                </Link>
              </BotanicalSectionReveal>
            ))}
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. FEATURED PLANTS — REAL LIVE CATALOG PRODUCTS (COMPACT GRID)      */}
      {/* =================================================================== */}
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 py-8 sm:py-12">
        <BotanicalSectionReveal className="flex items-end justify-between gap-3 mb-5 sm:mb-7">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
              Curated Living Pieces
            </p>
            <h3
              className="mt-1 text-lg sm:text-2xl md:text-3xl font-serif font-semibold text-[#164B35]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Featured Indoor Plants
            </h3>
          </div>

          <Link
            to="/plants"
            className="group inline-flex shrink-0 items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#164B35] border-b border-[#C5A46D] pb-0.5 transition-colors hover:text-[#245C42]"
          >
            <span>View Full Collection</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </BotanicalSectionReveal>

        {loading ? (
          <BotanicalLeafLoader
            compact
            label="Preparing our fresh botanical collection..."
          />
        ) : featuredPlants.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {featuredPlants.map((plant, idx) => (
              <BotanicalSectionReveal
                key={String(plant._id || plant.id || idx)}
                delay={Math.min(idx * 0.05, 0.2)}
                yOffset={16}
              >
                <EditorialProductCard
                  product={plant}
                  index={idx}
                  contextLabel="Plants Collection"
                  onAddToCart={onAddToCart}
                  className="border-[#A8C3A0]/35 hover:border-[#C5A46D]/70"
                />
              </BotanicalSectionReveal>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#A8C3A0]/35 bg-white/85 px-5 py-8 text-center shadow-sm">
            <Leaf className="mx-auto h-7 w-7 text-[#245C42]" />
            <p className="mt-2.5 text-sm font-medium text-[#164B35]">
              Our fresh nursery plants are ready in the dedicated botanical shop.
            </p>
            <Link
              to="/plants"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#164B35] px-5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#245C42]"
            >
              <span>Browse Plants Collection</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* 4. COMPACT BOTANICAL BENEFITS — 2x2 ON MOBILE, 4-ACROSS ON DESKTOP  */}
      {/* =================================================================== */}
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 pb-8 sm:pb-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {BOTANICAL_BENEFITS.map((benefit, idx) => (
            <BotanicalSectionReveal
              key={benefit.id}
              delay={idx * 0.05}
              yOffset={14}
            >
              <div className="group h-full rounded-xl sm:rounded-2xl border border-[#A8C3A0]/35 bg-white p-3.5 sm:p-5 shadow-[0_6px_18px_-12px_rgba(22,75,53,0.14)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C5A46D]/65">
                <div className="flex items-center justify-between gap-2">
                  <div className="scale-90 sm:scale-100 origin-left">
                    <BotanicalBenefitIcon iconKey={benefit.iconKey} />
                  </div>
                  <span className="hidden sm:inline text-[9px] font-semibold uppercase tracking-[0.14em] text-[#C5A46D]">
                    {benefit.metric}
                  </span>
                </div>
                <h4
                  className="mt-2.5 sm:mt-3.5 text-xs sm:text-base font-serif font-semibold text-[#164B35] leading-snug"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  {benefit.title}
                </h4>
                <p className="mt-1 text-[11px] sm:text-xs leading-relaxed text-[#245C42]/80 line-clamp-3">
                  {benefit.description}
                </p>
              </div>
            </BotanicalSectionReveal>
          ))}
        </div>
      </div>

      {/* =================================================================== */}
      {/* 5. COMPACT FINAL EDITORIAL CTA                                      */}
      {/* =================================================================== */}
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 pb-8 sm:pb-12">
        <BotanicalSectionReveal>
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#164B35] via-[#1d543c] to-[#245C42] px-5 py-8 sm:px-10 sm:py-10 text-center text-[#FAF9F4] shadow-[0_18px_44px_-18px_rgba(22,75,53,0.5)]">
            <FloatingBotanicalLeaves variant="dark" density="subtle" />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 sm:inset-3 rounded-xl sm:rounded-2xl border border-[#C5A46D]/30"
            />

            <div className="relative z-10 mx-auto max-w-xl">
              <h3
                className="text-xl sm:text-3xl font-serif font-semibold tracking-tight text-white leading-tight"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Your Space Deserves a Little Green.
              </h3>

              <p className="mt-2 text-xs sm:text-sm text-[#FAF9F4]/85 leading-relaxed">
                Sculptural indoor plants, succulents &amp; bonsai in designer
                ceramic planters—delivered fresh across Hyderabad.
              </p>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="mt-5 inline-block"
              >
                <Link
                  to="/plants"
                  className="group inline-flex items-center gap-2 rounded-full bg-[#FAF9F4] px-6 py-2.5 text-xs sm:text-sm font-semibold tracking-wide text-[#164B35] shadow-md transition-all duration-300 hover:bg-[#C5A46D] hover:text-[#164B35]"
                >
                  <span>Explore Our Plants</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
              </motion.div>
            </div>
          </div>
        </BotanicalSectionReveal>
      </div>
    </div>
  );
};

export default HomePlantsSection;
