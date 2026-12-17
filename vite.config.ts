import { defineConfig, type ViteDevServer, type PreviewServer } from "vite";
import react from "@vitejs/plugin-react-swc";
import { componentTagger } from "lovable-tagger";
import compression from "vite-plugin-compression";
import path from "path";
import fs from "fs";
import http, { type IncomingMessage, type ServerResponse } from "http";
import https from "https";
import { SEO_ROUTE_MAP } from "./seoRoutes.config";

const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const buildPrerenderedMainHtml = (seo: (typeof SEO_ROUTE_MAP)[string]): string => {
  const safeH1 = escapeHtml(seo.h1);
  const safeIntro = escapeHtml(seo.intro || seo.description);
  const highlightsHtml = (seo.highlights || [])
    .map(
      (item) => `
        <section style="margin-bottom: 1.75rem; padding: 1.25rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #ffffff;">
          <h2 style="font-size: 1.35rem; font-weight: 800; color: #0f172a; margin-bottom: 0.5rem;">${escapeHtml(item.h2)}</h2>
          <p style="font-size: 0.95rem; color: #475569; line-height: 1.6; margin: 0;">${escapeHtml(item.body)}</p>
        </section>`
    )
    .join("");

  const customLinksHtml = (seo.links && seo.links.length > 0)
    ? `<section style="margin: 1.75rem 0; padding: 1.25rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #ffffff;">
          <h2 style="font-size: 1.2rem; font-weight: 800; color: #0f172a; margin-bottom: 0.75rem;">Featured Links &amp; Guides</h2>
          <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.65rem; font-size: 0.9rem;">
            ${seo.links.map((item) => `<li><a href="${escapeHtml(item.href)}" style="color: #be123c; font-weight: 600; text-decoration: none;">${escapeHtml(item.label)}</a></li>`).join("")}
          </ul>
        </section>`
    : "";

  return `<main style="max-width: 1080px; margin: 0 auto; padding: 2.5rem 1rem;">
        <section style="text-align: center; margin-bottom: 2.5rem;">
          <h1 style="font-size: 2.25rem; font-weight: 900; color: #0f172a; line-height: 1.25; margin-bottom: 1rem;">${safeH1}</h1>
          <p style="font-size: 1.05rem; color: #475569; max-width: 780px; margin: 0 auto 1.5rem; line-height: 1.65;">${safeIntro}</p>
        </section>${highlightsHtml}${customLinksHtml}
        <nav aria-label="Related Collections" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem; margin: 2rem 0; font-size: 0.875rem; font-weight: 600;">
          <a href="/shop" style="color: #e11d48; text-decoration: none;">Shop All</a>
          <a href="/occasions" style="color: #334155; text-decoration: none;">Occasions</a>
          <a href="/birthday" style="color: #334155; text-decoration: none;">Birthday Flowers</a>
          <a href="/roses" style="color: #334155; text-decoration: none;">Rose Bouquets</a>
          <a href="/bouquets" style="color: #334155; text-decoration: none;">Flower Bouquets</a>
          <a href="/orchids" style="color: #334155; text-decoration: none;">Orchids</a>
          <a href="/lilies" style="color: #334155; text-decoration: none;">Lilies</a>
          <a href="/sunflowers" style="color: #334155; text-decoration: none;">Sunflowers</a>
          <a href="/hydrangea" style="color: #334155; text-decoration: none;">Hydrangeas</a>
          <a href="/carnation" style="color: #334155; text-decoration: none;">Carnations</a>
          <a href="/cakes" style="color: #334155; text-decoration: none;">Cakes</a>
          <a href="/combos" style="color: #334155; text-decoration: none;">Combos</a>
          <a href="/plants" style="color: #047857; text-decoration: none;">Buy Plants Online</a>
          <a href="/flower-delivery-hyderabad" style="color: #be123c; text-decoration: none;">Hyderabad Flowers</a>
          <a href="/cake-delivery-hyderabad" style="color: #92400e; text-decoration: none;">Hyderabad Cakes</a>
          <a href="/flower-delivery-secunderabad" style="color: #0369a1; text-decoration: none;">Secunderabad Flowers</a>
          <a href="/cake-delivery-secunderabad" style="color: #92400e; text-decoration: none;">Secunderabad Cakes</a>
          <a href="/blog" style="color: #334155; text-decoration: none;">Floral Blog</a>
          <a href="/faq" style="color: #334155; text-decoration: none;">FAQ</a>
          <a href="/terms" style="color: #334155; text-decoration: none;">Terms</a>
        </nav>
        <footer style="border-top: 1px solid #e2e8f0; padding-top: 1.5rem; text-align: center; font-size: 0.85rem; color: #64748b;">
          <p style="font-weight: 700; color: #1e293b; margin-bottom: 0.25rem;">Spring Blossoms Florist &mdash; Mehdipatnam, Hyderabad</p>
          <p style="margin: 0;">Phone: <a href="tel:+919949683222" style="color: #e11d48; text-decoration: none;">+91 99496 83222</a> | Email: <a href="mailto:contact@sbflorist.in" style="color: #e11d48; text-decoration: none;">contact@sbflorist.in</a></p>
        </footer>
      </main>`;
};

const buildGoneHtml = (): string => `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>410 Gone — Collection No Longer Available | Spring Blossoms Florist</title>
    <meta name="robots" content="noindex, nofollow" />
    <style>
      body { font-family: 'Plus Jakarta Sans', Inter, system-ui, sans-serif; background: #faf8f5; color: #0f172a; margin: 0; display: flex; min-height: 100vh; align-items: center; justify-content: center; padding: 1.5rem; }
      main { max-width: 520px; width: 100%; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 1.25rem; padding: 2.25rem; text-align: center; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.05); }
      h1 { font-size: 2rem; font-weight: 800; margin: 0 0 0.75rem; color: #0f172a; }
      p { color: #475569; line-height: 1.6; margin: 0 0 1.5rem; font-size: 0.95rem; }
      .links { display: flex; flex-wrap: wrap; gap: 0.65rem; justify-content: center; }
      a { text-decoration: none; font-weight: 600; font-size: 0.875rem; padding: 0.65rem 1.1rem; border-radius: 0.75rem; border: 1px solid #e2e8f0; color: #334155; background: #ffffff; }
      a.primary { background: #be123c; color: #ffffff; border-color: #be123c; }
    </style>
  </head>
  <body>
    <main>
      <h1>Collection No Longer Available</h1>
      <p>This collection has been permanently discontinued from our Hyderabad catalog. Explore our active flower bouquets, baskets, celebration cakes, and gift hampers below.</p>
      <div class="links">
        <a href="/shop" class="primary">Browse Full Catalog</a>
        <a href="/baskets">Flower &amp; Gift Baskets</a>
        <a href="/gift-hampers">Gift Hampers</a>
        <a href="/combos">Flower &amp; Cake Combos</a>
        <a href="/">Return Home</a>
      </div>
    </main>
  </body>
</html>`;

const buildNotFoundSpaShell = (html: string): string => {
  let shell = buildCanonicalFreeSpaShell(html);
  shell = shell.replace(/<title>[\s\S]*?<\/title>/i, "<title>404 Page Not Found | Spring Blossoms Florist</title>");
  shell = shell.replace(
    /<meta\s+name="robots"\s+content="[^"]*"[^>]*>/i,
    '<meta name="robots" content="noindex, nofollow" data-rh="true" />'
  );
  return shell;
};

const buildWishlistSpaShell = (html: string): string => {
  let shell = buildCanonicalFreeSpaShell(html);
  shell = shell.replace(/<title>[\s\S]*?<\/title>/i, "<title>Your Wishlist | Spring Blossoms Florist</title>");
  shell = shell.replace(
    /<meta\s+name="description"\s+content="[^"]*"[^>]*>/i,
    '<meta name="description" content="View and manage your saved flower bouquets, cakes, plants, and gifts at Spring Blossoms Florist." data-rh="true" />'
  );
  shell = shell.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"[^>]*>/i,
    '<meta property="og:title" content="Your Wishlist | Spring Blossoms Florist" data-rh="true" />'
  );
  shell = shell.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"[^>]*>/i,
    '<meta name="twitter:title" content="Your Wishlist | Spring Blossoms Florist" data-rh="true" />'
  );
  shell = shell.replace(
    /<meta\s+name="robots"\s+content="[^"]*"[^>]*>/i,
    '<meta name="robots" content="noindex, follow" data-rh="true" />'
  );
  return shell;
};

interface PrerenderProductRecord {
  id: string;
  title: string;
  description?: string;
  price: number;
  discount?: number;
  stock?: number;
  isAvailable?: boolean;
  category?: string;
  images?: string[];
  seoSettings?: Record<string, any>;
}

const buildPrerenderedProductHtml = (
  baseHtml: string,
  prod: PrerenderProductRecord,
  seenTitles?: Set<string>
): string => {
  const id = String(prod.id || '').trim();
  const title = String(prod.title || 'Handcrafted Floral Gift').trim();
  const categoryName = String(prod.category || 'Flowers').trim();
  const finalPrice = prod.discount && Number(prod.discount) > 0
    ? Math.round(Number(prod.price) * (1 - Number(prod.discount) / 100))
    : Math.round(Number(prod.price) || 0);
  const rawDesc = String(prod.description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const richDesc = rawDesc.length >= 60
    ? rawDesc
    : `${title} handcrafted fresh by Spring Blossoms Florist in Mehdipatnam, Hyderabad. Order online for same-day (before 6:00 PM IST) and midnight delivery across Hyderabad and Secunderabad.${rawDesc ? ` ${rawDesc}.` : ''}`;
  const metaDesc = richDesc.length > 158 ? `${richDesc.slice(0, 155).trim()}...` : richDesc;
  let pageTitle = `${prod.seoSettings?.seoTitle || prod.seoSettings?.metaTitle || `${title} | Spring Blossoms Florist`}`.trim();
  if (seenTitles && seenTitles.has(pageTitle.toLowerCase())) {
    const fullTitleCandidate = `${title} | SBFlorist Hyderabad`;
    if (!seenTitles.has(fullTitleCandidate.toLowerCase())) {
      pageTitle = fullTitleCandidate;
    } else {
      pageTitle = `${title} (₹${finalPrice.toLocaleString('en-IN')}) | SBFlorist Hyderabad`;
    }
  }
  seenTitles?.add(pageTitle.toLowerCase());
  const canonical = `https://sbflorist.in/product/${id}`;
  const rawPrimaryImg = (Array.isArray(prod.images) && prod.images[0]) || '/images/og-preview.jpg';
  const primaryImg = rawPrimaryImg.startsWith('/') ? `https://sbflorist.in${rawPrimaryImg}` : rawPrimaryImg;
  const inStock = prod.isAvailable !== false && (prod.stock === undefined || Number(prod.stock) > 0);
  const availabilityUrl = inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';

  const productSchema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: title,
    description: metaDesc,
    category: categoryName,
    brand: { '@type': 'Brand', name: 'Spring Blossoms Florist' },
    image: (Array.isArray(prod.images) && prod.images.length > 0)
      ? prod.images.map((img) => (img.startsWith('/') ? `https://sbflorist.in${img}` : img))
      : [primaryImg],
    sku: id,
    offers: {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: 'INR',
      price: finalPrice,
      priceValidUntil: '2026-12-31',
      itemCondition: 'https://schema.org/NewCondition',
      availability: availabilityUrl,
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'IN',
        returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: finalPrice >= 999 ? '0' : '150',
          currency: 'INR',
        },
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'IN',
          addressRegion: 'Telangana',
        },
      },
      seller: {
        '@type': 'Florist',
        '@id': 'https://sbflorist.in/#organization',
        name: 'Spring Blossoms Florist',
        url: 'https://sbflorist.in/',
      },
    },
  }).replace(/</g, '\\u003c');

  const safeTitle = escapeHtml(pageTitle);
  const safeDesc = escapeHtml(metaDesc);
  const safeH1 = escapeHtml(title);
  const safeImg = escapeHtml(primaryImg);
  const safeCat = escapeHtml(categoryName);

  const productMainHtml = `<main style="max-width: 1080px; margin: 0 auto; padding: 2rem 1rem; font-family: 'Plus Jakarta Sans', Inter, system-ui, sans-serif;">
        <nav aria-label="Breadcrumb" style="font-size: 0.85rem; color: #64748b; margin-bottom: 1.25rem;">
          <a href="/" style="color: #64748b; text-decoration: none;">Home</a> &rsaquo;
          <a href="/shop" style="color: #64748b; text-decoration: none;">Shop</a> &rsaquo;
          <span>${safeH1}</span>
        </nav>
        <article style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; align-items: start; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 1.25rem; padding: 1.5rem;">
          <div>
            <img src="${safeImg}" alt="${safeH1} — Spring Blossoms Florist Hyderabad" width="600" height="600" decoding="async" style="width: 100%; height: auto; border-radius: 1rem; object-fit: cover;" />
          </div>
          <div>
            <p style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #be123c; margin: 0 0 0.5rem;">${safeCat}</p>
            <h1 style="font-size: 1.9rem; font-weight: 800; color: #0f172a; line-height: 1.25; margin: 0 0 0.75rem;">${safeH1}</h1>
            <p style="font-size: 1.5rem; font-weight: 800; color: #0f172a; margin: 0 0 0.5rem;">₹${finalPrice.toLocaleString('en-IN')}</p>
            <p style="font-size: 0.875rem; font-weight: 600; color: ${inStock ? '#047857' : '#b91c1c'}; margin: 0 0 1rem;">${inStock ? 'In Stock — Available for Same-Day & Midnight Delivery in Hyderabad & Secunderabad' : 'Currently Out of Stock'}</p>
            <p style="font-size: 0.95rem; color: #475569; line-height: 1.65; margin: 0 0 1.25rem;">${escapeHtml(richDesc)}</p>
            <ul style="font-size: 0.875rem; color: #334155; padding-left: 1.25rem; line-height: 1.7; margin: 0 0 1.25rem;">
              <li>Handcrafted fresh at our Mehdipatnam, Hyderabad studio (Est. July 2006)</li>
              <li>Same-day delivery across eligible Hyderabad &amp; Secunderabad pin codes (order before 6:00 PM IST)</li>
              <li>Complimentary personalized gift message card included at checkout</li>
            </ul>
            <a href="/shop" style="display: inline-block; background: #be123c; color: #ffffff; padding: 0.7rem 1.35rem; border-radius: 0.75rem; text-decoration: none; font-weight: 700; font-size: 0.9rem;">Explore More Flowers &amp; Gifts</a>
          </div>
        </article>
      </main>`;

  let updated = baseHtml;
  updated = updated.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  updated = updated.replace(/<meta\s+name="description"\s+content="[^"]*"[^>]*>/i, `<meta name="description" content="${safeDesc}" data-rh="true" />`);
  updated = updated.replace(/<meta\s+property="og:title"\s+content="[^"]*"[^>]*>/i, `<meta property="og:title" content="${safeTitle}" data-rh="true" />`);
  updated = updated.replace(/<meta\s+property="og:description"\s+content="[^"]*"[^>]*>/i, `<meta property="og:description" content="${safeDesc}" data-rh="true" />`);
  updated = updated.replace(/<meta\s+property="og:type"\s+content="[^"]*"[^>]*>/i, `<meta property="og:type" content="product" data-rh="true" />`);
  updated = updated.replace(/<meta\s+property="og:url"\s+content="[^"]*"[^>]*>/i, `<meta property="og:url" content="${canonical}" data-rh="true" />`);
  updated = updated.replace(/<meta\s+property="og:image"\s+content="[^"]*"[^>]*>/i, `<meta property="og:image" content="${safeImg}" data-rh="true" />`);
  updated = updated.replace(/<meta\s+name="twitter:title"\s+content="[^"]*"[^>]*>/i, `<meta name="twitter:title" content="${safeTitle}" data-rh="true" />`);
  updated = updated.replace(/<meta\s+name="twitter:description"\s+content="[^"]*"[^>]*>/i, `<meta name="twitter:description" content="${safeDesc}" data-rh="true" />`);
  updated = updated.replace(/<meta\s+name="twitter:image"\s+content="[^"]*"[^>]*>/i, `<meta name="twitter:image" content="${safeImg}" data-rh="true" />`);
  updated = updated.replace(/<link\s+rel="canonical"\s+href="[^"]*"[^>]*>/i, `<link rel="canonical" href="${canonical}" data-rh="true" />`);
  updated = updated.replace(/<script\s+type="application\/ld\+json"\s+data-prerendered-seo="home">[\s\S]*?<\/script>\s*/gi, "");
  updated = updated.replace(/<\/head>/i, `    <script type="application/ld+json" data-prerendered-seo="product">${productSchema}</script>\n  </head>`);
  updated = updated.replace(/<main[\s\S]*?<\/main>/i, productMainHtml);
  return updated;
};

const fetchActiveProductsForPrerender = async (apiBaseUrl: string): Promise<PrerenderProductRecord[]> => {
  const snapshotPath = path.resolve(__dirname, 'scripts', 'prerender-products.snapshot.json');
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(`${apiBaseUrl.replace(/\/+$/, '')}/api/products`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);
    if (res.ok) {
      const json: any = await res.json();
      const rawList = Array.isArray(json?.products) ? json.products : (Array.isArray(json) ? json : []);
      if (rawList.length > 0) {
        return rawList
          .filter((p: any) => (p._id || p.id) && !p.hidden)
          .map((p: any) => ({
            id: String(p._id || p.id),
            title: String(p.title || p.name || ''),
            description: String(p.description || ''),
            price: Number(p.price || 0),
            discount: Number(p.discount || 0),
            stock: p.countInStock ?? p.stock,
            isAvailable: p.isAvailable,
            category: typeof p.category === 'string' ? p.category : (p.category?.name || 'Flowers'),
            images: Array.isArray(p.images) ? p.images : [],
            seoSettings: p.seoSettings || {},
          }));
      }
    }
  } catch {
    // Offline or sandboxed build — gracefully fall back to local catalog snapshot
  }

  if (fs.existsSync(snapshotPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(snapshotPath, 'utf-8'));
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [];
};

const buildCanonicalFreeSpaShell = (html: string): string => {
  let shell = html;
  shell = shell.replace(/<link\s+rel="canonical"\s+href="[^"]*"[^>]*>\s*/i, "");
  shell = shell.replace(/<meta\s+property="og:url"\s+content="[^"]*"[^>]*>\s*/i, "");
  shell = shell.replace(
    /<script\s+type="application\/ld\+json"\s+data-prerendered-seo="home">[\s\S]*?<\/script>\s*/gi,
    ""
  );
  shell = shell.replace(
    /<div\s+id="root">[\s\S]*<\/div>\s*(?=<\/body>)/i,
    '<div id="root"></div>\n  '
  );
  return shell;
};

const applyRouteSeoToHtml = (html: string, routePath: string): string => {
  const normalizedPath = routePath.split("?")[0].replace(/\/+$/, "") || "/";
  const seo = SEO_ROUTE_MAP[normalizedPath];
  if (!seo) return html;

  const safeTitle = escapeHtml(seo.title);
  const safeDesc = escapeHtml(seo.description);
  const safeCanonical = escapeHtml(seo.canonical);

  const webPageSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${seo.canonical}#webpage`,
        name: seo.h1,
        description: seo.description,
        url: seo.canonical,
        inLanguage: "en-IN",
        isPartOf: { "@id": "https://sbflorist.in/#website" },
        about: { "@id": "https://sbflorist.in/#organization" },
        breadcrumb: { "@id": `${seo.canonical}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${seo.canonical}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://sbflorist.in/" },
          { "@type": "ListItem", position: 2, name: seo.h1, item: seo.canonical },
        ],
      },
    ],
  }).replace(/</g, "\\u003c");

  let updated = html;
  updated = updated.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  updated = updated.replace(
    /<meta\s+name="description"\s+content="[^"]*"[^>]*>/i,
    `<meta name="description" content="${safeDesc}" data-rh="true" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"[^>]*>/i,
    `<meta property="og:title" content="${safeTitle}" data-rh="true" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"[^>]*>/i,
    `<meta property="og:description" content="${safeDesc}" data-rh="true" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"[^>]*>/i,
    `<meta property="og:url" content="${safeCanonical}" data-rh="true" />`
  );
  updated = updated.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"[^>]*>/i,
    `<meta name="twitter:title" content="${safeTitle}" data-rh="true" />`
  );
  updated = updated.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"[^>]*>/i,
    `<meta name="twitter:description" content="${safeDesc}" data-rh="true" />`
  );
  updated = updated.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"[^>]*>/i,
    `<link rel="canonical" href="${safeCanonical}" data-rh="true" />`
  );
  updated = updated.replace(
    /<script\s+type="application\/ld\+json"\s+data-prerendered-seo="home">[\s\S]*?<\/script>\s*/gi,
    ""
  );
  updated = updated.replace(
    /<\/head>/i,
    `    <script type="application/ld+json" data-prerendered-seo="route">${webPageSchema}</script>\n  </head>`
  );
  updated = updated.replace(
    /<main[\s\S]*?<\/main>/i,
    buildPrerenderedMainHtml(seo)
  );

  return updated;
};

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const isProd = mode === 'production';
  const backendTarget = process.env.VITE_BACKEND_URL || (isProd ? 'https://api.sbflorist.in' : 'http://127.0.0.1:5000');

  const proxySitemapRequest = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url && /^\/sitemap.*\.xml(\?.*)?$/.test(req.url)) {
      const serveStaticXmlFallback = () => {
        const cleanFile = (req.url || '/sitemap.xml').split('?')[0].replace(/^\/+/, '') || 'sitemap.xml';
        const distFile = path.resolve(__dirname, 'dist', cleanFile);
        const publicFile = path.resolve(__dirname, 'public', cleanFile);
        const targetFile = fs.existsSync(distFile) ? distFile : (fs.existsSync(publicFile) ? publicFile : null);
        if (targetFile) {
          const xmlContent = fs.readFileSync(targetFile, 'utf-8');
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.setHeader('Cache-Control', 'public, max-age=3600');
          res.end(xmlContent);
          return;
        }
        next();
      };

      try {
        const targetUrl = new URL(req.url, backendTarget);
        const isTargetHttps = targetUrl.protocol === 'https:';
        const client = isTargetHttps ? https : http;
        const proxyReq = client.request(targetUrl, {
          method: req.method || 'GET',
          headers: {
            ...req.headers,
            host: targetUrl.host,
            accept: 'application/xml, text/xml;q=0.9, */*;q=0.8'
          }
        }, (proxyRes) => {
          const contentType = String(proxyRes.headers['content-type'] || '').toLowerCase();
          if ((proxyRes.statusCode || 500) >= 400 || !contentType.includes('xml')) {
            proxyRes.resume();
            serveStaticXmlFallback();
            return;
          }
          res.writeHead(proxyRes.statusCode || 200, {
            ...proxyRes.headers,
            'content-type': 'application/xml; charset=utf-8'
          });
          proxyRes.pipe(res);
        });
        proxyReq.on('error', () => serveStaticXmlFallback());
        req.pipe(proxyReq);
        return;
      } catch (err) {
        serveStaticXmlFallback();
        return;
      }
    }
    next();
  };

  return {
  base: '/',
  server: {
    host: "::",
    port: 8081,
    // Enable SPA fallback for development
    historyApiFallback: true,
    proxy: {
      '/api': {
        target: isProd ? 'https://api.sbflorist.in' : 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  plugins: [
    react(),
    {
      name: 'sitemap-and-seo-route-plugin',
      transformIndexHtml(html, ctx) {
        const reqUrl = ctx.originalUrl || ctx.path || '/';
        return applyRouteSeoToHtml(html, reqUrl);
      },
      configureServer(server: ViteDevServer) {
        server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: (err?: unknown) => void) => {
          proxySitemapRequest(req, res, () => next());
        });
      },
      configurePreviewServer(server: PreviewServer) {
        server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: (err?: unknown) => void) => {
          proxySitemapRequest(req, res, () => {
            const rawUrl = (req.url || '/').split('?')[0].replace(/\/+$/, '') || '/';
            if (req.method === 'GET' && SEO_ROUTE_MAP[rawUrl]) {
              const distIndex = path.resolve(__dirname, 'dist', 'index.html');
              if (fs.existsSync(distIndex)) {
                const baseHtml = fs.readFileSync(distIndex, 'utf-8');
                const routeHtml = applyRouteSeoToHtml(baseHtml, rawUrl);
                res.statusCode = 200;
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                res.end(routeHtml);
                return;
              }
            }
            next();
          });
        });
      },
      async closeBundle() {
        const distDir = path.resolve(__dirname, 'dist');
        const distIndex = path.join(distDir, 'index.html');
        if (!fs.existsSync(distIndex)) return;

        const baseHtml = fs.readFileSync(distIndex, 'utf-8');

        // Emit canonical-free SPA shell, dedicated wishlist shell, noindex 404 SPA shell, and static 410 Gone page
        fs.writeFileSync(path.join(distDir, '_spa.html'), buildCanonicalFreeSpaShell(baseHtml), 'utf-8');
        fs.writeFileSync(path.join(distDir, '_wishlist.html'), buildWishlistSpaShell(baseHtml), 'utf-8');
        fs.writeFileSync(path.join(distDir, '_not_found.html'), buildNotFoundSpaShell(baseHtml), 'utf-8');
        fs.writeFileSync(path.join(distDir, '_gone.html'), buildGoneHtml(), 'utf-8');

        for (const routePath of Object.keys(SEO_ROUTE_MAP)) {
          const relativeRoute = routePath.replace(/^\/+/, '');
          if (!relativeRoute) continue;
          const routeHtml = applyRouteSeoToHtml(baseHtml, routePath);
          const targetDir = path.join(distDir, relativeRoute);
          fs.mkdirSync(targetDir, { recursive: true });
          fs.writeFileSync(path.join(targetDir, 'index.html'), routeHtml, 'utf-8');
        }

        // Prerender all active product pages (/product/<id>/index.html) for instant HTTP 200 crawlable HTML
        const activeProducts = await fetchActiveProductsForPrerender(backendTarget);
        const seenProductTitles = new Set<string>(
          Object.values(SEO_ROUTE_MAP).map((entry) => entry.title.trim().toLowerCase())
        );
        let prerenderedProducts = 0;
        for (const prod of activeProducts) {
          if (!prod.id || /[\\/?#]/.test(prod.id)) continue;
          const prodDir = path.join(distDir, 'product', prod.id);
          fs.mkdirSync(prodDir, { recursive: true });
          fs.writeFileSync(
            path.join(prodDir, 'index.html'),
            buildPrerenderedProductHtml(baseHtml, prod, seenProductTitles),
            'utf-8'
          );
          prerenderedProducts++;
        }
        if (prerenderedProducts > 0) {
          console.log(`[seo-prerender] Generated ${prerenderedProducts} product HTML pages under dist/product/`);
        }
      },
    },
    mode === 'development' && componentTagger(),
    // Add compression plugin for production builds
    mode === 'production' && compression({
      algorithm: 'gzip',
      ext: '.gz',
      threshold: 1024, // Only compress files larger than 1KB
      deleteOriginFile: false,
    }),
    // Add Brotli compression for better compression ratio
    mode === 'production' && compression({
      algorithm: 'brotliCompress',
      ext: '.br',
      threshold: 1024,
      deleteOriginFile: false,
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "react": path.resolve(__dirname, "./node_modules/react"),
      "react-dom": path.resolve(__dirname, "./node_modules/react-dom"),
    },
    dedupe: ['react', 'react-dom'],
  },
  // Optimize build for better performance
  build: {
    // Enable source maps for production debugging (optional, disable for smaller builds)
    sourcemap: false,
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000,
    // Optimize rollup options for better code splitting
    rollupOptions: {
      output: {
        // Optimize chunk file names
        chunkFileNames: () => {
          return `assets/[name]-[hash].js`;
        },
        // Optimize asset file names
        assetFileNames: (assetInfo) => {
          const name = assetInfo.name || '';
          const info = name.split('.');
          const extType = info.length > 1 ? info[info.length - 1] : 'bin';
          if (name && /\.(png|jpe?g|svg|gif|tiff|bmp|ico)$/i.test(name)) {
            return `assets/images/[name]-[hash].${extType}`;
          } else if (name && /\.(woff2?|eot|ttf|otf)$/i.test(name)) {
            return `assets/fonts/[name]-[hash].${extType}`;
          }
          return `assets/[name]-[hash].${extType}`;
        }
      }
    },
    // Optimize minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: mode === 'production',
        drop_debugger: mode === 'production',
        pure_funcs: mode === 'production' ? ['console.log', 'console.info'] : []
      }
    },
    // Enable CSS code splitting
    cssCodeSplit: true,
    // Optimize assets
    assetsInlineLimit: 4096, // Inline assets smaller than 4kb
  },
  // Performance optimizations
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'axios',
      'framer-motion',
      'date-fns',
      'recharts',
      'react-signature-canvas',
    ],
    exclude: ['@dnd-kit/core', '@dnd-kit/sortable'] // These can be loaded dynamically
  },
  // Preview server settings for production testing
  preview: {
    port: 8081,
    host: "::",
    // Enable SPA fallback for preview mode
    historyApiFallback: true,
  },
};
});
