import { BUSINESS_NAP, DELIVERY_POLICY } from '@/constants/businessDeliveryPolicy';

export const SITE_URL = 'https://sbflorist.in/';
export const FLORIST_ORGANIZATION_ID = 'https://sbflorist.in/#organization';
export const FLORIST_BUSINESS_ID = FLORIST_ORGANIZATION_ID;
export const FLORIST_WEBSITE_ID = 'https://sbflorist.in/#website';
export const FLORIST_WEBPAGE_ID = 'https://sbflorist.in/#webpage';
export const FLORIST_LOGO_ID = 'https://sbflorist.in/#logo';
export const FLORIST_PRIMARY_IMAGE_ID = 'https://sbflorist.in/#primaryimage';
export const FLORIST_BREADCRUMB_ID = 'https://sbflorist.in/#breadcrumb';
export const FLORIST_FAQ_ID = 'https://sbflorist.in/#faq';

export const FLORIST_BUSINESS_URL = SITE_URL;
export const FLORIST_BUSINESS_IMAGE = 'https://sbflorist.in/images/logo_final.png';
export const FLORIST_OG_IMAGE = 'https://sbflorist.in/images/og-preview.jpg';

export const VERIFIED_SAME_AS = [
  BUSINESS_NAP.instagramUrl,
  BUSINESS_NAP.facebookUrl,
  BUSINESS_NAP.pinterestUrl,
  BUSINESS_NAP.googleMapsUrl,
];

export interface HomeFaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: HomeFaqItem[] = [
  {
    question: 'Where is Spring Blossoms Florist located?',
    answer:
      `Spring Blossoms Florist operates our floral design studio at ${BUSINESS_NAP.fullAddress}. Established in July 2006, our studio is open daily (${BUSINESS_NAP.hoursDisplay}) and can be reached at ${BUSINESS_NAP.phoneDisplay}.`,
  },
  {
    question: 'Does Spring Blossoms Florist offer same-day flower delivery in Hyderabad?',
    answer:
      `Yes. We provide same-day hand delivery for fresh flower bouquets, cakes, gift hampers, and plants across ${DELIVERY_POLICY.serviceablePincodesCount} eligible ${DELIVERY_POLICY.serviceAreaLabel} PIN codes, subject to availability. Standard daytime delivery operates ${DELIVERY_POLICY.standardWindow}, alongside fixed-time (Morning, Afternoon, Evening) and Midnight Express (${DELIVERY_POLICY.midnightWindow}) slots.`,
  },
  {
    question: 'What is the cutoff time for same-day flower delivery?',
    answer:
      `For same-day standard delivery across ${DELIVERY_POLICY.serviceAreaLabel}, place your order before ${DELIVERY_POLICY.sameDayCutoffTime}; for Midnight Express (${DELIVERY_POLICY.midnightWindow}), place your order before ${DELIVERY_POLICY.midnightCutoffTime}. First-time orders qualify for free delivery; standard and fixed-time delivery is ₹${DELIVERY_POLICY.charges.standardAndFixedInr}, and Midnight Express is ₹${DELIVERY_POLICY.charges.midnightInr}.`,
  },
  {
    question: 'Can I send flowers with a personalized message?',
    answer:
      'Yes. During checkout, you can include a personalized gift message card and specify recipient details when sending an order as a gift. Our studio prints your message neatly and attaches it with your floral bouquet, cake, or gift hamper.',
  },
  {
    question: 'Does Spring Blossoms Florist offer cakes and gift hampers?',
    answer:
      'Yes. Alongside fresh flower bouquets, we offer freshly crafted celebration cakes including Chocolate, Red Velvet, Black Forest, Butterscotch, Strawberry, and Pineapple flavors, as well as paired flower-and-cake combos, chocolate bouquets, and curated gift hampers.',
  },
  {
    question: 'Can I order indoor and outdoor plants online?',
    answer:
      'Yes. You can browse our online plants collection featuring indoor plants, outdoor plants, jade plants, money plants, aglaonema varieties, peace lilies, snake plants, and decorative planters for homes, offices, and gifting across Hyderabad, or call +91 99496 83222 for custom planter requests.',
  },
  {
    question: 'How can I track my order?',
    answer:
      'Once your order is confirmed, you receive an order confirmation email with your order number and tracking details. Signed-in customers can view live order status updates anytime under My Orders in their account profile, or check status directly via the tracking link sent by email.',
  },
  {
    question: 'What payment methods are accepted?',
    answer:
      'All online payments on sbflorist.in are processed securely via Razorpay with SSL encryption. Accepted payment methods include UPI (Google Pay, PhonePe, Paytm), Visa, Mastercard, and RuPay credit and debit cards, Net Banking, and supported digital wallets.',
  },
  {
    question: 'Do you offer same-day Valentine flower delivery in Hyderabad and Gachibowli?',
    answer:
      `Yes. Spring Blossoms Florist provides same day Valentine flower delivery Hyderabad and Secunderabad customers rely on, including fast dispatch for Valentine flowers in Gachibowli, Jubilee Hills, Banjara Hills, Madhapur, HITEC City, and Kondapur. Place orders before ${DELIVERY_POLICY.sameDayCutoffTime} for same-day Valentine flower delivery Hyderabad wide (${DELIVERY_POLICY.standardWindow}) or before ${DELIVERY_POLICY.midnightCutoffTime} for Midnight Express (${DELIVERY_POLICY.midnightWindow}).`,
  },
  {
    question: 'Where can I buy Valentine flowers online and red roses bouquets in Hyderabad?',
    answer:
      'You can buy Valentine flowers online directly from Spring Blossoms Florist (sbflorist.in), handcrafted fresh at our Mehdipatnam studio since July 2006. Choose from Valentine flowers in Hyderabad, classic red roses bouquet Hyderabad arrangements, Valentine bouquets in Hyderabad, and Valentines Day gifts Hyderabad shoppers pair with cakes and chocolates.',
  },
];

export const FLORIST_LOGO_NODE = {
  '@type': 'ImageObject',
  '@id': FLORIST_LOGO_ID,
  url: FLORIST_BUSINESS_IMAGE,
  contentUrl: FLORIST_BUSINESS_IMAGE,
  caption: 'Spring Blossoms Florist Official Logo',
  inLanguage: 'en-IN',
};

export const FLORIST_PRIMARY_IMAGE_NODE = {
  '@type': 'ImageObject',
  '@id': FLORIST_PRIMARY_IMAGE_ID,
  url: FLORIST_OG_IMAGE,
  contentUrl: FLORIST_OG_IMAGE,
  width: 1200,
  height: 630,
  caption: 'Spring Blossoms Florist — Fresh Flowers, Cakes, Plants & Gifts in Hyderabad',
  inLanguage: 'en-IN',
};

export const FLORIST_ORGANIZATION_NODE = {
  '@type': ['Florist', 'Organization'],
  '@id': FLORIST_ORGANIZATION_ID,
  name: 'Spring Blossoms Florist',
  alternateName: 'SBFlorist',
  url: FLORIST_BUSINESS_URL,
  foundingDate: '2006-07',
  telephone: '+919949683222',
  email: 'contact@sbflorist.in',
  priceRange: '₹₹',
  logo: { '@id': FLORIST_LOGO_ID },
  image: { '@id': FLORIST_LOGO_ID },
  description:
    'Spring Blossoms Florist is a Hyderabad-based florist established in July 2006 offering fresh flower bouquets, floral arrangements, celebration cakes, gift hampers, and indoor & outdoor plants with local delivery across Hyderabad and Secunderabad.',
  address: {
    '@type': 'PostalAddress',
    streetAddress:
      'Pillar Number 32, Najam Centre, A/B, Door No. 12-2, 786, Rethi Bowli Road, Mehdipatnam',
    addressLocality: 'Hyderabad',
    addressRegion: 'Telangana',
    postalCode: '500006',
    addressCountry: 'IN',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 17.395077,
    longitude: 78.433996,
  },
  areaServed: [
    { '@type': 'City', name: 'Hyderabad' },
    { '@type': 'City', name: 'Secunderabad' },
  ],
  hasMap: 'https://www.google.com/maps?cid=8660521669298042697',
  sameAs: VERIFIED_SAME_AS,
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: '+919949683222',
      email: 'contact@sbflorist.in',
      contactType: 'customer service',
      areaServed: 'IN',
      availableLanguage: ['English', 'Hindi', 'Telugu'],
    },
  ],
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'https://schema.org/Monday',
        'https://schema.org/Tuesday',
        'https://schema.org/Wednesday',
        'https://schema.org/Thursday',
        'https://schema.org/Friday',
        'https://schema.org/Saturday',
        'https://schema.org/Sunday',
      ],
      opens: '08:00',
      closes: '23:00',
    },
  ],
};

export const WEBSITE_NODE = {
  '@type': 'WebSite',
  '@id': FLORIST_WEBSITE_ID,
  url: FLORIST_BUSINESS_URL,
  name: 'Spring Blossoms Florist',
  alternateName: 'SBFlorist',
  description:
    'Online flower, bouquet, cake, gift hamper, and plant delivery storefront for Hyderabad and Secunderabad by Spring Blossoms Florist.',
  inLanguage: 'en-IN',
  publisher: { '@id': FLORIST_ORGANIZATION_ID },
  sameAs: VERIFIED_SAME_AS,
  potentialAction: {
    '@type': 'SearchAction',
    target: 'https://sbflorist.in/shop?q={search_term_string}',
    'query-input': 'required name=search_term_string',
  },
};

export const HOME_WEBPAGE_NODE = {
  '@type': 'WebPage',
  '@id': FLORIST_WEBPAGE_ID,
  url: FLORIST_BUSINESS_URL,
  name: 'Florist in Hyderabad | Fresh Flowers & Delivery | SBFlorist',
  description:
    'Trusted florist in Hyderabad since 2006. Shop fresh flower bouquets, roses, cakes & gift hampers from Spring Blossoms Florist with same-day delivery.',
  inLanguage: 'en-IN',
  isPartOf: { '@id': FLORIST_WEBSITE_ID },
  about: { '@id': FLORIST_ORGANIZATION_ID },
  publisher: { '@id': FLORIST_ORGANIZATION_ID },
  primaryImageOfPage: { '@id': FLORIST_PRIMARY_IMAGE_ID },
  breadcrumb: { '@id': FLORIST_BREADCRUMB_ID },
};

export const HOME_BREADCRUMB_NODE = {
  '@type': 'BreadcrumbList',
  '@id': FLORIST_BREADCRUMB_ID,
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: FLORIST_BUSINESS_URL,
    },
  ],
};

export const HOME_FAQ_NODE = {
  '@type': 'FAQPage',
  '@id': FLORIST_FAQ_ID,
  isPartOf: { '@id': FLORIST_WEBPAGE_ID },
  mainEntity: HOME_FAQS.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

// Unified Knowledge Graph — every @id resolves cleanly within the single @graph
export const HOME_KNOWLEDGE_GRAPH = {
  '@context': 'https://schema.org',
  '@graph': [
    FLORIST_LOGO_NODE,
    FLORIST_PRIMARY_IMAGE_NODE,
    FLORIST_ORGANIZATION_NODE,
    WEBSITE_NODE,
    HOME_WEBPAGE_NODE,
    HOME_BREADCRUMB_NODE,
    HOME_FAQ_NODE,
  ],
};

// Backwards-compatible exports
export const FLORIST_LOCAL_BUSINESS_SCHEMA = {
  '@context': 'https://schema.org',
  ...FLORIST_ORGANIZATION_NODE,
};
export const WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  ...WEBSITE_NODE,
};
export const HOME_FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  ...HOME_FAQ_NODE,
};

export const HOME_PAGE_SCHEMAS = HOME_KNOWLEDGE_GRAPH;
