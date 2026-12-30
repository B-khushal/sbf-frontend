import type { OccasionData, ProductData } from '@/services/productService';
import { getProductEffectivePrice } from '@/utils/pricing';

export type OccasionLayoutVariant =
  | 'full-bleed-cinema'
  | 'editorial-split'
  | 'triptych-atelier'
  | 'arched-gallery';

export type OccasionCategoryGroup = 'popular' | 'seasonal' | 'personal';

export interface OccasionThemePalette {
  pageBg: string;
  heroBg: string;
  heroSurface: string;
  heroText: string;
  heroMuted: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentBorder: string;
  badgeBg: string;
  badgeText: string;
  cardTint: string;
  darkHero: boolean;
}

export interface OccasionDesignTheme {
  slug: string;
  layoutVariant: OccasionLayoutVariant;
  categoryGroup: OccasionCategoryGroup;
  eyebrow: string;
  headline: string;
  emotionalIntro: string;
  cardTagline: string;
  ctaLabel: string;
  storyEyebrow: string;
  storyHeading: string;
  storyBody: string;
  giftingNotes: Array<{ title: string; detail: string }>;
  palette: OccasionThemePalette;
  isQuiet?: boolean;
  isUpcomingPriority?: boolean;
}

export interface CuratedOccasionBucket {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  products: ProductData[];
}

export const OCCASION_THEMES: Record<string, OccasionDesignTheme> = {
  birthday: {
    slug: 'birthday',
    layoutVariant: 'triptych-atelier',
    categoryGroup: 'popular',
    eyebrow: 'Birthday Atelier • Hyderabad & Secunderabad',
    headline: 'Make Every Birthday Unforgettable',
    emotionalIntro:
      'Sunlit Dutch roses, fragrant lilies, artisanal celebration cakes, and hand-tied surprise combos crafted fresh for same-day and midnight birthday deliveries.',
    cardTagline: 'Vibrant bouquets, cakes & midnight birthday surprises',
    ctaLabel: 'Explore Birthday Gifts',
    storyEyebrow: 'The Art of Birthday Gifting',
    storyHeading: 'Curated Blooms & Patisserie Pairings for Every Milestone',
    storyBody:
      'Whether celebrating a twenty-first, a milestone fiftieth, or a last-minute office surprise across Hyderabad, every birthday order is arranged to order at our Mehdipatnam studio with a complimentary printed message card.',
    giftingNotes: [
      {
        title: 'Midnight Cake & Rose Surprises',
        detail: 'Schedule 11:00 PM – 11:59 PM doorstep delivery for unforgettable first-wish moments.',
      },
      {
        title: 'Vibrant Seasonal Stems',
        detail: 'Golden sunflowers, pink Oriental lilies, and rainbow rose bouquets wrapped in luxury paper.',
      },
      {
        title: 'Personalised Message Card',
        detail: 'Add your birthday note at checkout—printed crisply on textured keepsake stationery.',
      },
    ],
    palette: {
      pageBg: '#FDFBF7',
      heroBg: '#FAF3E7',
      heroSurface: '#FFFDF9',
      heroText: '#231629',
      heroMuted: '#5D4E5E',
      accent: '#B45309',
      accentHover: '#92400E',
      accentSoft: '#FEF3C7',
      accentBorder: '#F3D8A8',
      badgeBg: '#3B174D',
      badgeText: '#FEF3C7',
      cardTint: '#FFF9F0',
      darkHero: false,
    },
  },

  anniversary: {
    slug: 'anniversary',
    layoutVariant: 'full-bleed-cinema',
    categoryGroup: 'popular',
    eyebrow: 'Luxury Anniversary Edition',
    headline: 'Celebrate Years of Timeless Devotion',
    emotionalIntro:
      'Long-stemmed crimson Dutch roses, velvet floral boxes, Ferrero Rocher romantic hampers, and bespoke celebration stands designed for milestone anniversaries.',
    cardTagline: 'Velvet roses, luxury floral boxes & romantic combos',
    ctaLabel: 'Shop Anniversary Collection',
    storyEyebrow: 'Crafted for Milestones',
    storyHeading: 'From First Anniversaries to Golden Jubilees',
    storyBody:
      'Every anniversary deserves floristry with presence. Choose signature 20, 50, or 100-stem Dutch rose presentations, fragrant Oriental lily vases, or decadent cake-and-flower pairings hand-delivered across Hyderabad and Secunderabad.',
    giftingNotes: [
      {
        title: 'Grand Rose Presentations',
        detail: 'Hand-conditioned 24-inch Dutch red & blush roses arranged in signature atelier wraps.',
      },
      {
        title: 'Romantic Hampers & Cakes',
        detail: 'Pair artisanal Red Velvet or Belgian Truffle cakes with imported Ferrero Rocher bouquets.',
      },
      {
        title: 'Punctual Evening & Midnight Slots',
        detail: 'Same-day delivery before 6 PM IST or Midnight Express between 11 PM and midnight.',
      },
    ],
    palette: {
      pageBg: '#FDFBF9',
      heroBg: '#230B14',
      heroSurface: '#31111D',
      heroText: '#FFF8F4',
      heroMuted: '#E9CCD4',
      accent: '#BE123C',
      accentHover: '#9F1239',
      accentSoft: '#FFF0F3',
      accentBorder: '#F5C4D0',
      badgeBg: '#D4AF37',
      badgeText: '#230B14',
      cardTint: '#FFF8F9',
      darkHero: true,
    },
  },

  'love-romance': {
    slug: 'love-romance',
    layoutVariant: 'arched-gallery',
    categoryGroup: 'popular',
    eyebrow: 'Love & Romance Atelier',
    headline: 'Say Everything Without Saying a Word',
    emotionalIntro:
      'Intimate crimson roses, blushing pastel peonies and lilies, heart-shaped boxes, and gourmet chocolate pairings crafted for spontaneous romance.',
    cardTagline: 'Crimson Dutch roses, romantic hampers & sweet gestures',
    ctaLabel: 'Discover Romantic Gifts',
    storyEyebrow: 'Modern Romance',
    storyHeading: 'Thoughtful Gestures, Delivered Fresh Today',
    storyBody:
      'Romance thrives in the unexpected. Our florists hand-select velvety red roses, fragrant pink stargazer lilies, and fine chocolates to arrive fresh at their home or office anywhere in Hyderabad.',
    giftingNotes: [
      {
        title: 'Hand-Tied Crimson Bouquets',
        detail: 'Sculpted bouquets finished in matte charcoal, cream, or blush satin ribbons.',
      },
      {
        title: 'Chocolate & Rose Pairings',
        detail: 'Ferrero Rocher floral cones and luxury baskets that delight both the eyes and palate.',
      },
      {
        title: 'Discreet Surprise Delivery',
        detail: 'Our Hyderabad studio couriers deliver directly by hand with zero rough transit.',
      },
    ],
    palette: {
      pageBg: '#FFFDFC',
      heroBg: '#FFF3F5',
      heroSurface: '#FFFFFF',
      heroText: '#2B111A',
      heroMuted: '#6D4652',
      accent: '#BE185D',
      accentHover: '#9D174D',
      accentSoft: '#FCE7F3',
      accentBorder: '#F7C6D9',
      badgeBg: '#BE185D',
      badgeText: '#FFFFFF',
      cardTint: '#FFF7FA',
      darkHero: false,
    },
  },

  romance: {
    slug: 'romance',
    layoutVariant: 'arched-gallery',
    categoryGroup: 'popular',
    eyebrow: 'Love & Romance Atelier',
    headline: 'Say Everything Without Saying a Word',
    emotionalIntro:
      'Intimate crimson roses, blushing pastel lilies, heart-shaped arrangements, and luxury chocolate combos hand-delivered across Hyderabad.',
    cardTagline: 'Crimson Dutch roses, romantic hampers & sweet gestures',
    ctaLabel: 'Discover Romantic Gifts',
    storyEyebrow: 'Modern Romance',
    storyHeading: 'Thoughtful Gestures, Delivered Fresh Today',
    storyBody:
      'Romance thrives in the unexpected. Our florists hand-select velvety red roses, fragrant pink stargazer lilies, and fine chocolates to arrive fresh at their doorstep.',
    giftingNotes: [
      { title: 'Hand-Tied Crimson Bouquets', detail: 'Sculpted Dutch roses finished in matte luxury wrapping.' },
      { title: 'Chocolate & Rose Pairings', detail: 'Ferrero Rocher floral arrangements crafted for memorable surprises.' },
      { title: 'Same-Day & Midnight Delivery', detail: 'Hand-delivered across Hyderabad & Secunderabad.' },
    ],
    palette: {
      pageBg: '#FFFDFC',
      heroBg: '#FFF3F5',
      heroSurface: '#FFFFFF',
      heroText: '#2B111A',
      heroMuted: '#6D4652',
      accent: '#BE185D',
      accentHover: '#9D174D',
      accentSoft: '#FCE7F3',
      accentBorder: '#F7C6D9',
      badgeBg: '#BE185D',
      badgeText: '#FFFFFF',
      cardTint: '#FFF7FA',
      darkHero: false,
    },
  },

  wedding: {
    slug: 'wedding',
    layoutVariant: 'editorial-split',
    categoryGroup: 'popular',
    eyebrow: 'Bridal & Wedding Gifting Maison',
    headline: 'Ivory Elegance & Grand Wedding Tributes',
    emotionalIntro:
      'Architectural white orchid vases, tiered reception stands, champagne-and-crimson rose baskets, and luxury couple hampers styled for Hyderabad weddings.',
    cardTagline: 'Grand floral stands, ivory baskets & couple gift hampers',
    ctaLabel: 'Explore Wedding Collection',
    storyEyebrow: 'Ceremonial Floristry',
    storyHeading: 'Showstopping Arrangements for Engagements & Receptions',
    storyBody:
      'From intimate mehendi gatherings in Jubilee Hills to grand banquet receptions in Banjara Hills and Gachibowli, our Mehdipatnam atelier creates majestic floral stands, woven luxury baskets, and bespoke couple gifts.',
    giftingNotes: [
      {
        title: 'Multi-Tiered Reception Stands',
        detail: 'Monumental rose, orchid, and Oriental lily pyramids delivered directly to wedding venues.',
      },
      {
        title: 'Ivory & Champagne Palettes',
        detail: 'Timeless white roses, fragrant stargazer lilies, and golden foliage accents.',
      },
      {
        title: 'Bespoke Venue Coordination',
        detail: 'Call +91 99496 83222 for synchronized venue timing or custom floral towers.',
      },
    ],
    palette: {
      pageBg: '#FCFAF6',
      heroBg: '#F6F0E6',
      heroSurface: '#FFFEFB',
      heroText: '#1F1A17',
      heroMuted: '#61584E',
      accent: '#9A6F32',
      accentHover: '#7C5723',
      accentSoft: '#F8EFE0',
      accentBorder: '#E5D5B8',
      badgeBg: '#1F1A17',
      badgeText: '#F6E8CC',
      cardTint: '#FBF8F1',
      darkHero: false,
    },
  },

  congratulations: {
    slug: 'congratulations',
    layoutVariant: 'triptych-atelier',
    categoryGroup: 'popular',
    eyebrow: 'Milestones & New Achievements',
    headline: 'Applaud Every Triumph in Full Bloom',
    emotionalIntro:
      'Radiant sunflowers, exotic purple orchids, executive glass vases, and gourmet Ferrero Rocher hampers for promotions, graduations, and new ventures.',
    cardTagline: 'Radiant orchids, celebratory baskets & gourmet hampers',
    ctaLabel: 'Shop Congratulations',
    storyEyebrow: 'Celebratory Gifting',
    storyHeading: 'Uplifting Blooms for Offices, Studios & Homes',
    storyBody:
      'Mark big promotions, startup launches, graduations, and personal victories across HITEC City, Gachibowli, Madhapur, and Secunderabad with bold, confident arrangements that command the room.',
    giftingNotes: [
      {
        title: 'Corporate Reception Ready',
        detail: 'Structured glass vases and orchid baskets that look effortless on executive desks.',
      },
      {
        title: 'Bold Celebratory Colours',
        detail: 'Sunflowers, purple Dendrobium orchids, Bird of Paradise, and golden roses.',
      },
      {
        title: 'Same-Day Office Delivery',
        detail: 'Order before 6 PM IST for direct hand-delivery to business parks and residences.',
      },
    ],
    palette: {
      pageBg: '#FAFDFB',
      heroBg: '#EFF7F2',
      heroSurface: '#FFFFFF',
      heroText: '#10281E',
      heroMuted: '#476357',
      accent: '#0F6A47',
      accentHover: '#0A5136',
      accentSoft: '#DCFCE7',
      accentBorder: '#BBE6CC',
      badgeBg: '#0F6A47',
      badgeText: '#F0FDF4',
      cardTint: '#F4FBF7',
      darkHero: false,
    },
  },

  'thank-you': {
    slug: 'thank-you',
    layoutVariant: 'arched-gallery',
    categoryGroup: 'personal',
    eyebrow: 'Expressions of Gratitude',
    headline: 'Graceful Ways to Say Thank You',
    emotionalIntro:
      'Soft pink carnations, pastel rose bouquets, serene ceramic planters, and artisan chocolate gift sets that express sincere appreciation.',
    cardTagline: 'Pastel carnations, gracious bouquets & curated gift boxes',
    ctaLabel: 'Discover Thank You Gifts',
    storyEyebrow: 'Thoughtful Appreciation',
    storyHeading: 'Sincere Gestures That Linger Long After Delivery',
    storyBody:
      'Whether thanking a gracious host, a supportive mentor, or a valued client in Hyderabad, our pastel bouquets, lasting indoor plants, and gourmet treats strike the perfect note of warmth and refinement.',
    giftingNotes: [
      {
        title: 'Soft Gracious Palettes',
        detail: 'Blush pink roses, lavender lisianthus, and delicate peach carnations.',
      },
      {
        title: 'Lasting Botanical Gifts',
        detail: 'Pair gratitude notes with ceramic-potted ZZ plants, peperomia, or bonsai.',
      },
      {
        title: 'Complimentary Thank-You Card',
        detail: 'Every delivery includes a printed greeting card carrying your personal words.',
      },
    ],
    palette: {
      pageBg: '#FDFBFE',
      heroBg: '#F6EFFA',
      heroSurface: '#FFFFFF',
      heroText: '#261830',
      heroMuted: '#655473',
      accent: '#7E22CE',
      accentHover: '#6B21A8',
      accentSoft: '#F3E8FF',
      accentBorder: '#E3CCF7',
      badgeBg: '#581C87',
      badgeText: '#FAF5FF',
      cardTint: '#FAF5FE',
      darkHero: false,
    },
  },

  'get-well-soon': {
    slug: 'get-well-soon',
    layoutVariant: 'editorial-split',
    categoryGroup: 'personal',
    eyebrow: 'Warmth & Gentle Recovery',
    headline: 'Bring Calming Sunshine to Their Recovery',
    emotionalIntro:
      'Low-pollen yellow roses, uplifting sunflowers, ready-to-place glass vases, and calming indoor plants delivered thoughtfully to homes and hospitals.',
    cardTagline: 'Calming vase blooms, sunlit stems & easy-care plants',
    ctaLabel: 'Send Recovery Wishes',
    storyEyebrow: 'Thoughtful Care',
    storyHeading: 'Gentle, Hassle-Free Blooms for Homes & Hospitals',
    storyBody:
      'When someone is resting, convenience matters as much as beauty. We curate pre-arranged glass vase bouquets, low-fragrance orchids, cheerful yellow stems, and easy-care tabletop plants that brighten rooms without clutter.',
    giftingNotes: [
      {
        title: 'Ready-to-Display Vases',
        detail: 'Arrives hydrated in a clean glass vase—no cutting or searching for containers.',
      },
      {
        title: 'Low-Pollen & Calm Foliage',
        detail: 'Sunflowers, orchids, carnations, and air-freshening indoor ceramic planters.',
      },
      {
        title: 'Hospital & Home Delivery',
        detail: 'Provide ward/reception details and attendant phone for smooth Hyderabad hand-delivery.',
      },
    ],
    palette: {
      pageBg: '#FAFDFB',
      heroBg: '#ECF6F1',
      heroSurface: '#FFFFFF',
      heroText: '#132A22',
      heroMuted: '#4C695E',
      accent: '#047857',
      accentHover: '#065F46',
      accentSoft: '#D1FAE5',
      accentBorder: '#BCE5D3',
      badgeBg: '#065F46',
      badgeText: '#ECFDF5',
      cardTint: '#F3FAF6',
      darkHero: false,
    },
  },

  'baby-shower': {
    slug: 'baby-shower',
    layoutVariant: 'arched-gallery',
    categoryGroup: 'personal',
    eyebrow: 'Welcoming New Beginnings',
    headline: 'Soft Pastel Blooms for Little Miracles',
    emotionalIntro:
      'Delicate peach blush roses, airy white and pink lilies, plush keepsake gifts, and joyful pastel baskets celebrating new parents and little arrivals.',
    cardTagline: 'Tender pastel bouquets, blush lilies & keepsake baskets',
    ctaLabel: 'Explore Baby Shower Gifts',
    storyEyebrow: 'Gentle Celebrations',
    storyHeading: 'Tender Colours for Baby Showers & New Arrivals',
    storyBody:
      'Welcome a precious new chapter with gentle blush, buttercup yellow, and creamy white arrangements designed to look serene on nursery tables and shower dessert displays.',
    giftingNotes: [
      {
        title: 'Airy Pastel Floristry',
        detail: 'Peach roses, baby’s breath clouds, pastel lilies, and soft woven gift baskets.',
      },
      {
        title: 'Sweet Keepsake Combos',
        detail: 'Pair soft bouquets with plush bears or light fruit-and-cream celebration cakes.',
      },
      {
        title: 'Gentle Hand-Delivery',
        detail: 'Freshly conditioned and delivered with care across Hyderabad & Secunderabad.',
      },
    ],
    palette: {
      pageBg: '#FFFDFB',
      heroBg: '#FFF3EE',
      heroSurface: '#FFFFFF',
      heroText: '#2F1D1B',
      heroMuted: '#735B57',
      accent: '#E11D48',
      accentHover: '#BE123C',
      accentSoft: '#FFE4E6',
      accentBorder: '#F9CFD6',
      badgeBg: '#BE185D',
      badgeText: '#FFF1F2',
      cardTint: '#FFF8F6',
      darkHero: false,
    },
  },

  housewarming: {
    slug: 'housewarming',
    layoutVariant: 'editorial-split',
    categoryGroup: 'personal',
    eyebrow: 'Botanical Home & Living',
    headline: 'Warm Wishes for a Beautiful New Home',
    emotionalIntro:
      'Auspicious indoor plants in sculptural ceramic pots, crystal vase arrangements, and welcoming floral baskets curated for Griha Pravesh and new homes.',
    cardTagline: 'Ceramic indoor plants, table vases & welcoming baskets',
    ctaLabel: 'Shop Housewarming Gifts',
    storyEyebrow: 'Living Decor',
    storyHeading: 'Auspicious Greenery & Ready-to-Style Table Centerpieces',
    storyBody:
      'A new home deserves gifts that settle effortlessly into modern interiors. From low-maintenance ZZ plants, variegated snake plants, and bonsai ficus to sculptural floral vases, every gift brings warmth and prosperity.',
    giftingNotes: [
      {
        title: 'Sculptural Ceramic Planters',
        detail: 'Ribbed, speckled, and teal ceramic pots paired with thriving indoor greenery.',
      },
      {
        title: 'Instant Entryway Centerpieces',
        detail: 'Pre-styled glass vases and fragrant lily baskets ready to place on console tables.',
      },
      {
        title: 'Same-Day Griha Pravesh Delivery',
        detail: 'Hand-delivered upright across Gachibowli, Kokapet, Narsingi, Jubilee Hills & Secunderabad.',
      },
    ],
    palette: {
      pageBg: '#FCFBF8',
      heroBg: '#F3EFE6',
      heroSurface: '#FFFEFC',
      heroText: '#1A241E',
      heroMuted: '#576158',
      accent: '#164B35',
      accentHover: '#103928',
      accentSoft: '#E3F1E8',
      accentBorder: '#C7DFCF',
      badgeBg: '#164B35',
      badgeText: '#F2FAF5',
      cardTint: '#F6F9F5',
      darkHero: false,
    },
  },

  sympathy: {
    slug: 'sympathy',
    layoutVariant: 'editorial-split',
    categoryGroup: 'personal',
    eyebrow: 'Sympathy & Remembrance',
    headline: 'Dignified White Tributes & Quiet Comfort',
    emotionalIntro:
      'Pure white lilies, serene white roses, and handcrafted condolence wreaths prepared with utmost respect for timely delivery across Hyderabad & Secunderabad.',
    cardTagline: 'Serene white lilies, wreaths & dignified condolence tributes',
    ctaLabel: 'View Sympathy Tributes',
    storyEyebrow: 'With Deepest Respect',
    storyHeading: 'Calm, Traditional Arrangements Delivered Promptly',
    storyBody:
      'During moments of loss, our florists prepare dignified all-white arrangements and traditional wreaths with care and discretion. For urgent memorial delivery timings, please call our studio directly at +91 99496 83222.',
    giftingNotes: [
      {
        title: 'Pure White Floristry',
        detail: 'White Oriental lilies, white roses, chrysanthemums, and peaceful green foliage.',
      },
      {
        title: 'Traditional Wreaths & Stands',
        detail: 'Hand-assembled promptly at our Mehdipatnam studio with respectful ribbon lettering.',
      },
      {
        title: 'Priority Studio Assistance',
        detail: 'Direct phone coordination available 7 days a week (8:00 AM – 11:00 PM IST).',
      },
    ],
    palette: {
      pageBg: '#F9FAFB',
      heroBg: '#EEF1F4',
      heroSurface: '#FFFFFF',
      heroText: '#1E293B',
      heroMuted: '#526071',
      accent: '#334155',
      accentHover: '#1E293B',
      accentSoft: '#E2E8F0',
      accentBorder: '#CBD5E1',
      badgeBg: '#334155',
      badgeText: '#F8FAFC',
      cardTint: '#F8FAFC',
      darkHero: false,
    },
    isQuiet: true,
  },

  'womens-day': {
    slug: 'womens-day',
    layoutVariant: 'triptych-atelier',
    categoryGroup: 'seasonal',
    eyebrow: "International Women's Day Collection",
    headline: 'Honour Her Grace, Strength & Brilliance',
    emotionalIntro:
      'Vibrant orchid sprays, radiant pink rose bouquets, botanical desk plants, and luxury chocolate boxes celebrating remarkable women across Hyderabad.',
    cardTagline: 'Empowering orchid bouquets, pink roses & curated hampers',
    ctaLabel: "Shop Women's Day",
    storyEyebrow: 'Celebrating Remarkable Women',
    storyHeading: 'Thoughtful Gifts for Leaders, Colleagues, Friends & Family',
    storyBody:
      'From bulk corporate desk blooms in HITEC City and Gachibowli to heartfelt floral bouquets at home, our Women’s Day edit pairs bold purple orchids, blush roses, and gourmet sweets.',
    giftingNotes: [
      { title: 'Signature Orchid & Rose Palette', detail: 'Vibrant berry, lavender, and blush tones symbolizing admiration and grace.' },
      { title: 'Corporate & Team Gifting', detail: 'Easy multi-address or office desk deliveries across Hyderabad tech corridors.' },
      { title: 'Same-Day Fresh Dispatch', detail: 'Hand-arranged each morning for crisp petals and vibrant scent.' },
    ],
    palette: {
      pageBg: '#FEFBFD',
      heroBg: '#FAEEF7',
      heroSurface: '#FFFFFF',
      heroText: '#2E112D',
      heroMuted: '#6D4B6C',
      accent: '#A21CAF',
      accentHover: '#86198F',
      accentSoft: '#FAE8FF',
      accentBorder: '#F0C5F5',
      badgeBg: '#86198F',
      badgeText: '#FDF4FF',
      cardTint: '#FDF5FC',
      darkHero: false,
    },
  },

  'fathers-day': {
    slug: 'fathers-day',
    layoutVariant: 'full-bleed-cinema',
    categoryGroup: 'seasonal',
    eyebrow: "Father's Day Signature Edit",
    headline: 'Refined Gifts for the Man Who Built Your World',
    emotionalIntro:
      'Sculptural bonsai and indoor desk plants, architectural orchid vases, gourmet dark chocolate hampers, and artisanal cakes tailored for Dad.',
    cardTagline: 'Bonsai plants, architectural vases & gourmet hampers',
    ctaLabel: "Explore Father's Day",
    storyEyebrow: 'Understated Sophistication',
    storyHeading: 'Botanical Elegance & Gourmet Classics He Will Truly Love',
    storyBody:
      'Move beyond ordinary gifts with lasting bonsai ficus and snake plants in textured ceramic planters, striking orchid glass vases, and indulgent Ferrero Rocher & truffle cake pairings.',
    giftingNotes: [
      { title: 'Living Desk & Study Plants', detail: 'Low-maintenance bonsai, ZZ plants, and variegated snake plants in modern ceramic pots.' },
      { title: 'Gourmet Chocolate & Cakes', detail: 'Rich Belgian Chocolate, Butterscotch, and Ferrero Rocher celebration pairings.' },
      { title: 'Handwritten-Style Card', detail: 'Include a personal tribute note printed cleanly with every Hyderabad delivery.' },
    ],
    palette: {
      pageBg: '#FAFBFD',
      heroBg: '#0F1C33',
      heroSurface: '#182846',
      heroText: '#F8FAFC',
      heroMuted: '#C7D3E6',
      accent: '#1D4ED8',
      accentHover: '#1E40AF',
      accentSoft: '#DBEAFE',
      accentBorder: '#BFDBFE',
      badgeBg: '#D4AF37',
      badgeText: '#0F1C33',
      cardTint: '#F5F8FC',
      darkHero: true,
    },
  },

  'mothers-day': {
    slug: 'mothers-day',
    layoutVariant: 'arched-gallery',
    categoryGroup: 'seasonal',
    eyebrow: "Mother's Day Floral Maison",
    headline: 'Tender Blooms for Her Endless Warmth',
    emotionalIntro:
      'Soft pink carnations, fragrant Oriental lilies, pastel Dutch roses, blooming ceramic planters, and freshly baked cakes crafted especially for Mom.',
    cardTagline: 'Pink carnations, fragrant lilies, plants & sweet cakes',
    ctaLabel: "Shop Mother's Day",
    storyEyebrow: 'A Tribute to Motherhood',
    storyHeading: 'Delicate Pastels & Fragrant Stems She Will Cherish',
    storyBody:
      'Pink carnations have honored mothers for generations. Pair them with fragrant blush lilies, easy-care indoor plants, and her favorite bakery cake—hand-delivered across Hyderabad and Secunderabad.',
    giftingNotes: [
      { title: 'Classic Carnations & Lilies', detail: 'Soft pastel palettes arranged with eucalyptus and ribbon finishes.' },
      { title: 'Cake & Bouquet Pairings', detail: 'Surprise Mom at breakfast or evening tea with freshly baked celebration cakes.' },
      { title: 'Pre-Book Preferred Slots', detail: 'Reserve morning, afternoon, or midnight slots ahead of Mother’s Day weekend.' },
    ],
    palette: {
      pageBg: '#FFFDFD',
      heroBg: '#FFF3F7',
      heroSurface: '#FFFFFF',
      heroText: '#2D1420',
      heroMuted: '#6E4C5C',
      accent: '#BE185D',
      accentHover: '#9D174D',
      accentSoft: '#FCE7F3',
      accentBorder: '#F7C7DC',
      badgeBg: '#9D174D',
      badgeText: '#FFF1F7',
      cardTint: '#FFF7FA',
      darkHero: false,
    },
  },

  'friendship-day': {
    slug: 'friendship-day',
    layoutVariant: 'triptych-atelier',
    categoryGroup: 'seasonal',
    eyebrow: 'Friendship Day Sunshine Edit',
    headline: 'Golden Blooms for Your Forever Circle',
    emotionalIntro:
      'Radiant yellow roses, sunny sunflowers, gourmet chocolate bouquets, and cheerful gift combos celebrating the friends who feel like family.',
    cardTagline: 'Sunny yellow roses, sunflowers & chocolate surprises',
    ctaLabel: 'Explore Friendship Gifts',
    storyEyebrow: 'Celebrate True Friendship',
    storyHeading: 'Bright Yellow Stems & Sweet Surprises Across Town',
    storyBody:
      'Whether your best friend lives across Jubilee Hills, Gachibowli, or Secunderabad, send a burst of golden sunflowers, cheerful yellow Dutch roses, and chocolate combos that light up their day.',
    giftingNotes: [
      { title: 'Iconic Yellow Roses & Sunflowers', detail: 'Timeless emblems of warmth, laughter, and lifelong friendship.' },
      { title: 'Chocolate Bouquet Favorites', detail: 'Ferrero Rocher and gourmet treats wrapped in chic floral paper.' },
      { title: 'Thoughtful Budget-Friendly Picks', detail: 'Charming bouquets and hampers under ₹1,000 for your whole crew.' },
    ],
    palette: {
      pageBg: '#FFFEF9',
      heroBg: '#FEF7E0',
      heroSurface: '#FFFFFF',
      heroText: '#291E0B',
      heroMuted: '#6C5937',
      accent: '#CA8A04',
      accentHover: '#A16207',
      accentSoft: '#FEF9C3',
      accentBorder: '#F3DF93',
      badgeBg: '#854D0E',
      badgeText: '#FEFCE8',
      cardTint: '#FFFDF2',
      darkHero: false,
    },
  },

  'teachers-day': {
    slug: 'teachers-day',
    layoutVariant: 'editorial-split',
    categoryGroup: 'seasonal',
    eyebrow: "Teacher's Day Appreciation Edit",
    headline: 'Honour the Mentors Who Shape Futures',
    emotionalIntro:
      'Graceful orchids, crisp carnations, compact desk plants in ceramic pots, and dignified gift sets crafted to thank teachers and mentors.',
    cardTagline: 'Graceful orchids, desk planters & mentor appreciation gifts',
    ctaLabel: "Shop Teacher's Day",
    storyEyebrow: 'Grateful Tributes',
    storyHeading: 'Respectful, Lasting Gifts for Classrooms & Study Desks',
    storyBody:
      'Celebrate educators, professors, and lifelong mentors with neat tabletop indoor plants, serene white-and-yellow bouquets, and fine chocolate gift boxes delivered right to schools, colleges, or homes.',
    giftingNotes: [
      { title: 'Desk-Friendly Ceramic Plants', detail: 'ZZ plants, succulents, and peperomia that brighten study desks all year.' },
      { title: 'Crisp Carnation & Orchid Stems', detail: 'Long-lasting, dignified blooms symbolizing wisdom and respect.' },
      { title: 'Campus & Home Delivery', detail: 'Timely daytime delivery slots across Hyderabad & Secunderabad.' },
    ],
    palette: {
      pageBg: '#FCFBF8',
      heroBg: '#EEF6F5',
      heroSurface: '#FFFFFF',
      heroText: '#132827',
      heroMuted: '#4C6462',
      accent: '#0F766E',
      accentHover: '#115E59',
      accentSoft: '#CCFBF1',
      accentBorder: '#B3E5DC',
      badgeBg: '#0F766E',
      badgeText: '#F0FDFA',
      cardTint: '#F4FAF9',
      darkHero: false,
    },
  },

  'valentines-day': {
    slug: 'valentines-day',
    layoutVariant: 'full-bleed-cinema',
    categoryGroup: 'seasonal',
    eyebrow: "Valentine's Week & Day Atelier",
    headline: 'Velvet Roses & Grand Romantic Declarations',
    emotionalIntro:
      'Signature 20, 50, and 100-stem Dutch red roses, Ferrero Rocher romantic bouquets, Red Velvet cakes, and punctual midnight Valentine deliveries in Hyderabad.',
    cardTagline: 'Signature Dutch red roses, romantic combos & midnight gifts',
    ctaLabel: "Explore Valentine's Collection",
    storyEyebrow: 'Crafted for Love',
    storyHeading: 'From Rose Day to February 14th — Every Gesture Perfected',
    storyBody:
      'Experience Spring Blossoms Florist’s flagship Valentine collection—farm-fresh long-stem crimson roses, luxury chocolate towers, and bespoke surprise combos conditioned daily at our Mehdipatnam studio.',
    giftingNotes: [
      { title: 'Signature Long-Stem Red Roses', detail: 'Velvety Dutch roses hand-selected for rich bloom head and longevity.' },
      { title: 'Midnight Surprise Slots', detail: 'Pre-book 11:00 PM – 11:59 PM slots across serviceable Hyderabad PIN codes.' },
      { title: 'Dedicated Valentine Experience', detail: 'Explore our full Valentine week catalog, gift finder, and rose-count selections.' },
    ],
    palette: {
      pageBg: '#FFFDFD',
      heroBg: '#2B0914',
      heroSurface: '#3D0F1E',
      heroText: '#FFF6F8',
      heroMuted: '#F3C7D3',
      accent: '#E11D48',
      accentHover: '#BE123C',
      accentSoft: '#FFE4E6',
      accentBorder: '#F9B8C6',
      badgeBg: '#E11D48',
      badgeText: '#FFFFFF',
      cardTint: '#FFF6F8',
      darkHero: true,
    },
    isUpcomingPriority: true,
  },

  diwali: {
    slug: 'diwali',
    layoutVariant: 'full-bleed-cinema',
    categoryGroup: 'seasonal',
    eyebrow: 'Diwali Festive Gifting Collection',
    headline: 'Radiant Blooms & Festive Hampers of Light',
    emotionalIntro:
      'Luminous golden floral baskets, luxury Ferrero Rocher Diwali hampers, auspicious indoor plants, and celebratory sweets delivered across Hyderabad.',
    cardTagline: 'Festive chocolate hampers, golden baskets & auspicious plants',
    ctaLabel: 'Explore Diwali Gifts',
    storyEyebrow: 'Festival of Lights',
    storyHeading: 'Opulent Hampers for Family Visits & Corporate Gifting',
    storyBody:
      'Illuminate homes and business relationships across Hyderabad with rich marigold-and-gold floral baskets, gourmet Ferrero Rocher hampers, and prosperous ceramic-potted indoor greenery.',
    giftingNotes: [
      { title: 'Luxury Festive Hampers', detail: 'Artfully boxed chocolates, fresh florals, and celebratory accents ready to present.' },
      { title: 'Auspicious Living Greenery', detail: 'Jade, bonsai, and ceramic indoor planters symbolizing abundance.' },
      { title: 'Bulk Corporate Orders', detail: 'Custom ribbon notes and scheduled multi-location Hyderabad deliveries.' },
    ],
    palette: {
      pageBg: '#FDFBF7',
      heroBg: '#1E1228',
      heroSurface: '#2C1B3B',
      heroText: '#FFF9ED',
      heroMuted: '#EAD3B3',
      accent: '#D97706',
      accentHover: '#B45309',
      accentSoft: '#FEF3C7',
      accentBorder: '#F3D299',
      badgeBg: '#F59E0B',
      badgeText: '#1E1228',
      cardTint: '#FFF9F0',
      darkHero: true,
    },
  },

  christmas: {
    slug: 'christmas',
    layoutVariant: 'full-bleed-cinema',
    categoryGroup: 'seasonal',
    eyebrow: 'Christmas & Holiday Atelier',
    headline: 'Crimson, Ivory & Evergreen Holiday Magic',
    emotionalIntro:
      'Festive crimson-and-white bouquets, fragrant white Oriental lilies, freshly baked holiday cakes, and gourmet chocolate hampers across Hyderabad.',
    cardTagline: 'Holiday red & white bouquets, celebration cakes & hampers',
    ctaLabel: 'Shop Christmas Collection',
    storyEyebrow: 'Season of Joy',
    storyHeading: 'Timeless Holiday Florals & Warm Gatherings',
    storyBody:
      'Dress Christmas Eve tables and surprise loved ones across Hyderabad and Secunderabad with velvety crimson roses, snowy white lilies, lush evergreen planters, and indulgent holiday cakes.',
    giftingNotes: [
      { title: 'Crimson & Snow Palettes', detail: 'Classic red roses, ivory carnations, and crisp winter botanicals.' },
      { title: 'Holiday Cakes & Hampers', detail: 'Decadent chocolate truffle, Red Velvet, and gourmet chocolate baskets.' },
      { title: 'Christmas Eve & Day Delivery', detail: 'Our studio delivers 7 days a week including festive midnight slots.' },
    ],
    palette: {
      pageBg: '#FBFDFB',
      heroBg: '#0E291F',
      heroSurface: '#163B2D',
      heroText: '#FAF8F3',
      heroMuted: '#CBE0D6',
      accent: '#B91C1C',
      accentHover: '#991B1B',
      accentSoft: '#FEE2E2',
      accentBorder: '#F5C2C2',
      badgeBg: '#E5C17A',
      badgeText: '#0E291F',
      cardTint: '#F6FAF7',
      darkHero: true,
    },
  },

  'new-year': {
    slug: 'new-year',
    layoutVariant: 'full-bleed-cinema',
    categoryGroup: 'seasonal',
    eyebrow: 'New Year 2027 Celebration Edit',
    headline: 'Toast to Fresh Beginnings in Luxury Bloom',
    emotionalIntro:
      'Champagne-gold celebration baskets, grand rose bouquets, midnight cakes, auspicious indoor plants, and luxury hampers for New Year’s Eve & Day.',
    cardTagline: 'Celebration bouquets, midnight cakes & luxury hampers',
    ctaLabel: 'Explore New Year Gifts',
    storyEyebrow: 'Welcome 2027',
    storyHeading: 'Radiant Gifting for Midnight Toasts & Fresh Starts',
    storyBody:
      'Ring in the New Year across Hyderabad and Secunderabad with dazzling floral baskets, celebratory cakes, gourmet Ferrero Rocher towers, and fresh indoor plants that bring vibrant energy all year long.',
    giftingNotes: [
      { title: 'Midnight Celebration Delivery', detail: 'Book our 11:00 PM – 11:59 PM slot for unforgettable New Year’s Eve surprises.' },
      { title: 'Grand Bouquets & Hampers', detail: 'Statement arrangements and gourmet chocolate pairings crafted for hosts.' },
      { title: 'Living New-Year Plants', detail: 'Start the year green with ceramic-potted ZZ plants, snake plants, and bonsai.' },
    ],
    palette: {
      pageBg: '#FCFBFD',
      heroBg: '#161026',
      heroSurface: '#241B3D',
      heroText: '#FDFBF5',
      heroMuted: '#DDD2F0',
      accent: '#9333EA',
      accentHover: '#7E22CE',
      accentSoft: '#F3E8FF',
      accentBorder: '#DEC4F7',
      badgeBg: '#E5C17A',
      badgeText: '#161026',
      cardTint: '#FAF6FE',
      darkHero: true,
    },
    isUpcomingPriority: true,
  },
};

const LAYOUT_CYCLE: OccasionLayoutVariant[] = [
  'editorial-split',
  'triptych-atelier',
  'arched-gallery',
  'full-bleed-cinema',
];

const hashSlug = (str: string): number => {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
};

/**
 * Resolves a rich, bespoke design theme for ANY occasion slug —
 * including newly created occasions from the Admin panel!
 */
export const getOccasionDesignTheme = (
  slug: string,
  occasion?: Partial<OccasionData> | null
): OccasionDesignTheme => {
  const cleanSlug = String(slug || '').toLowerCase().trim();
  const normalized =
    cleanSlug === 'weddings'
      ? 'wedding'
      : cleanSlug === 'romance'
        ? 'love-romance'
        : cleanSlug;

  const existing = OCCASION_THEMES[normalized] || OCCASION_THEMES[cleanSlug];
  if (existing) {
    return existing;
  }

  const displayName =
    occasion?.name ||
    cleanSlug
      .split('-')
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ') ||
    'Special Occasion';

  const accent = occasion?.accentColor || '#BE185D';
  const variant = LAYOUT_CYCLE[hashSlug(cleanSlug) % LAYOUT_CYCLE.length];
  const darkHero = variant === 'full-bleed-cinema';

  return {
    slug: cleanSlug,
    layoutVariant: variant,
    categoryGroup: 'popular',
    eyebrow: `${displayName} Collection • Hyderabad`,
    headline: `Handcrafted ${displayName} Flowers & Luxury Gifts`,
    emotionalIntro:
      occasion?.description ||
      occasion?.seoDescription ||
      `Discover hand-tied bouquets, artisanal cakes, ceramic indoor plants, and curated gift hampers crafted fresh for ${displayName} with same-day delivery across Hyderabad & Secunderabad.`,
    cardTagline: `Curated blooms, cakes & thoughtful ${displayName.toLowerCase()} gifts`,
    ctaLabel: `Explore ${displayName}`,
    storyEyebrow: 'Spring Blossoms Atelier',
    storyHeading: `Artfully Styled for ${displayName}`,
    storyBody: `Every ${displayName.toLowerCase()} arrangement is handcrafted to order at our Mehdipatnam studio using farm-fresh Dutch roses, lilies, orchids, and artisanal accompaniments—delivered by hand across Hyderabad and Secunderabad.`,
    giftingNotes: [
      {
        title: 'Handcrafted to Order',
        detail: 'Fresh seasonal blooms styled daily by our Mehdipatnam floral designers since 2006.',
      },
      {
        title: 'Same-Day & Midnight Slots',
        detail: 'Order before 6:00 PM IST for same-day delivery across Hyderabad & Secunderabad.',
      },
      {
        title: 'Complimentary Message Card',
        detail: 'Personalize your gift with a crisply printed keepsake card at checkout.',
      },
    ],
    palette: {
      pageBg: '#FDFBF9',
      heroBg: darkHero ? '#241222' : '#FAF5F0',
      heroSurface: darkHero ? '#331A30' : '#FFFFFF',
      heroText: darkHero ? '#FFF9F5' : '#1E1B18',
      heroMuted: darkHero ? '#E5D3DD' : '#645C54',
      accent,
      accentHover: accent,
      accentSoft: '#FDF0F4',
      accentBorder: '#EAD5DE',
      badgeBg: accent,
      badgeText: '#FFFFFF',
      cardTint: '#FCF9F6',
      darkHero,
    },
  };
};

/**
 * Dynamically groups an occasion's live products into curated shopping sub-collections.
 * Only returns buckets that genuinely contain matching products (never empty sections!).
 */
export const buildCuratedOccasionCollections = (
  products: ProductData[],
  occasionName: string
): CuratedOccasionBucket[] => {
  if (!Array.isArray(products) || products.length === 0) return [];

  const getHaystack = (p: ProductData) =>
    [
      p.title,
      (p as any).name,
      p.category,
      ...(Array.isArray(p.categories) ? p.categories : []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

  const bestsellers = products.filter(
    (p) => Boolean(p.isBestseller || p.isFeatured || (p.rating && p.rating >= 4.5))
  );
  const topPicks = bestsellers.length >= 4 ? bestsellers.slice(0, 12) : products.slice(0, Math.min(10, products.length));

  const bouquets = products.filter((p) => {
    const h = getHaystack(p);
    return (
      !/\b(cake|plant|bonsai|succulent|zz\s*plant|snake\s*plant|peperomia|ceramic\s*pot)\b/i.test(h) &&
      (/\b(bouquet|rose|lily|lilies|orchid|sunflower|carnation|hydrangea|tulip|flowers?|arrangement|stem)\b/i.test(h) ||
        String(p.category || '').toLowerCase() === 'flowers')
    );
  });

  const basketsAndVases = products.filter((p) =>
    /\b(basket|vase|stand|pyramid|cascade|tower|box|sculpture)\b/i.test(getHaystack(p))
  );

  const cakesAndCombos = products.filter((p) =>
    /\b(cake|combo|truffle|velvet|butterscotch|pineapple|black forest)\b/i.test(getHaystack(p))
  );

  const chocolatesAndHampers = products.filter((p) =>
    /\b(chocolate|ferrero|hamper|cadbury|praline|sweet|teddy)\b/i.test(getHaystack(p))
  );

  const plants = products.filter((p) =>
    /\b(plant|bonsai|succulent|jade|zz\s*plant|snake\s*plant|peperomia|planter|ceramic\s*pot|foliage)\b/i.test(
      getHaystack(p)
    )
  );

  const budgetFriendly = products.filter((p) => {
    const price = getProductEffectivePrice(p);
    return price > 0 && price <= 1199;
  });

  const luxuryGifting = products.filter((p) => {
    const price = getProductEffectivePrice(p);
    return price >= 2499;
  });

  const candidates: CuratedOccasionBucket[] = [
    {
      id: 'bestsellers',
      label: `${occasionName} Bestsellers`,
      shortLabel: 'Bestsellers',
      description: `Most-loved ${occasionName.toLowerCase()} choices ordered across Hyderabad.`,
      products: topPicks,
    },
    {
      id: 'bouquets',
      label: 'Flower Bouquets & Arrangements',
      shortLabel: 'Bouquets & Flowers',
      description: 'Hand-tied Dutch roses, fragrant lilies, orchids, and signature floral wraps.',
      products: bouquets,
    },
    {
      id: 'baskets-vases',
      label: 'Baskets, Vases & Grand Stands',
      shortLabel: 'Baskets & Vases',
      description: 'Ready-to-display woven baskets, glass vases, and architectural floral stands.',
      products: basketsAndVases,
    },
    {
      id: 'cakes-combos',
      label: 'Cakes & Celebration Combos',
      shortLabel: 'Cakes & Combos',
      description: 'Fresh bakery cakes paired with hand-tied blooms for complete celebrations.',
      products: cakesAndCombos,
    },
    {
      id: 'chocolates-hampers',
      label: 'Chocolates & Gift Hampers',
      shortLabel: 'Chocolates & Hampers',
      description: 'Gourmet Ferrero Rocher floral bouquets and curated luxury gift hampers.',
      products: chocolatesAndHampers,
    },
    {
      id: 'plants',
      label: 'Indoor Plants & Ceramic Planters',
      shortLabel: 'Living Plants',
      description: 'Lasting botanical gifts styled in ceramic pots for homes and workspaces.',
      products: plants,
    },
    {
      id: 'budget',
      label: 'Budget-Friendly Gifting',
      shortLabel: 'Under ₹1,199',
      description: 'Thoughtful handcrafted blooms and gifts at approachable everyday pricing.',
      products: budgetFriendly,
    },
    {
      id: 'luxury',
      label: 'Luxury Gifting Collection',
      shortLabel: 'Luxury (₹2,499+)',
      description: 'Grand 50–100 rose creations, bespoke hampers, and showstopping floral stands.',
      products: luxuryGifting,
    },
  ];

  // Return ONLY buckets that actually contain real matched products
  return candidates.filter((bucket) => bucket.products.length > 0);
};

/**
 * Dedicated Cloudinary editorial photography URLs for all active occasions.
 * Acts as an instant zero-delay fallback when DB records haven't set a custom banner/thumbnail yet.
 */
export const OCCASION_CLOUDINARY_IMAGES: Record<string, string> = {
  birthday: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649152/sbf-occasions/occasion-birthday.webp',
  anniversary: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649151/sbf-occasions/occasion-anniversary.webp',
  'love-romance': 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649321/sbf-occasions/occasion-love-romance.webp',
  romance: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649321/sbf-occasions/occasion-love-romance.webp',
  wedding: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649161/sbf-occasions/occasion-wedding.webp',
  weddings: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649161/sbf-occasions/occasion-wedding.webp',
  congratulations: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649319/sbf-occasions/occasion-congratulations.webp',
  'thank-you': 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649158/sbf-occasions/occasion-thank-you.webp',
  'get-well-soon': 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649570/sbf-occasions/occasion-get-well-soon.webp',
  'baby-shower': 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649568/sbf-occasions/occasion-baby-shower.webp',
  housewarming: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649565/sbf-occasions/occasion-housewarming.webp',
  sympathy: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649566/sbf-occasions/occasion-sympathy.webp',
  'womens-day': 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649163/sbf-occasions/occasion-womens-day.webp',
  'fathers-day': 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649561/sbf-occasions/occasion-fathers-day.webp',
  'mothers-day': 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649563/sbf-occasions/occasion-mothers-day.webp',
  'friendship-day': 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649567/sbf-occasions/occasion-friendship-day.webp',
  'teachers-day': 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649571/sbf-occasions/occasion-teachers-day.webp',
  'valentines-day': 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649160/sbf-occasions/occasion-valentines-day.webp',
  diwali: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649155/sbf-occasions/occasion-diwali.webp',
  christmas: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649154/sbf-occasions/occasion-christmas.webp',
  'new-year': 'https://res.cloudinary.com/djtrhfqan/image/upload/v1798649157/sbf-occasions/occasion-new-year.webp',
};

export const getOccasionCloudinaryImage = (slug?: string): string => {
  const clean = String(slug || '').toLowerCase().trim();
  return OCCASION_CLOUDINARY_IMAGES[clean] || '';
};

/**
 * Resolves the canonical URL for an occasion card.
 * Keeps Valentine's Day campaign intact whenever Valentine's Special is active.
 */
export const resolveOccasionTargetUrl = (
  slug: string,
  options?: { isValentineEnabled?: boolean }
): string => {
  const clean = String(slug || '').toLowerCase().trim();
  if ((clean === 'valentines-day' || clean === 'valentine') && options?.isValentineEnabled) {
    return '/valentine-special';
  }
  return `/occasions/${clean}`;
};
