import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import api from '@/services/api';

export interface PublicStaticPageRecord {
  id: string;
  path: string;
  label: string;
  pageType: string;
  isBuiltin: boolean;
  hasCustomOverride: boolean;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  heroSubtitle: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  canonicalUrl: string;
  ogImage: string;
  robots: string;
  noindex: boolean;
  includeInSitemap: boolean;
  isPublished: boolean;
  bodySections: Array<{ heading: string; body: string }>;
  faqs: Array<{ question: string; answer: string }>;
  schemaJson: Record<string, unknown> | null;
}

export const normalizeClientPath = (rawPath: string): string => {
  const pathOnly = String(rawPath || '/').split('?')[0].split('#')[0].trim() || '/';
  const normalized = pathOnly === '/' ? '/' : pathOnly.replace(/\/+$/, '');
  return normalized.toLowerCase();
};

export function usePublicStaticPages() {
  return useQuery<PublicStaticPageRecord[]>({
    queryKey: ['public-seo-static-pages'],
    queryFn: async () => {
      try {
        const res = await api.get<{ success: boolean; pages: PublicStaticPageRecord[] }>('/seo/static-pages');
        return Array.isArray(res.data?.pages) ? res.data.pages : [];
      } catch {
        return [];
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

/**
 * Applies API-managed SEO overrides (from /api/seo/admin/static-pages) onto the active route's <head>
 * via react-helmet-async so both human visitors and JS-rendering crawlers receive live updates.
 */
export const DynamicSeoOverride = () => {
  const { pathname } = useLocation();
  const { data: pages } = usePublicStaticPages();

  if (!pages || pages.length === 0) return null;

  const cleanPath = normalizeClientPath(pathname);
  const match = pages.find(
    (p) => p.isPublished !== false && p.hasCustomOverride && normalizeClientPath(p.path) === cleanPath
  );

  if (!match) return null;

  const robotsContent = match.noindex ? 'noindex, nofollow' : match.robots || '';

  return (
    <Helmet prioritizeSeoTags>
      {match.seoTitle && <title>{match.seoTitle}</title>}
      {match.metaDescription && <meta name="description" content={match.metaDescription} />}
      {match.canonicalUrl && <link rel="canonical" href={match.canonicalUrl} />}
      {robotsContent && <meta name="robots" content={robotsContent} />}
      {match.seoTitle && <meta property="og:title" content={match.seoTitle} />}
      {match.metaDescription && <meta property="og:description" content={match.metaDescription} />}
      {match.canonicalUrl && <meta property="og:url" content={match.canonicalUrl} />}
      {match.ogImage && <meta property="og:image" content={match.ogImage} />}
      {match.schemaJson && (
        <script type="application/ld+json">{JSON.stringify(match.schemaJson)}</script>
      )}
    </Helmet>
  );
};

export default DynamicSeoOverride;
