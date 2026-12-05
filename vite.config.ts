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

  return `<main style="max-width: 1080px; margin: 0 auto; padding: 2.5rem 1rem;">
        <section style="text-align: center; margin-bottom: 2.5rem;">
          <h1 style="font-size: 2.25rem; font-weight: 900; color: #0f172a; line-height: 1.25; margin-bottom: 1rem;">${safeH1}</h1>
          <p style="font-size: 1.05rem; color: #475569; max-width: 780px; margin: 0 auto 1.5rem; line-height: 1.65;">${safeIntro}</p>
        </section>${highlightsHtml}
        <nav aria-label="Related Collections" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem; margin: 2rem 0; font-size: 0.875rem; font-weight: 600;">
          <a href="/shop" style="color: #e11d48; text-decoration: none;">Shop All</a>
          <a href="/roses" style="color: #334155; text-decoration: none;">Rose Bouquets</a>
          <a href="/bouquets" style="color: #334155; text-decoration: none;">Flower Bouquets</a>
          <a href="/cakes" style="color: #334155; text-decoration: none;">Cakes</a>
          <a href="/combos" style="color: #334155; text-decoration: none;">Combos</a>
          <a href="/shop/plants" style="color: #047857; text-decoration: none;">Buy Plants Online</a>
          <a href="/blog" style="color: #334155; text-decoration: none;">Floral Blog</a>
          <a href="/flower-delivery-hyderabad" style="color: #e11d48; text-decoration: none;">Hyderabad Delivery</a>
          <a href="/flower-delivery-secunderabad" style="color: #0284c7; text-decoration: none;">Secunderabad Delivery</a>
        </nav>
        <footer style="border-top: 1px solid #e2e8f0; padding-top: 1.5rem; text-align: center; font-size: 0.85rem; color: #64748b;">
          <p style="font-weight: 700; color: #1e293b; margin-bottom: 0.25rem;">Spring Blossoms Florist &mdash; Mehdipatnam, Hyderabad</p>
          <p style="margin: 0;">Phone: <a href="tel:+919949683222" style="color: #e11d48; text-decoration: none;">+91 99496 83222</a> | Email: <a href="mailto:contact@sbflorist.in" style="color: #e11d48; text-decoration: none;">contact@sbflorist.in</a></p>
        </footer>
      </main>`;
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
    "@type": "WebPage",
    name: seo.h1,
    description: seo.description,
    url: seo.canonical,
    isPartOf: { "@id": "https://sbflorist.in/#website" },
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
      closeBundle() {
        const distDir = path.resolve(__dirname, 'dist');
        const distIndex = path.join(distDir, 'index.html');
        if (!fs.existsSync(distIndex)) return;

        const baseHtml = fs.readFileSync(distIndex, 'utf-8');

        // Emit canonical-free SPA shell for dynamic product, private/auth, and 404 fallback routes
        fs.writeFileSync(path.join(distDir, '_spa.html'), buildCanonicalFreeSpaShell(baseHtml), 'utf-8');

        for (const routePath of Object.keys(SEO_ROUTE_MAP)) {
          const relativeRoute = routePath.replace(/^\/+/, '');
          if (!relativeRoute) continue;
          const routeHtml = applyRouteSeoToHtml(baseHtml, routePath);
          const targetDir = path.join(distDir, relativeRoute);
          fs.mkdirSync(targetDir, { recursive: true });
          fs.writeFileSync(path.join(targetDir, 'index.html'), routeHtml, 'utf-8');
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
