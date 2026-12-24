import React, { useEffect, useState, useRef } from "react";
import { useInView } from "react-intersection-observer";
import { Play, Pause, Volume2, VolumeX, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import api from "../services/api";
import { cn } from "@/lib/utils";
import { getImageUrl } from "@/config";

interface VideoData {
  _id: string;
  title: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl: string;
  ctaText?: string;
  ctaLink?: string;
  isFeatured?: boolean;
}

// Single Video Card Component
const VideoCard = ({ video }: { video: VideoData; index: number }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Only attach video src and play when card is actually scrolled into viewport
  const { ref: inViewRef, inView } = useInView({
    threshold: 0.55,
  });

  useEffect(() => {
    if (inView && !shouldLoadVideo) {
      setShouldLoadVideo(true);
    }
  }, [inView, shouldLoadVideo]);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !shouldLoadVideo) return;

    if (inView) {
      const playPromise = videoEl.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            setHasStarted(true);
          })
          .catch(() => {
            setIsPlaying(false);
          });
      }
    } else {
      videoEl.pause();
      setIsPlaying(false);
    }
  }, [inView, shouldLoadVideo]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!shouldLoadVideo) {
      setShouldLoadVideo(true);
      return;
    }
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (isPlaying) {
      videoEl.pause();
      setIsPlaying(false);
    } else {
      videoEl
        .play()
        .then(() => {
          setIsPlaying(true);
          setHasStarted(true);
        })
        .catch(() => {});
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const videoEl = videoRef.current;
    if (!videoEl) return;

    videoEl.muted = !videoEl.muted;
    setIsMuted(videoEl.muted);
  };

  const posterUrl = getImageUrl(video.thumbnailUrl, {
    width: 360,
    height: 640,
    crop: "fill",
  });

  return (
    <div
      ref={inViewRef}
      className={cn(
        "relative flex-none w-[260px] sm:w-[300px] lg:w-[310px] 2xl:w-[330px] 3xl:w-[360px] 4xl:w-[400px] aspect-[9/16] rounded-2xl overflow-hidden group shadow-lg snap-start border border-white/10 bg-slate-950 transition-transform duration-300 hover:-translate-y-2 hover:shadow-2xl",
        video.isFeatured && "ring-2 ring-pink-400 ring-offset-2 ring-offset-slate-950"
      )}
    >
      {/* Thumbnail / Poster Image before playback starts */}
      {(!hasStarted || isLoading) && (
        <img
          src={posterUrl}
          alt={video.title || "Floral arrangement showcase"}
          width={360}
          height={640}
          className="absolute inset-0 w-full h-full object-cover z-10 transition-opacity duration-300 brightness-95"
          loading="lazy"
          decoding="async"
        />
      )}

      {/* HTML5 Video Element — zero bytes downloaded until card enters viewport */}
      <video
        ref={videoRef}
        src={shouldLoadVideo ? video.videoUrl : undefined}
        poster={posterUrl}
        className="w-full h-full object-cover"
        loop
        muted={isMuted}
        playsInline
        preload="none"
        onLoadStart={() => setIsLoading(true)}
        onLoadedData={() => setIsLoading(false)}
        onClick={togglePlay}
      />

      {/* Premium Glassmorphic Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent pointer-events-none z-20" />

      {/* Play/Pause Control State HUD in Center */}
      <div
        onClick={togglePlay}
        className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300 z-30 cursor-pointer"
      >
        <button
          type="button"
          aria-label={isPlaying ? `Pause ${video.title}` : `Play ${video.title}`}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-white/25 backdrop-blur-md border border-white/30 text-white transform scale-90 group-hover:scale-100 transition-transform duration-300 shadow-lg hover:bg-white/40"
        >
          {isPlaying ? (
            <Pause className="h-7 w-7 fill-white" aria-hidden="true" />
          ) : (
            <Play className="h-7 w-7 fill-white ml-0.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Featured Badge */}
      {video.isFeatured && (
        <div className="absolute top-4 left-4 z-20 flex items-center gap-1 bg-gradient-to-r from-pink-600 to-rose-600 text-white text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full shadow-md backdrop-blur-sm border border-white/20">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          Featured
        </div>
      )}

      {/* Floating Mute/Unmute toggle (44x44 touch target) */}
      <button
        type="button"
        onClick={toggleMute}
        aria-label={isMuted ? `Unmute ${video.title}` : `Mute ${video.title}`}
        className="absolute top-3 right-3 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-slate-900/75 backdrop-blur-md border border-white/15 text-white hover:bg-slate-800 transition-colors shadow-md"
        title={isMuted ? "Unmute" : "Mute"}
      >
        {isMuted ? (
          <VolumeX className="h-4.5 w-4.5" aria-hidden="true" />
        ) : (
          <Volume2 className="h-4.5 w-4.5" aria-hidden="true" />
        )}
      </button>

      {/* Bottom Content Area (Glassmorphism Overlay) */}
      <div className="absolute bottom-0 inset-x-0 p-5 z-25 flex flex-col gap-3">
        <div className="space-y-1">
          <h3 className="text-white font-bold text-base sm:text-lg leading-snug drop-shadow-md">
            {video.title}
          </h3>
          {video.description && (
            <p className="text-slate-200 text-xs sm:text-sm line-clamp-2 leading-relaxed drop-shadow-sm font-medium">
              {video.description}
            </p>
          )}
        </div>

        {/* Optional Call to Action Button */}
        {video.ctaText && video.ctaLink && (
          <a
            href={video.ctaLink}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-600 via-rose-600 to-pink-600 hover:from-pink-700 hover:to-rose-700 text-white text-center text-xs sm:text-sm font-bold tracking-wide transition-colors duration-200 shadow-md shadow-rose-950/20 border border-white/15"
          >
            {video.ctaText}
          </a>
        )}
      </div>
    </div>
  );
};

// Main Showcase Component
export const VideoShowcase = () => {
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateScrollState = React.useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) {
      setCanScrollPrev(false);
      setCanScrollNext(false);
      return;
    }
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(maxScroll > 4 && el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const fetchActiveVideos = async () => {
      try {
        setLoading(true);
        const res = await api.get("/homepage-videos/active", {
          signal: controller.signal,
        });
        setVideos(res.data || []);
      } catch (err: any) {
        if (err?.name === "CanceledError" || err?.name === "AbortError") return;
        console.error("Failed to load active vertical videos", err);
      } finally {
        setLoading(false);
      }
    };
    fetchActiveVideos();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const raf = requestAnimationFrame(() => updateScrollState());
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateScrollState) : null;
    ro?.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [videos.length, loading, updateScrollState]);

  const scroll = (direction: "left" | "right") => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const scrollAmount = Math.max(container.clientWidth * 0.72, 340);
    const targetScroll = container.scrollLeft + (direction === "left" ? -scrollAmount : scrollAmount);

    container.scrollTo({
      left: targetScroll,
      behavior: "smooth",
    });
  };

  // If loading, display loading skeletons
  if (loading) {
    return (
      <div className="py-16 md:py-24 3xl:py-28 bg-gradient-to-b from-slate-900 to-slate-950 overflow-hidden relative">
        <div className="w-full max-w-7xl 2xl:max-w-[1560px] 3xl:max-w-[1840px] 4xl:max-w-[2160px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 3xl:px-16">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
            <div className="space-y-2">
              <div className="h-4 w-32 bg-slate-800 rounded-md animate-pulse" />
              <div className="h-8 w-64 bg-slate-800 rounded-md animate-pulse" />
            </div>
          </div>
          <div className="flex gap-5 sm:gap-6 overflow-x-hidden">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="flex-none w-[260px] sm:w-[300px] lg:w-[310px] 2xl:w-[330px] 3xl:w-[360px] 4xl:w-[400px] aspect-[9/16] rounded-2xl bg-slate-800/40 border border-slate-800/80 animate-pulse relative overflow-hidden"
              >
                <div className="absolute bottom-6 left-6 right-6 space-y-3">
                  <div className="h-6 w-3/4 bg-slate-800 rounded-md" />
                  <div className="h-4 w-full bg-slate-800 rounded-md" />
                  <div className="h-10 w-full bg-slate-800 rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // If there are no active videos, do not render this section on the homepage
  if (videos.length === 0) {
    return null;
  }

  return (
    <div className="py-16 md:py-24 3xl:py-28 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 overflow-x-clip relative">
      {/* Decorative floral backgrounds */}
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-pink-500/5 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-96 h-96 bg-purple-500/5 rounded-full filter blur-3xl pointer-events-none" />

      <div className="w-full max-w-7xl 2xl:max-w-[1560px] 3xl:max-w-[1840px] 4xl:max-w-[2160px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 3xl:px-16 relative z-10">

        {/* Section Header */}
        <div className="mb-10 3xl:mb-12">
          <div className="space-y-3">
            <span className="text-xs sm:text-sm font-extrabold uppercase tracking-widest bg-gradient-to-r from-pink-400 to-rose-300 bg-clip-text text-transparent flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-pink-400" />
              Visual Stories
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl 3xl:text-[52px] font-black text-white leading-tight">
              Premium Floral Showcase
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm md:text-base 3xl:text-lg max-w-2xl leading-relaxed">
              Explore bouquet creation secrets, premium gifting experiences, and live client delivery smiles through our social-reels gallery.
            </p>
          </div>
        </div>

        {/* Horizontally Scrollable Reels Carousel with Side Navigation Arrows */}
        <div className="relative">
          <button
            type="button"
            onClick={() => scroll("left")}
            disabled={!canScrollPrev}
            aria-label="Previous videos"
            aria-hidden={!canScrollPrev}
            tabIndex={canScrollPrev ? 0 : -1}
            className={cn(
              "absolute left-1 sm:-left-3 lg:-left-4 2xl:-left-5 top-1/2 -translate-y-1/2 z-30 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-slate-900/85 hover:bg-slate-800 border border-white/20 text-white shadow-xl backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-95",
              canScrollPrev ? "opacity-100 pointer-events-auto" : "opacity-0 scale-90 pointer-events-none"
            )}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            ref={scrollContainerRef}
            onScroll={() => requestAnimationFrame(updateScrollState)}
            className="flex gap-5 sm:gap-6 3xl:gap-7 overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-none pb-4 touch-auto overscroll-x-contain"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {videos.map((video, idx) => (
              <VideoCard key={video._id} video={video} index={idx} />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scroll("right")}
            disabled={!canScrollNext}
            aria-label="Next videos"
            aria-hidden={!canScrollNext}
            tabIndex={canScrollNext ? 0 : -1}
            className={cn(
              "absolute right-1 sm:-right-3 lg:-right-4 2xl:-right-5 top-1/2 -translate-y-1/2 z-30 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-slate-900/85 hover:bg-slate-800 border border-white/20 text-white shadow-xl backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-95",
              canScrollNext ? "opacity-100 pointer-events-auto" : "opacity-0 scale-90 pointer-events-none"
            )}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoShowcase;
