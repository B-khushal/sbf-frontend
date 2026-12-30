import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Sparkles,
  CheckCircle2,
  PhoneCall,
  ArrowRight,
  ShoppingBag,
  BookOpen,
  ShieldCheck,
  Truck,
  Cake,
  MessageCircle,
  ShoppingCart,
  CreditCard,
} from 'lucide-react';
import SEOHead from '@/components/seo/SEOHead';
import PinCodeInput, { ServiceablePinCode } from '@/components/ui/PinCodeInput';
import {
  CAKE_CITY_HUBS,
  HYDERABAD_CAKE_LOCATIONS,
  HYDERABAD_CAKE_LOCATIONS_BY_SLUG,
  CakeLocationConfig,
} from '@/data/hyderabadCakeLocationsData';
import api from '@/services/api';
import { getImageUrl } from '@/config';
import { useCurrency } from '@/contexts/CurrencyContext';
import useCart from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { promptLoginForAddToCart } from '@/utils/cartAuthHelper';
import { marketingTracker } from '@/services/marketingTracker';
import { isCakeProduct } from '@/utils/cakeHelpers';
import { isComboProduct } from '@/utils/comboHelpers';
import NotFound from './NotFound';

interface LocalCakeDeliveryPageProps {
  citySlug?: 'hyderabad' | 'secunderabad';
  areaSlug?: string;
}

export const LocalCakeDeliveryPage: React.FC<LocalCakeDeliveryPageProps> = ({
  citySlug,
  areaSlug,
}) => {
  const area: CakeLocationConfig | undefined = citySlug
    ? CAKE_CITY_HUBS[citySlug]
    : areaSlug
      ? HYDERABAD_CAKE_LOCATIONS_BY_SLUG[areaSlug]
      : undefined;

  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { formatPrice } = useCurrency();

  const [testPin, setTestPin] = useState('');
  const [pinResult, setPinResult] = useState<ServiceablePinCode | null>(null);
  const [cakeProducts, setCakeProducts] = useState<any[]>([]);
  const [comboProducts, setComboProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoadingProducts(true);

    Promise.allSettled([
      api.get('/products', { params: { category: 'cakes' } }),
      api.get('/products', { params: { limit: 48 } }),
    ])
      .then(([cakesRes, allRes]) => {
        if (!mounted) return;
        const rawCakes =
          cakesRes.status === 'fulfilled'
            ? cakesRes.value.data?.products || (Array.isArray(cakesRes.value.data) ? cakesRes.value.data : [])
            : [];
        const rawAll =
          allRes.status === 'fulfilled'
            ? allRes.value.data?.products || (Array.isArray(allRes.value.data) ? allRes.value.data : [])
            : [];

        const cakesOnly = rawCakes.filter((p: any) => p && !isComboProduct(p));
        const fallbackCakes =
          cakesOnly.length > 0
            ? cakesOnly
            : rawAll.filter((p: any) => p && isCakeProduct(p) && !isComboProduct(p));

        const combosFromCakes = rawCakes.filter((p: any) => p && isComboProduct(p));
        const combosFromAll = rawAll.filter(
          (p: any) =>
            p &&
            isComboProduct(p) &&
            String(p.title || p.name || '').toLowerCase().includes('cake')
        );
        const mergedCombos = [...combosFromCakes, ...combosFromAll].filter(
          (item, idx, arr) =>
            arr.findIndex((x) => (x._id || x.id) === (item._id || item.id)) === idx
        );

        setCakeProducts(fallbackCakes.slice(0, 8));
        setComboProducts(mergedCombos.slice(0, 4));
      })
      .finally(() => {
        if (mounted) setLoadingProducts(false);
      });

    return () => {
      mounted = false;
    };
  }, [citySlug, areaSlug]);

  if (!area) {
    return <NotFound />;
  }

  const canonicalUrl = `https://sbflorist.in${area.route}`;
  const isSecunderabad = area.slug === 'secunderabad';
  const whatsappMessage = `Hello Spring Blossoms Florist! I would like to order a fresh celebration cake for delivery in ${area.name}${area.isCityHub ? '' : `, ${area.cityLabel}`}.`;
  const whatsappUrl = `https://wa.me/919949683222?text=${encodeURIComponent(whatsappMessage)}`;

  const nearbyAreas = area.nearbyCakeSlugs
    .map((slug) => HYDERABAD_CAKE_LOCATIONS_BY_SLUG[slug])
    .filter(Boolean);

  const allListedProducts = [...cakeProducts, ...comboProducts];

  const handleQuickAdd = async (product: any) => {
    const pid = String(product._id || product.id);
    const title = String(product.title || product.name || 'Celebration Cake');
    const rawPrice = Number(product.price || 0);
    const discount = Number(product.discount || 0);
    const finalPrice = discount > 0 ? Math.round(rawPrice * (1 - discount / 100)) : rawPrice;
    const rawImg = Array.isArray(product.images) ? product.images[0] : product.image || '';

    const cartItem = {
      _id: pid,
      id: pid,
      productId: pid,
      title,
      price: finalPrice,
      originalPrice: rawPrice,
      image: rawImg,
      images: Array.isArray(product.images) ? product.images : [rawImg],
      quantity: 1,
      category: typeof product.category === 'string' ? product.category : product.category?.name || 'Cakes',
      discount,
      description: product.description || '',
    };

    if (!user) {
      promptLoginForAddToCart(navigate, cartItem, area.route);
      return;
    }

    try {
      await addToCart(cartItem);
    } catch (err: any) {
      const statusCode = err?.status || err?.response?.status;
      if (statusCode === 401 || String(err?.message || '').toLowerCase().includes('please log in')) {
        promptLoginForAddToCart(navigate, cartItem, area.route);
      }
    }
  };

  const breadcrumbItems = area.isCityHub
    ? [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://sbflorist.in/' },
        { '@type': 'ListItem', position: 2, name: 'Cakes', item: 'https://sbflorist.in/cakes' },
        { '@type': 'ListItem', position: 3, name: `Cake Delivery in ${area.name}`, item: canonicalUrl },
      ]
    : [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://sbflorist.in/' },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Cake Delivery in Hyderabad',
          item: 'https://sbflorist.in/cake-delivery-hyderabad',
        },
        { '@type': 'ListItem', position: 3, name: `Cake Delivery in ${area.name}`, item: canonicalUrl },
      ];

  const graphNodes: Record<string, any>[] = [
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: area.title,
      description: area.metaDescription,
      inLanguage: 'en-IN',
      isPartOf: { '@id': 'https://sbflorist.in/#website' },
      about: { '@id': 'https://sbflorist.in/#organization' },
      breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
    },
    {
      '@type': 'Service',
      '@id': `${canonicalUrl}#service`,
      name: `Same-Day & Midnight Cake Delivery in ${area.name}${area.isCityHub ? '' : `, ${area.cityLabel}`}`,
      serviceType: 'Online Cake & Flower Combo Delivery',
      provider: { '@id': 'https://sbflorist.in/#organization' },
      areaServed: area.isCityHub
        ? { '@type': 'City', name: area.name }
        : {
            '@type': 'Place',
            name: `${area.name}, ${area.cityLabel}, Telangana`,
            address: {
              '@type': 'PostalAddress',
              addressLocality: area.name,
              addressRegion: 'Telangana',
              postalCode: area.pincodes[0],
              addressCountry: 'IN',
            },
          },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: breadcrumbItems,
    },
    {
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: area.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    },
  ];

  if (allListedProducts.length > 0) {
    graphNodes.push({
      '@type': 'ItemList',
      '@id': `${canonicalUrl}#products`,
      name: `Cakes & Flower Combos Available for Delivery in ${area.name}`,
      numberOfItems: allListedProducts.length,
      itemListElement: allListedProducts.map((prod, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `https://sbflorist.in/product/${prod._id || prod.id}`,
        name: prod.title || prod.name,
      })),
    });
  }

  const schemaData = {
    '@context': 'https://schema.org',
    '@graph': graphNodes,
  };

  const renderProductCard = (product: any, listName: string, index: number) => {
    const pid = String(product._id || product.id);
    const title = String(product.title || product.name || 'Fresh Celebration Cake');
    const rawImg = Array.isArray(product.images)
      ? typeof product.images[0] === 'string'
        ? product.images[0]
        : product.images[0]?.url
      : product.image || '';
    const rawPrice = Number(product.price || 0);
    const discount = Number(product.discount || 0);
    const finalPrice = discount > 0 ? Math.round(rawPrice * (1 - discount / 100)) : rawPrice;
    const isInStock = product.isAvailable !== false && (product.stock === undefined || Number(product.stock) > 0);

    return (
      <div
        key={pid}
        className="group rounded-2xl bg-white border border-amber-200/70 hover:border-amber-400 overflow-hidden transition-all flex flex-col shadow-2xs hover:shadow-md"
      >
        <Link
          to={`/product/${pid}`}
          onClick={() =>
            marketingTracker.trackLandingPageProductClick({
              id: pid,
              title,
              price: finalPrice,
              category: 'Cakes',
              listName,
              position: index,
            })
          }
          className="block aspect-square bg-amber-50/50 overflow-hidden relative"
        >
          {rawImg ? (
            <img
              src={getImageUrl(rawImg, { width: 400, height: 400, crop: 'fill' })}
              alt={`${title} — Online Cake Delivery in ${area.name}${area.isCityHub ? '' : ', Hyderabad'}`}
              width={400}
              height={400}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-amber-300">
              <Cake className="w-10 h-10" />
            </div>
          )}
          <span
            className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${
              isInStock ? 'bg-emerald-600/95 text-white' : 'bg-slate-700 text-white'
            }`}
          >
            {isInStock ? 'Available Today' : 'Out of Stock'}
          </span>
        </Link>

        <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
          <div>
            <Link
              to={`/product/${pid}`}
              onClick={() =>
                marketingTracker.trackLandingPageProductClick({
                  id: pid,
                  title,
                  price: finalPrice,
                  category: 'Cakes',
                  listName,
                  position: index,
                })
              }
              className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 group-hover:text-amber-800 transition-colors"
            >
              {title}
            </Link>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-sm sm:text-base font-extrabold text-slate-900">
                {formatPrice(finalPrice)}
              </span>
              {discount > 0 && rawPrice > finalPrice && (
                <span className="text-[11px] text-slate-400 line-through">
                  {formatPrice(rawPrice)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              disabled={!isInStock}
              onClick={() => handleQuickAdd(product)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 disabled:bg-slate-300 text-white text-[11px] font-bold transition-colors"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </button>
            <Link
              to={`/product/${pid}`}
              className="px-2.5 py-2 rounded-xl border border-amber-200 hover:bg-amber-50 text-amber-900 text-[11px] font-bold transition-colors"
            >
              View
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#fcfaf7] pb-20">
      <SEOHead
        title={area.title}
        description={area.metaDescription}
        canonical={area.route}
        jsonLd={schemaData}
      />

      {/* Breadcrumbs */}
      <div className="bg-white border-b border-amber-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium"
          >
            <Link to="/" className="hover:text-amber-800 transition-colors">
              Home
            </Link>
            <span>/</span>
            {area.isCityHub ? (
              <Link to="/cakes" className="hover:text-amber-800 transition-colors">
                Cakes
              </Link>
            ) : (
              <Link to="/cake-delivery-hyderabad" className="hover:text-amber-800 transition-colors">
                Cake Delivery in Hyderabad
              </Link>
            )}
            <span>/</span>
            <span className="text-slate-900 font-semibold">Cake Delivery in {area.name}</span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <section
        className={`relative overflow-hidden py-12 md:py-16 border-b ${
          isSecunderabad
            ? 'bg-gradient-to-br from-sky-50 via-white to-amber-50/40 border-sky-100'
            : 'bg-gradient-to-br from-amber-50 via-white to-rose-50/40 border-amber-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{area.badge}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {area.h1}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
                {area.heroSummary}
              </p>

              {/* Verified Operational Badges */}
              <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold text-slate-700">
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-amber-200/80">
                  <MapPin className="w-4 h-4 text-amber-700" />
                  <span>
                    {area.isCityHub
                      ? `Verified ${area.name} PINs`
                      : `Verified PINs: ${area.pincodes.join(', ')}`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-amber-200/80">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>1st Order Free &amp; Free on ₹999+</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-amber-200/80">
                  <Clock className="w-4 h-4 text-amber-700" />
                  <span>Same-Day (Before 6 PM IST) &amp; Midnight</span>
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/cakes"
                  className="px-6 py-3 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-sm font-semibold shadow-sm transition-colors inline-flex items-center gap-2"
                >
                  <Cake className="w-4 h-4" />
                  <span>Order Cakes in {area.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/combos"
                  className="px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-sm transition-colors inline-flex items-center gap-2"
                >
                  <span>Shop Flower &amp; Cake Combos</span>
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    marketingTracker.trackWhatsAppEnquiry(area.route, `Cake Delivery in ${area.name}`)
                  }
                  className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Pincode Checker Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white p-6 sm:p-7 shadow-xl border border-amber-100">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-amber-700" />
                  <h2 className="text-lg font-bold text-slate-900">
                    Check {area.name} Cake Delivery PIN Code
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mb-5">
                  Verify instant same-day and midnight cake delivery eligibility for{' '}
                  {area.pincodes.slice(0, 4).join(', ')} or any Twin Cities PIN code.
                </p>

                <div className="space-y-4">
                  <PinCodeInput
                    value={testPin}
                    onChange={setTestPin}
                    onSelectPinCode={(selection) => setPinResult(selection)}
                    placeholder={`Enter PIN code (e.g. ${area.pincodes[0]})`}
                  />

                  {pinResult && (
                    <div className="rounded-2xl p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1">
                      <p className="font-bold flex items-center gap-1.5 text-sm text-emerald-800">
                        <CheckCircle2 className="w-4 h-4" /> Cake Delivery Serviceable in {pinResult.area}!
                      </p>
                      <p className="text-emerald-700">
                        City: <strong>{pinResult.city}</strong> ({pinResult.code})
                      </p>
                      <p className="text-emerald-700">
                        Free standard delivery on 1st order &amp; orders ₹999+ • Midnight slot ₹300
                      </p>
                    </div>
                  )}

                  <div className="rounded-2xl bg-amber-50/60 border border-amber-200/70 p-3.5 text-xs text-slate-700 leading-relaxed">
                    <strong className="text-slate-900 block mb-1">Local Bakery Dispatch Note:</strong>
                    {area.dispatchNote}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sidebar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Primary Column */}
          <div className="lg:col-span-2 space-y-12">
            {/* Live Database Cakes Section */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    Fresh Catalog Available Now
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                    Order Celebration Cakes in {area.name}
                  </h2>
                </div>
                <Link
                  to="/cakes"
                  className="text-xs font-bold text-amber-800 hover:text-amber-900 inline-flex items-center gap-1 shrink-0"
                >
                  <span>Browse All Cakes</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {loadingProducts ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[0, 1, 2].map((s) => (
                    <div key={s} className="rounded-2xl bg-white border border-amber-100 p-3 animate-pulse space-y-3">
                      <div className="aspect-square rounded-xl bg-amber-50" />
                      <div className="h-4 bg-amber-100 rounded w-3/4" />
                      <div className="h-3 bg-amber-50 rounded w-1/2" />
                    </div>
                  ))}
                </div>
              ) : cakeProducts.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {cakeProducts.map((product, idx) =>
                    renderProductCard(product, `Cake Delivery ${area.name}`, idx)
                  )}
                </div>
              ) : (
                <div className="rounded-2xl bg-white border border-amber-200/70 p-6 text-center">
                  <p className="text-sm text-slate-600 mb-3">
                    Explore our live Chocolate, Black Forest, Butterscotch, Pineapple, Strawberry, and Red Velvet cakes.
                  </p>
                  <Link
                    to="/cakes"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-800 text-white text-xs font-bold"
                  >
                    <span>Shop Live Cakes</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Live Database Flower & Cake Combos Section */}
            {comboProducts.length > 0 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                      Double the Celebration
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                      Flower &amp; Cake Combos for {area.name}
                    </h2>
                  </div>
                  <Link
                    to="/combos"
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 shrink-0"
                  >
                    <span>View All Combos</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {comboProducts.map((product, idx) =>
                    renderProductCard(product, `Cake Combos ${area.name}`, idx)
                  )}
                </div>
              </div>
            )}

            {/* Gifting Occasions Tailored for This Locality */}
            <div className="rounded-3xl bg-white border border-amber-200/70 p-6 sm:p-8 shadow-xs">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-4">
                Popular Cake Occasions in {area.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {area.occasions.map((occ) => (
                  <Link
                    key={occ.title}
                    to={occ.href}
                    className="group rounded-2xl bg-[#FAF8F5] hover:bg-amber-50/70 border border-amber-200/60 p-4 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-900 mb-1.5">
                        {occ.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{occ.detail}</p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Unique Local Editorial Sections */}
            <div className="space-y-6">
              {area.sections.map((sec, idx) => (
                <article
                  key={idx}
                  className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs"
                >
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3">
                    {sec.heading}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{sec.body}</p>
                </article>
              ))}
            </div>

            {/* Landmarks & Pockets Covered */}
            <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs">
              <h2 className="text-xl font-bold text-slate-900 mb-2">
                Neighborhoods &amp; Landmarks Covered in {area.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-4">
                Direct local cake and combo hand-delivery across verified PIN codes {area.pincodes.join(', ')}:
              </p>
              <ul className="flex flex-wrap gap-2">
                {area.landmarks.map((landmark) => (
                  <li
                    key={landmark}
                    className="px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/70 text-xs font-semibold text-slate-800"
                  >
                    {landmark}
                  </li>
                ))}
              </ul>
            </div>

            {/* Related Cake & Flower Categories */}
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-4">
                Explore Cake Flavors, Combos &amp; Flowers for {area.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {area.popularLinks.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    className="group rounded-2xl bg-white border border-slate-200 hover:border-amber-300 p-5 transition-all flex items-start justify-between gap-3"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                        {item.label}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.note}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-800 shrink-0 mt-0.5 transition-colors" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Always-Visible Area FAQs (100% Parity With FAQPage JSON-LD) */}
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
                {area.name} Cake Delivery FAQs
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-5">
                Direct answers regarding cake flavors, cutoff timings, delivery charges, and combo orders in {area.name}.
              </p>
              <div className="space-y-4">
                {area.faqs.map((faq, idx) => (
                  <article key={idx} className="rounded-2xl bg-white border border-slate-200 p-5">
                    <h3 className="text-sm font-bold text-slate-900 mb-1.5">{faq.q}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Delivery & Payment Trust Box */}
            <div className="rounded-3xl p-6 bg-white border border-amber-200/80 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-amber-800" />
                <h3 className="text-sm font-bold text-slate-900">
                  Delivery Slots &amp; Payments in {area.name}
                </h3>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-800">Same-Day Standard (9 AM – 9 PM):</strong> Order before 6:00 PM IST. Free on 1st order &amp; orders ₹999+ (₹150 below ₹999).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-800">Midnight Express (11 PM – 11:59 PM):</strong> ₹300 across serviceable {area.name} PIN codes.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CreditCard className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-800">Razorpay SSL Checkout:</strong> Pay via UPI (GPay, PhonePe, Paytm), Visa/Mastercard/RuPay cards, or Net Banking.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-800">Direct Hand-Delivery:</strong> Cakes travel upright with local riders—never shipped through dry parcel couriers.
                  </span>
                </li>
              </ul>
              <Link
                to="/shipping"
                className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:text-amber-900"
              >
                <span>View Full Shipping Policy</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Cross-link to Flower Delivery in Same Locality */}
            <div className="rounded-3xl p-6 bg-gradient-to-br from-rose-600 to-pink-600 text-white shadow-md space-y-3">
              <span className="px-2.5 py-1 rounded-full bg-white/20 text-[11px] font-bold uppercase tracking-wider">
                Pair With Fresh Blooms
              </span>
              <h3 className="text-lg font-bold leading-snug">
                Need Flowers in {area.name} Too?
              </h3>
              <p className="text-xs text-rose-100 leading-relaxed">
                Explore hand-tied Dutch rose bouquets, fragrant lilies, orchids, and indoor plants delivered to {area.name} alongside your cake.
              </p>
              <Link
                to={area.flowerRoute}
                className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-white text-rose-700 font-bold text-xs hover:bg-rose-50 transition-colors"
              >
                <span>Flower Delivery in {area.name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Verified Studio NAP */}
            <div className="rounded-3xl p-6 bg-white border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Spring Blossoms Florist Studio</h3>
              <div className="text-xs text-slate-600 space-y-2 leading-relaxed">
                <p>
                  <strong className="text-slate-800">Address:</strong> Pillar Number 32, Najam Centre, A/B, Door No. 12-2, 786, Rethi Bowli Road, Mehdipatnam, Hyderabad, Telangana 500006
                </p>
                <p>
                  <strong className="text-slate-800">Hours:</strong> Mon – Sun, 8:00 AM – 11:00 PM IST
                </p>
                <p>
                  <strong className="text-slate-800">Phone / WhatsApp:</strong>{' '}
                  <a href="tel:+919949683222" className="text-amber-800 font-semibold hover:underline">
                    +91 99496 83222
                  </a>
                </p>
                <p>
                  <strong className="text-slate-800">Email:</strong>{' '}
                  <a href="mailto:contact@sbflorist.in" className="text-amber-800 font-semibold hover:underline">
                    contact@sbflorist.in
                  </a>
                </p>
              </div>
            </div>

            {/* Nearby Cake Delivery Areas */}
            <div className="rounded-3xl p-6 bg-white border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Nearby Cake Delivery Areas</h3>
              <ul className="space-y-2 text-xs">
                {nearbyAreas.map((nearby) => (
                  <li key={nearby.slug}>
                    <Link
                      to={nearby.route}
                      className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-slate-50 hover:bg-amber-50 text-slate-700 hover:text-amber-900 font-semibold transition-colors"
                    >
                      <span>{nearby.naturalAnchor}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  </li>
                ))}
                {!area.isCityHub && (
                  <li>
                    <Link
                      to="/cake-delivery-hyderabad"
                      className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-amber-50 text-amber-900 hover:bg-amber-100 font-bold transition-colors"
                    >
                      <span>All Hyderabad Cake Delivery Areas</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  </li>
                )}
                <li>
                  <Link
                    to={isSecunderabad ? '/cake-delivery-hyderabad' : '/cake-delivery-secunderabad'}
                    className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-sky-50 text-sky-800 hover:bg-sky-100 font-bold transition-colors"
                  >
                    <span>
                      {isSecunderabad
                        ? 'Cake Delivery in Hyderabad'
                        : 'Cake Delivery in Secunderabad'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                </li>
              </ul>
            </div>

            {/* Related Gifting Guide */}
            <div className="rounded-3xl p-6 bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-800" />
                <h3 className="text-sm font-bold text-slate-900">Recommended Gifting Guide</h3>
              </div>
              <Link
                to={area.relatedBlog.href}
                className="block text-xs font-semibold text-slate-700 hover:text-amber-800 leading-relaxed"
              >
                {area.relatedBlog.title} →
              </Link>
              <Link
                to="/blog"
                className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:text-amber-900"
              >
                <span>Read All Floral &amp; Cake Guides</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>
        </div>

        {/* Service-Area Navigation Across Hyderabad & Secunderabad */}
        <div className="mt-16 rounded-3xl bg-white border border-amber-200/70 p-6 sm:p-8">
          <h2 className="text-lg font-bold text-slate-900 mb-2">
            Cake Delivery Service Areas Across Hyderabad &amp; Secunderabad
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Verified local hand-delivery hubs for birthday cakes, anniversary cakes, and flower-and-cake combos:
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/cake-delivery-hyderabad"
              className={
                area.slug === 'hyderabad'
                  ? 'px-3.5 py-1.5 rounded-full bg-amber-800 text-white text-xs font-bold'
                  : 'px-3.5 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold transition-colors'
              }
            >
              Hyderabad Cake Hub
            </Link>
            <Link
              to="/cake-delivery-secunderabad"
              className={
                area.slug === 'secunderabad'
                  ? 'px-3.5 py-1.5 rounded-full bg-sky-700 text-white text-xs font-bold'
                  : 'px-3.5 py-1.5 rounded-full bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-semibold transition-colors'
              }
            >
              Secunderabad Cake Hub
            </Link>
            {HYDERABAD_CAKE_LOCATIONS.map((loc) => (
              <Link
                key={loc.slug}
                to={loc.route}
                className={
                  loc.slug === area.slug
                    ? 'px-3.5 py-1.5 rounded-full bg-amber-800 text-white text-xs font-bold'
                    : 'px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-900 text-xs font-semibold transition-colors'
                }
              >
                {loc.name} ({loc.pincodes[0]})
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LocalCakeDeliveryPage;
