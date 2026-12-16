import React, { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navigation from './Navigation';
import Footer from './Footer';
import useCart from '../hooks/use-cart';
import { useSettings } from '../contexts/SettingsContext';
import CategoryMenu from './CategoryMenu';
import { AnnouncementBar } from './AnnouncementBar';
import MixedCartModal from './MixedCartModal';

const CATEGORY_BAR_EXCLUDED_PREFIXES = ['/cart', '/checkout', '/wishlist'];

const MainLayout: React.FC = () => {
  // Keep cart synced on storefront layout mount
  useCart();
  const { homeSections, headerSettings } = useSettings();
  const { pathname } = useLocation();

  const enabledSections = homeSections.filter(section => section.enabled);
  const showFooter = enabledSections.some(section => section.type !== 'hero');

  const showCategoryMenu = !CATEGORY_BAR_EXCLUDED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  const isAnnouncementEnabled = headerSettings?.announcementBar?.enabled ?? true;
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [measuredHeaderHeight, setMeasuredHeaderHeight] = useState<number | null>(null);
  const headerStackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Clear legacy permanent flag on layout mount so next refresh always shows announcement
    localStorage.removeItem('sbf_announcement_dismissed');
    setShowAnnouncement(true);

    const handleDismiss = () => {
      setShowAnnouncement(false);
    };
    window.addEventListener('announcementDismissed', handleDismiss);
    return () => {
      window.removeEventListener('announcementDismissed', handleDismiss);
    };
  }, []);

  const isAnnouncementVisible = isAnnouncementEnabled && showAnnouncement;

  // Dynamically match spacer height to the actual fixed header stack across mobile -> 4K
  useEffect(() => {
    const el = headerStackRef.current;
    if (!el) return;

    const updateHeight = () => {
      const nextHeight = Math.ceil(el.getBoundingClientRect().height);
      if (nextHeight > 0) {
        setMeasuredHeaderHeight(nextHeight);
      }
    };

    updateHeight();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateHeight);
      resizeObserver.observe(el);
    }
    window.addEventListener('resize', updateHeight);

    return () => {
      window.removeEventListener('resize', updateHeight);
      resizeObserver?.disconnect();
    };
  }, [isAnnouncementVisible, showCategoryMenu]);

  const fallbackSpacerClass = showCategoryMenu
    ? (isAnnouncementVisible
        ? 'h-[132px] md:h-[144px] lg:h-[156px]'
        : 'h-[96px] md:h-[108px] lg:h-[120px]')
    : (isAnnouncementVisible
        ? 'h-[92px] md:h-[104px] lg:h-[116px]'
        : 'h-[56px] md:h-[68px] lg:h-[80px]');

  return (
    <div className="flex flex-col min-h-screen">
      <MixedCartModal />
      <div ref={headerStackRef} className="fixed top-0 inset-x-0 z-50">
        {isAnnouncementVisible && <AnnouncementBar />}
        <Navigation />
        {showCategoryMenu && <CategoryMenu />}
      </div>
      <div
        className={measuredHeaderHeight === null ? fallbackSpacerClass : undefined}
        style={measuredHeaderHeight !== null ? { height: `${measuredHeaderHeight}px` } : undefined}
        aria-hidden="true"
      />
      <main className="flex-grow pb-[120px] md:pb-0">
        <Outlet />
      </main>
      {showFooter && <Footer />}
    </div>
  );
};

export default MainLayout;
