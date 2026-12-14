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
  const featuredPlants = plants.slice(0, 6);

  return (
    <div className="relative overflow-hidden bg-[#FAF9F4] text-[#164B35]">
      {/* =================================================================== */}
      {/* 1. BOTANICAL HERO — GLASSMORPHIC SPHERE & LOTTIE GROWTH EXPERIENCE  */}
      {/* =================================================================== */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#FAF9F4] via-[#f2f6f0] to-[#FAF9F4] border-y border-[#A8C3A0]/30">
        {/* Soft botanical radial light washes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[440px] w-[440px] rounded-full bg-[#A8C3A0]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -left-24 h-[360px] w-[360px] rounded-full bg-[#164B35]/8 blur-3xl"
        />

        <FloatingBotanicalLeaves variant="light" density="rich" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-10">
            {/* Editorial Copy Column */}
            <BotanicalSectionReveal className="lg:col-span-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/45 bg-white/80 px-4 py-1.5 backdrop-blur-md shadow-sm">
                <Leaf className="h-3.5 w-3.5 text-[#164B35]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#164B35]">
                  New Botanical Collection
                </span>
              </div>

              <h2
                className="mt-6 text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-serif font-semibold tracking-tight text-[#164B35] leading-[1.08]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Bring Nature Into{" "}
                <span className="italic font-normal text-[#245C42]">
                  Your Space
                </span>
              </h2>

              <p className="mt-5 max-w-xl mx-auto lg:mx-0 text-base sm:text-lg leading-relaxed text-[#245C42]/85">
                Discover our curated collection of beautiful indoor plants,
                thoughtfully selected to bring freshness, elegance and life into
                every corner.
              </p>

              {/* Editorial Highlights */}
              <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs sm:text-sm font-medium text-[#164B35]/80">
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />
                  Sculptural Ceramic Planters
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />
                  Nursery-Fresh Foliage
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />
                  Hyderabad Delivery
                </span>
              </div>

              {/* Dual Luxury CTAs */}
              <div className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <Link
                  to="/plants"
                  className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-[#164B35] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#FAF9F4] shadow-[0_14px_30px_-8px_rgba(22,75,53,0.42)] transition-all duration-300 hover:bg-[#245C42] hover:-translate-y-0.5"
                >
                  <span>Explore Plants</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>

                <Link
                  to="/plants"
                  className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#164B35]/25 bg-white/75 px-7 py-3.5 text-sm font-semibold tracking-wide text-[#164B35] backdrop-blur-md transition-all duration-300 hover:border-[#C5A46D] hover:bg-white hover:-translate-y-0.5"
                >
                  <Sparkles className="h-4 w-4 text-[#C5A46D]" />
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
      {/* 2. FEATURED PLANTS — REAL LIVE CATALOG PRODUCTS                     */}
      {/* =================================================================== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <BotanicalSectionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C5A46D]">
              Curated Living Pieces
            </p>
            <h3
              className="mt-2 text-2xl sm:text-3xl md:text-4xl font-serif font-semibold text-[#164B35]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Featured Indoor Plants
            </h3>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#245C42]/80">
              Hand-potted botanical favourites crafted for effortless indoor living
              and meaningful gifting.
            </p>
          </div>

          <Link
            to="/plants"
            className="group inline-flex items-center gap-2 self-start md:self-auto text-sm font-semibold text-[#164B35] border-b border-[#C5A46D] pb-1 transition-colors hover:text-[#245C42]"
          >
            <span>View Full Collection</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </BotanicalSectionReveal>

        {loading ? (
          <BotanicalLeafLoader label="Preparing our fresh botanical collection..." />
        ) : featuredPlants.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {featuredPlants.map((plant, idx) => (
              <BotanicalSectionReveal
                key={String(plant._id || plant.id || idx)}
                delay={Math.min(idx * 0.06, 0.3)}
                yOffset={20}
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
          <div className="rounded-3xl border border-[#A8C3A0]/35 bg-white/85 px-6 py-12 text-center shadow-sm">
            <Leaf className="mx-auto h-8 w-8 text-[#245C42]" />
            <p className="mt-3 text-base font-medium text-[#164B35]">
              Our fresh nursery plants are ready in the dedicated botanical shop.
            </p>
            <Link
              to="/plants"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#164B35] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#245C42]"
            >
              <span>Browse Plants Collection</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* 3. SHOP BY PLANT CATEGORY — 6 EDITORIAL VISUAL CARDS                */}
      {/* =================================================================== */}
      <div className="bg-white/80 border-y border-[#A8C3A0]/25 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BotanicalSectionReveal className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C5A46D]">
              Botanical Edit
            </p>
            <h3
              className="mt-2 text-2xl sm:text-3xl md:text-4xl font-serif font-semibold text-[#164B35]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Shop by Plant Category
            </h3>
            <p className="mt-2.5 text-sm sm:text-base text-[#245C42]/80">
              Explore greenery curated by light, care level, and interior style.
            </p>
          </BotanicalSectionReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {PLANT_VISUAL_CATEGORIES.map((cat, idx) => (
              <BotanicalSectionReveal
                key={cat.id}
                delay={Math.min(idx * 0.06, 0.3)}
                yOffset={22}
              >
                <Link
                  to={`/plants?category=${cat.querySlug}`}
                  className="group relative block overflow-hidden rounded-2xl border border-[#A8C3A0]/30 bg-[#FAF9F4] shadow-[0_10px_28px_-14px_rgba(22,75,53,0.18)] transition-all duration-500 hover:-translate-y-1 hover:border-[#C5A46D]/75 hover:shadow-[0_22px_45px_-16px_rgba(22,75,53,0.28)]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#eef3ec]">
                    <img
                      src={cat.image}
                      alt={cat.alt}
                      width={900}
                      height={675}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#164B35]/85 via-[#164B35]/20 to-transparent transition-opacity duration-300 group-hover:from-[#164B35]/90" />

                    {/* Top Glass Pill Badge */}
                    <span className="absolute left-3.5 top-3.5 rounded-full border border-white/40 bg-white/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#164B35] backdrop-blur-md">
                      {cat.badge}
                    </span>

                    {/* Bottom Editorial Content */}
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <h4
                            className="text-lg sm:text-xl font-serif font-semibold tracking-tight text-white"
                            style={{
                              fontFamily: "'Playfair Display', Georgia, serif",
                            }}
                          >
                            {cat.title}
                          </h4>
                          <p className="mt-1 text-xs sm:text-sm text-white/85 line-clamp-2">
                            {cat.subtitle}
                          </p>
                        </div>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/15 backdrop-blur-md transition-all duration-300 group-hover:bg-[#C5A46D] group-hover:border-[#C5A46D] group-hover:text-[#164B35]">
                          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </BotanicalSectionReveal>
            ))}
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 4. BOTANICAL BENEFITS — 4-COLUMN CUSTOM ANIMATED SVG STRIP          */}
      {/* =================================================================== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <BotanicalSectionReveal className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C5A46D]">
            Living Luxury
          </p>
          <h3
            className="mt-2 text-2xl sm:text-3xl md:text-4xl font-serif font-semibold text-[#164B35]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Designed for Serene Everyday Living
          </h3>
        </BotanicalSectionReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {BOTANICAL_BENEFITS.map((benefit, idx) => (
            <BotanicalSectionReveal
              key={benefit.id}
              delay={idx * 0.08}
              yOffset={20}
            >
              <div className="group h-full rounded-2xl border border-[#A8C3A0]/35 bg-white p-6 shadow-[0_8px_24px_-14px_rgba(22,75,53,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C5A46D]/65">
                <div className="flex items-center justify-between">
                  <BotanicalBenefitIcon iconKey={benefit.iconKey} />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
                    {benefit.metric}
                  </span>
                </div>
                <h4
                  className="mt-5 text-lg font-serif font-semibold text-[#164B35]"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  {benefit.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#245C42]/80">
                  {benefit.description}
                </p>
              </div>
            </BotanicalSectionReveal>
          ))}
        </div>
      </div>

      {/* =================================================================== */}
      {/* 5. FINAL EDITORIAL CTA — DEEP BOTANICAL GREEN BACKDROP              */}
      {/* =================================================================== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <BotanicalSectionReveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#164B35] via-[#1d543c] to-[#245C42] px-6 py-14 sm:px-12 sm:py-16 text-center text-[#FAF9F4] shadow-[0_24px_60px_-20px_rgba(22,75,53,0.5)]">
            <FloatingBotanicalLeaves variant="dark" density="subtle" />

            {/* Subtle muted-gold inner hairline frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[1.6rem] border border-[#C5A46D]/30"
            />

            <div className="relative z-10 mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#A8C3A0]/35 bg-white/10 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A8C3A0] backdrop-blur-sm">
                Spring Blossoms Botanical Atelier
              </span>

              <h3
                className="mt-5 text-3xl sm:text-4xl md:text-[42px] font-serif font-semibold tracking-tight text-white leading-tight"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Your Space Deserves a Little Green.
              </h3>

              <p className="mt-4 text-sm sm:text-base text-[#FAF9F4]/85 leading-relaxed">
                From sculptural low-light ZZ plants and air-purifying snake
                plants to collectible Ficus bonsai—delivered fresh in ceramic
                planters across Hyderabad.
              </p>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="mt-8 inline-block"
              >
                <Link
                  to="/plants"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#FAF9F4] px-8 py-3.5 text-sm font-semibold tracking-wide text-[#164B35] shadow-lg transition-all duration-300 hover:bg-[#C5A46D] hover:text-[#164B35]"
                >
                  <span>Explore Our Plants</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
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
