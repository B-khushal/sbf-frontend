export interface PlantSeoSection {
  h2: string;
  body: string;
  highlights?: Array<{
    h3: string;
    description: string;
    href?: string;
    linkLabel?: string;
  }>;
}

export interface PlantSeoLink {
  label: string;
  href: string;
  description: string;
}

export interface PlantSeoFaq {
  question: string;
  answer: string;
}

export interface PlantCategorySeoConfig {
  slug: string;
  title: string;
  description: string;
  h1: string;
  canonical: string;
  eyebrow: string;
  intro: string;
  sections: PlantSeoSection[];
  relatedLinks: PlantSeoLink[];
  faqs: PlantSeoFaq[];
  h2s: Array<{ title: string; body: string }>;
}

export const PLANT_CATEGORY_SLUGS = new Set([
  "plants",
  "indoor-plants",
  "outdoor-plants",
  "garden-plants",
  "live-plants",
  "succulents",
  "air-purifying",
]);

export const isPlantCategoryKey = (key?: string): boolean => {
  if (!key) return false;
  return PLANT_CATEGORY_SLUGS.has(key.toLowerCase().trim());
};

const CORE_PLANT_LINKS: PlantSeoLink[] = [
  {
    label: "All Plants Online",
    href: "/shop/plants",
    description: "Complete SBF plants nursery collection",
  },
  {
    label: "Indoor Plants",
    href: "/shop/indoor-plants",
    description: "Tabletop, living room & office greenery",
  },
  {
    label: "Outdoor Plants",
    href: "/shop/outdoor-plants",
    description: "Sun-loving balcony & garden greens",
  },
  {
    label: "Buy Live Plants Online",
    href: "/shop/live-plants",
    description: "Nursery-fresh potted live plants",
  },
  {
    label: "Succulents & Jade",
    href: "/shop/succulents",
    description: "Compact easy-care desk planters",
  },
  {
    label: "Air-Purifying Plants",
    href: "/shop/air-purifying",
    description: "Peace lily, snake & money plants",
  },
  {
    label: "Gift Hampers & Combos",
    href: "/shop/combos",
    description: "Pair plants with flowers & cakes",
  },
  {
    label: "Hyderabad Delivery",
    href: "/flower-delivery-hyderabad",
    description: "Same-day local studio delivery",
  },
  {
    label: "Secunderabad Delivery",
    href: "/flower-delivery-secunderabad",
    description: "Express doorstep plant delivery",
  },
];

const SHARED_PLANT_FAQS: PlantSeoFaq[] = [
  {
    question: "How do I choose the right size of the plants for my room or desk?",
    answer:
      "For work desks, bedside tables, and birthday gifting, compact tabletop planters (around 4–6 inches pot diameter) such as jade plants, mini money plants, and compact succulents fit comfortably. For living room corners, console tables, and balconies, medium ceramic or gold-tone metal planters with peace lilies, snake plants, or aglaonema plants create balanced visual height without crowding the space.",
  },
  {
    question: "How are live plants packed and delivered in Hyderabad & Secunderabad?",
    answer:
      "Every plant from our Hyderabad studio is hand-checked for healthy foliage, hydrated before dispatch, stabilized in protective sleeve packaging, and hand-delivered across Hyderabad and Secunderabad rather than shipped through rough third-party couriers. Same-day standard delivery is available for orders placed before 6:00 PM IST.",
  },
  {
    question: "Which indoor plants are easiest for beginners and gifting?",
    answer:
      "Money plants, snake plants, jade plants, peace lilies, and aglaonema plants are among the most resilient indoor plants for Indian homes and offices. They adapt well to indirect indoor light and require moderate watering only when the topsoil feels dry.",
  },
  {
    question: "Can I pair a potted plant with flowers or a cake for birthdays and anniversaries?",
    answer:
      "Yes. At Spring Blossoms Florist you can combine live plants with fresh flower bouquets, celebration cakes, or custom gift hampers—including bonsai and cake pairings or floral plant hampers—with a personalized message card.",
  },
];

const PLANTS_HUB_SECTIONS: PlantSeoSection[] = [
  {
    h2: "Explore Our Indoor and Outdoor Plants",
    body: "Whether you are refreshing a sunlit apartment balcony or bringing calm greenery to a work desk, choosing the right indoor and outdoor plants transforms everyday living spaces. At Spring Blossoms Florist, our online plants nursery curates vibrant green plants potted in decorative ceramic, terracotta, panda, and gold-tone metal planters ready for display or gifting.",
    highlights: [
      {
        h3: "Indoor Plants for Homes & Offices",
        description:
          "Low-maintenance indoor plants like peace lily, snake plant, money plant, and aglaonema thrive in bright indirect light and help soften modern interiors.",
        href: "/shop/indoor-plants",
        linkLabel: "Browse Indoor Plants",
      },
      {
        h3: "Outdoor Plants for Balconies & Gardens",
        description:
          "Hardy outdoor plants and lush foliage varieties selected for Hyderabad's warm climate, perfect for verandahs, terraces, and entryway corners.",
        href: "/shop/outdoor-plants",
        linkLabel: "Browse Outdoor Plants",
      },
      {
        h3: "Air-Purifying & Wellness Greens",
        description:
          "Fresh plants such as snake plants, peace lilies, and trailing pothos bring natural calm to bedrooms, study tables, and executive cabins.",
        href: "/shop/air-purifying",
        linkLabel: "Explore Air-Purifying Plants",
      },
    ],
  },
  {
    h2: "Buy Live Plants Online",
    body: "Buying plants online today is easier when every potted plant is inspected by local plant and floral specialists before dispatch. When you buy live plants online from Spring Blossoms Florist, each plant is selected for strong roots, lush leaves, and clean potting soil—so your plants delivered in Hyderabad and Secunderabad arrive healthy, upright, and gift-ready.",
    highlights: [
      {
        h3: "Hand-Inspected Nursery Freshness",
        description:
          "Unlike warehouse-shipped boxes, our live plants are conditioned locally at our Mehdipatnam studio and hand-delivered in protective sleeves.",
        href: "/shop/live-plants",
        linkLabel: "Shop Live Plants",
      },
      {
        h3: "Thoughtful Planter & Gift Styling",
        description:
          "From minimalist ceramic pots to statement gold-tone metal planters and charming themed planters, every planter complements contemporary Indian decor.",
      },
    ],
  },
  {
    h2: "Discover Jade, Money and Aglaonema Plants",
    body: "Different rooms and gifting milestones call for distinct foliage textures and care routines. Explore our most sought-after varieties curated for both first-time plant parents and seasoned collectors.",
    highlights: [
      {
        h3: "Jade Plants & Tabletop Succulents",
        description:
          "Beloved as a symbol of good fortune and prosperity, compact jade plants—including playful themed styles like a jade plant in a panda planter—make memorable birthday and housewarming gifts.",
        href: "/shop/succulents",
        linkLabel: "Explore Jade & Succulents",
      },
      {
        h3: "Money Plants in Classic & Gold-Tone Planters",
        description:
          "Adaptable, fast-growing money plants thrive in homes and workspaces with minimal upkeep, elevating console tables and desks effortlessly.",
      },
      {
        h3: "Aglaonema Plants (Birkin & Red Aglaonema)",
        description:
          "Admired for richly patterned foliage, aglaonema plants add instant color indoors without demanding direct sun—ideal for bright living rooms and corporate desks.",
      },
      {
        h3: "Bonsai, Peace Lily & Snake Plants",
        description:
          "Architectural bonsai plants for milestone celebrations, graceful peace lily plants with white spathes, and sculptural upright snake plants for modern interiors.",
      },
    ],
  },
  {
    h2: "Beautiful Plant Duos for Every Space",
    body: "A curated plants duo brings visual depth and layered greenery to bookshelves, reception counters, and festive gift hampers. Pairing complementary leaf shapes and planter finishes—such as lush Birkin and Red Aglaonema combinations or rich copper-green foliage pairings—gives recipients twice the greenery in one cohesive gift set.",
    highlights: [
      {
        h3: "Red Aglaonema Plants Duo & Foliage Pairings",
        description:
          "Pair deep crimson-tinted Aglaonema leaves with contrasting variegated greenery for vibrant indoor styling.",
      },
      {
        h3: "Copper Green Plants Duo & Designer Sets",
        description:
          "Balanced dual-planter sets styled to anchor center tables, coffee nooks, and celebratory housewarming hampers.",
      },
      {
        h3: "Plant & Floral Gift Hampers",
        description:
          "Combine a lasting live plant with handcrafted fresh flowers or an artisanal bakery cake for birthdays, Mother's Day, and anniversaries.",
        href: "/shop/combos",
        linkLabel: "View Gift Combos",
      },
    ],
  },
  {
    h2: "Find the Right Plants for Your Home",
    body: "The right plants can instantly elevate the mood, texture, and warmth of any room. Before ordering online plants, consider three practical factors: the natural light available in the room, your weekly watering routine, and the size of the plants relative to your shelf, floor corner, or gift hamper.",
    highlights: [
      {
        h3: "Match Light Conditions",
        description:
          "Place snake plants, peace lilies, and money plants in bright-to-medium indirect light; keep jade plants and outdoor plants near sunlit windows or balconies.",
      },
      {
        h3: "Check Plant Size & Planter Fit",
        description:
          "Check the planter diameter and foliage height listed on each product page so desktop planters stay neat and floor plants create effortless presence.",
      },
      {
        h3: "Simple Care That Lasts",
        description:
          "Water only when the top inch of soil feels dry, wipe dusty leaves gently with a damp cloth, and avoid harsh afternoon sun on delicate indoor foliage.",
      },
    ],
  },
  {
    h2: "Order Plants Online from SBF",
    body: "Spring Blossoms Florist delivers fresh flowers, celebration cakes, and live plants across Hyderabad and Secunderabad—including Banjara Hills, Jubilee Hills, Gachibowli, Madhapur, HITEC City, Kondapur, Mehdipatnam, Begumpet, and Sainikpuri. Enjoy complimentary standard delivery on orders ₹999+ and on your first order, same-day delivery slots for orders placed before 6:00 PM IST, and direct studio assistance at +91 99496 83222 for bespoke plant gifting or bulk corporate planters.",
    highlights: [
      {
        h3: "Same-Day Plant Delivery in Hyderabad",
        description:
          "Hand-delivered across Hyderabad neighborhoods with protective transport and optional gift message cards.",
        href: "/flower-delivery-hyderabad",
        linkLabel: "Hyderabad Delivery Info",
      },
      {
        h3: "Express Delivery Across Secunderabad",
        description:
          "Reliable doorstep delivery across Secunderabad, Marredpally, Bowenpally, and Sainikpuri from our local studio.",
        href: "/flower-delivery-secunderabad",
        linkLabel: "Secunderabad Delivery Info",
      },
    ],
  },
];

export const PLANT_CATEGORY_SEO: Record<string, PlantCategorySeoConfig> = {
  plants: {
    slug: "plants",
    title: "Buy Plants Online in Hyderabad | Spring Blossoms Florist",
    description:
      "Buy live plants online from Spring Blossoms Florist. Explore indoor plants, outdoor plants, jade plants and money plants with delivery in Hyderabad.",
    h1: "Buy Plants Online in Hyderabad",
    canonical: "/shop/plants",
    eyebrow: "SBF Online Plants Nursery • Hyderabad & Secunderabad",
    intro:
      "Bring lasting greenery home or surprise someone special with nursery-fresh indoor and outdoor plants, thoughtfully styled planters, and curated plant duos hand-delivered by Spring Blossoms Florist.",
    sections: PLANTS_HUB_SECTIONS,
    relatedLinks: CORE_PLANT_LINKS,
    faqs: SHARED_PLANT_FAQS,
    h2s: PLANTS_HUB_SECTIONS.map((s) => ({ title: s.h2, body: s.body })),
  },

  "indoor-plants": {
    slug: "indoor-plants",
    title: "Indoor Plants Online in Hyderabad | Spring Blossoms Florist",
    description:
      "Buy indoor plants online in Hyderabad from Spring Blossoms Florist. Explore jade plants, money plants, aglaonema, snake plants and peace lilies.",
    h1: "Indoor Plants Online in Hyderabad",
    canonical: "/shop/indoor-plants",
    eyebrow: "Indoor Greenery & Tabletop Planters",
    intro:
      "The right plants can instantly elevate living rooms, bedrooms, and workspaces. Explore resilient indoor plants curated for Indian interiors with easy-care guidance and decorative planters.",
    sections: [
      {
        h2: "Low-Maintenance Indoor Plants for Homes & Offices",
        body: "Indoor plants bring natural calm and fresh foliage to desks, shelves, and cozy corners without demanding direct outdoor sunlight. Choose from hardy money plants, sculptural snake plants, flowering peace lilies, vibrant aglaonema plants, and compact jade plants.",
        highlights: [
          {
            h3: "Money Plants & Trailing Greens",
            description:
              "Thrives in bright indirect indoor light and pairs beautifully with minimalist ceramic or gold-tone metal planters.",
          },
          {
            h3: "Peace Lily & Snake Plants",
            description:
              "Popular indoor air-freshening favorites suited to bedrooms, living rooms, and executive desks.",
            href: "/shop/air-purifying",
            linkLabel: "View Air-Purifying Plants",
          },
          {
            h3: "Aglaonema & Decorative Foliage",
            description:
              "Colorful variegated foliage that brightens shaded indoor corners and housewarming gifts.",
          },
        ],
      },
      {
        h2: "Choosing the Right Size of the Plants for Indoor Styling",
        body: "Matching the size of the plants to your furniture keeps rooms feeling airy and intentional. Compact 4–6 inch planters work effortlessly on study tables and nightstands, while fuller potted plants and matched plants duo sets frame TV consoles, entryways, and office receptions.",
      },
      {
        h2: "Indoor Plant Delivery Across Hyderabad & Secunderabad",
        body: "Order indoor plants online from Spring Blossoms Florist with protective local hand-delivery across Hyderabad and Secunderabad. Need custom corporate desk plants or plant hampers? Reach our Mehdipatnam studio at +91 99496 83222.",
      },
    ],
    relatedLinks: CORE_PLANT_LINKS,
    faqs: SHARED_PLANT_FAQS,
    h2s: [
      {
        title: "Low-Maintenance Indoor Plants for Homes & Offices",
        body: "Indoor plants bring natural calm and fresh foliage to desks, shelves, and cozy corners without demanding direct outdoor sunlight.",
      },
      {
        title: "Choosing the Right Size of the Plants for Indoor Styling",
        body: "Matching the size of the plants to your furniture keeps rooms feeling airy and intentional across desks, tables, and living spaces.",
      },
    ],
  },

  "outdoor-plants": {
    slug: "outdoor-plants",
    title: "Outdoor Plants Online in Hyderabad | Spring Blossoms Florist",
    description:
      "Buy outdoor plants online in Hyderabad from Spring Blossoms Florist. Discover sun-loving balcony, patio, and garden green plants delivered fresh.",
    h1: "Outdoor Plants Online in Hyderabad",
    canonical: "/shop/outdoor-plants",
    eyebrow: "Balcony, Patio & Garden Greenery",
    intro:
      "Refresh your balcony, terrace, or courtyard with resilient outdoor plants adapted to Hyderabad's sunny seasons and delivered directly from our local plant studio.",
    sections: [
      {
        h2: "Sun-Friendly Outdoor Plants for Balconies & Gardens",
        body: "Outdoor plants add lush color and privacy to apartment balconies, verandahs, and home gardens. We select nursery-acclimated green plants with healthy root systems that transition smoothly into sunlit Indian outdoor spaces.",
        highlights: [
          {
            h3: "Balcony & Terrace Foliage",
            description:
              "Hardy foliage and flowering accents selected to handle warm Hyderabad mornings and bright patios.",
          },
          {
            h3: "Pair with Indoor Planters",
            description:
              "Create a seamless indoor-to-balcony look by combining outdoor garden greens with our indoor plant collection.",
            href: "/shop/indoor-plants",
            linkLabel: "Explore Indoor Plants",
          },
        ],
      },
      {
        h2: "Caring for Outdoor Plants in Hyderabad's Climate",
        body: "Check soil moisture every morning during warmer months, use well-draining planters, and give newly delivered live plants a couple of days in dappled light before moving them into full afternoon sun.",
      },
    ],
    relatedLinks: CORE_PLANT_LINKS,
    faqs: SHARED_PLANT_FAQS,
    h2s: [
      {
        title: "Sun-Friendly Outdoor Plants for Balconies & Gardens",
        body: "Outdoor plants add lush color and privacy to apartment balconies, verandahs, and home gardens.",
      },
      {
        title: "Caring for Outdoor Plants in Hyderabad's Climate",
        body: "Use well-draining planters and morning watering schedules so outdoor plants stay vibrant through warm seasons.",
      },
    ],
  },

  "garden-plants": {
    slug: "garden-plants",
    title: "Outdoor & Garden Plants in Hyderabad | Spring Blossoms Florist",
    description:
      "Shop outdoor and garden plants online in Hyderabad at Spring Blossoms Florist. Fresh green plants for balconies, terraces, and home gardens.",
    h1: "Outdoor & Garden Plants in Hyderabad",
    canonical: "/shop/outdoor-plants",
    eyebrow: "Balcony, Patio & Garden Greenery",
    intro:
      "Explore sun-ready garden and outdoor plants curated for Hyderabad balconies, terraces, and entryways with careful local delivery.",
    sections: [
      {
        h2: "Garden & Balcony Plants Delivered Fresh",
        body: "Bring home nursery-fresh garden plants suited to sunlit balconies and patios. Combine hardy outdoor greenery with our indoor plants and gift planters for complete home styling.",
      },
    ],
    relatedLinks: CORE_PLANT_LINKS,
    faqs: SHARED_PLANT_FAQS,
    h2s: [
      {
        title: "Garden & Balcony Plants Delivered Fresh",
        body: "Bring home nursery-fresh garden plants suited to sunlit balconies and patios across Hyderabad and Secunderabad.",
      },
    ],
  },

  "live-plants": {
    slug: "live-plants",
    title: "Buy Live Plants Online in Hyderabad | SBF Plants Nursery",
    description:
      "Buy live plants online from Spring Blossoms Florist's Hyderabad plants nursery. Fresh indoor, outdoor, jade, money & bonsai plants delivered.",
    h1: "Buy Live Plants Online in Hyderabad",
    canonical: "/shop/live-plants",
    eyebrow: "Online Plants Nursery • Fresh Potted Delivery",
    intro:
      "Buying plants online today is easier when you order from a trusted local florist and plants nursery. Every live plant is hand-inspected and hand-delivered across Hyderabad and Secunderabad.",
    sections: [
      {
        h2: "Fresh Live Plants Straight from Our Local Nursery Selection",
        body: "When you buy live plants online from Spring Blossoms Florist, your plants are hydrated, groomed, and checked for vibrant foliage right before leaving our Hyderabad studio. Explore indoor plants, outdoor plants, bonsai plants, and gift-ready plant duos.",
        highlights: [
          {
            h3: "Live Plants for Everyday Gifting",
            description:
              "Celebrate birthdays, promotions, anniversaries, and housewarmings with living gifts that grow for years.",
            href: "/shop/plants",
            linkLabel: "All Plants Collection",
          },
          {
            h3: "Plant & Floral Gift Hampers",
            description:
              "Pair a live potted plant with seasonal bouquets or cakes for memorable celebration hampers.",
            href: "/shop/combos",
            linkLabel: "Explore Combos",
          },
        ],
      },
      {
        h2: "Why Order Online Plants from Spring Blossoms Florist?",
        body: "We combine local Mehdipatnam studio care with reliable same-day delivery slots across Hyderabad and Secunderabad—eliminating multi-day transit stress so live plants arrive crisp, rooted, and ready to display.",
      },
    ],
    relatedLinks: CORE_PLANT_LINKS,
    faqs: SHARED_PLANT_FAQS,
    h2s: [
      {
        title: "Fresh Live Plants Straight from Our Local Nursery Selection",
        body: "Every live plant is hydrated, groomed, and hand-delivered across Hyderabad and Secunderabad.",
      },
      {
        title: "Why Order Online Plants from Spring Blossoms Florist?",
        body: "Local studio handling avoids multi-day shipping stress so plants arrive fresh and gift-ready.",
      },
    ],
  },

  succulents: {
    slug: "succulents",
    title: "Buy Jade & Succulent Plants Online | Spring Blossoms Florist",
    description:
      "Order jade plants and tabletop succulents online in Hyderabad from Spring Blossoms Florist. Easy-care desk planters ideal for birthday and housewarming gifts.",
    h1: "Jade & Succulent Plants Online",
    canonical: "/shop/succulents",
    eyebrow: "Compact Tabletop Planters & Easy-Care Greens",
    intro:
      "Compact, sculptural, and effortless to care for—jade plants and tabletop succulents bring lasting charm to work desks, bookshelves, and thoughtful gift hampers.",
    sections: [
      {
        h2: "Jade Plants & Tabletop Succulents for Gifting",
        body: "Known for plump glossy leaves and modest watering needs, jade plants and succulents are ideal for beginners, office desks, and birthday gifting—including charming themed planters such as panda planters and minimalist ceramic pots.",
      },
      {
        h2: "Simple Care for Jade & Succulent Plants",
        body: "Place succulents near a bright window with indirect or gentle morning sunlight and water sparingly only when the soil is completely dry.",
      },
    ],
    relatedLinks: CORE_PLANT_LINKS,
    faqs: SHARED_PLANT_FAQS,
    h2s: [
      {
        title: "Jade Plants & Tabletop Succulents for Gifting",
        body: "Compact, easy-care jade plants and succulents styled in ceramic and themed planters for desks and birthdays.",
      },
      {
        title: "Simple Care for Jade & Succulent Plants",
        body: "Provide bright indirect light and allow soil to dry thoroughly between light waterings.",
      },
    ],
  },

  "air-purifying": {
    slug: "air-purifying",
    title: "Air-Purifying Indoor Plants Online | Spring Blossoms Florist",
    description:
      "Shop air-purifying indoor plants online in Hyderabad at Spring Blossoms Florist. Explore snake plants, peace lilies, money plants and aglaonema greens.",
    h1: "Air-Purifying Indoor Plants Online",
    canonical: "/shop/air-purifying",
    eyebrow: "Fresh Indoor Greenery for Homes & Workspaces",
    intro:
      "Bring natural serenity indoors with classic foliage favorites—snake plants, peace lilies, money plants, and aglaonema plants styled in contemporary planters.",
    sections: [
      {
        h2: "Popular Air-Purifying Plants for Bedrooms & Offices",
        body: "Snake plants, peace lilies, and money plants remain top choices for modern Indian homes and offices thanks to their adaptable light tolerance and crisp evergreen appearance.",
      },
      {
        h2: "Styling Tips for Green Plants Indoors",
        body: "Group plants of varying heights—such as a tabletop money plant in a gold-tone planter paired with an upright snake plant—to create a relaxing botanical corner.",
      },
    ],
    relatedLinks: CORE_PLANT_LINKS,
    faqs: SHARED_PLANT_FAQS,
    h2s: [
      {
        title: "Popular Air-Purifying Plants for Bedrooms & Offices",
        body: "Snake plants, peace lilies, and money plants thrive indoors with minimal weekly care.",
      },
      {
        title: "Styling Tips for Green Plants Indoors",
        body: "Combine tabletop and medium planters to elevate living rooms, bedrooms, and workspaces.",
      },
    ],
  },
};
