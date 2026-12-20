import { Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import NotFound from './NotFound';
import { normalizeClientPath, usePublicStaticPages } from '@/components/DynamicSeoOverride';

/**
 * Renders custom static/location landing pages created via the SEO Engine / Admin Static Pages API.
 * Falls back cleanly to <NotFound /> when no published custom static page matches the current URL.
 */
const CustomStaticPage = () => {
  const { pathname } = useLocation();
  const { data: pages, isLoading } = usePublicStaticPages();

  const cleanPath = normalizeClientPath(pathname);
  const page = (pages || []).find(
    (p) => !p.isBuiltin && p.isPublished !== false && normalizeClientPath(p.path) === cleanPath
  );

  if (isLoading && !page) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
      </div>
    );
  }

  if (!page) {
    return <NotFound />;
  }

  const faqSchema =
    page.faqs && page.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: page.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        }
      : null;

  return (
    <main className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <Helmet prioritizeSeoTags>
        <title>{page.seoTitle || `${page.h1} | Spring Blossoms Florist`}</title>
        {page.metaDescription && <meta name="description" content={page.metaDescription} />}
        {page.canonicalUrl && <link rel="canonical" href={page.canonicalUrl} />}
        {page.noindex && <meta name="robots" content="noindex, nofollow" />}
        {faqSchema && <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>}
        {page.schemaJson && <script type="application/ld+json">{JSON.stringify(page.schemaJson)}</script>}
      </Helmet>

      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground flex items-center gap-2">
        <Link to="/" className="hover:underline">Home</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{page.h1 || page.label}</span>
      </nav>

      <header className="space-y-3 border-b pb-6">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          {page.h1 || page.label}
        </h1>
        {page.heroSubtitle && (
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            {page.heroSubtitle}
          </p>
        )}
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            to="/shop"
            className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition"
          >
            Shop Fresh Flowers &amp; Cakes
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center rounded-md border px-5 py-2.5 text-sm font-medium hover:bg-accent transition"
          >
            Contact Studio (+91 99496 83222)
          </Link>
        </div>
      </header>

      {page.bodySections && page.bodySections.length > 0 && (
        <div className="space-y-6">
          {page.bodySections.map((sec, idx) => (
            <section key={idx} className="space-y-2">
              {sec.heading && (
                <h2 className="text-2xl font-semibold text-foreground">{sec.heading}</h2>
              )}
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{sec.body}</p>
            </section>
          ))}
        </div>
      )}

      {page.faqs && page.faqs.length > 0 && (
        <section className="space-y-4 pt-4 border-t">
          <h2 className="text-2xl font-semibold text-foreground">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {page.faqs.map((faq, idx) => (
              <article key={idx} className="rounded-lg border p-4 bg-card">
                <h3 className="font-semibold text-foreground mb-1">{faq.question}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

export default CustomStaticPage;
