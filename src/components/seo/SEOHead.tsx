import React, { useLayoutEffect, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { API_URL } from '@/config';
import { normalizeClientPath, usePublicStaticPages } from '@/components/DynamicSeoOverride';

export interface BreadcrumbItem {
  name: string;
  item: string;
}

export interface SEOHeadProps {
  title?: string;
  description?: string;
  canonical?: string;
  keywords?: string;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  ogImageWidth?: string | number;
  ogImageHeight?: string | number;
  ogImageAlt?: string;
  noindex?: boolean;
  noIndex?: boolean;
  robots?: string;
  jsonLd?: Record<string, any> | Array<Record<string, any>>;
  structuredData?: Record<string, any> | Array<Record<string, any>>;
  breadcrumbs?: BreadcrumbItem[];
}

export const SITE_ORIGIN = 'https://sbflorist.in';
export const DEFAULT_BRAND = 'Spring Blossoms Florist';
export const DEFAULT_TITLE = 'Florist in Hyderabad | Fresh Flowers & Delivery | SBFlorist';
export const DEFAULT_DESCRIPTION =
  'Trusted florist in Hyderabad since 2006. Shop fresh flower bouquets, roses, cakes & gift hampers from Spring Blossoms Florist with same-day delivery.';
export const DEFAULT_OG_IMAGE = 'https://sbflorist.in/images/og-preview.jpg?v=3';
export const DEFAULT_OG_IMAGE_ALT =
  'Spring Blossoms Florist — Flowers, Cakes, Plants & Gifts Delivery in Hyderabad & Secunderabad';

let cachedGlobalSeoSettings: any = null;
let globalSeoSettingsPromise: Promise<any> | null = null;

export const serializeJsonLd = (schema: Record<string, any>): string =>
  JSON.stringify(schema).replace(/</g, '\\u003c');

export const cleanCanonicalUrl = (url?: string): string => {
  if (!url) {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.replace(/\/+$/, '');
      return path ? `${SITE_ORIGIN}${path}` : `${SITE_ORIGIN}/`;
    }
    return `${SITE_ORIGIN}/`;
  }

  let normalized = url.trim();
  if (normalized === '/') {
    return `${SITE_ORIGIN}/`;
  }
  if (normalized.startsWith('/')) {
    normalized = `${SITE_ORIGIN}${normalized}`;
  }

  // Ensure https and correct domain
  try {
    const parsed = new URL(normalized);
    parsed.protocol = 'https:';
    parsed.host = 'sbflorist.in';
    // Remove query params from canonical unless explicitly intended
    parsed.search = '';
    parsed.hash = '';
    const finalPath = parsed.pathname.replace(/\/+$/, '');
    return finalPath ? `${parsed.origin}${finalPath}` : `${parsed.origin}/`;
  } catch (e) {
    return normalized;
  }
};

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  canonical,
  keywords,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  ogImageWidth,
  ogImageHeight,
  ogImageAlt,
  noindex = false,
  noIndex = false,
  robots,
  jsonLd,
  structuredData,
  breadcrumbs,
}) => {
  const [globalSettings, setGlobalSettings] = useState<any>(cachedGlobalSeoSettings);
  const { pathname } = useLocation();
  const { data: staticPages } = usePublicStaticPages();

  const liveOverride = React.useMemo(() => {
    if (!staticPages || staticPages.length === 0) return null;
    const cleanPath = normalizeClientPath(pathname);
    return (
      staticPages.find(
        (p) => p.isPublished !== false && p.hasCustomOverride && normalizeClientPath(p.path) === cleanPath
      ) || null
    );
  }, [staticPages, pathname]);

  useEffect(() => {
    if (cachedGlobalSeoSettings) {
      setGlobalSettings(cachedGlobalSeoSettings);
      return;
    }
    if (!globalSeoSettingsPromise) {
      globalSeoSettingsPromise = fetch(`${API_URL}/seo/global-settings`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          cachedGlobalSeoSettings = d?.settings || null;
          return cachedGlobalSeoSettings;
        })
        .catch(() => null);
    }
    globalSeoSettingsPromise.then((s) => {
      if (s) setGlobalSettings(s);
    });
  }, []);

  const defaultSiteTitle = globalSettings?.siteTitle || DEFAULT_TITLE;
  const defaultSiteDesc = globalSettings?.defaultMetaDescription || DEFAULT_DESCRIPTION;

  const effectiveTitle = liveOverride?.seoTitle?.trim() || title;
  const effectiveDescription = liveOverride?.metaDescription?.trim() || description;
  const effectiveCanonical = liveOverride?.canonicalUrl?.trim() || canonical;
  const effectiveKeywords =
    [liveOverride?.focusKeyword, ...(liveOverride?.secondaryKeywords || [])]
      .filter((k): k is string => Boolean(k && k.trim()))
      .join(', ') || keywords;
  const effectiveOgImage = liveOverride?.ogImage?.trim() || ogImage;
  const effectiveRobots = liveOverride?.robots?.trim() || robots;

  const finalTitle = effectiveTitle
    ? effectiveTitle.includes('Spring Blossoms') || effectiveTitle.includes('SB Florist') || effectiveTitle.includes('SBFlorist')
      ? effectiveTitle
      : `${effectiveTitle} | ${DEFAULT_BRAND}`
    : defaultSiteTitle;
  const finalDesc = effectiveDescription || defaultSiteDesc;
  const finalCanonical = cleanCanonicalUrl(effectiveCanonical);
  const rawOgImage = effectiveOgImage && !effectiveOgImage.includes('logo_final_tp7ymk.png') ? effectiveOgImage : (globalSettings?.defaultOgImage || DEFAULT_OG_IMAGE);
  const finalOgImage = rawOgImage.startsWith('/') ? `${SITE_ORIGIN}${rawOgImage}` : rawOgImage;
  const isDefaultPreview = finalOgImage === DEFAULT_OG_IMAGE;
  const finalOgImageWidth = ogImageWidth ?? (isDefaultPreview ? '1200' : undefined);
  const finalOgImageHeight = ogImageHeight ?? (isDefaultPreview ? '630' : undefined);
  const finalOgImageAlt = ogImageAlt || (isDefaultPreview ? DEFAULT_OG_IMAGE_ALT : finalTitle);
  const shouldNoIndex = Boolean(liveOverride?.noindex || noindex || noIndex);

  useLayoutEffect(() => {
    if (typeof document !== 'undefined') {
      const staticScripts = document.head.querySelectorAll('script[data-prerendered-seo]');
      staticScripts.forEach((el) => el.parentNode?.removeChild(el));

      // Remove any non-Helmet static meta/canonical tags to prevent duplicate OG/Twitter/meta tags
      const duplicateStaticTags = document.head.querySelectorAll(
        'meta[name="description"]:not([data-rh]), meta[name="keywords"]:not([data-rh]), meta[name="robots"]:not([data-rh]), link[rel="canonical"]:not([data-rh]), meta[property^="og:"]:not([data-rh]), meta[name^="twitter:"]:not([data-rh])'
      );
      duplicateStaticTags.forEach((el) => el.parentNode?.removeChild(el));
    }
  }, [finalCanonical, finalTitle, finalDesc]);

  // Build breadcrumb JSON-LD if provided
  const breadcrumbSchema = breadcrumbs && breadcrumbs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      item: crumb.item === '/' ? `${SITE_ORIGIN}/` : (crumb.item.startsWith('/') ? `${SITE_ORIGIN}${crumb.item}` : crumb.item),
    })),
  } : null;

  const schemasToRender: Array<Record<string, any>> = [];
  const combinedSchemaProp = jsonLd || structuredData;
  if (combinedSchemaProp) {
    if (Array.isArray(combinedSchemaProp)) {
      schemasToRender.push(...combinedSchemaProp);
    } else {
      schemasToRender.push(combinedSchemaProp);
    }
  }
  if (breadcrumbSchema) {
    schemasToRender.push(breadcrumbSchema);
  }
  if (liveOverride?.schemaJson) {
    schemasToRender.push(liveOverride.schemaJson);
  }

  return (
    <Helmet>
      <title>{finalTitle}</title>
      <meta name="description" content={finalDesc} />
      {effectiveKeywords && <meta name="keywords" content={effectiveKeywords} />}
      <link rel="canonical" href={finalCanonical} />

      {globalSettings?.googleSiteVerification && (
        <meta name="google-site-verification" content={globalSettings.googleSiteVerification} />
      )}

      {effectiveRobots ? (
        <meta name="robots" content={effectiveRobots} />
      ) : shouldNoIndex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content={globalSettings?.defaultRobots || "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"} />
      )}

      {/* Open Graph Tags */}
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDesc} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={finalCanonical} />
      <meta property="og:image" content={finalOgImage} />
      {finalOgImageWidth && <meta property="og:image:width" content={String(finalOgImageWidth)} />}
      {finalOgImageHeight && <meta property="og:image:height" content={String(finalOgImageHeight)} />}
      <meta property="og:image:alt" content={finalOgImageAlt} />
      <meta property="og:site_name" content={DEFAULT_BRAND} />

      {/* Twitter Cards */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDesc} />
      <meta name="twitter:image" content={finalOgImage} />

      {/* JSON-LD Schemas */}
      {schemasToRender.map((schema, index) => (
        <script key={`seo-schema-${index}`} type="application/ld+json">
          {serializeJsonLd(schema)}
        </script>
      ))}
    </Helmet>
  );
};

export default SEOHead;
