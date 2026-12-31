import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ProductDetail from '@/components/ProductDetail';
import CakeProductDetail from '@/components/cakes/CakeProductDetail';
import ComboProductDetail from '@/components/combos/ComboProductDetail';
import { isCakeProduct } from '@/utils/cakeHelpers';
import { isComboProduct } from '@/utils/comboHelpers';
import ProductGrid from '@/components/ProductGrid';
import useCart from '@/hooks/use-cart';
import api from '@/services/api';
import productService, { ProductData } from '@/services/productService';
import { getCachedProducts, peekCachedProducts } from '@/services/catalogCache';
import { useAuth } from '@/hooks/use-auth';
import { promptLoginForAddToCart } from '@/utils/cartAuthHelper';
import { trackProductView } from '@/services/activityService';
import { marketingTracker } from '@/services/marketingTracker';
import SEOHead from '@/components/seo/SEOHead';
import ContextualFaq from '@/components/faq/ContextualFaq';
import RelatedLinksStrip from '@/components/seo/RelatedLinksStrip';
import { detectProductIntent, generateProductSeo } from '@/utils/seoGenerator';
import { normalizeCategoryKey } from '@/utils/categoryTaxonomy';
import { useValentine } from '@/contexts/ValentineContext';
import { shouldShowValentineProductDetails } from '@/utils/productRouting';
import NotFound from './NotFound';

type Product = ProductData & {
  _id: string;
};

const ProductPage = () => {
  const { id, productId } = useParams<{ id?: string; productId?: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<'none' | 'not_found' | 'network'>('none');
  
  const { 
    addToCart, 
  } = useCart();
  const { user } = useAuth();
  const { isValentineEnabled, loading: valentineLoading } = useValentine();
  
  // Use either id or productId parameter
  const actualId = id || productId;
  const shouldOpenValentinePage = Boolean(
    product && shouldShowValentineProductDetails(product, isValentineEnabled)
  );

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setFetchError('none');
      // Fetch product using productService (includes care instructions)
      const productData = await productService.getProductById(actualId!);
      if (!productData || !(productData._id || productData.id)) {
        setProduct(null);
        setFetchError('not_found');
      } else {
        setProduct(productData);
        setFetchError('none');
      }
    } catch (error: any) {
      const status = error?.response?.status;
      console.error("Error fetching product:", error);
      setProduct(null);
      if (status === 404 || status === 410) {
        setFetchError('not_found');
      } else {
        // Transient network / 5xx error: NEVER mask as a Soft 404 NotFound page
        setFetchError('network');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!actualId || actualId.trim() === '') {
      setLoading(false);
      return;
    }

    fetchProduct();
    // Scroll to top with smooth behavior when product changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [actualId]);

  useEffect(() => {
    if (!loading && !valentineLoading && shouldOpenValentinePage && (product?._id || actualId)) {
      navigate(`/valentine-product/${product?._id || actualId}${window.location.search}`, { replace: true });
    }
  }, [loading, valentineLoading, shouldOpenValentinePage, product?._id, actualId, navigate]);

  useEffect(() => {
    if (!product?._id || loading || valentineLoading || shouldOpenValentinePage) {
      return;
    }

    void trackProductView(
      product._id,
      product.title,
      `/product/${product._id}`
    );

    marketingTracker.trackProductView({
      id: product._id,
      title: product.title,
      price: product.price,
      category: typeof product.category === 'string' ? product.category : (product.category as any)?.name
    });
  }, [product?._id, product?.title, product?.price, loading, valentineLoading, shouldOpenValentinePage]);

  const handleAddToCart = async (item: {
    id: string;
    productId: string;
    title: string;
    price: number;
    originalPrice: number;
    image: string;
    quantity: number;
    selectedVariant?: {
      id?: string;
      label?: string;
      title?: string;
      price: number;
      stock?: number;
    };
    cakeFlavour?: string;
    selectedAddons?: Array<{
      id: string;
      title: string;
      price: number;
    }>;
    customizations?: Record<string, any>;
  }) => {
    const resolvedProdId = item.productId || product?._id || item.id;
    const normalizedVariant = item.selectedVariant
      ? {
          ...(item.selectedVariant.id ? { id: item.selectedVariant.id } : {}),
          label: item.selectedVariant.label || item.selectedVariant.title || 'Standard',
          price: item.selectedVariant.price,
          stock: item.selectedVariant.stock ?? 50,
        }
      : undefined;

    const cartItem = {
      _id: resolvedProdId,
      id: item.id || resolvedProdId,
      productId: resolvedProdId,
      title: item.title,
      price: item.price,
      originalPrice: item.originalPrice,
      image: item.image,
      quantity: item.quantity || 1,
      category: product?.category || '',
      discount: product?.discount || 0,
      images: product?.images || (item.image ? [item.image] : []),
      description: product?.description || '',
      details: product?.details || [],
      careInstructions: product?.careInstructions || [],
      isNewArrival: Boolean(
        product?.isNewArrival || (product as ProductData & { isNew?: boolean } | null)?.isNew
      ),
      isFeatured: product?.isFeatured || false,
      selectedVariant: normalizedVariant,
      customizations: item.customizations
    };

    if (!user) {
      promptLoginForAddToCart(navigate, cartItem, window.location.pathname + window.location.search);
      return;
    }

    try {
      await addToCart(cartItem);
    } catch (error: any) {
      const statusCode = error?.status || error?.response?.status;
      const errMsg = String(error?.message || '');
      if (
        statusCode === 401 ||
        errMsg.toLowerCase().includes('please log in') ||
        errMsg.toLowerCase().includes('not authorized')
      ) {
        promptLoginForAddToCart(navigate, cartItem, window.location.pathname + window.location.search);
        return;
      }
      console.error('Error adding to cart:', error);
      throw error;
    }
  };

  // Load deterministic related & sibling products for discovery and strong internal linking
  useEffect(() => {
    const currentId = String(product?._id || product?.id || '');
    if (!currentId) {
      setRelatedProducts([]);
      return;
    }

    let isMounted = true;
    const selectRelated = (allItems: any[]) => {
      const visible = allItems.filter((item) => item && !item.hidden && String(item._id || item.id || '') !== '');
      if (visible.length <= 1) return [];

      const currentCategory = String(
        typeof product?.category === 'string'
          ? product.category
          : (product?.category as any)?.name || ''
      ).trim().toLowerCase();

      const sameCategory = visible.filter((item) => {
        const cat = String(typeof item.category === 'string' ? item.category : item.category?.name || '').trim().toLowerCase();
        return cat === currentCategory;
      });

      const picked: any[] = [];
      const seen = new Set<string>([currentId]);
      const addItem = (item: any) => {
        const itemId = String(item?._id || item?.id || '');
        if (!itemId || seen.has(itemId)) return;
        seen.add(itemId);
        picked.push(item);
      };

      // Pick deterministic neighbors within the same category first
      if (sameCategory.length > 1) {
        const catIdx = Math.max(0, sameCategory.findIndex((item) => String(item._id || item.id) === currentId));
        for (const offset of [1, 2, -1, 3, -2, 4]) {
          if (picked.length >= 4) break;
          const neighbor = sameCategory[(catIdx + offset + sameCategory.length) % sameCategory.length];
          addItem(neighbor);
        }
      }

      // Fill remaining slots with deterministic ring neighbors from the full catalog
      const globalIdx = Math.max(0, visible.findIndex((item) => String(item._id || item.id) === currentId));
      for (const offset of [1, 2, -1, 3, 5, -2, 7, 11]) {
        if (picked.length >= 8) break;
        const neighbor = visible[(globalIdx + offset + visible.length) % visible.length];
        addItem(neighbor);
      }

      return picked.slice(0, 8);
    };

    const cached = peekCachedProducts();
    if (Array.isArray(cached) && cached.length > 0) {
      setRelatedProducts(selectRelated(cached));
    }

    getCachedProducts()
      .then((items) => {
        if (isMounted && Array.isArray(items)) {
          setRelatedProducts(selectRelated(items));
        }
      })
      .catch(() => {
        // Non-blocking related product fetch
      });

    return () => {
      isMounted = false;
    };
  }, [product?._id, product?.id, product?.category]);

  // Canonicalize legacy /products/:id or slug URLs to /product/:canonicalId when resolved
  useEffect(() => {
    if (!loading && product?._id && !shouldOpenValentinePage) {
      const expectedPath = `/product/${product._id}`;
      if (window.location.pathname !== expectedPath) {
        navigate(`${expectedPath}${window.location.search}`, { replace: true });
      }
    }
  }, [loading, product?._id, shouldOpenValentinePage, navigate]);

  const waitingForValentineCheck = Boolean(product?.isValentineProduct && valentineLoading);

  if (loading || waitingForValentineCheck || shouldOpenValentinePage) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  // Transient backend/network error — render retryable fallback instead of a Soft 404 NotFound
  if (!product && fetchError === 'network') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md w-full text-center space-y-4 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Unable to load product right now</h1>
          <p className="text-sm text-slate-600">
            We encountered a temporary connection issue while loading this item. Please try again.
          </p>
          <button
            type="button"
            onClick={fetchProduct}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // If product genuinely does not exist (404/410), render NotFound page with noindex meta
  if (!product) {
    return <NotFound />;
  }

  const finalPrice = product.discount && product.discount > 0
    ? Math.round(product.price * (1 - product.discount / 100))
    : product.price;

  const categoryName = typeof product.category === 'string'
    ? product.category
    : (product.category as any)?.name || 'Flowers';

  const productIntent = detectProductIntent({
    ...product,
    name: product.title,
    category: categoryName,
  });

  // Determine relevant flower, plant, or gift type
  const giftType = productIntent.isPlant
    ? productIntent.type
    : product.flowerType
      ? `${product.flowerType} Flowers`
      : (categoryName === 'Cakes' ? 'Celebration Cakes' : categoryName === 'Combos' ? 'Flower & Cake Combos' : `${categoryName} Bouquets`);

  // Extract verified product attributes or tags for dynamic description
  const productFeatures = product.shortDescription
    ? product.shortDescription.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
    : (product.flowerType || (product.tags && product.tags.length > 0 ? product.tags.slice(0, 3).join(', ') : giftType.toLowerCase()));

  const existingSeo = (product as any).seoSettings || {};
  const generatedSeo = generateProductSeo({
    ...product,
    name: product.title,
    category: categoryName
  }, existingSeo);

  const isSympathyProduct = /sympathy|condolence|funeral|tribute|remembrance/i.test(
    `${categoryName} ${product.title || ''}`
  );
  const isCorruptedPlantSeo = Boolean(
    productIntent.isPlant &&
      !/bouquet/i.test(String(product.title || '')) &&
      /\bbouquet\b|flower\s+bouquet/i.test(
        `${existingSeo.seoTitle || ''} ${existingSeo.metaTitle || ''} ${existingSeo.h1 || ''} ${existingSeo.focusKeyword || ''} ${existingSeo.seoDescription || ''} ${existingSeo.metaDescription || ''}`
      )
  );
  const safeExistingSeo = isCorruptedPlantSeo ? {} : existingSeo;
  const rawExistingSeoTitle = String(safeExistingSeo.seoTitle || safeExistingSeo.metaTitle || '').trim();
  const productTitleWords = String(product.title || '').toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  const existingTitleIncludesProduct = Boolean(
    rawExistingSeoTitle &&
      rawExistingSeoTitle.length <= 60 &&
      (productTitleWords.length === 0 ||
        productTitleWords.some((w) => rawExistingSeoTitle.toLowerCase().includes(w)))
  );
  const productSeoTitle = existingTitleIncludesProduct
    ? rawExistingSeoTitle
    : (generatedSeo.seoTitle || `${product.title} | ${productIntent.isPlant ? 'Plants in Hyderabad' : 'Florist in Hyderabad'} | SBFlorist`);
  const productSeoDesc = safeExistingSeo.metaDescription || safeExistingSeo.seoDescription || generatedSeo.metaDescription;
  const canonicalProductId = product._id || actualId;
  const productCanonical = safeExistingSeo.isManual && safeExistingSeo.canonicalUrl
    ? safeExistingSeo.canonicalUrl
    : `/product/${canonicalProductId}`;
  const rawProductKeywords = safeExistingSeo.focusKeyword
    ? [
        safeExistingSeo.focusKeyword,
        ...(Array.isArray(safeExistingSeo.secondaryKeywords)
          ? safeExistingSeo.secondaryKeywords
          : safeExistingSeo.secondaryKeywords
            ? [String(safeExistingSeo.secondaryKeywords)]
            : []),
      ]
    : generatedSeo.focusKeyword
      ? [generatedSeo.focusKeyword, ...generatedSeo.secondaryKeywords]
      : [];
  const enrichedKeywords = productIntent.isPlant
    ? Array.from(
        new Set(
          [
            ...rawProductKeywords,
            'plants in hyderabad',
            'plants near me',
            'indoor plants in hyderabad',
            'buy plants online hyderabad',
            'plant shop near me',
          ]
            .map((k) => String(k || '').trim())
            .filter(Boolean)
        )
      ).slice(0, 12)
    : rawProductKeywords;
  const productKeywords = enrichedKeywords.length > 0 ? enrichedKeywords.join(', ') : undefined;

  const primaryImage = (product.images && product.images[0]) || '/images/logo_final.png';
  const finalOgImage = safeExistingSeo.ogImage || primaryImage;
  const finalImageAlt =
    (safeExistingSeo.imageAlt && String(safeExistingSeo.imageAlt).trim().length >= 8
      ? safeExistingSeo.imageAlt
      : generatedSeo.imageAlt) || `${product.title} | Spring Blossoms Florist Hyderabad`;

  const hasVerifiedRatings = Number(product.numReviews) > 0 && Number(product.rating) > 0;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: safeExistingSeo.h1 || product.title,
    description: productSeoDesc,
    category: productIntent.isPlant ? 'Live Plants' : categoryName,
    brand: {
      '@type': 'Brand',
      name: 'Spring Blossoms Florist'
    },
    image: (product.images && product.images.length > 0)
      ? product.images.map(img => img.startsWith('/') ? `https://sbflorist.in${img}` : img)
      : ['https://sbflorist.in/images/logo_final.png'],
    sku: String(product._id || actualId),
    mpn: String(product._id || actualId),
    ...(hasVerifiedRatings ? {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: Number(Number(product.rating).toFixed(1)),
        reviewCount: Number(product.numReviews),
        bestRating: 5,
        worstRating: 1
      }
    } : {}),
    offers: {
      '@type': 'Offer',
      url: `https://sbflorist.in/product/${canonicalProductId}`,
      priceCurrency: 'INR',
      price: finalPrice,
      validFrom: '2026-01-01',
      priceValidUntil: '2027-12-31',
      itemCondition: 'https://schema.org/NewCondition',
      availability: (product.isAvailable === false || (product.stock !== undefined && product.stock <= 0))
        ? 'https://schema.org/OutOfStock'
        : 'https://schema.org/InStock',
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
        url: 'https://sbflorist.in/'
      }
    }
  };

  const SHOP_PREFIX_CATEGORIES = new Set([
    'plants',
    'indoor-plants',
    'outdoor-plants',
    'live-plants',
    'succulents',
    'air-purifying',
    'budget-friendly',
    'chocolates',
  ]);
  const normalizedCategorySlug = normalizeCategoryKey(categoryName);
  const categoryCanonicalPath = productIntent.isPlant
    ? (normalizedCategorySlug && normalizedCategorySlug !== 'plants' ? `/shop/${normalizedCategorySlug}` : '/plants')
    : (normalizedCategorySlug
        ? (SHOP_PREFIX_CATEGORIES.has(normalizedCategorySlug) ? `/shop/${normalizedCategorySlug}` : `/${normalizedCategorySlug}`)
        : '/shop');

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Shop', item: '/shop' },
    ...(productIntent.isPlant && categoryCanonicalPath !== '/plants'
      ? [{ name: 'Plants', item: '/plants' }]
      : []),
    { name: productIntent.isPlant && categoryCanonicalPath === '/plants' ? 'Plants' : categoryName, item: categoryCanonicalPath },
    { name: product.title, item: productCanonical }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title={productSeoTitle}
        description={productSeoDesc}
        canonical={productCanonical}
        keywords={productKeywords}
        ogType="product"
        ogImage={finalOgImage}
        ogImageAlt={finalImageAlt}
        noindex={Boolean(existingSeo.noindex)}
        jsonLd={productSchema}
        breadcrumbs={breadcrumbs}
      />
      <main className="flex-1">
        {isComboProduct(product) ? (
          <ComboProductDetail
            product={product as any}
            onAddToCart={handleAddToCart}
            onReviewSubmit={fetchProduct}
          />
        ) : isCakeProduct(product) ? (
          <CakeProductDetail
            product={product as any}
            onAddToCart={handleAddToCart}
            onReviewSubmit={fetchProduct}
          />
        ) : (
          <ProductDetail
            product={product}
            onAddToCart={handleAddToCart}
            onReviewSubmit={fetchProduct}
          />
        )}

        {/* Related Products for Discovery & Internal Link Equity */}
        {relatedProducts.length > 0 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <ProductGrid
              products={relatedProducts}
              title="You May Also Like"
              subtitle="More freshly handcrafted flowers, cakes & curated gifts delivered across Hyderabad & Secunderabad"
            />
          </div>
        )}

        {/* Local Florist & Seasonal Delivery Coverage (Google Shopping Safe — keeps H1 & Product.name clean) */}
        <section
          aria-label={productIntent.isPlant ? "Local Plants & Delivery Coverage" : "Local Florist & Delivery Coverage"}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6"
        >
          {productIntent.isPlant ? (
            <div className="rounded-2xl bg-[#F7FAF6] border border-[#DDE7DA] p-5 sm:p-6">
              <h2 className="text-base sm:text-lg font-serif font-bold text-[#1E1B18] mb-2">
                Fresh Indoor Plants in Hyderabad &amp; Same-Day Plant Delivery Near You
              </h2>
              <p className="text-xs sm:text-sm text-[#57524C] leading-relaxed mb-3">
                Hand-selected and styled in ceramic planters at{' '}
                <a href="/plants" className="font-semibold text-[#164B35] hover:underline">
                  Spring Blossoms Florist — indoor plants in Hyderabad
                </a>{' '}
                (Mehdipatnam studio, PIN 500006, Est. July 2006) with careful doorstep hand-delivery across{' '}
                <a href="/flower-delivery-gachibowli" className="font-semibold text-[#164B35] hover:underline">
                  Gachibowli
                </a>
                , Jubilee Hills, Banjara Hills, Madhapur, HITEC City, Kondapur, Manikonda, and{' '}
                <a href="/flower-delivery-secunderabad" className="font-semibold text-[#164B35] hover:underline">
                  Secunderabad
                </a>
                . Place orders before 8:00 PM IST for same-day plant delivery near you (9:00 AM – 9:00 PM) for home decor,
                office desks, housewarmings, birthdays, and thoughtful green gifting.
              </p>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <a
                  href="/plants"
                  className="px-3 py-1 rounded-full bg-white border border-[#CFE0CC] text-[#164B35] hover:bg-[#EDF4EC]"
                >
                  Plants in Hyderabad
                </a>
                <a
                  href="/shop/indoor-plants"
                  className="px-3 py-1 rounded-full bg-white border border-[#CFE0CC] text-[#164B35] hover:bg-[#EDF4EC]"
                >
                  Indoor Plants Near Me
                </a>
                <a
                  href="/shop/succulents"
                  className="px-3 py-1 rounded-full bg-white border border-[#CFE0CC] text-[#164B35] hover:bg-[#EDF4EC]"
                >
                  Succulents &amp; Jade Plants
                </a>
                <a
                  href="/shop/air-purifying"
                  className="px-3 py-1 rounded-full bg-white border border-[#CFE0CC] text-[#164B35] hover:bg-[#EDF4EC]"
                >
                  Air-Purifying Plants
                </a>
                <a
                  href="/shop/live-plants"
                  className="px-3 py-1 rounded-full bg-white border border-[#CFE0CC] text-[#164B35] hover:bg-[#EDF4EC]"
                >
                  Live Plants Delivery
                </a>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#FFFDF9] border border-rose-100 p-5 sm:p-6">
              <h2 className="text-base sm:text-lg font-serif font-bold text-slate-900 mb-2">
                Handcrafted by Your Trusted Florist in Hyderabad &amp; Gachibowli
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                Prepared fresh to order by{' '}
                <a href="/" className="font-semibold text-rose-700 hover:underline">
                  Spring Blossoms Florist — florist in Hyderabad
                </a>{' '}
                (Mehdipatnam studio, Est. July 2006) with direct hand delivery across{' '}
                <a href="/flower-delivery-gachibowli" className="font-semibold text-rose-700 hover:underline">
                  Gachibowli (florist in Gachibowli)
                </a>
                , Jubilee Hills, Banjara Hills, Madhapur, HITEC City, Kondapur, and{' '}
                <a href="/flower-delivery-secunderabad" className="font-semibold text-rose-700 hover:underline">
                  Secunderabad
                </a>
                . Place orders before 8:00 PM IST for same-day delivery (9:00 AM – 9:00 PM) or before 8:00 PM IST for
                Midnight Express (10:00 PM – 12:00 AM).
                {!isSympathyProduct && (
                  <>
                    {' '}
                    Celebrating the season? Send this arrangement for{' '}
                    <a href="/occasions/new-year" className="font-semibold text-rose-700 hover:underline">
                      New Year 2027 flower &amp; gift delivery in Hyderabad
                    </a>
                    , birthdays, anniversaries, or corporate gifting.
                  </>
                )}
              </p>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <a
                  href="/flower-delivery-hyderabad"
                  className="px-3 py-1 rounded-full bg-white border border-rose-200 text-rose-800 hover:bg-rose-50"
                >
                  Flower Delivery in Hyderabad
                </a>
                <a
                  href="/flower-delivery-gachibowli"
                  className="px-3 py-1 rounded-full bg-white border border-rose-200 text-rose-800 hover:bg-rose-50"
                >
                  Florist in Gachibowli
                </a>
                <a
                  href="/flower-delivery-secunderabad"
                  className="px-3 py-1 rounded-full bg-white border border-rose-200 text-rose-800 hover:bg-rose-50"
                >
                  Secunderabad Delivery
                </a>
                {!isSympathyProduct && (
                  <a
                    href="/occasions/new-year"
                    className="px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 hover:bg-rose-100"
                  >
                    New Year Flowers &amp; Gifts Hyderabad
                  </a>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Contextual Internal Links for Crawl Depth & Related Guides */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <RelatedLinksStrip
            heading="Related Collections, Care Guides & Hyderabad Delivery"
            mode={isCakeProduct(product) ? 'cakes' : isComboProduct(product) ? 'both' : 'flowers'}
            categories={[
              { label: categoryName, href: categoryCanonicalPath },
              ...(productIntent.isPlant
                ? [
                    { label: 'Plants in Hyderabad', href: '/plants' },
                    { label: 'Indoor Plants', href: '/shop/indoor-plants' },
                    { label: 'Succulents & Jade', href: '/shop/succulents' },
                    { label: 'Air-Purifying Plants', href: '/shop/air-purifying' },
                    { label: 'Housewarming Gifts', href: '/occasions/housewarming' },
                  ]
                : isCakeProduct(product)
                  ? [
                      { label: 'All Celebration Cakes', href: '/cakes' },
                      { label: 'Birthday Cakes', href: '/birthday-cakes' },
                      { label: 'Flower & Cake Combos', href: '/combos' },
                      { label: 'Rose Bouquets', href: '/roses' },
                    ]
                  : [
                      { label: 'Fresh Flower Bouquets', href: '/bouquets' },
                      { label: 'Rose Bouquets', href: '/roses' },
                      { label: 'Flower & Cake Combos', href: '/combos' },
                      { label: 'Birthday Flowers', href: '/birthday' },
                    ]),
            ]}
            guides={
              productIntent.isPlant
                ? [
                    { label: 'Best Flowers & Indoor Plants for Office Desks', href: '/blog/office-and-desk-flowers-for-positivity-and-productivity' },
                    { label: 'Hyderabad & Secunderabad Delivery Guide', href: '/blog/best-flower-delivery-guide-hyderabad-secunderabad' },
                  ]
                : [
                    { label: 'How to Keep Cut Flowers Fresh Longer: 7 Florist Secrets', href: '/blog/how-to-keep-cut-flowers-fresh-at-home' },
                    { label: 'Best Flowers for Birthday & Anniversary Gifting', href: '/blog/best-flowers-for-birthday-and-anniversary-gifting' },
                    { label: 'Meaning of Different Rose Colors: Complete Guide', href: '/blog/meaning-of-different-rose-colors-complete-guide' },
                  ]
            }
          />
        </div>

        {/* Contextual FAQs for Products */}
        <ContextualFaq
          location="product"
          title={productIntent.isPlant ? "Plant Care, Size & Delivery FAQs" : "Product, Care & Delivery FAQs"}
          subtitle={
            productIntent.isPlant
              ? "Helpful guidance on indoor & outdoor plant care, planter sizing, and same-day delivery in Hyderabad."
              : "Helpful information about flower freshness, vase life, delivery scheduling, and care."
          }
          limit={4}
          className="bg-gray-50/60 border-t border-gray-100"
        />
      </main>
    </div>
  );
};

export default ProductPage;
