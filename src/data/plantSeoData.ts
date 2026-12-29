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
  keywords: string;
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
    href: "/plants",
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
    title: "Plants in Hyderabad | Indoor Plants Near Me | SBFlorist",
    description:
      "Buy indoor plants in Hyderabad with same-day delivery near you. Shop ZZ plants, snake plants, bonsai, succulents & ceramic planters at Spring Blossoms Florist.",
    keywords:
      "plants in hyderabad, plants near me, indoor plants in hyderabad, buy plants online hyderabad, plant shop near me, plant nursery hyderabad, zz plant hyderabad, snake plant hyderabad, bonsai ficus hyderabad, succulent plants hyderabad, same day plant delivery hyderabad, plants delivery gachibowli",
    h1: "Indoor Plants & Planters in Hyderabad",
    canonical: "/plants",
    eyebrow: "Indoor Plants in Hyderabad • Same-Day Delivery Near You",
    intro:
      "Bring lasting greenery home with nursery-fresh ZZ plants, snake plants, peperomia, bonsai ficus, and succulents styled in ceramic planters and hand-delivered across Hyderabad & Secunderabad.",
    sections: PLANTS_HUB_SECTIONS,
    relatedLinks: CORE_PLANT_LINKS,
    faqs: SHARED_PLANT_FAQS,
    h2s: PLANTS_HUB_SECTIONS.map((s) => ({ title: s.h2, body: s.body })),
  },

  "indoor-plants": {
    slug: "indoor-plants",
    title: "Indoor Plants in Hyderabad | Plants Near Me | SBFlorist",
    description:
      "Buy indoor plants in Hyderabad with same-day delivery near you. Explore ZZ plants, snake plants, peperomia, bonsai & ceramic planters at Spring Blossoms Florist.",
    keywords:
      "indoor plants in hyderabad, indoor plants near me, plants in hyderabad, buy indoor plants online hyderabad, zz plant hyderabad, snake plant hyderabad, peperomia plant hyderabad, bonsai plants hyderabad, office plants hyderabad, plants delivery gachibowli",
    h1: "Indoor Plants in Hyderabad",
    canonical: "/shop/indoor-plants",
    eyebrow: "Indoor Greenery & Ceramic Planters • Hyderabad",
    intro:
      "Explore low-maintenance indoor plants in Hyderabad—including ZZ plants, variegated snake plants, glossy peperomia, and bonsai ficus in ceramic pots with same-day delivery near you.",
    sections: [
      {
        h2: "Low-Maintenance Indoor Plants for Homes & Offices in Hyderabad",
        body: "Indoor plants bring natural calm and fresh foliage to desks, living rooms, and offices across Hyderabad without demanding direct outdoor sunlight. Choose from hardy ZZ plants, sculptural snake plants, glossy peperomia, bonsai ficus, and compact jade succulents.",
        highlights: [
          {
            h3: "ZZ Plants & Peperomia in Ceramic Planters",
            description:
              "Low-maintenance glossy foliage that thrives in bright indirect indoor light and pairs beautifully with ribbed, teal, and speckled ceramic planters.",
          },
          {
            h3: "Snake Plants & Air-Purifying Greens",
            description:
              "Popular indoor air-freshening favorites suited to bedrooms, living rooms, and executive desks across Hyderabad.",
            href: "/shop/air-purifying",
            linkLabel: "View Air-Purifying Plants",
          },
          {
            h3: "Bonsai Ficus & Tabletop Succulents",
            description:
              "Statement bonsai plants and compact jade succulents ideal for housewarmings, birthdays, and corporate gifting.",
          },
        ],
      },
      {
        h2: "Choosing the Right Size of the Plants for Indoor Styling",
        body: "Matching the size of the plants to your furniture keeps rooms feeling airy and intentional. Compact 4–6 inch ceramic planters work effortlessly on study tables and nightstands, while bonsai ficus and fuller potted plants anchor consoles, entryways, and office receptions.",
      },
      {
        h2: "Same-Day Indoor Plant Delivery Near You in Hyderabad & Secunderabad",
        body: "Looking for indoor plants near me in Hyderabad? Spring Blossoms Florist hand-delivers fresh potted plants from our Mehdipatnam studio across Gachibowli, Jubilee Hills, Banjara Hills, Madhapur, HITEC City, Kondapur, and Secunderabad. Call +91 99496 83222 for bulk office or gifting planters.",
      },
    ],
    relatedLinks: CORE_PLANT_LINKS,
    faqs: SHARED_PLANT_FAQS,
    h2s: [
      {
        title: "Low-Maintenance Indoor Plants for Homes & Offices in Hyderabad",
        body: "Choose hardy ZZ plants, snake plants, peperomia, bonsai ficus, and jade succulents curated for Hyderabad homes and offices.",
      },
      {
        title: "Same-Day Indoor Plant Delivery Near You in Hyderabad & Secunderabad",
        body: "Hand-delivered fresh from our Mehdipatnam studio across Gachibowli, Jubilee Hills, Banjara Hills, Madhapur, HITEC City, and Secunderabad.",
      },
    ],
  },

  "outdoor-plants": {
    slug: "outdoor-plants",
    title: "Outdoor Plants in Hyderabad | Balcony Plants | SBFlorist",
    description:
      "Buy outdoor & balcony plants in Hyderabad with same-day delivery near you. Nursery-fresh green foliage & planters delivered across Hyderabad & Secunderabad.",
    keywords:
      "outdoor plants in hyderabad, balcony plants hyderabad, garden plants near me, plants in hyderabad, plant nursery near me, buy plants online hyderabad",
    h1: "Outdoor Plants in Hyderabad",
    canonical: "/shop/outdoor-plants",
    eyebrow: "Balcony, Patio & Garden Greenery • Hyderabad",
    intro:
      "Refresh your balcony, terrace, or courtyard with resilient outdoor plants adapted to Hyderabad's sunny seasons and delivered fresh from our local studio.",
    sections: [
      {
        h2: "Sun-Friendly Outdoor Plants for Hyderabad Balconies & Gardens",
        body: "Outdoor plants add lush color and natural privacy to apartment balconies, verandahs, and home gardens. We select nursery-acclimated green plants with healthy root systems suited to Hyderabad's warm climate.",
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
        title: "Sun-Friendly Outdoor Plants for Hyderabad Balconies & Gardens",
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
    title: "Garden Plants in Hyderabad | Plants Near Me | SBFlorist",
    description:
      "Shop outdoor and garden plants online in Hyderabad at Spring Blossoms Florist. Fresh green plants for balconies, terraces, and home gardens near you.",
    keywords:
      "garden plants hyderabad, outdoor plants in hyderabad, plants near me, plant nursery hyderabad, balcony plants hyderabad",
    h1: "Outdoor & Garden Plants in Hyderabad",
    canonical: "/shop/outdoor-plants",
    eyebrow: "Balcony, Patio & Garden Greenery",
    intro:
      "Explore sun-ready garden and outdoor plants curated for Hyderabad balconies, terraces, and entryways with careful local delivery.",
    sections: [
      {
        h2: "Garden & Balcony Plants Delivered Fresh in Hyderabad",
        body: "Bring home nursery-fresh garden plants suited to sunlit balconies and patios. Combine hardy outdoor greenery with our indoor plants and gift planters for complete home styling.",
      },
    ],
    relatedLinks: CORE_PLANT_LINKS,
    faqs: SHARED_PLANT_FAQS,
    h2s: [
      {
        title: "Garden & Balcony Plants Delivered Fresh in Hyderabad",
        body: "Bring home nursery-fresh garden plants suited to sunlit balconies and patios across Hyderabad and Secunderabad.",
      },
    ],
  },

  "live-plants": {
    slug: "live-plants",
    title: "Buy Live Plants Online in Hyderabad | Plant Shop Near Me",
    description:
      "Buy live plants online in Hyderabad with same-day delivery near you. Shop fresh ZZ plants, snake plants, bonsai ficus & potted succulents at SBFlorist.",
    keywords:
      "buy live plants online hyderabad, live plants near me, plants in hyderabad, plant shop in hyderabad, plant nursery near me, online plant delivery hyderabad, potted plants hyderabad",
    h1: "Buy Live Plants Online in Hyderabad",
    canonical: "/shop/live-plants",
    eyebrow: "Local Hyderabad Plant Studio • Same-Day Potted Delivery",
    intro:
      "Buying live plants online is effortless when you order from a trusted Hyderabad studio. Every live plant is hand-inspected in ceramic planters and hand-delivered across Hyderabad & Secunderabad.",
    sections: [
      {
        h2: "Fresh Live Plants Delivered Across Hyderabad & Near You",
        body: "When you buy live plants online from Spring Blossoms Florist, your plants are hydrated, groomed, and checked for vibrant foliage right before leaving our Mehdipatnam studio. Explore ZZ plants, snake plants, peperomia, bonsai ficus, and succulent planters.",
        highlights: [
          {
            h3: "Live Plants for Everyday Gifting",
            description:
              "Celebrate birthdays, promotions, anniversaries, and housewarmings with living gifts that grow for years.",
            href: "/plants",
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
        body: "We combine local Mehdipatnam studio care with reliable same-day delivery slots across Hyderabad, Gachibowli, Jubilee Hills, Banjara Hills, Madhapur, HITEC City, and Secunderabad—eliminating rough multi-day courier transit so live plants arrive crisp and gift-ready.",
      },
    ],
    relatedLinks: CORE_PLANT_LINKS,
    faqs: SHARED_PLANT_FAQS,
    h2s: [
      {
        title: "Fresh Live Plants Delivered Across Hyderabad & Near You",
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
    title: "Succulent & Jade Plants in Hyderabad | SBFlorist",
    description:
      "Buy jade & succulent plants in Hyderabad with same-day delivery near you. Compact ceramic desk planters ideal for birthdays, offices & housewarming gifts.",
    keywords:
      "succulent plants hyderabad, jade plant hyderabad, succulents near me, plants in hyderabad, desk plants hyderabad, buy succulents online hyderabad",
    h1: "Succulent & Jade Plants in Hyderabad",
    canonical: "/shop/succulents",
    eyebrow: "Compact Tabletop Planters & Easy-Care Greens",
    intro:
      "Compact, sculptural, and effortless to care for—jade plants and tabletop succulents in glossy ceramic pots bring lasting charm to Hyderabad desks, bookshelves, and thoughtful gift hampers.",
    sections: [
      {
        h2: "Jade Plants & Tabletop Succulents for Gifting in Hyderabad",
        body: "Known for plump glossy leaves and modest watering needs, jade plants and succulents are ideal for beginners, office desks, and birthday or housewarming gifting across Hyderabad and Secunderabad.",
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
        title: "Jade Plants & Tabletop Succulents for Gifting in Hyderabad",
        body: "Compact, easy-care jade plants and succulents styled in ceramic planters for desks, birthdays, and housewarmings.",
      },
      {
        title: "Simple Care for Jade & Succulent Plants",
        body: "Provide bright indirect light and allow soil to dry thoroughly between light waterings.",
      },
    ],
  },

  "air-purifying": {
    slug: "air-purifying",
    title: "Air-Purifying Plants in Hyderabad | Indoor Plants | SBFlorist",
    description:
      "Buy air-purifying indoor plants in Hyderabad with same-day delivery near you. Shop snake plants, ZZ plants, bonsai ficus & peperomia at Spring Blossoms Florist.",
    keywords:
      "air purifying plants hyderabad, snake plant hyderabad, zz plant hyderabad, indoor plants in hyderabad, plants near me, bedroom plants hyderabad, office plants hyderabad",
    h1: "Air-Purifying Indoor Plants in Hyderabad",
    canonical: "/shop/air-purifying",
    eyebrow: "Fresh Indoor Greenery for Homes & Workspaces",
    intro:
      "Bring natural serenity indoors with classic low-maintenance foliage favorites—variegated snake plants, glossy ZZ plants, peperomia, and bonsai ficus styled in ceramic planters.",
    sections: [
      {
        h2: "Popular Air-Purifying Plants for Hyderabad Bedrooms & Offices",
        body: "Snake plants, ZZ plants, and lush indoor foliage remain top choices for modern Hyderabad homes and offices thanks to their adaptable light tolerance and crisp evergreen appearance.",
      },
      {
        h2: "Styling Tips for Green Plants Indoors",
        body: "Group plants of varying heights—such as a glossy ZZ plant in a ribbed ceramic pot paired with an upright variegated snake plant—to create a relaxing botanical corner.",
      },
    ],
    relatedLinks: CORE_PLANT_LINKS,
    faqs: SHARED_PLANT_FAQS,
    h2s: [
      {
        title: "Popular Air-Purifying Plants for Hyderabad Bedrooms & Offices",
        body: "Snake plants, ZZ plants, and peperomia thrive indoors with minimal weekly care.",
      },
      {
        title: "Styling Tips for Green Plants Indoors",
        body: "Combine tabletop and medium ceramic planters to elevate living rooms, bedrooms, and workspaces.",
      },
    ],
  },
};
