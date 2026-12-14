import type { Product } from "@/components/ProductGrid";

export type PlantCategoryFilterId =
  | "all"
  | "indoor"
  | "air-purifying"
  | "flowering"
  | "succulents"
  | "low-maintenance"
  | "desk-tabletop";

export interface PlantVisualCategory {
  id: PlantCategoryFilterId;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  querySlug: string;
  badge: string;
}

export interface BotanicalBenefit {
  id: string;
  title: string;
  description: string;
  metric: string;
  iconKey: "freshness" | "interiors" | "calming" | "care";
}

export interface PlantCareNeed {
  id: string;
  title: string;
  summary: string;
  detail: string;
  iconKey: "sunlight" | "watering" | "placement" | "difficulty" | "pet";
}

export interface PlantCareGuideCard {
  id: string;
  title: string;
  tagline: string;
  excerpt: string;
  image: string;
  alt: string;
  readTime: string;
  tips: string[];
  proTip: string;
}

export const BOTANICAL_COLORS = {
  deepGreen: "#164B35",
  forestGreen: "#245C42",
  softSage: "#A8C3A0",
  creamWhite: "#FAF9F4",
  pureWhite: "#FFFFFF",
  mutedGold: "#C5A46D",
} as const;

export const PLANT_VISUAL_CATEGORIES: PlantVisualCategory[] = [
  {
    id: "indoor",
    title: "Indoor Plants",
    subtitle: "Sculptural foliage curated for living rooms & sunlit sanctuaries",
    image: "/images/plants/cat-indoor.webp",
    alt: "Lush indoor ZZ plant and tropical foliage in a cream fluted ceramic planter",
    querySlug: "indoor",
    badge: "Signature Collection",
  },
  {
    id: "air-purifying",
    title: "Air Purifying Plants",
    subtitle: "Snake plants, ZZ varieties & lush greens that refresh indoor air",
    image: "/images/plants/cat-air-purifying.webp",
    alt: "Variegated snake plant and air-purifying foliage in a sage ceramic planter",
    querySlug: "air-purifying",
    badge: "Clean Air",
  },
  {
    id: "flowering",
    title: "Flowering Plants",
    subtitle: "Graceful blooming varieties bringing lasting color to interiors",
    image: "/images/plants/cat-flowering.webp",
    alt: "Indoor flowering peace lily and blooming greenery in a minimalist ceramic pot",
    querySlug: "flowering",
    badge: "Living Blooms",
  },
  {
    id: "succulents",
    title: "Succulents",
    subtitle: "Jade plants & sculptural rosettes styled in designer ceramic pots",
    image: "/images/plants/cat-succulents.webp",
    alt: "Jade plant and sculptural succulents in ribbed ceramic and muted gold pots",
    querySlug: "succulents",
    badge: "Artisanal Planters",
  },
  {
    id: "low-maintenance",
    title: "Low Maintenance Plants",
    subtitle: "Resilient low-light beauties thriving with minimal watering",
    image: "/images/plants/cat-low-maintenance.webp",
    alt: "Low-maintenance glossy ZZ plant in a forest green ceramic pot on a bright shelf",
    querySlug: "low-maintenance",
    badge: "Beginner Friendly",
  },
  {
    id: "desk-tabletop",
    title: "Desk & Tabletop Plants",
    subtitle: "Compact bonsai, peperomia & ceramic planters for serene workspaces",
    image: "/images/plants/cat-desk-tabletop.webp",
    alt: "Compact bonsai ficus and peperomia desk plants on a sunlit minimalist oak desk",
    querySlug: "desk-tabletop",
    badge: "Workspace Ready",
  },
];

export const BOTANICAL_BENEFITS: BotanicalBenefit[] = [
  {
    id: "freshness",
    title: "Bring Natural Freshness",
    description:
      "Living foliage introduces gentle humidity and crisp visual vitality to air-conditioned homes and offices.",
    metric: "Nursery-Fresh Foliage",
    iconKey: "freshness",
  },
  {
    id: "interiors",
    title: "Elevate Your Interiors",
    description:
      "Each plant arrives styled in architectural fluted, ribbed, or glazed ceramic planters ready to display.",
    metric: "Curated Ceramic Pots",
    iconKey: "interiors",
  },
  {
    id: "calming",
    title: "Create Calming Spaces",
    description:
      "Organic silhouettes and deep botanical greens soften modern rooms and foster quiet focus every day.",
    metric: "Biophilic Harmony",
    iconKey: "calming",
  },
  {
    id: "care",
    title: "Easy Everyday Care",
    description:
      "Selected for Hyderabad's indoor climate with straightforward light and watering rhythms anyone can follow.",
    metric: "Guided Care Cards",
    iconKey: "care",
  },
];

export const PLANT_CARE_NEEDS: PlantCareNeed[] = [
  {
    id: "sunlight",
    title: "Sunlight Requirements",
    summary: "Bright indirect to gentle low light",
    detail:
      "Most SBF indoor varieties—including ZZ plants, Snake plants, Peperomia, and Ficus Bonsai—thrive near filtered windows without harsh midday afternoon glare.",
    iconKey: "sunlight",
  },
  {
    id: "watering",
    title: "Watering Frequency",
    summary: "Check topsoil before every pour",
    detail:
      "Allow the top 1–2 inches of potting mix to dry out between waterings. Low-maintenance varieties like ZZ, Snake, and Jade plants prefer light, infrequent watering.",
    iconKey: "watering",
  },
  {
    id: "placement",
    title: "Indoor Placement",
    summary: "Living rooms, work desks & consoles",
    detail:
      "Position away from direct AC draft vents and intense heat sources. Rotate pots a quarter-turn every two weeks so foliage grows evenly on all sides.",
    iconKey: "placement",
  },
  {
    id: "difficulty",
    title: "Maintenance Difficulty",
    summary: "Beginner-friendly to collector bonsai",
    detail:
      "Start effortlessly with ZZ, Snake, and Jade planters, or step up to sculpted Ficus Bonsai with occasional misting and gentle pruning.",
    iconKey: "difficulty",
  },
  {
    id: "pet",
    title: "Pet-Friendly Guidance",
    summary: "Verified variety notes before placement",
    detail:
      "Peperomia varieties are generally non-toxic to curious pets, while Snake, ZZ, and Jade plants should be displayed on elevated consoles out of reach of cats and dogs.",
    iconKey: "pet",
  },
];

export const PLANT_CARE_GUIDES: PlantCareGuideCard[] = [
  {
    id: "watering-guide",
    title: "Watering Your Plants",
    tagline: "Hydration without overwatering",
    excerpt:
      "Learn the touch-test rhythm that keeps roots oxygenated and foliage glossy through Hyderabad summers and monsoons.",
    image: "/images/plants/care-watering.webp",
    alt: "Muted gold brass watering can gently watering an indoor ceramic planter",
    readTime: "2 min guide",
    tips: [
      "Always press a finger 1–2 inches into the soil—only water when it feels dry to the touch.",
      "Pour slowly around the base of the soil rather than over leaves to prevent crown moisture buildup.",
      "Empty any standing water from decorative outer saucers after 10 minutes to protect roots.",
      "Reduce watering frequency by roughly 30% during monsoon humidity and cooler winter months.",
    ],
    proTip:
      "Room-temperature filtered or rested tap water prevents mineral leaf spots on glossy foliage like Peperomia and Ficus.",
  },
  {
    id: "light-guide",
    title: "Finding the Perfect Light",
    tagline: "Reading your room's natural glow",
    excerpt:
      "Match bright indirect corners, shaded bookshelves, and sunlit desks to the botanical varieties that flourish there.",
    image: "/images/plants/care-light.webp",
    alt: "Soft morning sunlight filtering across emerald indoor plant leaves near a sheer window",
    readTime: "3 min guide",
    tips: [
      "East- and north-facing windows offer gentle morning light ideal for Peperomia, Geranium, and Bonsai Ficus.",
      "Low-light corners away from direct sun are ideal for resilient ZZ Plants and variegated Snake Plants.",
      "Use sheer curtains on south- or west-facing Hyderabad windows to diffuse intense afternoon sun.",
      "Rotate planters 90 degrees every fortnight to keep stems upright and balanced.",
    ],
    proTip:
      "If new leaves look pale or stretched toward the window, move your planter 2–3 feet closer to a bright indirect light source.",
  },
  {
    id: "health-guide",
    title: "Keeping Your Plants Healthy",
    tagline: "Simple seasonal rituals for lasting shine",
    excerpt:
      "Dust-free leaves, clean airflow, and gentle monthly checks keep every SBF botanical piece vibrant year-round.",
    image: "/images/plants/care-health.webp",
    alt: "Close-up of glossy emerald indoor plant leaves with soft mist droplets and brass shears",
    readTime: "3 min guide",
    tips: [
      "Wipe broad glossy leaves gently once a month with a soft, damp microfiber cloth so they absorb light efficiently.",
      "Trim spent or yellowing lower leaves cleanly near the base using sanitized shears to redirect energy into fresh growth.",
      "Keep planters away from direct air-conditioner blasts, which can dry leaf margins prematurely.",
      "Feed lightly with diluted balanced liquid plant food once every 4–6 weeks during spring and summer growth.",
    ],
    proTip:
      "After bringing a new plant home, give it 10–14 days to settle into your room's light before repotting.",
  },
];

export const PLANT_FILTER_TABS: Array<{ id: PlantCategoryFilterId; label: string }> = [
  { id: "all", label: "All Plants" },
  { id: "indoor", label: "Indoor Plants" },
  { id: "air-purifying", label: "Air Purifying" },
  { id: "flowering", label: "Flowering Plants" },
  { id: "succulents", label: "Succulents" },
  { id: "low-maintenance", label: "Low Maintenance" },
  { id: "desk-tabletop", label: "Desk & Tabletop" },
];

export interface PlantCatalogLike {
  title?: string;
  name?: string;
  description?: string;
  category?: string;
  subcategory?: string;
  catalogType?: string;
  categories?: unknown[];
  tags?: unknown[];
  plantAttributes?: {
    scientificName?: string;
    lightRequirement?: string;
    waterFrequency?: string;
    height?: string;
    indoor?: boolean;
    petFriendly?: boolean;
  };
}

const getProductHaystack = (product: PlantCatalogLike | null | undefined): string => {
  const pa = product?.plantAttributes || {};
  return [
    product?.title,
    product?.name,
    product?.description,
    product?.category,
    product?.subcategory,
    product?.catalogType,
    ...(Array.isArray(product?.categories) ? product.categories : []),
    ...(Array.isArray(product?.tags) ? product.tags : []),
    pa?.scientificName,
    pa?.lightRequirement,
    pa?.waterFrequency,
    pa?.height,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
};

export const isPlantCatalogProduct = (product: PlantCatalogLike | null | undefined): boolean => {
  if (!product) return false;
  const cat = String(product.category || "").toLowerCase();
  const sub = String(product.subcategory || "").toLowerCase();
  const cType = String(product.catalogType || "").toLowerCase();
  const cats = Array.isArray(product.categories)
    ? product.categories.map((c: unknown) => String(c || "").toLowerCase())
    : [];

  // Exclude floral bouquets/wreaths that happen to contain "lily" unless explicitly categorized as plants
  if (cType === "plant") return true;
  if (cat === "plants" || cat.includes("plant") || cat === "succulents") return true;
  if (
    cats.some((c) =>
      ["plants", "indoor-plants", "outdoor-plants", "live-plants", "succulents", "air-purifying", "garden-plants"].includes(
        c
      )
    )
  ) {
    return true;
  }
  if (
    ["indoor-plants", "outdoor-plants", "live-plants", "succulents", "air-purifying", "garden-plants"].includes(sub)
  ) {
    return true;
  }
  if (product.plantAttributes && Object.keys(product.plantAttributes).length > 0) {
    return true;
  }
  return false;
};

export const matchesPlantCategoryFilter = (
  product: Product | PlantCatalogLike,
  filterId: PlantCategoryFilterId
): boolean => {
  if (filterId === "all") return true;
  const plantLike = product as PlantCatalogLike;
  const hay = getProductHaystack(plantLike);
  const pa = plantLike?.plantAttributes || {};
  const sub = String(plantLike?.subcategory || "").toLowerCase();
  const cats = Array.isArray(plantLike?.categories)
    ? plantLike.categories.map((c: unknown) => String(c || "").toLowerCase())
    : [];

  switch (filterId) {
    case "indoor":
      return (
        pa.indoor === true ||
        sub === "indoor-plants" ||
        cats.includes("indoor-plants") ||
        hay.includes("indoor") ||
        hay.includes("houseplant")
      );
    case "air-purifying":
      return (
        sub === "air-purifying" ||
        cats.includes("air-purifying") ||
        /air.?purif|snake|zz plant|peace lily|money plant|pothos|aglaonema|ficus|peperomia|areca|fern|spider plant/i.test(
          hay
        )
      );
    case "flowering":
      return (
        sub === "flowering-plants" ||
        cats.includes("flowering-plants") ||
        /flowering|geranium|peace lily|anthurium|kalanchoe|orchid plant|hibiscus|jasmine|bougainvillea|adenium|bloom/i.test(
          hay
        )
      );
    case "succulents":
      return (
        sub === "succulents" ||
        cats.includes("succulents") ||
        /succulent|jade|cactus|cacti|aloe|haworthia|echeveria|crassula|sedum/i.test(hay)
      );
    case "low-maintenance":
      return (
        sub === "low-maintenance" ||
        pa.lightRequirement === "low-light" ||
        pa.waterFrequency === "monthly" ||
        /low.?maintenance|low.?light|zz plant|snake|jade|succulent|peperomia|money plant|pothos/i.test(hay)
      );
    case "desk-tabletop":
      return (
        sub === "desk-plants" ||
        /under 6 inches|6-12 inches/i.test(String(pa.height || "")) ||
        /desk|tabletop|mini|compact|bonsai|succulent|jade|peperomia|pot/i.test(hay)
      );
    default:
      return true;
  }
};
