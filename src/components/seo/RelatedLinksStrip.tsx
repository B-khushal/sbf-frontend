import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, MapPin, Sparkles } from 'lucide-react';

export interface RelatedLinkItem {
  label: string;
  href: string;
}

interface RelatedLinksStripProps {
  heading?: string;
  categories?: RelatedLinkItem[];
  guides?: RelatedLinkItem[];
  locations?: RelatedLinkItem[];
  mode?: 'flowers' | 'cakes' | 'both';
  className?: string;
}

const DEFAULT_FLOWER_LOCATIONS: RelatedLinkItem[] = [
  { label: 'Flower Delivery in Hyderabad', href: '/flower-delivery-hyderabad' },
  { label: 'Flower Delivery in Secunderabad', href: '/flower-delivery-secunderabad' },
  { label: 'Order flowers in Gachibowli', href: '/flower-delivery-gachibowli' },
  { label: 'Luxury bouquets in Jubilee Hills', href: '/flower-delivery-jubilee-hills' },
  { label: 'Send birthday flowers in Banjara Hills', href: '/flower-delivery-banjara-hills' },
  { label: 'Shop flowers online in Madhapur', href: '/flower-delivery-madhapur' },
  { label: 'HITEC City Delivery', href: '/flower-delivery-hitech-city' },
  { label: 'Abids Delivery', href: '/flower-delivery-abids' },
  { label: 'Narsingi Delivery', href: '/flower-delivery-narsingi' },
  { label: 'Attapur Delivery', href: '/flower-delivery-attapur' },
  { label: 'Mehdipatnam Studio', href: '/flower-delivery-mehdipatnam' },
];

const DEFAULT_CAKE_LOCATIONS: RelatedLinkItem[] = [
  { label: 'Cake Delivery in Hyderabad', href: '/cake-delivery-hyderabad' },
  { label: 'Cake Delivery in Secunderabad', href: '/cake-delivery-secunderabad' },
  { label: 'Birthday cakes in Gachibowli', href: '/local/cake-delivery-gachibowli' },
  { label: 'Cakes delivered in Jubilee Hills', href: '/local/cake-delivery-jubilee-hills' },
  { label: 'Cakes in Banjara Hills', href: '/local/cake-delivery-banjara-hills' },
  { label: 'Madhapur Cake Delivery', href: '/local/cake-delivery-madhapur' },
  { label: 'HITEC City Cake Delivery', href: '/local/cake-delivery-hitec-city' },
  { label: 'Abids Cake Delivery', href: '/local/cake-delivery-abids' },
  { label: 'Narsingi Cake Delivery', href: '/local/cake-delivery-narsingi' },
  { label: 'Attapur Cake Delivery', href: '/local/cake-delivery-attapur' },
];

const DEFAULT_BOTH_LOCATIONS: RelatedLinkItem[] = [
  { label: 'Flower Delivery in Hyderabad', href: '/flower-delivery-hyderabad' },
  { label: 'Cake Delivery in Hyderabad', href: '/cake-delivery-hyderabad' },
  { label: 'Flower Delivery in Secunderabad', href: '/flower-delivery-secunderabad' },
  { label: 'Cake Delivery in Secunderabad', href: '/cake-delivery-secunderabad' },
  { label: 'Order flowers in Gachibowli', href: '/flower-delivery-gachibowli' },
  { label: 'Cakes delivered in Jubilee Hills', href: '/local/cake-delivery-jubilee-hills' },
  { label: 'Send birthday flowers in Banjara Hills', href: '/flower-delivery-banjara-hills' },
  { label: 'Shop flowers online in Madhapur', href: '/flower-delivery-madhapur' },
];

export const RelatedLinksStrip: React.FC<RelatedLinksStripProps> = ({
  heading = 'Explore Related Collections, Floral Guides & Hyderabad Delivery',
  categories = [],
  guides = [],
  locations,
  mode = 'flowers',
  className = '',
}) => {
  const resolvedLocations =
    locations ??
    (mode === 'cakes'
      ? DEFAULT_CAKE_LOCATIONS
      : mode === 'both'
        ? DEFAULT_BOTH_LOCATIONS
        : DEFAULT_FLOWER_LOCATIONS);

  if (categories.length === 0 && guides.length === 0 && resolvedLocations.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={heading}
      className={`rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6 ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">{heading}</h2>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700"
        >
          <span>Browse Full Catalog</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {categories.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Sparkles className="w-3.5 h-3.5 text-rose-600" />
              <span>Related Collections</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className="px-3 py-1.5 rounded-full bg-rose-50/80 hover:bg-rose-100 text-rose-800 text-xs font-semibold transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}

        {guides.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
              <BookOpen className="w-3.5 h-3.5 text-rose-600" />
              <span>Floral Care &amp; Gifting Guides</span>
            </div>
            <ul className="space-y-2 text-xs">
              {guides.map((guide) => (
                <li key={guide.href}>
                  <Link
                    to={guide.href}
                    className="text-slate-700 hover:text-rose-600 font-medium inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>{guide.label}</span>
                    <ArrowRight className="w-3 h-3 shrink-0 text-slate-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {resolvedLocations.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-rose-600" />
              <span>Same-Day Delivery Areas</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {resolvedLocations.map((loc) => (
                <Link
                  key={loc.href}
                  to={loc.href}
                  className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 text-xs font-medium transition-colors"
                >
                  {loc.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default RelatedLinksStrip;
