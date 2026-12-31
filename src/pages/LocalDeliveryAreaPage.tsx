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
  MessageCircle,
  ShoppingCart,
  Cake,
} from 'lucide-react';
import SEOHead from '@/components/seo/SEOHead';
import { FLORIST_LOGO_NODE, FLORIST_ORGANIZATION_NODE } from '@/components/seo/floristSchema';
import PinCodeInput, { ServiceablePinCode } from '@/components/ui/PinCodeInput';
import {
  HYDERABAD_LOCATIONS,
  HYDERABAD_LOCATIONS_BY_SLUG,
  HyderabadLocationConfig,
} from '@/data/hyderabadLocationsData';
import api from '@/services/api';
import { getImageUrl } from '@/config';
import { useCurrency } from '@/contexts/CurrencyContext';
import useCart from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { promptLoginForAddToCart } from '@/utils/cartAuthHelper';
import { marketingTracker } from '@/services/marketingTracker';
import NotFound from './NotFound';

interface LocalDeliveryAreaPageProps {
  areaSlug: string;
}

export const LocalDeliveryAreaPage: React.FC<LocalDeliveryAreaPageProps> = ({ areaSlug }) => {
  const area: HyderabadLocationConfig | undefined = HYDERABAD_LOCATIONS_BY_SLUG[areaSlug];
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [testPin, setTestPin] = useState('');
  const [pinResult, setPinResult] = useState<ServiceablePinCode | null>(null);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const { formatPrice } = useCurrency();

  useEffect(() => {
    let mounted = true;
    api
      .get('/products', { params: { limit: 8 } })
      .then((res) => {
        if (!mounted) return;
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.products)
            ? res.data.products
            : [];
        setFeaturedProducts(list.slice(0, 8));
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [areaSlug]);

  if (!area) {
    return <NotFound />;
  }

  const canonicalUrl = `https://sbflorist.in${area.route}`;
  const isSecunderabadArea = area.cityLabel.toLowerCase() === 'secunderabad';
  const parentHubRoute = isSecunderabadArea ? '/flower-delivery-secunderabad' : '/flower-delivery-hyderabad';
  const parentHubName = isSecunderabadArea ? 'Flower Delivery in Secunderabad' : 'Flower Delivery in Hyderabad';
  const targetCakeRoute =
    area.cakeRoute || (isSecunderabadArea ? '/cake-delivery-secunderabad' : '/cake-delivery-hyderabad');
  const whatsappMessage = `Hello Spring Blossoms Florist! I want to order fresh flowers for delivery in ${area.name}, ${area.cityLabel}.`;
  const whatsappUrl = `https://wa.me/919949683222?text=${encodeURIComponent(whatsappMessage)}`;

  const nearbyAreas = area.nearbySlugs
    .map((slug) => HYDERABAD_LOCATIONS_BY_SLUG[slug])
    .filter(Boolean);

  const handleQuickAdd = async (product: any) => {
    const pid = String(product._id || product.id);
    const title = String(product.title || product.name || 'Fresh Flower Bouquet');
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
      category: typeof product.category === 'string' ? product.category : product.category?.name || 'Flowers',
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

  const graphNodes: Record<string, any>[] = [
      FLORIST_LOGO_NODE,
      FLORIST_ORGANIZATION_NODE,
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
        name: `Same-Day & Midnight Flower Delivery in ${area.name}, ${area.cityLabel}`,
        serviceType: 'Flower, Cake, Plant & Gift Delivery',
        provider: { '@id': 'https://sbflorist.in/#organization' },
        areaServed: {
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
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://sbflorist.in/' },
          {
            '@type': 'ListItem',
            position: 2,
            name: parentHubName,
            item: `https://sbflorist.in${parentHubRoute}`,
          },
          { '@type': 'ListItem', position: 3, name: area.name, item: canonicalUrl },
        ],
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

  if (featuredProducts.length > 0) {
    graphNodes.push({
      '@type': 'ItemList',
      '@id': `${canonicalUrl}#products`,
      name: `Fresh Flowers & Gifts Available for Delivery in ${area.name}`,
      numberOfItems: featuredProducts.length,
      itemListElement: featuredProducts.map((prod, idx) => ({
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

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <SEOHead
        title={area.title}
        description={area.metaDescription}
        canonical={area.route}
        jsonLd={schemaData}
      />

      {/* Breadcrumbs */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
            <Link to="/" className="hover:text-rose-600 transition-colors">Home</Link>
            <span>/</span>
            <Link to={parentHubRoute} className="hover:text-rose-600 transition-colors">
              {parentHubName}
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-semibold">{area.name}</span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-white to-pink-50/40 py-12 md:py-16 border-b border-rose-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-semibold mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{area.badge}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {area.h1}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
                {area.heroSummary}
              </p>

              {/* Verified Serviceable PINs & Perks */}
              <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold text-slate-700">
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-rose-200/80">
                  <MapPin className="w-4 h-4 text-rose-600" />
                  <span>Verified PINs: {area.pincodes.join(', ')}</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-rose-200/80">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>1st Order Free &amp; Free on ₹999+</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-rose-200/80">
                  <Clock className="w-4 h-4 text-rose-600" />
                  <span>Same-Day (Before 8 PM IST) &amp; Midnight</span>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/shop"
                  className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-sm transition-colors inline-flex items-center gap-2"
                >
                  <span>Shop Flowers for {area.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={targetCakeRoute}
                  className="px-5 py-3 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-sm font-semibold shadow-sm transition-colors inline-flex items-center gap-2"
                >
                  <Cake className="w-4 h-4" />
                  <span>Order Cakes</span>
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    marketingTracker.trackWhatsAppEnquiry(area.route, `Flower Delivery in ${area.name}`)
                  }
                  className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Order</span>
                </a>
                <a
                  href="tel:+919949683222"
                  className="px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-semibold transition-colors inline-flex items-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 text-rose-600" />
                  <span>+91 99496 83222</span>
                </a>
              </div>
            </div>

            {/* Pincode Checker Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white p-6 sm:p-7 shadow-xl border border-rose-100">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-rose-600" />
                  <h2 className="text-lg font-bold text-slate-900">Check {area.name} Delivery PIN Code</h2>
                </div>
                <p className="text-xs text-slate-500 mb-5">
                  Confirm instant eligibility for {area.name} ({area.pincodes.join(', ')}) or any Hyderabad &amp; Secunderabad PIN code.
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
                        <CheckCircle2 className="w-4 h-4" /> Serviceable in {pinResult.area}!
                      </p>
                      <p className="text-emerald-700">
                        City: <strong>{pinResult.city}</strong> ({pinResult.code})
                      </p>
                      <p className="text-emerald-700">
                        Free standard delivery on 1st order &amp; orders ₹999+
                      </p>
                    </div>
                  )}

                  <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-600 leading-relaxed">
                    <strong className="text-slate-800 block mb-1">Local Dispatch Note:</strong>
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
            {/* Editorial Local Sections */}
            <div className="space-y-8">
              {area.sections.map((sec, idx) => (
                <article
                  key={idx}
                  className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs"
                >
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3">
                    {sec.heading}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {sec.body}
                  </p>
                </article>
              ))}
            </div>

            {/* Landmarks & Neighborhood Pockets Covered */}
            <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs">
              <h2 className="text-xl font-bold text-slate-900 mb-2">
                Landmarks &amp; Pockets We Deliver to in {area.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-4">
                Hand-delivered by our Hyderabad team across verified PIN codes {area.pincodes.join(', ')}:
              </p>
              <ul className="flex flex-wrap gap-2">
                {area.landmarks.map((landmark) => (
                  <li
                    key={landmark}
                    className="px-3 py-1.5 rounded-full bg-rose-50/80 border border-rose-100 text-xs font-semibold text-slate-800"
                  >
                    {landmark}
                  </li>
                ))}
              </ul>
            </div>

            {/* Popular Gift Categories for This Neighborhood */}
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-4">
                Popular Flowers, Cakes &amp; Plants in {area.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {area.popularGifts.map((gift) => (
                  <Link
                    key={gift.href}
                    to={gift.href}
                    className="group rounded-2xl bg-white border border-slate-200 hover:border-rose-300 p-5 transition-all flex items-start justify-between gap-3"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-rose-600 transition-colors">
                        {gift.label}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{gift.note}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-rose-600 shrink-0 mt-0.5 transition-colors" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Live Catalog Products */}
            {featuredProducts.length > 0 && (
              <div>
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                      Available Bouquets &amp; Gifts for {area.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Handcrafted fresh at our Mehdipatnam studio and ready for delivery to {area.name}.
                    </p>
                  </div>
                  <Link
                    to="/shop"
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 shrink-0"
                  >
                    <span>Shop All</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {featuredProducts.map((product, idx) => {
                    const pid = String(product._id || product.id);
                    const rawImg = Array.isArray(product.images) ? product.images[0] : '';
                    const price = product.discount
                      ? Math.round(Number(product.price) * (1 - Number(product.discount) / 100))
                      : Number(product.price || 0);
                    const isInStock = product.isAvailable !== false && (product.stock === undefined || Number(product.stock) > 0);
                    return (
                      <div
                        key={pid}
                        className="group rounded-2xl bg-white border border-slate-200 hover:border-rose-300 overflow-hidden transition-all flex flex-col shadow-2xs hover:shadow-md"
                      >
                        <Link
                          to={`/product/${pid}`}
                          onClick={() =>
                            marketingTracker.trackLandingPageProductClick({
                              id: pid,
                              title: product.title,
                              price,
                              category: typeof product.category === 'string' ? product.category : product.category?.name,
                              listName: `Flower Delivery ${area.name}`,
                              position: idx,
                            })
                          }
                          className="block aspect-square bg-slate-100 overflow-hidden relative"
                        >
                          {rawImg ? (
                            <img
                              src={getImageUrl(rawImg, { width: 400, height: 400, crop: 'fill' })}
                              alt={`${product.title} — Fresh Flower Delivery in ${area.name}, ${area.cityLabel}`}
                              width={400}
                              height={400}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                              <ShoppingBag className="w-8 h-8" />
                            </div>
                          )}
                          <span
                            className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isInStock ? 'bg-emerald-600/95 text-white' : 'bg-slate-700 text-white'
                            }`}
                          >
                            {isInStock ? 'In Stock' : 'Out of Stock'}
                          </span>
                        </Link>
                        <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                          <div>
                            <Link
                              to={`/product/${pid}`}
                              onClick={() =>
                                marketingTracker.trackLandingPageProductClick({
                                  id: pid,
                                  title: product.title,
                                  price,
                                  category: typeof product.category === 'string' ? product.category : product.category?.name,
                                  listName: `Flower Delivery ${area.name}`,
                                  position: idx,
                                })
                              }
                              className="text-xs font-semibold text-slate-900 line-clamp-2 group-hover:text-rose-600 transition-colors"
                            >
                              {product.title}
                            </Link>
                            <p className="text-xs sm:text-sm font-extrabold text-slate-900 mt-1.5">
                              {formatPrice(price)}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={!isInStock}
                            onClick={() => handleQuickAdd(product)}
                            className="w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 text-white text-[11px] font-bold transition-colors"
                          >
                            <ShoppingCart className="w-3 h-3" />
                            <span>Add to Cart</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Always-Visible Area FAQs (100% Parity With FAQPage JSON-LD) */}
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
                {area.name} Flower Delivery FAQs
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-5">
                Direct answers about delivery timing, PIN code coverage, and ordering in {area.name}.
              </p>
              <div className="space-y-4">
                {area.faqs.map((faq, idx) => (
                  <article
                    key={idx}
                    className="rounded-2xl bg-white border border-slate-200 p-5"
                  >
                    <h3 className="text-sm font-bold text-slate-900 mb-1.5">{faq.q}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Delivery Slots Summary */}
            <div className="rounded-3xl p-6 bg-white border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-rose-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Delivery Slots to {area.name}
                </h3>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong className="text-slate-800">Standard Same-Day (9 AM – 9 PM):</strong> Order before 8:00 PM IST. Free on 1st order &amp; ₹999+ (₹150 below ₹999).</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong className="text-slate-800">Midnight Surprise (11 PM – 11:59 PM):</strong> ₹300 across {area.name} ({area.pincodes.join(', ')}).</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span><strong className="text-slate-800">Direct Florist Hand-Delivery:</strong> Prepared fresh in Mehdipatnam, never boxed courier transit.</span>
                </li>
              </ul>
              <Link
                to="/shipping"
                className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700"
              >
                <span>View Full Shipping Policy</span>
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
                  <strong className="text-slate-800">Hours:</strong> Mon – Sun, 8:00 AM – 11:00 PM
                </p>
                <p>
                  <strong className="text-slate-800">Phone:</strong>{' '}
                  <a href="tel:+919949683222" className="text-rose-600 font-semibold hover:underline">
                    +91 99496 83222
                  </a>
                </p>
                <p>
                  <strong className="text-slate-800">Email:</strong>{' '}
                  <a href="mailto:contact@sbflorist.in" className="text-rose-600 font-semibold hover:underline">
                    contact@sbflorist.in
                  </a>
                </p>
              </div>
            </div>

            {/* Cross-link to Cake Delivery in Same Locality */}
            <div className="rounded-3xl p-6 bg-gradient-to-br from-amber-800 to-stone-900 text-white shadow-md space-y-3">
              <span className="px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider">
                Celebration Cakes &amp; Combos
              </span>
              <h3 className="text-base font-bold leading-snug">
                Order Cakes in {area.name}
              </h3>
              <p className="text-xs text-amber-100/90 leading-relaxed">
                Send Chocolate, Red Velvet, Black Forest, Butterscotch, Pineapple, or Strawberry cakes paired with fresh flowers to {area.name}.
              </p>
              <Link
                to={targetCakeRoute}
                className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-white text-amber-950 font-bold text-xs hover:bg-amber-50 transition-colors"
              >
                <Cake className="w-3.5 h-3.5" />
                <span>{area.cakeRoute ? `Cake Delivery in ${area.name}` : `Cake Delivery in ${area.cityLabel}`}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Nearby Hyderabad Neighborhoods */}
            <div className="rounded-3xl p-6 bg-white border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Nearby Delivery Neighborhoods</h3>
              <ul className="space-y-2 text-xs">
                {nearbyAreas.map((nearby) => (
                  <li key={nearby.slug}>
                    <Link
                      to={nearby.route}
                      className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-700 font-semibold transition-colors"
                    >
                      <span>{nearby.naturalAnchor || `Flower Delivery in ${nearby.name}`}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/flower-delivery-hyderabad"
                    className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold transition-colors"
                  >
                    <span>All Hyderabad Delivery Areas</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                </li>
                <li>
                  <Link
                    to="/flower-delivery-secunderabad"
                    className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 font-bold transition-colors"
                  >
                    <span>Flower Delivery in Secunderabad</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                </li>
              </ul>
            </div>

            {/* Related Floral Guide */}
            <div className="rounded-3xl p-6 bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-rose-600" />
                <h3 className="text-sm font-bold text-slate-900">Recommended Floral Guide</h3>
              </div>
              <Link
                to={area.relatedBlog.href}
                className="block text-xs font-semibold text-slate-700 hover:text-rose-600 leading-relaxed"
              >
                {area.relatedBlog.title} →
              </Link>
              <Link
                to="/blog"
                className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700"
              >
                <span>Read All Blog Guides</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>
        </div>

        {/* All 12 Hyderabad Neighborhood Directory */}
        <div className="mt-16 rounded-3xl bg-white border border-slate-200 p-6 sm:p-8">
          <h2 className="text-lg font-bold text-slate-900 mb-2">
            Explore More Hyderabad Flower Delivery Neighborhoods
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Direct florist delivery from our Mehdipatnam studio across key Hyderabad &amp; Secunderabad localities:
          </p>
          <div className="flex flex-wrap gap-2">
            {HYDERABAD_LOCATIONS.map((loc) => (
              <Link
                key={loc.slug}
                to={loc.route}
                className={
                  loc.slug === area.slug
                    ? 'px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-xs font-bold'
                    : 'px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 text-xs font-semibold transition-colors'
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

export default LocalDeliveryAreaPage;
