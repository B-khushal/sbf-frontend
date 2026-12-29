import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Leaf } from "lucide-react";
import { usePlantsCatalog } from "@/hooks/usePlantsCatalog";
import {
  CAROUSEL_CARD_WIDTH_CLASS,
  HorizontalCarouselTrack,
  SECTION_CONTAINER_CLASS,
  useHorizontalCarousel,
} from "@/components/HorizontalProductCarousel";
import {
  EditorialProductCard,
  EditorialProductCardSkeleton,
} from "@/components/EditorialProductCard";

interface HomePlantsSectionProps {
  onAddToCart?: (item: Record<string, unknown>, quantity?: number) => unknown;
}

export const HomePlantsSection: React.FC<HomePlantsSectionProps> = ({
  onAddToCart,
}) => {
  const { plants, loading } = usePlantsCatalog();
  const visiblePlants = plants.slice(0, 12);

  const {
    trackRef,
    canScrollPrev,
    canScrollNext,
    isDragging,
    scrollBy,
    trackProps,
  } = useHorizontalCarousel([visiblePlants.length, loading]);

  if (!loading && visiblePlants.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="home-plants-heading"
      className="relative w-full overflow-x-clip py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-[#F6F9F5] via-[#FBFDFB] to-white border-b border-[#E5ECE3]/80"
    >
      <div className={SECTION_CONTAINER_CLASS}>
        {/* Minimal Editorial Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-7 sm:mb-9">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#245C42]">
              <Leaf className="h-3.5 w-3.5 text-[#245C42]" aria-hidden="true" />
              <span>INDOOR PLANTS &amp; PLANTERS</span>
            </div>

            <h2
              id="home-plants-heading"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              className="mt-2 text-[26px] sm:text-[32px] lg:text-[36px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#1E1B18]"
            >
              Indoor Plants in Hyderabad
            </h2>

            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#645C54]">
              Hand-picked ZZ plants, snake plants, bonsai &amp; succulents in ceramic planters with same-day delivery near you across Hyderabad &amp; Secunderabad.
            </p>
          </div>

          <div className="hidden md:flex items-center shrink-0">
            <Link
              to="/plants"
              className="inline-flex items-center gap-2 rounded-full border border-[#D8E3D5] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#164B35] transition-colors duration-200 hover:border-[#164B35] hover:bg-[#164B35] hover:text-white"
            >
              <span>Explore Plants</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Horizontal Carousel */}
        {loading ? (
          <div
            className="flex flex-nowrap gap-3.5 sm:gap-5 overflow-x-hidden py-1"
            aria-busy="true"
            aria-label="Loading curated indoor plants"
          >
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={`plant-skel-${idx}`} className={CAROUSEL_CARD_WIDTH_CLASS}>
                <EditorialProductCardSkeleton />
              </div>
            ))}
          </div>
        ) : (
          <HorizontalCarouselTrack
            trackRef={trackRef}
            isDragging={isDragging}
            trackProps={trackProps}
            ariaLabel="Curated indoor plants carousel"
            canScrollPrev={canScrollPrev}
            canScrollNext={canScrollNext}
            onScrollPrev={() => scrollBy(-1)}
            onScrollNext={() => scrollBy(1)}
            prevLabel="Scroll previous plants"
            nextLabel="Scroll next plants"
          >
            {visiblePlants.map((plant, idx) => (
              <div
                key={String(plant._id || plant.id || idx)}
                className={CAROUSEL_CARD_WIDTH_CLASS}
              >
                <EditorialProductCard
                  product={plant}
                  index={idx}
                  contextLabel="Indoor Plants"
                  onAddToCart={onAddToCart}
                />
              </div>
            ))}
          </HorizontalCarouselTrack>
        )}

        {/* Mobile CTA */}
        <div className="mt-7 flex justify-center md:hidden">
          <Link
            to="/plants"
            className="inline-flex items-center gap-2 rounded-full border border-[#D8E3D5] bg-white px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#164B35] transition-colors hover:border-[#164B35] hover:bg-[#164B35] hover:text-white"
          >
            <span>Explore All Plants</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomePlantsSection;
