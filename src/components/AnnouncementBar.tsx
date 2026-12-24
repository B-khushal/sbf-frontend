import React, { useState, useEffect } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { useValentine } from '../contexts/ValentineContext';
import { useSeasonalCampaign } from '../contexts/SeasonalCampaignContext';

const NAVBAR_MATCHED_ANNOUNCEMENT_BG =
  'linear-gradient(to right, #5B0F30, #3B124B, #14275E)';
const NAVBAR_MATCHED_ANNOUNCEMENT_TEXT = '#ffffff';

const isLegacyDefaultAnnouncementBg = (color?: string): boolean => {
  if (!color || !color.trim()) return true;
  const normalized = color.toLowerCase().replace(/\s+/g, '');
  return (
    normalized.includes('#7dd3fc') ||
    normalized.includes('#f9a8d4') ||
    normalized.includes('#86efac')
  );
};

export const AnnouncementBar: React.FC = () => {
  const { headerSettings } = useSettings();
  const { isValentineEnabled } = useValentine();
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Clear any legacy permanent dismissal flag so page refresh always shows top banner
    localStorage.removeItem('sbf_announcement_dismissed');
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    // Dispatch a custom event to notify parent components of layout change
    window.dispatchEvent(new Event('announcementDismissed'));
  };

  if (!isVisible) return null;

  const announcement = headerSettings?.announcementBar;
  const useNavbarMatchedTheme = isLegacyDefaultAnnouncementBg(announcement?.bgColor);
  let bgColor = useNavbarMatchedTheme
    ? NAVBAR_MATCHED_ANNOUNCEMENT_BG
    : announcement!.bgColor;
  let textColor = useNavbarMatchedTheme
    ? NAVBAR_MATCHED_ANNOUNCEMENT_TEXT
    : (announcement?.textColor || NAVBAR_MATCHED_ANNOUNCEMENT_TEXT);

  // Support list of announcements, falling back to single text, then default message
  let announcementsList = announcement?.texts && announcement.texts.length > 0
    ? announcement.texts
    : [announcement?.text || 'FREE DELIVERY on your First Order at Spring Blossoms Florist 🌸'];

  const { activeCampaigns } = useSeasonalCampaign();
  const activeAnnounceCampaign = activeCampaigns.find(
    c => (c.enabled || c.isActive) && (c.navigation?.showInAnnouncementBar !== false) && c.slug !== 'valentine' && c.slug !== 'valentines-week'
  );

  if (isValentineEnabled) {
    bgColor = 'linear-gradient(to right, #881337, #be123c, #fda4af)';
    textColor = '#ffffff';
    announcementsList = [
      '💝 Valentine Special Campaign is Live! Send romantic roses & premium gifts now 🌹',
      '✨ Use code VALENTINE20 for 20% off on all Valentine exclusive bouquets! 💐',
      '🚚 Guaranteed Same-Day & Midnight Surprise Delivery available for Valentine\'s Week! 💖'
    ];
  } else if (activeAnnounceCampaign) {
    bgColor = activeAnnounceCampaign.theme?.backgroundGradient || `linear-gradient(to right, ${activeAnnounceCampaign.theme?.primaryColor || '#6d28d9'}, ${activeAnnounceCampaign.theme?.secondaryColor || '#4f46e5'})`;
    textColor = '#ffffff';
    const activeOffers = activeAnnounceCampaign.offers?.filter(o => o.enabled) || [];
    
    // Find active announcement banner
    const announceBanner = activeAnnounceCampaign.banners?.find(
      b => b.enabled && b.position === 'announcement'
    );
    const mainAnnouncementText = announceBanner
      ? (announceBanner.subtitle ? `${announceBanner.title} - ${announceBanner.subtitle}` : announceBanner.title)
      : `🎉 ${activeAnnounceCampaign.general?.campaignName || activeAnnounceCampaign.name} Specials are Live! Shop our exclusive arrangements! 🌸`;

    announcementsList = [
      mainAnnouncementText,
      ...activeOffers.map(o => `✨ Special Offer: ${o.title}${o.code ? ` - Use code ${o.code}` : ''}! 🎁`),
      `🚚 Express Same-Day delivery available for ${activeAnnounceCampaign.name}! 🚀`
    ];
  }

  return (
    <div
      className="relative w-full h-9 sm:h-10 flex items-center overflow-hidden border-b border-white/15 z-50"
      style={{ background: bgColor, contain: 'layout style paint' }}
    >
      <div className="flex w-full overflow-hidden whitespace-nowrap pr-12" style={{ contain: 'layout style' }}>
        {/* Scrolling wrapper */}
        <div className="animate-marquee flex gap-12 select-none">
          {[...Array(2)].map((_, listIdx) => (
            <div key={listIdx} className="flex gap-12 items-center shrink-0">
              {announcementsList.map((text, textIdx) => (
                <span
                  key={textIdx}
                  className="flex items-center text-xs sm:text-sm font-semibold tracking-wide"
                  style={{ color: textColor }}
                >
                  <span className="mr-2" aria-hidden="true">🎉</span>
                  {text}
                  <span className="mx-6 text-pink-200/45" aria-hidden="true">|</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Dismiss Button */}
      <button
        type="button"
        onClick={handleDismiss}
        className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 transition-colors duration-200 z-10"
        style={{ color: textColor }}
        aria-label="Dismiss announcement"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2.5"
          stroke="currentColor"
          className="w-3.5 h-3.5"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};
