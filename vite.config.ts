import { defineConfig, type ViteDevServer, type PreviewServer } from "vite";
import react from "@vitejs/plugin-react-swc";
import { componentTagger } from "lovable-tagger";
import compression from "vite-plugin-compression";
import path from "path";
import fs from "fs";
import http, { type IncomingMessage, type ServerResponse } from "http";
import https from "https";
import zlib from "zlib";
import { SEO_ROUTE_MAP } from "./seoRoutes.config";

const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const buildPrerenderedMainHtml = (
  seo: (typeof SEO_ROUTE_MAP)[string],
  matchedProducts: PrerenderProductRecord[] = []
): string => {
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

  const productsHtml = matchedProducts.length > 0
    ? `<section aria-label="Available Products" style="margin: 1.75rem 0; padding: 1.25rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #ffffff;">
          <h2 style="font-size: 1.25rem; font-weight: 800; color: #0f172a; margin-bottom: 0.85rem;">Featured Arrangements &amp; Gifts (${matchedProducts.length})</h2>
          <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.75rem; font-size: 0.875rem;">
            ${matchedProducts.map((prod) => {
              const effectivePrice = prod.discount && Number(prod.discount) > 0
                ? Math.round(Number(prod.price) * (1 - Number(prod.discount) / 100))
                : Math.round(Number(prod.price) || 0);
              return `<li style="border: 1px solid #f1f5f9; border-radius: 0.6rem; padding: 0.75rem; background: #faf8f5;"><a href="/product/${escapeHtml(prod.id)}" style="color: #0f172a; font-weight: 700; text-decoration: none; display: block; margin-bottom: 0.25rem;">${escapeHtml(prod.title)}</a><span style="color: #be123c; font-weight: 700;">₹${effectivePrice.toLocaleString('en-IN')}</span></li>`;
            }).join("")}
          </ul>
        </section>`
    : "";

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
        </section>${highlightsHtml}${productsHtml}${customLinksHtml}
        <nav aria-label="Related Collections" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem; margin: 2rem 0; font-size: 0.875rem; font-weight: 600;">
          <a href="/shop" style="color: #e11d48; text-decoration: none;">Shop All</a>
          <a href="/flowers" style="color: #334155; text-decoration: none;">Buy Flowers Online</a>
          <a href="/shop/flowers" style="color: #334155; text-decoration: none;">Shop Flower Bouquets</a>
          <a href="/occasions" style="color: #334155; text-decoration: none;">Occasions</a>
          <a href="/gift-hampers" style="color: #334155; text-decoration: none;">Gift Hampers</a>
          <a href="/flower-delivery-gachibowli" style="color: #be123c; text-decoration: none;">Florist in Gachibowli</a>
          <a href="/birthday" style="color: #334155; text-decoration: none;">Birthday Flowers</a>
          <a href="/roses" style="color: #334155; text-decoration: none;">Rose Bouquets</a>
          <a href="/bouquets" style="color: #334155; text-decoration: none;">Flower Bouquets</a>
          <a href="/baskets" style="color: #334155; text-decoration: none;">Gift Baskets</a>
          <a href="/chocolate-baskets" style="color: #334155; text-decoration: none;">Chocolate Baskets</a>
          <a href="/premium-chocolates" style="color: #334155; text-decoration: none;">Premium Chocolates</a>
          <a href="/orchids" style="color: #334155; text-decoration: none;">Orchids</a>
          <a href="/lilies" style="color: #334155; text-decoration: none;">Lilies</a>
          <a href="/sunflowers" style="color: #334155; text-decoration: none;">Sunflowers</a>
          <a href="/hydrangea" style="color: #334155; text-decoration: none;">Hydrangeas</a>
          <a href="/carnation" style="color: #334155; text-decoration: none;">Carnations</a>
          <a href="/cakes" style="color: #334155; text-decoration: none;">Cakes</a>
          <a href="/combos" style="color: #334155; text-decoration: none;">Combos</a>
          <a href="/combo-packs" style="color: #334155; text-decoration: none;">Combo Packs</a>
          <a href="/anniversary-gifts" style="color: #334155; text-decoration: none;">Anniversary Gifts</a>
          <a href="/love-arrangements" style="color: #334155; text-decoration: none;">Love Arrangements</a>
          <a href="/kids-birthday" style="color: #334155; text-decoration: none;">Kids Birthday</a>
          <a href="/party-arrangements" style="color: #334155; text-decoration: none;">Party Arrangements</a>
          <a href="/valentine-shop" style="color: #334155; text-decoration: none;">Valentine&apos;s Shop</a>
          <a href="/plants" style="color: #047857; text-decoration: none;">Buy Plants Online</a>
          <a href="/flower-delivery-hyderabad" style="color: #be123c; text-decoration: none;">Hyderabad Flowers</a>
          <a href="/cake-delivery-hyderabad" style="color: #92400e; text-decoration: none;">Hyderabad Cakes</a>
          <a href="/flower-delivery-secunderabad" style="color: #0369a1; text-decoration: none;">Secunderabad Flowers</a>
          <a href="/cake-delivery-secunderabad" style="color: #92400e; text-decoration: none;">Secunderabad Cakes</a>
          <a href="/blog" style="color: #334155; text-decoration: none;">Floral Blog</a>
          <a href="/faq" style="color: #334155; text-decoration: none;">FAQ</a>
          <a href="/sitemap" style="color: #334155; text-decoration: none;">Sitemap</a>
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

const getPrerenderCategoryHref = (categoryName: string): string => {
  const c = categoryName.trim().toLowerCase();
  if (c.includes('cake')) return '/cakes';
  if (c.includes('combo')) return '/combos';
  if (c.includes('chocolate')) return '/chocolate-bouquets';
  if (c.includes('basket')) return '/baskets';
  if (c.includes('sympathy')) return '/sympathy';
  if (c.includes('anniversary')) return '/anniversary-gifts';
  if (c.includes('birthday')) return '/birthday';
  if (c.includes('vase')) return '/vase';
  if (c.includes('bouquet')) return '/bouquets';
  if (c.includes('plant')) return '/plants';
  return '/flowers';
};

const getPrerenderProductsForRoute = (
  routePath: string,
  allProducts: PrerenderProductRecord[]
): PrerenderProductRecord[] => {
  if (!allProducts.length) return [];
  const p = routePath.replace(/\/+$/, '') || '/';
  if (p === '/shop' || p === '/sitemap/products') return allProducts;

  const text = (prod: PrerenderProductRecord) =>
    `${prod.title || ''} ${prod.category || ''} ${prod.description || ''}`.toLowerCase();

  if (p === '/flowers' || p === '/shop/flowers') {
    return allProducts.filter((prod) => (prod.category || '').toLowerCase() === 'flowers');
  }
  if (p === '/baskets' || p === '/flower-baskets' || p === '/mixed-baskets') {
    return allProducts.filter((prod) => (prod.category || '').toLowerCase().includes('basket') || (prod.title || '').toLowerCase().includes('basket'));
  }
  if (p === '/chocolate-baskets' || p === '/chocolate-bouquets' || p === '/chocolate-gift-sets' || p === '/premium-chocolates' || p === '/shop/chocolates') {
    return allProducts.filter((prod) => /chocolate|ferrero|rocher|truffle|sweet/.test(text(prod)));
  }
  if (p === '/combos' || p === '/combo-packs' || p === '/birthday-combos' || p === '/anniversary-combos') {
    const combos = allProducts.filter((prod) => (prod.category || '').toLowerCase().includes('combo') || (prod.title || '').toLowerCase().includes('combo'));
    if (p === '/birthday-combos') {
      const b = combos.filter((prod) => text(prod).includes('birthday'));
      return b.length > 0 ? b : combos;
    }
    if (p === '/anniversary-combos') {
      const a = combos.filter((prod) => /anniversary|romance|love|rose/.test(text(prod)));
      return a.length > 0 ? a : combos;
    }
    return combos;
  }
  if (p === '/cakes' || p === '/celebration-cakes' || p === '/chocolate-cakes' || p === '/red-velvet-cakes' || p === '/black-forest-cakes' || p === '/fruit-cakes' || p === '/birthday-cakes' || p.startsWith('/cake-delivery-') || p.startsWith('/local/cake-delivery-')) {
    const cakes = allProducts.filter((prod) => (prod.category || '').toLowerCase().includes('cake') || (prod.title || '').toLowerCase().includes('cake'));
    return cakes.slice(0, 24);
  }
  if (p === '/roses' || p === '/premium-roses') {
    return allProducts.filter((prod) => text(prod).includes('rose')).slice(0, 36);
  }
  if (p === '/bouquets' || p === '/birthday-bouquets' || p === '/romantic-bouquets') {
    return allProducts.filter((prod) => text(prod).includes('bouquet')).slice(0, 36);
  }
  if (p === '/orchids') return allProducts.filter((prod) => text(prod).includes('orchid')).slice(0, 24);
  if (p === '/lilies') return allProducts.filter((prod) => /lily|lilies/.test(text(prod))).slice(0, 24);
  if (p === '/sunflowers') return allProducts.filter((prod) => text(prod).includes('sunflower')).slice(0, 24);
  if (p === '/carnation') return allProducts.filter((prod) => text(prod).includes('carnation')).slice(0, 24);
  if (p === '/vase') return allProducts.filter((prod) => text(prod).includes('vase')).slice(0, 24);
  if (p === '/sympathy' || p === '/occasions/sympathy') {
    return allProducts.filter((prod) => (prod.category || '').toLowerCase().includes('sympathy') || /sympathy|peace|tribute|wreath|white/.test(text(prod))).slice(0, 24);
  }
  if (p === '/anniversary-gifts' || p === '/love-arrangements' || p === '/valentine-special' || p === '/valentine-shop' || p === '/occasions/anniversary' || p === '/occasions/romance' || p === '/occasions/love-romance' || p === '/occasions/valentines-day') {
    return allProducts.filter((prod) => /anniversary|romance|love|red rose|heart|ferrero/.test(text(prod))).slice(0, 24);
  }
  if (p === '/birthday' || p === '/kids-birthday' || p === '/party-arrangements' || p === '/occasions/birthday') {
    return allProducts.filter((prod) => /birthday|celebration|teddy|chocolate|cake|basket|bouquet/.test(text(prod))).slice(0, 24);
  }
  if (p === '/gift-hampers') {
    return allProducts.filter((prod) => /hamper|basket|chocolate|teddy|combo/.test(text(prod))).slice(0, 24);
  }
  if (p === '/shop/budget-friendly') {
    return allProducts.filter((prod) => Number(prod.price || 0) <= 1000).slice(0, 24);
  }
  if (p.startsWith('/flower-delivery-')) {
    return allProducts.filter((prod) => !(prod.category || '').toLowerCase().includes('sympathy')).slice(0, 12);
  }
  return [];
};

const getRelatedProductsForPrerender = (
  prod: PrerenderProductRecord,
  index: number,
  allProducts: PrerenderProductRecord[]
): PrerenderProductRecord[] => {
  if (allProducts.length <= 1) return [];
  const sameCategory = allProducts.filter(
    (item) => (item.category || '').toLowerCase() === (prod.category || '').toLowerCase()
  );
  const picked: PrerenderProductRecord[] = [];
  const seen = new Set<string>([prod.id]);
  const add = (item?: PrerenderProductRecord) => {
    if (!item || !item.id || seen.has(item.id)) return;
    seen.add(item.id);
    picked.push(item);
  };

  if (sameCategory.length > 1) {
    const catIdx = Math.max(0, sameCategory.findIndex((item) => item.id === prod.id));
    for (const offset of [1, 2, -1, 3]) {
      if (picked.length >= 4) break;
      add(sameCategory[(catIdx + offset + sameCategory.length) % sameCategory.length]);
    }
  }
  for (const offset of [1, 2, -1, 5, -2, 7]) {
    if (picked.length >= 6) break;
    add(allProducts[(index + offset + allProducts.length) % allProducts.length]);
  }
  return picked;
};

const buildPrerenderedProductHtml = (
  baseHtml: string,
  prod: PrerenderProductRecord,
  seenTitles?: Set<string>,
  relatedProducts: PrerenderProductRecord[] = []
): string => {
  const id = String(prod.id || '').trim();
  const title = String(prod.title || 'Handcrafted Floral Gift').trim();
  const categoryName = String(prod.category || 'Flowers').trim();
  const finalPrice = prod.discount && Number(prod.discount) > 0
    ? Math.round(Number(prod.price) * (1 - Number(prod.discount) / 100))
    : Math.round(Number(prod.price) || 0);
  const rawDesc = String(prod.description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const isSympathy = /sympathy|condolence|funeral|tribute|remembrance/i.test(`${categoryName} ${title}`);
  const richDesc = rawDesc.length >= 60
    ? rawDesc
    : `${title} handcrafted fresh by Spring Blossoms Florist, your trusted florist in Hyderabad (Mehdipatnam studio, Est. July 2006). Order online for same-day delivery before 6:00 PM IST and midnight surprises across Hyderabad, Gachibowli, and Secunderabad.${rawDesc ? ` ${rawDesc}.` : ''}`;
  const metaDesc = richDesc.length > 158 ? `${richDesc.slice(0, 155).trim()}...` : richDesc;
  const rawSeoTitle = String(prod.seoSettings?.seoTitle || prod.seoSettings?.metaTitle || '').trim();
  const titleWords = title.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  const seoTitleHasProductName = Boolean(
    rawSeoTitle && (titleWords.length === 0 || titleWords.some((w) => rawSeoTitle.toLowerCase().includes(w)))
  );
  const defaultProductTitle = `${title} | Florist in Hyderabad | SBFlorist`.length <= 68
    ? `${title} | Florist in Hyderabad | SBFlorist`
    : `${title} | SBFlorist Hyderabad`;
  let pageTitle = seoTitleHasProductName ? rawSeoTitle : defaultProductTitle;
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
    mpn: id,
    offers: {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: 'INR',
      price: finalPrice,
      validFrom: '2026-01-01',
      priceValidUntil: '2027-12-31',
      itemCondition: 'https://schema.org/NewCondition',
      availability: availabilityUrl,
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'IN',
        returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
        merchantReturnLink: 'https://sbflorist.in/refund-policy',
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: '150',
          currency: 'INR',
        },
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'IN',
        },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: {
            '@type': 'QuantitativeValue',
            minValue: 0,
            maxValue: 0,
            unitCode: 'DAY',
          },
          transitTime: {
            '@type': 'QuantitativeValue',
            minValue: 0,
            maxValue: 1,
            unitCode: 'DAY',
          },
        },
      },
      seller: {
        '@type': 'Organization',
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
  const categoryHref = getPrerenderCategoryHref(categoryName);

  const relatedHtml = relatedProducts.length > 0
    ? `<section aria-label="You May Also Like" style="margin-top: 2rem; padding: 1.5rem; border: 1px solid #e2e8f0; border-radius: 1.25rem; background: #ffffff;">
          <h2 style="font-size: 1.25rem; font-weight: 800; color: #0f172a; margin: 0 0 1rem;">You May Also Like</h2>
          <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem; font-size: 0.875rem;">
            ${relatedProducts.map((rel) => {
              const relPrice = rel.discount && Number(rel.discount) > 0
                ? Math.round(Number(rel.price) * (1 - Number(rel.discount) / 100))
                : Math.round(Number(rel.price) || 0);
              return `<li style="border: 1px solid #f1f5f9; border-radius: 0.75rem; padding: 0.75rem; background: #faf8f5;"><a href="/product/${escapeHtml(rel.id)}" style="color: #0f172a; font-weight: 700; text-decoration: none; display: block; margin-bottom: 0.25rem;">${escapeHtml(rel.title)}</a><span style="color: #be123c; font-weight: 700;">₹${relPrice.toLocaleString('en-IN')}</span></li>`;
            }).join("")}
          </ul>
        </section>`
    : "";

  const productMainHtml = `<main style="max-width: 1080px; margin: 0 auto; padding: 2rem 1rem; font-family: 'Plus Jakarta Sans', Inter, system-ui, sans-serif;">
        <nav aria-label="Breadcrumb" style="font-size: 0.85rem; color: #64748b; margin-bottom: 1.25rem;">
          <a href="/" style="color: #64748b; text-decoration: none;">Home</a> &rsaquo;
          <a href="/shop" style="color: #64748b; text-decoration: none;">Shop</a> &rsaquo;
          <a href="${escapeHtml(categoryHref)}" style="color: #64748b; text-decoration: none;">${safeCat}</a> &rsaquo;
          <span>${safeH1}</span>
        </nav>
        <article style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; align-items: start; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 1.25rem; padding: 1.5rem;">
          <div>
            <img src="${safeImg}" alt="${safeH1} — Spring Blossoms Florist Hyderabad" width="600" height="600" decoding="async" style="width: 100%; height: auto; border-radius: 1rem; object-fit: cover;" />
          </div>
          <div>
            <p style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #be123c; margin: 0 0 0.5rem;"><a href="${escapeHtml(categoryHref)}" style="color: #be123c; text-decoration: none;">${safeCat}</a></p>
            <h1 style="font-size: 1.9rem; font-weight: 800; color: #0f172a; line-height: 1.25; margin: 0 0 0.75rem;">${safeH1}</h1>
            <p style="font-size: 1.5rem; font-weight: 800; color: #0f172a; margin: 0 0 0.5rem;">₹${finalPrice.toLocaleString('en-IN')}</p>
            <p style="font-size: 0.875rem; font-weight: 600; color: ${inStock ? '#047857' : '#b91c1c'}; margin: 0 0 1rem;">${inStock ? 'In Stock — Available for Same-Day & Midnight Delivery in Hyderabad & Secunderabad' : 'Currently Out of Stock'}</p>
            <p style="font-size: 0.95rem; color: #475569; line-height: 1.65; margin: 0 0 1.25rem;">${escapeHtml(richDesc)}</p>
            <ul style="font-size: 0.875rem; color: #334155; padding-left: 1.25rem; line-height: 1.7; margin: 0 0 1.25rem;">
              <li>Handcrafted fresh by your trusted <a href="/" style="color: #be123c; text-decoration: none; font-weight: 600;">florist in Hyderabad</a> (Mehdipatnam studio, Est. July 2006)</li>
              <li>Same-day delivery across <a href="/flower-delivery-hyderabad" style="color: #be123c; text-decoration: none; font-weight: 600;">Hyderabad</a>, <a href="/flower-delivery-gachibowli" style="color: #be123c; text-decoration: none; font-weight: 600;">Gachibowli</a>, Jubilee Hills, Banjara Hills, Madhapur, HITEC City &amp; <a href="/flower-delivery-secunderabad" style="color: #be123c; text-decoration: none; font-weight: 600;">Secunderabad</a> (order before 6:00 PM IST)</li>
              ${isSympathy ? '' : '<li>Ideal for <a href="/occasions/new-year" style="color: #be123c; text-decoration: none; font-weight: 600;">New Year 2027 gifts &amp; celebrations</a>, birthdays, anniversaries, and midnight surprises (10:00 PM – 12:00 AM IST)</li>'}
              <li>Complimentary personalized gift message card included at checkout</li>
            </ul>
            <a href="/shop" style="display: inline-block; background: #be123c; color: #ffffff; padding: 0.7rem 1.35rem; border-radius: 0.75rem; text-decoration: none; font-weight: 700; font-size: 0.9rem;">Explore More Flowers &amp; Gifts</a>
          </div>
        </article>
        <section aria-label="Local Florist &amp; Delivery Coverage" style="margin-top: 1.5rem; padding: 1.25rem 1.5rem; border: 1px solid #ffe4e6; border-radius: 1.25rem; background: #fffdf9;">
          <h2 style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin: 0 0 0.5rem;">Local Delivery by Spring Blossoms Florist in Hyderabad &amp; Gachibowli</h2>
          <p style="font-size: 0.875rem; color: #475569; line-height: 1.65; margin: 0 0 0.75rem;">
            Looking for a reliable <a href="/" style="color: #be123c; font-weight: 600; text-decoration: none;">florist in Hyderabad</a> or <a href="/flower-delivery-gachibowli" style="color: #be123c; font-weight: 600; text-decoration: none;">florist in Gachibowli</a>? We hand-deliver ${safeH1} directly from our Mehdipatnam studio across 94 Hyderabad &amp; Secunderabad PIN codes including Gachibowli, Kondapur, Madhapur, HITEC City, Jubilee Hills, and Banjara Hills.${isSympathy ? '' : ' Pre-book or order same-day for <a href="/occasions/new-year" style="color: #be123c; font-weight: 600; text-decoration: none;">New Year 2027 flower &amp; gift delivery in Hyderabad</a>.'}
          </p>
        </section>${relatedHtml}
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

const fetchHomepageSettingsForBootstrap = async (apiBaseUrl: string): Promise<any | null> => {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${apiBaseUrl.replace(/\/+$/, '')}/api/settings/all`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json: any = await res.json();
    return json && typeof json === 'object' ? json : null;
  } catch {
    return null;
  }
};

const buildBootstrapCloudinaryUrl = (imagePath: string, width: number, quality = 'auto'): string => {
  if (!imagePath || typeof imagePath !== 'string') return '';
  if (!imagePath.startsWith('https://res.cloudinary.com')) return imagePath;
  if (imagePath.includes('/c_scale') || imagePath.includes('/q_auto') || imagePath.includes('/f_auto')) {
    return imagePath;
  }
  const parts = imagePath.split('/upload/');
  if (parts.length < 2) return imagePath;
  return `${parts[0]}/upload/c_scale,w_${width},q_${quality},f_auto/${parts[1]}`;
};

const buildHomepageLcpPreloadAndBootstrap = (settings: any): string => {
  if (!settings || typeof settings !== 'object') return '';

  const now = new Date();
  const enabledSlides = (Array.isArray(settings.heroSlides) ? settings.heroSlides : [])
    .filter((slide: any) => {
      if (!slide || !slide.enabled) return false;
      if (slide.schedulePublishStart && now < new Date(slide.schedulePublishStart)) return false;
      if (slide.schedulePublishEnd && now > new Date(slide.schedulePublishEnd)) return false;
      return true;
    })
    .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));

  const enabledPromoBanners = (Array.isArray(settings.promoBanners) ? settings.promoBanners : [])
    .filter((b: any) => b && b.enabled)
    .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));

  const enabledMobileBanners = (Array.isArray(settings.mobileBanners) ? settings.mobileBanners : [])
    .filter((b: any) => b && b.enabled)
    .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));

  const enabledCategories = (Array.isArray(settings.categories) ? settings.categories : [])
    .filter((c: any) => c && c.enabled !== false)
    .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));

  const homeSections = Array.isArray(settings.homeSections)
    ? settings.homeSections.map((s: any) => ({
        id: s.id,
        type: s.type,
        enabled: s.enabled,
        order: s.order,
        title: s.title,
        subtitle: s.subtitle,
      }))
    : undefined;

  const hasSideContent = enabledPromoBanners.length > 0;
  const heroSizes = hasSideContent ? '(max-width: 1024px) 100vw, 66vw' : '100vw';
  const tags: string[] = [];

  const firstSlide = enabledSlides[0];
  if (firstSlide) {
    const rawMobileImg = firstSlide.mobileImage || firstSlide.image || '';
    const rawDesktopImg = firstSlide.image || '';

    if (rawMobileImg && rawMobileImg.startsWith('http')) {
      const mHref = buildBootstrapCloudinaryUrl(rawMobileImg, 720, 'auto:eco');
      const mSrcSet = rawMobileImg.startsWith('https://res.cloudinary.com')
        ? [360, 540, 720]
            .map((w) => `${buildBootstrapCloudinaryUrl(rawMobileImg, w, 'auto:eco')} ${w}w`)
            .join(', ')
        : '';
      tags.push(
        `<link rel="preload" as="image" fetchpriority="high" href="${escapeHtml(mHref)}"${
          mSrcSet ? ` imagesrcset="${escapeHtml(mSrcSet)}" imagesizes="${heroSizes}"` : ''
        } media="(max-width: 639px)" />`
      );
    }

    if (rawDesktopImg && rawDesktopImg.startsWith('http')) {
      const dHref = buildBootstrapCloudinaryUrl(rawDesktopImg, 1200, 'auto');
      const dSrcSet = rawDesktopImg.startsWith('https://res.cloudinary.com')
        ? [640, 960, 1280]
            .map((w) => `${buildBootstrapCloudinaryUrl(rawDesktopImg, w, 'auto')} ${w}w`)
            .join(', ')
        : '';
      tags.push(
        `<link rel="preload" as="image" fetchpriority="high" href="${escapeHtml(dHref)}"${
          dSrcSet ? ` imagesrcset="${escapeHtml(dSrcSet)}" imagesizes="${heroSizes}"` : ''
        } media="(min-width: 640px)" />`
      );
    }
  }

  const slimBootstrap = {
    heroSlides: enabledSlides.map((s: any) => ({
      id: s.id,
      title: s.title,
      subtitle: s.subtitle,
      image: s.image,
      mobileImage: s.mobileImage,
      ctaText: s.ctaText,
      ctaLink: s.ctaLink,
      enabled: s.enabled,
      order: s.order,
      overlayOpacity: s.overlayOpacity,
      textColor: s.textColor,
      schedulePublishStart: s.schedulePublishStart,
      schedulePublishEnd: s.schedulePublishEnd,
    })),
    mobileBanners: enabledMobileBanners.map((b: any) => ({
      id: b.id,
      title: b.title,
      subtitle: b.subtitle,
      image: b.image,
      link: b.link,
      ctaText: b.ctaText,
      enabled: b.enabled,
      order: b.order,
    })),
    promoBanners: enabledPromoBanners.map((b: any) => ({
      id: b.id,
      title: b.title,
      subtitle: b.subtitle,
      badge: b.badge,
      image: b.image,
      link: b.link,
      ctaText: b.ctaText,
      enabled: b.enabled,
      order: b.order,
    })),
    categories: enabledCategories.map((c: any) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      image: c.image,
      link: c.link,
      categoryUrl: c.categoryUrl,
      enabled: c.enabled,
      order: c.order,
      slug: c.slug,
      priority: c.priority,
      featured: c.featured,
      isFeatured: c.isFeatured,
      showInShop: c.showInShop,
      colorTheme: c.colorTheme,
      parentId: c.parentId,
      mobileOrder: c.mobileOrder,
    })),
    ...(homeSections && homeSections.length > 0 ? { homeSections } : {}),
  };

  if (slimBootstrap.heroSlides.length > 0 || slimBootstrap.categories.length > 0) {
    const safeJson = JSON.stringify(slimBootstrap).replace(/</g, '\\u003c');
    tags.push(`<script>window.__SBF_INITIAL_SETTINGS__=${safeJson};</script>`);
  }

  return tags.join('\n    ');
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

const applyRouteSeoToHtml = (
  html: string,
  routePath: string,
  matchedProducts: PrerenderProductRecord[] = []
): string => {
  const normalizedPath = routePath.split("?")[0].replace(/\/+$/, "") || "/";
  const seo = SEO_ROUTE_MAP[normalizedPath];
  if (!seo) return html;

  const safeTitle = escapeHtml(seo.title);
  const safeDesc = escapeHtml(seo.description);
  const safeCanonical = escapeHtml(seo.canonical);

  const extraGraphNodes: Record<string, any>[] = [];
  if (['/flowers', '/shop/flowers', '/gift-hampers'].includes(normalizedPath) && matchedProducts.length > 0) {
    extraGraphNodes.push({
      "@type": "ItemList",
      "@id": `${seo.canonical}#itemlist`,
      name: seo.h1,
      url: seo.canonical,
      numberOfItems: Math.min(matchedProducts.length, 24),
      itemListElement: matchedProducts.slice(0, 24).map((prod, idx) => {
        const effPrice = prod.discount && Number(prod.discount) > 0
          ? Math.round(Number(prod.price) * (1 - Number(prod.discount) / 100))
          : Math.round(Number(prod.price) || 0);
        const rawImg = (Array.isArray(prod.images) && prod.images[0]) || '/images/og-preview.jpg';
        const prodImg = rawImg.startsWith('/') ? `https://sbflorist.in${rawImg}` : rawImg;
        const rawDesc = String(prod.description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        const prodDesc = rawDesc.length >= 20
          ? (rawDesc.length > 260 ? `${rawDesc.slice(0, 257).trim()}...` : rawDesc)
          : `${prod.title} handcrafted fresh by Spring Blossoms Florist in Mehdipatnam, Hyderabad.`;
        const inStock = prod.isAvailable !== false && (prod.stock === undefined || Number(prod.stock) > 0);
        return {
          "@type": "ListItem",
          position: idx + 1,
          url: `https://sbflorist.in/product/${prod.id}`,
          item: {
            "@type": "Product",
            name: prod.title,
            description: prodDesc,
            image: prodImg,
            url: `https://sbflorist.in/product/${prod.id}`,
            sku: prod.id,
            mpn: prod.id,
            brand: { "@type": "Brand", name: "Spring Blossoms Florist" },
            offers: {
              "@type": "Offer",
              url: `https://sbflorist.in/product/${prod.id}`,
              priceCurrency: "INR",
              price: effPrice,
              validFrom: "2026-01-01",
              priceValidUntil: "2027-12-31",
              itemCondition: "https://schema.org/NewCondition",
              availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              hasMerchantReturnPolicy: {
                "@type": "MerchantReturnPolicy",
                applicableCountry: "IN",
                returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
                merchantReturnLink: "https://sbflorist.in/refund-policy",
              },
              shippingDetails: {
                "@type": "OfferShippingDetails",
                shippingRate: { "@type": "MonetaryAmount", value: "150", currency: "INR" },
                shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
                deliveryTime: {
                  "@type": "ShippingDeliveryTime",
                  handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "DAY" },
                  transitTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
                },
              },
              seller: {
                "@type": "Organization",
                "@id": "https://sbflorist.in/#organization",
                name: "Spring Blossoms Florist",
                url: "https://sbflorist.in/",
              },
            },
          },
        };
      }),
    });
  }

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
      ...extraGraphNodes,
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
    buildPrerenderedMainHtml(seo, matchedProducts)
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

        const rawBaseHtml = fs.readFileSync(distIndex, 'utf-8');
        // Strip homepage-only LCP preload placeholder from shared baseHtml used for sub-routes & SPA shells
        const baseHtml = rawBaseHtml.replace(/\s*<!-- SBF_LCP_PRELOAD -->\s*/g, '\n    ');

        // Emit canonical-free SPA shell, dedicated wishlist shell, noindex 404 SPA shell, and static 410 Gone page
        fs.writeFileSync(path.join(distDir, '_spa.html'), buildCanonicalFreeSpaShell(baseHtml), 'utf-8');
        fs.writeFileSync(path.join(distDir, '_wishlist.html'), buildWishlistSpaShell(baseHtml), 'utf-8');
        fs.writeFileSync(path.join(distDir, '_not_found.html'), buildNotFoundSpaShell(baseHtml), 'utf-8');
        fs.writeFileSync(path.join(distDir, '_gone.html'), buildGoneHtml(), 'utf-8');

        // Fetch active products & live homepage settings in parallel for prerendering + Frame-1 LCP preload
        const [activeProducts, bootstrapSettings] = await Promise.all([
          fetchActiveProductsForPrerender(backendTarget),
          fetchHomepageSettingsForBootstrap(backendTarget),
        ]);

        // Build final dist/index.html with LCP hero image preload + Frame-1 settings bootstrap + crawler products strip
        let homeHtml = rawBaseHtml;
        const lcpPreloadHtml = buildHomepageLcpPreloadAndBootstrap(bootstrapSettings);
        if (lcpPreloadHtml) {
          homeHtml = homeHtml.replace('<!-- SBF_LCP_PRELOAD -->', lcpPreloadHtml);
          console.log('[seo-prerender] Injected homepage LCP preload + Frame-1 settings bootstrap into dist/index.html');
        } else {
          homeHtml = homeHtml.replace(/\s*<!-- SBF_LCP_PRELOAD -->\s*/g, '\n    ');
        }

        // Inject a Featured Products strip into dist/index.html for crawl depth 1 discovery from homepage
        if (activeProducts.length > 0 && homeHtml.includes('<!-- Section 3: Flowers for Every Occasion -->')) {
          const featuredHomeProducts = activeProducts.slice(0, 12);
          const homeFeaturedSection = `<!-- Featured Products for Crawlers -->
        <section style="margin-bottom: 3rem;">
          <h2 style="font-size: 1.65rem; font-weight: 800; color: #0f172a; margin-bottom: 0.75rem;">
            Popular Flower Bouquets, Baskets &amp; Gift Combos
          </h2>
          <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.75rem; font-size: 0.875rem;">
            ${featuredHomeProducts.map((prod) => {
              const effPrice = prod.discount && Number(prod.discount) > 0
                ? Math.round(Number(prod.price) * (1 - Number(prod.discount) / 100))
                : Math.round(Number(prod.price) || 0);
              return `<li style="border: 1px solid #e2e8f0; border-radius: 0.75rem; padding: 0.85rem; background: #ffffff;"><a href="/product/${escapeHtml(prod.id)}" style="color: #0f172a; font-weight: 700; text-decoration: none; display: block; margin-bottom: 0.25rem;">${escapeHtml(prod.title)}</a><span style="color: #be123c; font-weight: 700;">₹${effPrice.toLocaleString('en-IN')}</span></li>`;
            }).join("")}
          </ul>
        </section>

        <!-- Section 3: Flowers for Every Occasion -->`;
          homeHtml = homeHtml.replace('<!-- Section 3: Flowers for Every Occasion -->', homeFeaturedSection);
        }

        fs.writeFileSync(distIndex, homeHtml, 'utf-8');
        // Keep pre-compressed siblings in sync with the updated dist/index.html for Nginx gzip_static
        const homeHtmlBuf = Buffer.from(homeHtml, 'utf-8');
        fs.writeFileSync(`${distIndex}.gz`, zlib.gzipSync(homeHtmlBuf, { level: 9 }));
        fs.writeFileSync(`${distIndex}.br`, zlib.brotliCompressSync(homeHtmlBuf));

        for (const routePath of Object.keys(SEO_ROUTE_MAP)) {
          const relativeRoute = routePath.replace(/^\/+/, '');
          if (!relativeRoute) continue;
          const matchedProducts = getPrerenderProductsForRoute(routePath, activeProducts);
          const routeHtml = applyRouteSeoToHtml(baseHtml, routePath, matchedProducts);
          const targetDir = path.join(distDir, relativeRoute);
          fs.mkdirSync(targetDir, { recursive: true });
          fs.writeFileSync(path.join(targetDir, 'index.html'), routeHtml, 'utf-8');
        }

        // Prerender all active product pages (/product/<id>/index.html) with sibling & catalog-neighbor links
        const seenProductTitles = new Set<string>(
          Object.values(SEO_ROUTE_MAP).map((entry) => entry.title.trim().toLowerCase())
        );
        let prerenderedProducts = 0;
        for (let idx = 0; idx < activeProducts.length; idx++) {
          const prod = activeProducts[idx];
          if (!prod.id || /[\\/?#]/.test(prod.id)) continue;
          const relatedProducts = getRelatedProductsForPrerender(prod, idx, activeProducts);
          const prodDir = path.join(distDir, 'product', prod.id);
          fs.mkdirSync(prodDir, { recursive: true });
          fs.writeFileSync(
            path.join(prodDir, 'index.html'),
            buildPrerenderedProductHtml(baseHtml, prod, seenProductTitles, relatedProducts),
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
    // Add compression plugin for production builds (include .map; .html is compressed synchronously in closeBundle after SEO/LCP injection)
    mode === 'production' && compression({
      algorithm: 'gzip',
      ext: '.gz',
      filter: /\.(js|mjs|json|css|svg|map)$/i,
      threshold: 1024,
      deleteOriginFile: false,
    }),
    // Add Brotli compression for better compression ratio
    mode === 'production' && compression({
      algorithm: 'brotliCompress',
      ext: '.br',
      filter: /\.(js|mjs|json|css|svg|map)$/i,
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
    // Target modern browsers (eliminates legacy JS polyfill bloat)
    target: 'es2022',
    // Enable source maps for production Lighthouse & debugging audit compliance
    sourcemap: true,
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 600,
    // Optimize rollup options for better code splitting
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          // Only pin core storefront runtime vendors; let Rollup isolate heavy lazy-only libraries
          // (recharts, html2pdf, jspdf, html2canvas, lottie-web, firebase) inside their async route chunks
          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) {
            return 'vendor-react';
          }
          if (id.includes('/react-router') || id.includes('/@remix-run/')) {
            return 'vendor-router';
          }
          if (id.includes('/@tanstack/react-query')) {
            return 'vendor-query';
          }
          if (id.includes('/framer-motion/')) {
            return 'vendor-motion';
          }
          return undefined;
        },
        // Optimize chunk file names
        chunkFileNames: () => {
          return `assets/[name]-[hash].js`;
        },
        // Optimize asset file names
        assetFileNames: (assetInfo) => {
          const name = assetInfo.name || '';
          const info = name.split('.');
          const extType = info.length > 1 ? info[info.length - 1] : 'bin';
          if (name && /\.(png|jpe?g|svg|gif|tiff|bmp|ico|webp|avif)$/i.test(name)) {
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
