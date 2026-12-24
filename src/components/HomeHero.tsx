import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useSettings } from '../contexts/SettingsContext';
import { useSeasonalCampaign } from '@/contexts/SeasonalCampaignContext';
import { getImageUrl, getResponsiveImageSrcSet } from '@/config';

const HomeHero = () => {
  const { heroSlides, promoBanners, loading } = useSettings();
  const { activeCampaigns } = useSeasonalCampaign();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mountSecondarySlides, setMountSecondarySlides] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState<boolean[]>([]);
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const navigate = useNavigate();

  // Active seasonal festivals (excluding Valentine which has its own system)
  const homepageFestivals = useMemo(() => {
    return (activeCampaigns || []).filter(
      (c) => (c.enabled || c.isActive) && (c.navigation?.showInHomepage !== false) && c.slug !== 'valentine' && c.slug !== 'valentines-week'
    );
  }, [activeCampaigns]);

  // When there is exactly 1 festival active, showcase it alongside the hero slides
  const singleFestival = homepageFestivals.length === 1 ? homepageFestivals[0] : null;

  const singleFestivalDetails = useMemo(() => {
    if (!singleFestival) return null;

    const heroBanner = singleFestival.banners?.find(
      (b: any) => b.enabled && (b.position === 'hero' || b.position === 'carousel')
    );
    const bannerImage = singleFestival.general?.cardImage
      ? getImageUrl(singleFestival.general.cardImage)
      : heroBanner?.image 
        ? getImageUrl(heroBanner.image)
        : "https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=1200&auto=format&fit=crop";

    const primaryColor = singleFestival.theme?.primaryColor || '#E91E63';
    const secondaryColor = singleFestival.theme?.secondaryColor || '#FF6090';
    const tagText = singleFestival.general?.cardTagText || "Limited Campaign";

    const rawTitle = (singleFestival.name || 'Festival').trim();
    const titleText = singleFestival.general?.cardTitleText?.trim()
      ? singleFestival.general.cardTitleText.trim()
      : (rawTitle.toLowerCase().includes('celebration') || rawTitle.toLowerCase().includes('special')
        ? rawTitle
        : `${rawTitle} Special`);

    const descriptionText = singleFestival.general?.cardDescriptionText || 
      singleFestival.seo?.metaDescription || 
      `Order our premium collection of flowers and gifts customized specifically for ${rawTitle}.`;

    const buttonText = singleFestival.general?.cardButtonText || "Shop Now";

    return {
      slug: singleFestival.slug,
      bannerImage,
      primaryColor,
      secondaryColor,
      tagText,
      titleText,
      descriptionText,
      buttonText
    };
  }, [singleFestival]);

  const enabledPromoBanners = useMemo(() => {
    return (promoBanners || [])
      .filter(banner => banner.enabled)
      .sort((a, b) => a.order - b.order);
  }, [promoBanners]);

  const hasSideContent = Boolean(singleFestivalDetails) || enabledPromoBanners.length > 0;

  // Handle window resizing
  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = screenWidth < 640;

  // Filter and sort slides based on enablement and schedule parameters
  const enabledSlides = useMemo(() => {
    const now = new Date();
    return (heroSlides || [])
      .filter(slide => {
        if (!slide.enabled) return false;
        if (slide.schedulePublishStart) {
          const start = new Date(slide.schedulePublishStart);
          if (now < start) return false;
        }
        if (slide.schedulePublishEnd) {
          const end = new Date(slide.schedulePublishEnd);
          if (now > end) return false;
        }
        return true;
      })
      .sort((a, b) => a.order - b.order);
  }, [heroSlides]);

  const totalSlides = enabledSlides.length;

  useEffect(() => {
    if (enabledSlides.length > 0) {
      setImagesLoaded(new Array(enabledSlides.length).fill(false));
    }
  }, [enabledSlides]);

  const goToNextSlide = useCallback(() => {
    if (!isTransitioning && totalSlides > 0) {
      setIsTransitioning(true);
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }
  }, [isTransitioning, totalSlides]);

  const goToPrevSlide = useCallback(() => {
    if (!isTransitioning && totalSlides > 0) {
      setIsTransitioning(true);
      setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
    }
  }, [isTransitioning, totalSlides]);

  const handleImageLoad = useCallback((index: number) => {
    setImagesLoaded(prev => {
      const newLoaded = [...prev];
      if (newLoaded.length > index) {
        newLoaded[index] = true;
      }
      return newLoaded;
    });
  }, []);

  const handleImageError = useCallback((e: React.SyntheticEvent<HTMLImageElement>, index: number) => {
    const target = e.target as HTMLImageElement;
    target.src = 'https://placehold.co/800x400?text=Image+Not+Found';
    handleImageLoad(index);
  }, [handleImageLoad]);

  useEffect(() => {
    if (totalSlides > 0) {
      const timer = setTimeout(() => {
        setIsTransitioning(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentSlide, totalSlides]);

  // Defer downloading off-screen slides 1+ until well after initial LCP settles
  useEffect(() => {
    if (totalSlides <= 1) return;
    const t = setTimeout(() => setMountSecondarySlides(true), 5500);
    return () => clearTimeout(t);
  }, [totalSlides]);

  // Auto slide interval (8.5s so Slide 0 stays visibly painted through initial load)
  useEffect(() => {
    if (totalSlides > 1) {
      const interval = setInterval(goToNextSlide, 8500);
      return () => clearInterval(interval);
    }
  }, [goToNextSlide, totalSlides]);

  if (loading && enabledSlides.length === 0 && !hasSideContent) {
    return (
      <div className="relative overflow-hidden bg-gray-200 shadow-sm animate-pulse mx-3 sm:mx-4 md:mx-6 lg:mx-8 rounded-2xl sm:rounded-3xl h-[140px] sm:h-[320px] lg:h-[450px]">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-gray-400 text-sm font-semibold">Loading slideshow...</div>
        </div>
      </div>
    );
  }

  if (enabledSlides.length === 0 && !hasSideContent) {
    return (
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 to-secondary/10 shadow-sm mx-3 sm:mx-4 md:mx-6 lg:mx-8 rounded-2xl sm:rounded-3xl h-[140px] sm:h-[320px] lg:h-[450px]">
        <div className="absolute inset-0 flex items-center justify-center text-center text-gray-600 px-6">
          <div>
            <h2 className="text-lg sm:text-2xl font-bold mb-2">Premium Flower Delivery in Hyderabad</h2>
            <p className="mb-4 text-xs sm:text-sm text-gray-500">Send handcrafted bouquets online with Spring Blossoms Florist.</p>
            <Button onClick={() => navigate('/shop')} className="bg-[#9D174D] hover:bg-[#831843] text-white font-semibold rounded-xl">
              Explore Our Collection
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-3 sm:mx-4 md:mx-6 lg:mx-8 my-2 sm:my-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        
        {/* Main featured banner slider */}
        <div className={cn(
          hasSideContent ? "lg:col-span-2" : "lg:col-span-3",
          "relative overflow-hidden bg-gray-900 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-100",
          // Mobile: compact rounded card | Desktop: tall rounded card
          "h-[140px] xs:h-[160px] sm:h-[300px] md:h-[380px] lg:h-[450px]",
          "rounded-2xl sm:rounded-[28px]"
        )}>
          {enabledSlides.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-center text-white px-6 bg-gradient-to-br from-pink-600 via-rose-600 to-primary">
              <div>
                <h2 className="text-base sm:text-3xl font-extrabold mb-1.5 sm:mb-2">Premium Flower Delivery in Hyderabad</h2>
                <p className="mb-3 sm:mb-4 text-xs sm:text-sm text-white/90">Send handcrafted bouquets online with Spring Blossoms Florist.</p>
                <Button onClick={() => navigate('/shop')} className="bg-white text-gray-900 hover:bg-white/90 font-bold rounded-xl shadow-md text-xs sm:text-sm">
                  Explore Our Collection
                </Button>
              </div>
            </div>
          ) : (
            enabledSlides.map((slide, index) => {
            const rawSlideImage = isMobile && slide.mobileImage ? slide.mobileImage : slide.image;
            const slideImage = getImageUrl(rawSlideImage, isMobile ? { width: 720, quality: 'auto:eco' } : { width: 1200 });
            const slideSrcSet = getResponsiveImageSrcSet(
              rawSlideImage,
              isMobile ? [360, 540, 720] : [640, 960, 1280],
              { crop: 'scale', quality: isMobile ? 'auto:eco' : undefined }
            );
            const overlayOpacity = slide.overlayOpacity !== undefined ? slide.overlayOpacity : 0.35;
            const textCol = slide.textColor || '#ffffff';
            const isActiveSlide = index === currentSlide;
            const shouldRenderSlideImage = index === 0 || isActiveSlide || mountSecondarySlides;

            return (
              <div
                key={slide.id || index}
                aria-hidden={!isActiveSlide}
                className={cn(
                  "absolute inset-0 w-full h-full",
                  isTransitioning && "transition-opacity duration-500 ease-in-out",
                  isActiveSlide ? "opacity-100 z-10 visible" : "opacity-0 z-0 invisible pointer-events-none"
                )}
              >
                {/* Slide Image — Slide 0 paints immediately without opacity transition for deterministic LCP */}
                {shouldRenderSlideImage && (
                  <img
                    src={slideImage}
                    srcSet={slideSrcSet}
                    sizes={hasSideContent ? "(max-width: 1024px) 100vw, 66vw" : "100vw"}
                    alt={slide.title?.trim() || "Fresh flower bouquets and cakes delivery in Hyderabad"}
                    width={isMobile ? 720 : 1200}
                    height={isMobile ? 280 : 450}
                    className={cn(
                      "absolute inset-0 w-full h-full object-cover",
                      index === 0 ? "opacity-100" : cn("transition-opacity duration-300", imagesLoaded[index] ? "opacity-100" : "opacity-0")
                    )}
                    onLoad={() => handleImageLoad(index)}
                    onError={(e) => handleImageError(e, index)}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding={index === 0 ? "sync" : "async"}
                    {...(index === 0 ? { fetchPriority: "high" } : {})}
                  />
                )}

                {/* Tint overlay */}
                <div 
                  className="absolute inset-0 bg-black/40 transition-opacity duration-300"
                  style={{ opacity: overlayOpacity }}
                />

                {/* Content overlay - Mobile: compact left-aligned | Desktop: centered */}
                <div className={cn(
                  "absolute inset-0 flex px-4 sm:px-12 md:px-16 lg:px-20",
                  // Mobile: bottom-left aligned, compact
                  "items-end pb-3 sm:items-center sm:pb-0 sm:justify-center sm:text-center"
                )}>
                  <div className="w-full max-w-lg lg:max-w-xl xl:max-w-2xl">
                    {slide.title?.trim() && (
                      <p 
                        className={cn(
                          "font-black leading-tight tracking-tight transition-all drop-shadow-sm",
                          // Mobile: small left-aligned | Desktop: large centered
                          "text-sm xs:text-base sm:text-3xl md:text-4xl lg:text-4xl xl:text-5xl",
                          "mb-0.5 sm:mb-2 lg:mb-4",
                          "line-clamp-2 sm:line-clamp-none"
                        )}
                        style={{ color: textCol }}
                      >
                        {slide.title}
                      </p>
                    )}
                    {/* Subtitle: hidden on mobile for compactness */}
                    <p 
                      className="hidden sm:block text-sm md:text-base lg:text-lg mb-4 lg:mb-6 leading-relaxed opacity-90 transition-all font-medium"
                      style={{ color: textCol }}
                    >
                      {slide.subtitle}
                    </p>
                    <div className="flex sm:justify-center">
                      <button
                        type="button"
                        tabIndex={isActiveSlide ? 0 : -1}
                        onClick={() => navigate(slide.ctaLink)}
                        style={{ backgroundColor: '#ffffff', color: '#111827' }}
                        className="inline-flex items-center justify-center gap-1 whitespace-nowrap font-bold rounded-xl shadow-md hover:shadow-lg hover:scale-105 transition-transform duration-200 text-[11px] px-3.5 py-1.5 h-8 sm:text-sm sm:px-6 sm:py-2.5 sm:h-10"
                      >
                        <span>{slide.ctaText || "Shop Now"}</span>
                        <ArrowRight className="ml-0.5 h-3 w-3 sm:h-4 sm:w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          }))}

          {/* Carousel navigation buttons - hidden on mobile for cleaner look */}
          {totalSlides > 1 && (
            <>
              <button
                type="button"
                onClick={goToPrevSlide}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 bg-white/25 hover:bg-white/40 backdrop-blur-md rounded-full h-10 w-10 items-center justify-center transition-transform duration-200 hover:scale-110 hidden sm:flex"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4 text-white" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goToNextSlide}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 bg-white/25 hover:bg-white/40 backdrop-blur-md rounded-full h-10 w-10 items-center justify-center transition-transform duration-200 hover:scale-110 hidden sm:flex"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4 text-white" aria-hidden="true" />
              </button>
            </>
          )}

          {/* Slide progress indicators */}
          {totalSlides > 1 && (
            <div className="absolute left-1/2 -translate-x-1/2 z-20 flex bottom-1 sm:bottom-3 gap-0.5 sm:gap-1">
              {enabledSlides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => !isTransitioning && setCurrentSlide(index)}
                  className="flex h-7 min-w-[28px] sm:h-8 sm:min-w-[32px] items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={index === currentSlide ? "true" : undefined}
                >
                  <span
                    className={cn(
                      "block rounded-full transition-opacity duration-200 h-1.5 sm:h-2",
                      index === currentSlide
                        ? "bg-white w-4 sm:w-5 opacity-100"
                        : "bg-white/60 w-1.5 sm:w-2 opacity-75"
                    )}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Stacked dynamic promotional cards / Single festival showcase (1/3 width, hidden on mobile/tablet) */}
        {hasSideContent && (
          <div className="hidden lg:flex flex-col gap-4 lg:gap-5 h-[450px]">
            {/* If single festival is active, showcase it at the side of the hero slides */}
            {singleFestivalDetails && (
              <div 
                onClick={() => navigate(`/${singleFestivalDetails.slug}`)}
                className={cn(
                  "relative rounded-[28px] overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-100 group cursor-pointer flex flex-col justify-between",
                  enabledPromoBanners.length > 0 ? "flex-1 min-h-0" : "h-full"
                )}
              >
                {/* Background Image */}
                <img 
                  src={singleFestivalDetails.bannerImage} 
                  alt={singleFestivalDetails.titleText} 
                  width={640}
                  height={450}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />

                {/* Dark Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20 group-hover:from-black/95 transition-colors duration-500" />

                {/* Festive Ambient Glow Aura */}
                <div 
                  className="absolute -top-12 -right-12 w-48 h-48 rounded-full blur-3xl opacity-50 mix-blend-screen pointer-events-none"
                  style={{ background: `radial-gradient(circle, ${singleFestivalDetails.primaryColor}, transparent)` }}
                />

                {/* Card Content */}
                <div className="relative z-10 p-6 sm:p-7 flex flex-col justify-between h-full text-white">
                  <div>
                    <span 
                      className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full backdrop-blur-md shadow-sm"
                      style={{ 
                        backgroundColor: `${singleFestivalDetails.primaryColor}40`, 
                        border: `1px solid ${singleFestivalDetails.primaryColor}70`,
                        color: '#ffffff'
                      }}
                    >
                      <Sparkles size={11} className="fill-current text-yellow-300" />
                      {singleFestivalDetails.tagText}
                    </span>
                    <h3 className="text-2xl lg:text-3xl font-black mt-3 leading-tight group-hover:text-yellow-200 transition-colors drop-shadow-sm">
                      {singleFestivalDetails.titleText}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/80 mt-2 leading-relaxed line-clamp-3 max-w-[280px]">
                      {singleFestivalDetails.descriptionText}
                    </p>
                  </div>

                  <div className="pt-4">
                    <button
                      className="px-5 py-2.5 font-bold rounded-xl text-xs sm:text-sm tracking-wider uppercase inline-flex items-center gap-2 shadow-lg group-hover:scale-105 transition-all duration-300"
                      style={{ 
                        background: `linear-gradient(135deg, ${singleFestivalDetails.primaryColor}, ${singleFestivalDetails.secondaryColor})`, 
                        color: '#ffffff',
                        boxShadow: `0 4px 15px -3px ${singleFestivalDetails.primaryColor}60`
                      }}
                    >
                      {singleFestivalDetails.buttonText}
                      <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Promo banners: show remaining slot if festival exists, or up to 2 if no festival */}
            {enabledPromoBanners.slice(0, singleFestivalDetails ? 1 : 2).map((banner, index) => (
              <div 
                key={banner.id || index}
                onClick={() => navigate(banner.link)}
                className={cn(
                  "flex-1 relative rounded-[28px] overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-100 group cursor-pointer",
                  index % 2 === 0 
                    ? "bg-gradient-to-br from-pink-500 to-rose-600" 
                    : "bg-gradient-to-br from-sky-500 to-indigo-600"
                )}
              >
                {banner.image && (
                  <img 
                    src={getImageUrl(banner.image, { width: 440, quality: 'auto:eco' })} 
                    alt={banner.title || "Promotional gift offer"} 
                    width={440}
                    height={225}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                )}
                <div className="absolute inset-0 bg-black/45" />
                
                <div className="relative z-10 p-6 flex flex-col justify-between h-full text-white">
                  <div>
                    {banner.badge && (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider bg-white/20 border border-white/20 px-2 py-0.5 rounded-full backdrop-blur-sm">
                        {banner.badge.includes('👑') || banner.badge.toLowerCase().includes('premium') || banner.badge.includes('✨') || banner.badge.includes('🎉') ? (
                          <span>{banner.badge}</span>
                        ) : (
                          <>
                            <Sparkles size={10} className="fill-current text-yellow-300" />
                            {banner.badge}
                          </>
                        )}
                      </span>
                    )}
                    <p className="text-xl font-bold mt-2.5 leading-tight group-hover:text-pink-100 transition-colors">
                      {banner.title}
                    </p>
                    <p className="text-xs text-white/95 mt-1 leading-relaxed max-w-[220px]">
                      {banner.subtitle}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-semibold group-hover:text-white/100 transition-colors pt-2">
                    {banner.ctaText || "Shop Now"}
                    <ArrowRight size={13} className="transform group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Mobile Festival Card (Displayed right below the slides in the hero section on mobile screens < lg) */}
      {singleFestivalDetails && (
        <div 
          onClick={() => navigate(`/${singleFestivalDetails.slug}`)}
          className="block lg:hidden mt-3 sm:mt-4 relative rounded-2xl sm:rounded-[24px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-gray-100 cursor-pointer group"
          style={{
            height: isMobile ? '145px' : '200px'
          }}
        >
          {/* Background Image */}
          <img 
            src={singleFestivalDetails.bannerImage} 
            alt={singleFestivalDetails.titleText} 
            width={640}
            height={200}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30 group-hover:from-black/95 transition-colors" />

          {/* Festive Ambient Glow Aura */}
          <div 
            className="absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl opacity-50 mix-blend-screen pointer-events-none"
            style={{ background: `radial-gradient(circle, ${singleFestivalDetails.primaryColor}, transparent)` }}
          />

          {/* Mobile Content */}
          <div className="relative z-10 p-3.5 sm:p-5 flex flex-col justify-between h-full text-white">
            <div>
              <span 
                className="inline-flex items-center gap-1 text-[9px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-md backdrop-blur-sm shadow-sm"
                style={{ 
                  backgroundColor: `${singleFestivalDetails.primaryColor}40`, 
                  border: `1px solid ${singleFestivalDetails.primaryColor}70`,
                  color: '#ffffff'
                }}
              >
                <Sparkles size={10} className="fill-current text-yellow-300" />
                {singleFestivalDetails.tagText}
              </span>
              <h3 className="text-base sm:text-xl font-black mt-1.5 leading-tight group-hover:text-yellow-200 transition-colors drop-shadow-sm line-clamp-1">
                {singleFestivalDetails.titleText}
              </h3>
              <p className="text-[11px] sm:text-xs text-white/80 mt-0.5 sm:mt-1 leading-snug line-clamp-2 max-w-[290px] sm:max-w-md">
                {singleFestivalDetails.descriptionText}
              </p>
            </div>

            <div className="pt-1">
              <button
                className="px-3.5 py-1.5 sm:px-4 sm:py-2 font-bold rounded-xl text-[11px] sm:text-xs tracking-wider uppercase inline-flex items-center gap-1.5 shadow-md group-hover:scale-105 transition-transform"
                style={{ 
                  background: `linear-gradient(to right, ${singleFestivalDetails.primaryColor}, ${singleFestivalDetails.secondaryColor})`, 
                  color: '#ffffff',
                  boxShadow: `0 3px 10px -2px ${singleFestivalDetails.primaryColor}60`
                }}
              >
                {singleFestivalDetails.buttonText}
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeHero;