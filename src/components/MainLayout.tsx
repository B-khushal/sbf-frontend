import React, { useEffect, useState } from 'react';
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

  // Deterministic fixed-header spacer heights (Announcement: 36/40px, Nav: 56/60/64px, CategoryMenu: 40/44px)
  // Eliminates mount-time getBoundingClientRect forced reflow and Cumulative Layout Shift
  const spacerClass = showCategoryMenu
    ? (isAnnouncementVisible
        ? 'h-[132px] sm:h-[140px] md:h-[144px] lg:h-[148px]'
        : 'h-[96px] sm:h-[100px] md:h-[104px] lg:h-[108px]')
    : (isAnnouncementVisible
        ? 'h-[92px] sm:h-[100px] lg:h-[104px]'
        : 'h-[56px] sm:h-[60px] lg:h-[64px]');

  return (
    <div className="flex flex-col min-h-screen">
      <MixedCartModal />
      <div className="fixed top-0 inset-x-0 z-50">
        {isAnnouncementVisible && <AnnouncementBar />}
        <Navigation />
        {showCategoryMenu && <CategoryMenu />}
      </div>
      <div className={spacerClass} aria-hidden="true" />
      <main className="flex-grow pb-[120px] md:pb-0">
        <Outlet />
      </main>
      {showFooter && <Footer />}
    </div>
  );
};

export default MainLayout;
