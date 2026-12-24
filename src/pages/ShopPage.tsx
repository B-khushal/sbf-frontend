import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import SEOHead from "@/components/seo/SEOHead";
import { useParams, useNavigate, useSearchParams, useLocation, Link } from "react-router-dom";
import { PLANT_CATEGORY_SEO, isPlantCategoryKey } from "@/data/plantSeoData";
import PlantsSeoGuide from "@/components/seo/PlantsSeoGuide";
import RelatedLinksStrip from "@/components/seo/RelatedLinksStrip";
import ProductGrid from "@/components/ProductGrid";
import ShopCategoriesCarousel from "@/components/ShopCategoriesCarousel";
import useCart from "@/hooks/use-cart";
import api from "@/services/api";
import categoryService, { Category } from "@/services/categoryService";
import { Search, Filter, Grid3X3, List, Star, Heart, Eye, ExternalLink, Sparkles, Leaf, Gift, ShoppingBag, X, ChevronDown } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useSettings } from "@/contexts/SettingsContext";
import { toast } from "sonner";
import { getImageUrl, getSquareImageUrl } from "@/config";
import { cn } from "@/lib/utils";
import ContactModal from "@/components/ui/ContactModal";
import { PRIMARY_CATEGORIES, matchesCategoryGroup, normalizeCategoryKey, normalizeCategoryLabel } from "@/utils/categoryTaxonomy";
import ContextualFaq from "@/components/faq/ContextualFaq";
import { preprocessProductForSearch, createSearchIndex, rankSearchResults } from "@/utils/searchHelper";
import { getProductEffectivePrice } from "@/utils/pricing";
import {
  getCachedActiveCategories,
  getCachedProcessedProducts,
  getCachedProductCategories,
  peekCachedActiveCategories,
  peekCachedProcessedProducts,
  prefetchShopCatalog,
} from "@/services/catalogCache";

const CATEGORY_SLUG_MAP: Record<string, string> = {
  "budget-friendly": "Budget Friendly",
  "budget-friendly-flowers": "Budget Friendly",
  "under-1000": "Budget Friendly",
  "chocolate-baskets": "Chocolate Baskets",
  "chocolate-bouquets": "Chocolate Bouquets",
  "chocolate-gift-sets": "Chocolate Gift Sets",
  "premium-chocolates": "Premium Chocolates",
  "gift-hampers": "Gift Hampers",
  "fruit-baskets": "Fruit Baskets",
  "flower-baskets": "Flower Baskets",
  "mixed-baskets": "Mixed Baskets",
  "mixed-arrangements": "Mixed Arrangements",
  "premium-collections": "Premium Collections",
  "seasonal-specials": "Seasonal Specials",
  "corporate-gifts": "Corporate Gifts",
  "baby-shower": "Baby Shower",
  "housewarming": "Housewarming",
  "thank-you": "Thank You",
  "party-arrangements": "Party Arrangements",
  "kids-birthday": "Kids Birthday",
  "birthday-cakes": "Birthday Cakes",
  "romantic-bouquets": "Romantic Bouquets",
  "love-arrangements": "Love Arrangements",
  "anniversary-gifts": "Anniversary Gifts",
  "gift-sets": "Gift Sets",
  "combos": "Combos",
  "combo-packs": "Combo Packs",
  "birthday-combos": "Birthday Combos",
  "anniversary-combos": "Anniversary Combos",
  "romantic-combos": "Romantic Combos",
  "special-occasion-combos": "Special Occasion Combos",
  "plants": "Plants",
  "indoor-plants": "Indoor Plants",
  "outdoor-plants": "Outdoor Plants",
  "live-plants": "Live Plants",
  "succulents": "Succulents",
  "garden-plants": "Garden Plants",
  "air-purifying": "Air Purifying",
  "sympathy-bouquets": "Sympathy Bouquets",
  "condolence-arrangements": "Condolence Arrangements",
  "memorial-flowers": "Memorial Flowers",
  "peaceful-arrangements": "Peaceful Arrangements",
  "valentines-day": "Valentine's Day",
  "mothers-day": "Mother's Day",
  "fathers-day": "Father's Day",
  "new-year": "New Year",
  "raksha-bandhan": "Raksha Bandhan",
  "chocolate-cake": "Chocolate Cakes",
  "chocolate-cakes": "Chocolate Cakes",
  "black-forest": "Black Forest",
  "black-forest-cakes": "Black Forest",
  "red-velvet": "Red Velvet",
  "red-velvet-cakes": "Red Velvet",
  "fruit-cake": "Fruit Cakes",
  "fruit-cakes": "Fruit Cakes",
  "butterscotch": "Butterscotch",
  "celebration-cake": "Celebration Cakes",
  "celebration-cakes": "Celebration Cakes",
  "cake-combos": "Cake & Flower Combos",
  "cake-flower-combos": "Cake & Flower Combos",
  // Add more as needed
};

const CATEGORY_ALIAS_MAP: Record<string, string> = {
  anivarsery: "Anniversary",
  aniversary: "Anniversary",
  "anivarsery gifts": "Anniversary Gifts",
  "aniversary gifts": "Anniversary Gifts",
};

export const TARGET_CATEGORY_SEO: Record<string, {
  title: string;
  description: string;
  h1: string;
  canonical: string;
  h2s?: Array<{ title: string; body: string }>;
}> = {
  flowers: {
    title: "Buy Flowers Online Hyderabad | Fresh Bouquets | SBFlorist",
    description: "Buy flowers online in Hyderabad from Spring Blossoms Florist. Fresh Dutch roses, lilies, orchids & bouquets with same-day & midnight delivery. Order now.",
    h1: "Buy Flowers Online in Hyderabad",
    canonical: "/flowers",
    h2s: [
      {
        title: "Fresh Flower Varieties Handcrafted Daily in Hyderabad",
        body: "At our online flower shop in Hyderabad (Mehdipatnam studio, established July 2006), our florists condition and arrange farm-fresh Dutch roses, fragrant Oriental lilies, purple and white Dendrobium orchids, golden sunflowers, pastel hydrangeas, and ruffled carnations to order."
      },
      {
        title: "Bouquet Styles & Gifting Uses for Every Celebration",
        body: "Choose hand-tied flower bouquets for birthdays and anniversaries, ready-to-display woven flower baskets for weddings and housewarmings, sleek glass vase arrangements for offices and hospitals, or serene white tributes for sympathy."
      },
      {
        title: "Same-Day & Midnight Fresh Flower Delivery Across Hyderabad",
        body: "Order before 6:00 PM IST for same-day standard flower delivery (9:00 AM – 9:00 PM) across Hyderabad and Secunderabad—including Gachibowli, Banjara Hills, Jubilee Hills, and Madhapur—or schedule our 11:00 PM – 11:59 PM midnight slot. Enjoy free standard delivery on your first order and orders ₹999+."
      }
    ]
  },
  "shop-flowers": {
    title: "Flower Bouquets Online | Shop Fresh Roses & Blooms | SBFlorist",
    description: "Shop flower bouquets online from Spring Blossoms Florist in Hyderabad. Filter fresh roses, lilies & mixed bouquets with same-day delivery. Order today.",
    h1: "Shop Flower Bouquets Online",
    canonical: "/shop/flowers",
    h2s: [
      {
        title: "Filter Fresh Roses, Lilies & Bouquets by Price, Color & Occasion",
        body: "Use our live storefront filters to sort handcrafted flower bouquets online by bloom type, shade, occasion, or budget—from affordable hand-ties under ₹1,000 to grand 50-stem and 100-stem Dutch rose presentations."
      },
      {
        title: "Direct Online Ordering with Instant Price & Availability Transparency",
        body: "Every floral arrangement displayed on this shopping page reflects live catalog pricing in INR, real-time stock status, and direct add-to-cart checkout with optional chocolate, cake, and complimentary printed message card add-ons."
      },
      {
        title: "Same-Day Hand Delivery from Our Hyderabad Flower Shop",
        body: "Skip third-party couriers—your bouquet is hand-tied at our Mehdipatnam studio, wrapped with moisture hydration packs, and hand-delivered across serviceable Hyderabad and Secunderabad PIN codes on your chosen date and time slot."
      }
    ]
  },
  bouquets: {
    title: "Fresh Flower Bouquets | Spring Blossoms Florist",
    description: "Explore fresh flower bouquets for birthdays, anniversaries, and special occasions. Browse handcrafted floral styles and order your favorite bouquet online.",
    h1: "Fresh Flower Bouquets",
    canonical: "/bouquets",
    h2s: [
      {
        title: "Shop Flower Bouquets",
        body: "Browse our hand-tied flower bouquets arranged by master florists with Dutch roses, oriental lilies, chrysanthemums, and fresh greenery for every expression of love, joy, or gratitude."
      },
      {
        title: "Choose a Bouquet for Every Occasion",
        body: "From romantic anniversaries and surprise birthday parties to corporate congratulations and get-well wishes, our fresh bouquets are crafted in modern wrapping with hydration packs."
      },
      {
        title: "Popular Rose and Mixed Flower Bouquets",
        body: "Discover our most requested arrangements including 10, 20, and 50 red rose bouquets, pastel mixed carnations, and vibrant seasonal bloom mixes."
      },
      {
        title: "Frequently Asked Questions About Flower Bouquets",
        body: "Each bouquet is freshly prepared by our florists using seasonal blooms and wrapped with care instructions to help your flowers last longer."
      }
    ]
  },
  plants: {
    title: PLANT_CATEGORY_SEO.plants.title,
    description: PLANT_CATEGORY_SEO.plants.description,
    h1: PLANT_CATEGORY_SEO.plants.h1,
    canonical: PLANT_CATEGORY_SEO.plants.canonical,
    h2s: PLANT_CATEGORY_SEO.plants.h2s,
  },
  "indoor-plants": {
    title: PLANT_CATEGORY_SEO["indoor-plants"].title,
    description: PLANT_CATEGORY_SEO["indoor-plants"].description,
    h1: PLANT_CATEGORY_SEO["indoor-plants"].h1,
    canonical: PLANT_CATEGORY_SEO["indoor-plants"].canonical,
    h2s: PLANT_CATEGORY_SEO["indoor-plants"].h2s,
  },
  "outdoor-plants": {
    title: PLANT_CATEGORY_SEO["outdoor-plants"].title,
    description: PLANT_CATEGORY_SEO["outdoor-plants"].description,
    h1: PLANT_CATEGORY_SEO["outdoor-plants"].h1,
    canonical: PLANT_CATEGORY_SEO["outdoor-plants"].canonical,
    h2s: PLANT_CATEGORY_SEO["outdoor-plants"].h2s,
  },
  "garden-plants": {
    title: PLANT_CATEGORY_SEO["garden-plants"].title,
    description: PLANT_CATEGORY_SEO["garden-plants"].description,
    h1: PLANT_CATEGORY_SEO["garden-plants"].h1,
    canonical: PLANT_CATEGORY_SEO["garden-plants"].canonical,
    h2s: PLANT_CATEGORY_SEO["garden-plants"].h2s,
  },
  "live-plants": {
    title: PLANT_CATEGORY_SEO["live-plants"].title,
    description: PLANT_CATEGORY_SEO["live-plants"].description,
    h1: PLANT_CATEGORY_SEO["live-plants"].h1,
    canonical: PLANT_CATEGORY_SEO["live-plants"].canonical,
    h2s: PLANT_CATEGORY_SEO["live-plants"].h2s,
  },
  succulents: {
    title: PLANT_CATEGORY_SEO.succulents.title,
    description: PLANT_CATEGORY_SEO.succulents.description,
    h1: PLANT_CATEGORY_SEO.succulents.h1,
    canonical: PLANT_CATEGORY_SEO.succulents.canonical,
    h2s: PLANT_CATEGORY_SEO.succulents.h2s,
  },
  "air-purifying": {
    title: PLANT_CATEGORY_SEO["air-purifying"].title,
    description: PLANT_CATEGORY_SEO["air-purifying"].description,
    h1: PLANT_CATEGORY_SEO["air-purifying"].h1,
    canonical: PLANT_CATEGORY_SEO["air-purifying"].canonical,
    h2s: PLANT_CATEGORY_SEO["air-purifying"].h2s,
  },
  chocolates: {
    title: "Shop Chocolates Online | Spring Blossoms Florist",
    description: "Order chocolate bouquets, gourmet chocolate hampers, and sweet gift sets online from Spring Blossoms Florist for birthdays, anniversaries, and celebrations.",
    h1: "Shop Chocolates Online",
    canonical: "/shop/chocolates",
    h2s: [
      {
        title: "Gourmet Chocolate Bouquets & Gift Boxes",
        body: "Delight chocolate lovers with our handcrafted chocolate bouquets, assorted pralines, Ferrero Rocher arrangements, and luxury chocolate gift baskets."
      },
      {
        title: "Sweet Surprises for Every Celebration",
        body: "Pair premium chocolates with fresh flowers or send a standalone chocolate hamper for birthdays, anniversaries, romantic gestures, and festive gifting."
      }
    ]
  },
  chocolate: {
    title: "Shop Chocolates Online | Spring Blossoms Florist",
    description: "Order chocolate bouquets, gourmet chocolate hampers, and sweet gift sets online from Spring Blossoms Florist for birthdays, anniversaries, and celebrations.",
    h1: "Shop Chocolates Online",
    canonical: "/shop/chocolates",
    h2s: [
      {
        title: "Gourmet Chocolate Bouquets & Gift Boxes",
        body: "Delight chocolate lovers with our handcrafted chocolate bouquets, assorted pralines, Ferrero Rocher arrangements, and luxury chocolate gift baskets."
      },
      {
        title: "Sweet Surprises for Every Celebration",
        body: "Pair premium chocolates with fresh flowers or send a standalone chocolate hamper for birthdays, anniversaries, romantic gestures, and festive gifting."
      }
    ]
  },
  roses: {
    title: "Rose Bouquets | Red, Pink, Yellow & White Roses | Spring Blossoms Florist",
    description: "Discover rose bouquets, including red, pink, yellow and white roses. Explore handcrafted rose arrangements for romantic gifts and special occasions.",
    h1: "Rose Bouquets",
    canonical: "/roses",
    h2s: [
      {
        title: "Shop Rose Bouquets",
        body: "Explore handcrafted rose bouquets in Hyderabad made from grade-A Dutch roses. Whether you need a simple token or a grand 100-rose gesture, we assemble and deliver with care."
      },
      {
        title: "Red Rose Bouquets",
        body: "The quintessential symbol of romance. Available in 10, 20, 30, 50, and 100 long-stem Dutch red roses wrapped in luxury matte and gold paper."
      },
      {
        title: "Pink Rose Bouquets",
        body: "Graceful and elegant pink roses perfect for expressing admiration, gratitude, birthdays, and anniversaries."
      },
      {
        title: "Yellow Rose Bouquets",
        body: "Warm, radiant yellow roses to brighten a friend's day, celebrate promotions, or send cheerful get-well wishes."
      },
      {
        title: "White Rose Bouquets",
        body: "Serene white roses representing purity and peace, ideal for weddings, congratulations, and respectful sympathy tributes."
      },
      {
        title: "How to Choose the Right Rose Bouquet",
        body: "Choose red for romantic passion, pink for sweetness and affection, yellow for joy and friendship, and white for peace and beginnings. All rose bouquets come with flower food and care instructions."
      }
    ]
  },
  birthday: {
    title: "Birthday Flowers, Bouquets & Gifts Delivery in Hyderabad | Spring Blossoms Florist",
    description: "Order fresh birthday flower bouquets, rose arrangements, celebration cakes, and birthday gift combos in Hyderabad & Secunderabad with same-day and midnight delivery.",
    h1: "Birthday Flowers, Bouquets & Gifts in Hyderabad",
    canonical: "/birthday",
    h2s: [
      {
        title: "Fresh Birthday Flowers & Hand-Tied Bouquets",
        body: "Celebrate birthdays across Hyderabad and Secunderabad with freshly arranged Dutch red, pink, yellow, and white rose bouquets, fragrant Oriental lilies, exotic orchids, sunflowers, and festive mixed flower baskets."
      },
      {
        title: "Birthday Cake Combos, Gift Baskets & Midnight Surprises",
        body: "Pair fresh birthday blooms with Chocolate Truffle, Red Velvet, Black Forest, or fruit celebration cakes, chocolate gift hampers, and a complimentary personalized greeting card. Same-day orders placed before 6:00 PM IST and 11:00 PM–11:59 PM midnight slots are hand-delivered from our Mehdipatnam studio."
      }
    ]
  },
  sunflowers: {
    title: "Sunflower Bouquets & Arrangements in Hyderabad | Spring Blossoms Florist",
    description: "Order fresh sunflower bouquets and sunshine floral baskets in Hyderabad & Secunderabad—including 10-stem sunflower hand-ties and sunflower & white rose bouquets.",
    h1: "Sunflower Bouquets & Sunshine Arrangements",
    canonical: "/sunflowers",
    h2s: [
      {
        title: "Handcrafted Sunflower Bouquets Delivered Fresh in Hyderabad",
        body: "Explore our current sunflower collection featuring the Golden Sunshine 10-Sunflower Bouquet, Elegant Sunflower & White Rose Bouquet, and Sunshine Rose & Lily Celebration Basket—each styled fresh at our Mehdipatnam floral studio."
      },
      {
        title: "Occasions Suited for Sunflower Gifts",
        body: "Bright golden sunflowers bring warmth and optimism to birthdays, congratulations, graduations, thank-you gestures, and get-well wishes across Hyderabad and Secunderabad."
      }
    ]
  },
  lilies: {
    title: "Lily Flowers & Bouquets in Hyderabad | Same-Day | SBFlorist",
    description: "Order fragrant Oriental & Asiatic lily bouquets and glass vase arrangements in Hyderabad with same-day & midnight delivery from Spring Blossoms Florist.",
    h1: "Lily Flowers & Bouquets in Hyderabad",
    canonical: "/lilies",
    h2s: [
      {
        title: "Fragrant Oriental & Asiatic Lily Bouquets Handcrafted Daily",
        body: "Explore pink Stargazer lilies, serene white Oriental lilies, and paired lily-and-rose bouquets conditioned fresh at our Mehdipatnam studio. Every bouquet includes a mix of open star-shaped blooms and fresh buds for longer vase life."
      },
      {
        title: "Same-Day Lily Delivery Across Hyderabad & Secunderabad",
        body: "Ideal for birthdays, anniversaries, housewarmings, and respectful sympathy gestures. Order before 6:00 PM IST for same-day delivery across Banjara Hills, Jubilee Hills, Gachibowli, Madhapur, and Secunderabad."
      }
    ]
  },
  "flower-baskets": {
    title: "Flower Baskets Delivery in Hyderabad | Luxury Arrangements | SBFlorist",
    description: "Shop handcrafted flower baskets overflowing with Dutch roses, lilies, orchids & carnations in Hyderabad. Same-day & midnight delivery by Spring Blossoms Florist.",
    h1: "Flower Baskets for Special Occasions in Hyderabad",
    canonical: "/flower-baskets",
    h2s: [
      {
        title: "Artisanal Woven Flower Baskets Ready to Display",
        body: "Skip the vase—our woven wicker and designer handled baskets arrive pre-hydrated in floral foam with Dutch roses, Oriental lilies, purple orchids, carnations, and tropical foliage ready for instant centerpiece display."
      },
      {
        title: "Perfect for Weddings, Anniversaries, Birthdays & Corporate Milestones",
        body: "From 25-rose sunshine baskets to grand 50-rose anniversary and birthday balloon baskets, enjoy free standard delivery on your first order and orders ₹999+ across Hyderabad and Secunderabad."
      }
    ]
  },
  hydrangea: {
    title: "Hydrangea & Pastel Luxury Flower Arrangements in Hyderabad | Spring Blossoms Florist",
    description: "Explore pastel luxury floral arrangements and seasonal hydrangea bouquets handcrafted at Spring Blossoms Florist in Mehdipatnam, Hyderabad. Call +91 99496 83222 for custom hydrangea requests.",
    h1: "Hydrangea & Pastel Luxury Bouquets",
    canonical: "/hydrangea",
    h2s: [
      {
        title: "Seasonal Hydrangeas & Couture Pastel Arrangements",
        body: "Hydrangeas are prized for their full, cloud-like blooms in modern pastel gifting. Browse our currently available pastel luxury arrangements online, or contact our Mehdipatnam studio at +91 99496 83222 to confirm fresh seasonal hydrangea stem availability for bespoke bouquets and weddings."
      },
      {
        title: "Hydration Care for Lush Pastel Blooms",
        body: "Keep hydrangea and pastel mixed bouquets in clean, cool water away from direct heat and trim stems at an angle every two days to preserve freshness in Hyderabad's warm climate."
      }
    ]
  },
  orchids: {
    title: "Buy Orchid Flowers Online | Purple, Blue & White Orchids – SBFlorist",
    description: "Shop exotic purple, blue, white, and pink orchid bouquets, baskets, and vase arrangements online at Spring Blossoms Florist with same-day and midnight delivery.",
    h1: "Exotic Orchid Bouquets & Luxury Arrangements",
    canonical: "/orchids",
    h2s: [
      {
        title: "Explore Dendrobium & Cymbidium Orchid Arrangements",
        body: "Orchids represent rare luxury, strength, and refined taste. Our florists craft architectural bouquets and basket arrangements using long-lasting Dendrobium and Cymbidium orchid sprays."
      },
      {
        title: "Popular Orchid Shades: Royal Purple, Blue & Pure White",
        body: "Royal purple orchids are a timeless symbol of respect and admiration, exotic blue-tinted orchids make striking birthday statement gifts, and white orchids bring serene sophistication to homes and offices."
      },
      {
        title: "Why Orchids Are Ideal for Indian Climates",
        body: "Tropical orchids thrive in warm weather and easily last 7 to 12 days in a clean vase with fresh water—making them one of the most durable fresh flower gifts in India."
      }
    ]
  },
  "lavender-lisianthus": {
    title: "Buy Lisianthus (Eustoma) Flowers Online | Pastel Bouquets – SBFlorist",
    description: "Order luxury Lavender Lisianthus (Eustoma) bouquets and pastel floral arrangements online from Spring Blossoms Florist. Delicate ruffled blooms with long vase life.",
    h1: "Lavender Lisianthus (Eustoma) Bouquets & Arrangements",
    canonical: "/lavender-lisianthus",
    h2s: [
      {
        title: "What Makes Lisianthus (Eustoma) a Luxury Favorite?",
        body: "Often called the prairie gentian or Texas bluebell, Lisianthus (Eustoma) features delicate, rose-like ruffled petals in enchanting lavender, white, pink, and green hues."
      },
      {
        title: "Pairings with Roses, Hydrangeas & Eucalyptus",
        body: "Our master florists pair lavender and white Lisianthus with Dutch pastel roses, lush hydrangeas, and silvery eucalyptus foliage for dreamy, couture-style bouquets."
      },
      {
        title: "Exceptional Vase Life & Care",
        body: "Each Lisianthus stem carries multiple buds that open sequentially over 8 to 12 days, giving your recipient a bouquet that grows fuller every day."
      }
    ]
  },
  carnation: {
    title: "Carnation Bouquets, Baskets & Vase Arrangements in Hyderabad | Spring Blossoms Florist",
    description: "Shop fresh carnation bouquets, mixed floral baskets, garden glass vases, and peaceful condolence wreaths hand-delivered across Hyderabad & Secunderabad.",
    h1: "Carnation Bouquets, Baskets & Arrangements",
    canonical: "/carnation",
    h2s: [
      {
        title: "Long-Lasting Carnation Arrangements in Hyderabad",
        body: "Valued for their ruffled petals and dependable vase life in warm weather, our available carnation arrangements span mixed rose-lily-carnation baskets, pastel garden vases, lisianthus pairings, and serene sympathy wreaths."
      },
      {
        title: "Thoughtful Gifting Occasions for Carnations",
        body: "Send carnation baskets and bouquets for birthdays, Mother's Day, anniversaries, thank-you gestures, housewarmings, and dignified condolence tributes across Hyderabad and Secunderabad."
      }
    ]
  },
  vase: {
    title: "Flower Vase Arrangements Online | Luxury Glass Vase Florals – SBFlorist",
    description: "Order fresh flowers in glass vases online from Spring Blossoms Florist. Ready-to-display rose, lily, orchid, tulip, and hydrangea vase arrangements for home and office.",
    h1: "Luxury Flower Vase Arrangements",
    canonical: "/vase",
    h2s: [
      {
        title: "Ready-to-Display Glass Vase Floral Designs",
        body: "Skip the search for a container—our glass vase arrangements arrive pre-hydrated and professionally styled, ready to grace dining tables, reception desks, hospital rooms, or living spaces."
      },
      {
        title: "Roses, Lilies, Orchids & Hydrangeas in Keepsake Vases",
        body: "From compact tabletop cylinders of roses and carnations to grand tall vases of oriental lilies and purple orchids, every arrangement includes a reusable glass keepsake vase."
      }
    ]
  },
  "premium-roses": {
    title: "Premium Long-Stem Rose Bouquets Online | Luxury Roses – SBFlorist",
    description: "Send luxury long-stem Dutch rose bouquets, 50 to 100 rose arrangements, and signature hatbox roses from Spring Blossoms Florist with express delivery.",
    h1: "Premium Long-Stem Rose Bouquets",
    canonical: "/premium-roses",
    h2s: [
      {
        title: "Couture Dutch Roses for Grand Romantic Gestures",
        body: "Crafted with export-grade, high-petal-count Dutch roses featuring velvety heads and sturdy stems. Ideal for proposals, milestone wedding anniversaries, and luxury Valentine surprises."
      }
    ]
  },
  "romantic-bouquets": {
    title: "Romantic Flower Bouquets Online | Love & Anniversary Flowers – SBFlorist",
    description: "Express your deepest feelings with romantic red roses, pink lilies, tulips, and heart-shaped flower arrangements from Spring Blossoms Florist.",
    h1: "Romantic Flower Bouquets & Love Arrangements",
    canonical: "/romantic-bouquets",
    h2s: [
      {
        title: "Handcrafted Romantic Flowers for Wife, Husband & Partner",
        body: "From classic crimson rose hand-ties to pastel lily and lisianthus bouquets, every romantic arrangement is finished with luxury ribbons and a custom love note card."
      }
    ]
  },
  "birthday-bouquets": {
    title: "Birthday Flower Bouquets Online | Same-Day & Midnight Delivery – SBFlorist",
    description: "Surprise loved ones with vibrant birthday flower bouquets, sunflowers, lilies, orchids, and roses from Spring Blossoms Florist. Same-day & midnight delivery available.",
    h1: "Birthday Flower Bouquets & Floral Surprises",
    canonical: "/birthday-bouquets",
    h2s: [
      {
        title: "Joyful Birthday Blooms for Friends, Family & Colleagues",
        body: "Brighten their special day with cheerful mixed bouquets, golden sunflowers, fragrant pink lilies, or grand rose arrangements delivered right to their doorstep."
      }
    ]
  },
  "gift-hampers": {
    title: "Gift Hampers Hyderabad | Luxury Baskets & Chocolates | SBFlorist",
    description: "Order luxury gift hampers in Hyderabad from Spring Blossoms Florist. Curated flower & chocolate baskets, Ferrero bouquets & hampers with same-day delivery.",
    h1: "Gift Hampers in Hyderabad — Luxury Baskets & Combos",
    canonical: "/gift-hampers",
    h2s: [
      {
        title: "Luxury Gift Baskets & Gourmet Chocolate Bouquets in Hyderabad",
        body: "Explore curated gift hampers combining Ferrero Rocher chocolate bouquets, imported assorted chocolates, keepsake teddy accents, and farm-fresh Dutch roses or orchids styled in sturdy woven baskets."
      },
      {
        title: "Flower and Gift Hampers for Birthdays, Anniversaries & Corporate Gifting",
        body: "Whether celebrating a milestone birthday, wedding anniversary, festive gathering, or client appreciation in Hyderabad or Secunderabad, our flower-and-chocolate hampers include a complimentary printed greeting card."
      },
      {
        title: "Reliable Same-Day & Midnight Online Gift Delivery in Hyderabad",
        body: "Place your order before 6:00 PM IST for same-day hand delivery across Gachibowli, Jubilee Hills, Banjara Hills, Madhapur, and Secunderabad, with free standard delivery on your first order and orders ₹999+."
      }
    ]
  },
  "baskets": {
    title: "Flower & Gift Baskets Delivery in Hyderabad | Spring Blossoms Florist",
    description: "Shop handcrafted flower baskets, mixed floral baskets, and gourmet chocolate gift baskets in Hyderabad & Secunderabad with same-day delivery from Spring Blossoms Florist.",
    h1: "Handcrafted Flower & Gift Baskets",
    canonical: "/baskets",
    h2s: [
      {
        title: "Ready-to-Display Woven Floral & Gift Baskets",
        body: "Explore hand-arranged rose, lily, orchid, mixed flower, and chocolate gift baskets styled in sturdy woven baskets for effortless gifting across Hyderabad and Secunderabad."
      }
    ]
  },
  "mixed-baskets": {
    title: "Mixed Flower Baskets Delivery in Hyderabad | Spring Blossoms Florist",
    description: "Order vibrant mixed flower baskets featuring roses, lilies, carnations, and seasonal blooms delivered fresh across Hyderabad & Secunderabad.",
    h1: "Mixed Flower Baskets & Floral Arrangements",
    canonical: "/mixed-baskets",
    h2s: [
      {
        title: "Colorful Mixed Flower Baskets for Every Occasion",
        body: "Our mixed flower baskets pair long-stemmed roses, fragrant lilies, and seasonal foliage in ready-to-display woven baskets suited for birthdays, anniversaries, and housewarmings."
      }
    ]
  },
  "chocolate-baskets": {
    title: "Chocolate Gift Baskets Delivery in Hyderabad | Spring Blossoms Florist",
    description: "Send luxury chocolate baskets filled with Ferrero Rocher, assorted chocolates, and fresh roses across Hyderabad & Secunderabad from Spring Blossoms Florist.",
    h1: "Chocolate Gift Baskets & Sweet Hampers",
    canonical: "/chocolate-baskets",
    h2s: [
      {
        title: "Handcrafted Chocolate & Flower Gift Baskets",
        body: "Combine premium chocolates with fresh floral accents in curated gift baskets designed for birthdays, anniversaries, festive celebrations, and thank-you gestures."
      }
    ]
  },
  "chocolate-bouquets": {
    title: "Chocolate Bouquets Online in Hyderabad | Ferrero Rocher & Sweet Gifts – SBFlorist",
    description: "Order handcrafted chocolate bouquets featuring Ferrero Rocher, Dairy Milk, and fresh roses with same-day delivery in Hyderabad & Secunderabad.",
    h1: "Handcrafted Chocolate Bouquets",
    canonical: "/chocolate-bouquets",
    h2s: [
      {
        title: "Unique Chocolate Bouquets Wrapped by Local Florists",
        body: "Celebrate sweet moments with hand-tied Ferrero Rocher and gourmet chocolate bouquets wrapped in premium floral paper with satin ribbons and personalized greeting cards."
      }
    ]
  },
  "chocolate-gift-sets": {
    title: "Chocolate Gift Sets & Boxes in Hyderabad | Spring Blossoms Florist",
    description: "Shop curated chocolate gift sets paired with roses, floral arrangements, and celebration hampers with same-day delivery across Hyderabad.",
    h1: "Chocolate Gift Sets & Floral Pairings",
    canonical: "/chocolate-gift-sets",
    h2s: [
      {
        title: "Thoughtful Chocolate Gift Sets for Birthdays & Anniversaries",
        body: "Surprise loved ones with neatly packaged chocolate gift sets paired with fresh blooms and personalized message cards from our Mehdipatnam, Hyderabad studio."
      }
    ]
  },
  "premium-chocolates": {
    title: "Premium Chocolates & Floral Gifts in Hyderabad | Spring Blossoms Florist",
    description: "Order premium imported chocolates, Ferrero Rocher bouquets, and luxury floral chocolate hampers online in Hyderabad from Spring Blossoms Florist.",
    h1: "Premium Chocolates & Luxury Floral Gifts",
    canonical: "/premium-chocolates",
    h2s: [
      {
        title: "Luxury Chocolate Arrangements Delivered Fresh",
        body: "Explore Ferrero Rocher and fine chocolate arrangements thoughtfully styled alongside fresh roses and carnations for milestone celebrations."
      }
    ]
  },
  "celebration-cakes": {
    title: "Celebration Cakes Delivery in Hyderabad | Same-Day & Midnight – SBFlorist",
    description: "Order fresh celebration cakes online in Hyderabad for birthdays, anniversaries, and milestones. Same-day and midnight delivery across Hyderabad & Secunderabad.",
    h1: "Celebration Cakes Online in Hyderabad",
    canonical: "/celebration-cakes",
    h2s: [
      {
        title: "Freshly Crafted Cakes for Every Milestone",
        body: "Choose from rich chocolate, red velvet, black forest, and seasonal fruit celebration cakes delivered with optional flower bouquets and custom greeting cards."
      }
    ]
  },
  "chocolate-cakes": {
    title: "Chocolate Cakes Online in Hyderabad | Dutch Truffle & Rich Cocoa – SBFlorist",
    description: "Order moist chocolate truffle and rich chocolate celebration cakes online in Hyderabad & Secunderabad with same-day and midnight delivery.",
    h1: "Chocolate Cakes Delivery in Hyderabad",
    canonical: "/chocolate-cakes",
    h2s: [
      {
        title: "Indulgent Chocolate Truffle & Celebration Cakes",
        body: "Crafted fresh to order for birthdays, anniversaries, and midnight surprises across Hyderabad and Secunderabad."
      }
    ]
  },
  "red-velvet-cakes": {
    title: "Red Velvet Cakes Online in Hyderabad | Same-Day & Midnight Delivery – SBFlorist",
    description: "Order classic red velvet celebration cakes online in Hyderabad & Secunderabad for anniversaries, birthdays, and romantic surprises.",
    h1: "Red Velvet Cakes Delivery in Hyderabad",
    canonical: "/red-velvet-cakes",
    h2s: [
      {
        title: "Velvety Red Velvet Cakes for Romantic Celebrations",
        body: "Pair our freshly prepared red velvet cake with Dutch red roses for anniversaries, Valentine's surprises, and milestone birthdays."
      }
    ]
  },
  "black-forest-cakes": {
    title: "Black Forest Cakes Online in Hyderabad | Fresh Bakery Delivery – SBFlorist",
    description: "Order classic Black Forest cakes layered with rich chocolate sponge, whipped cream, and cherries in Hyderabad & Secunderabad.",
    h1: "Black Forest Cakes Delivery in Hyderabad",
    canonical: "/black-forest-cakes",
    h2s: [
      {
        title: "Timeless Black Forest Cakes for Birthdays & Gatherings",
        body: "A crowd-favorite celebration cake prepared fresh and delivered across Hyderabad and Secunderabad with same-day and midnight delivery slots."
      }
    ]
  },
  "fruit-cakes": {
    title: "Fruit & Strawberry Cakes Online in Hyderabad | Spring Blossoms Florist",
    description: "Order refreshing fruit, pineapple, and strawberry celebration cakes online in Hyderabad & Secunderabad with same-day delivery.",
    h1: "Fresh Fruit & Berry Cakes in Hyderabad",
    canonical: "/fruit-cakes",
    h2s: [
      {
        title: "Light & Refreshing Fruit Celebration Cakes",
        body: "Delight family and friends with light sponge fruit and strawberry cakes delivered fresh alongside hand-tied floral bouquets."
      }
    ]
  },
  "birthday-cakes": {
    title: "Birthday Cakes Online in Hyderabad | Same-Day & Midnight – SBFlorist",
    description: "Order freshly baked birthday cakes online in Hyderabad & Secunderabad. Choose chocolate, red velvet, black forest, or fruit flavors with midnight delivery.",
    h1: "Birthday Cakes Delivery in Hyderabad",
    canonical: "/birthday-cakes",
    h2s: [
      {
        title: "Fresh Birthday Cakes Delivered on Time",
        body: "Celebrate birthdays with delicious freshly crafted cakes and optional rose or mixed flower bouquets delivered anywhere across serviceable Hyderabad pin codes."
      }
    ]
  },
  "anniversary-combos": {
    title: "Anniversary Flower & Cake Combos in Hyderabad | Spring Blossoms Florist",
    description: "Celebrate wedding milestones with romantic anniversary flower and cake combos delivered across Hyderabad & Secunderabad by Spring Blossoms Florist.",
    h1: "Anniversary Flower & Cake Combos",
    canonical: "/anniversary-combos",
    h2s: [
      {
        title: "Romantic Bouquet & Cake Pairings for Anniversaries",
        body: "Send hand-tied red roses paired with freshly baked celebration cakes and custom greeting cards for unforgettable anniversary surprises."
      }
    ]
  },
  "birthday-combos": {
    title: "Birthday Flower & Cake Combos in Hyderabad | Same-Day & Midnight – SBFlorist",
    description: "Order birthday combos pairing fresh flower bouquets, delicious cakes, and chocolates with same-day and midnight delivery in Hyderabad.",
    h1: "Birthday Flower, Cake & Gift Combos",
    canonical: "/birthday-combos",
    h2s: [
      {
        title: "All-in-One Birthday Celebration Combos",
        body: "Make birthday gifting effortless with paired bouquets and cakes handcrafted fresh at our Mehdipatnam studio."
      }
    ]
  },
  "combo-packs": {
    title: "Flower, Cake & Chocolate Combo Packs in Hyderabad | Spring Blossoms Florist",
    description: "Shop curated gift combo packs blending fresh bouquets, celebration cakes, and chocolates with same-day delivery across Hyderabad & Secunderabad.",
    h1: "Curated Flower & Gift Combo Packs",
    canonical: "/combo-packs",
    h2s: [
      {
        title: "Thoughtful Combo Packs for Double Joy",
        body: "Explore coordinated floral bouquets paired with gourmet cakes and sweet treats designed for birthdays, anniversaries, and festive gifting."
      }
    ]
  },
  "love-arrangements": {
    title: "Love Flower Arrangements in Hyderabad | Romantic Roses & Lilies – SBFlorist",
    description: "Express your affection with handcrafted love flower arrangements, red rose bouquets, and romantic floral baskets delivered in Hyderabad.",
    h1: "Love & Romantic Flower Arrangements",
    canonical: "/love-arrangements",
    h2s: [
      {
        title: "Romantic Arrangements Styled with Fresh Dutch Roses",
        body: "From intimate blush bouquets to statement red rose arrangements, express love thoughtfully with local hand delivery across Hyderabad."
      }
    ]
  },
  "anniversary-gifts": {
    title: "Anniversary Gifts & Flowers in Hyderabad | Spring Blossoms Florist",
    description: "Discover romantic anniversary gifts, rose bouquets, chocolate hampers, and floral arrangements delivered across Hyderabad & Secunderabad.",
    h1: "Anniversary Flowers & Thoughtful Gifts",
    canonical: "/anniversary-gifts",
    h2s: [
      {
        title: "Memorable Anniversary Gifts Handcrafted Locally",
        body: "Celebrate years together with curated flower arrangements, chocolate hampers, and personalized message cards."
      }
    ]
  },
  "kids-birthday": {
    title: "Kids Birthday Flowers, Cakes & Gift Baskets in Hyderabad – SBFlorist",
    description: "Celebrate kids' birthdays with cheerful flower baskets, chocolate treats, plush keepsakes, and delicious cakes delivered in Hyderabad.",
    h1: "Kids Birthday Gifts, Baskets & Cakes",
    canonical: "/kids-birthday",
    h2s: [
      {
        title: "Cheerful Birthday Surprises for Kids",
        body: "Brighten a child's birthday with colorful bloom baskets, sweet chocolate treats, and festive celebration gifts."
      }
    ]
  },
  "party-arrangements": {
    title: "Party Flower Arrangements & Centerpieces in Hyderabad | SBFlorist",
    description: "Order vibrant party floral arrangements, table baskets, and celebration bouquets delivered fresh across Hyderabad & Secunderabad.",
    h1: "Party Floral Arrangements & Celebration Flowers",
    canonical: "/party-arrangements",
    h2s: [
      {
        title: "Statement Blooms for Celebrations & Gatherings",
        body: "Elevate birthday parties, family dinners, and milestone events with ready-to-display floral baskets and bright bouquets."
      }
    ]
  }
};

const FLOWER_FILTER_OPTIONS = [
  { label: 'All Flower Types', value: '' },
  { label: '🌹 Roses', value: 'rose' },
  { label: '🌸 Lilies', value: 'lily' },
  { label: '🌺 Orchids', value: 'orchid' },
  { label: '💐 Carnations', value: 'carnation' },
  { label: '🌻 Sunflowers', value: 'sunflower' },
  { label: '🌷 Tulips', value: 'tulip' },
  { label: '🌼 Gerberas', value: 'gerbera' },
  { label: '🌿 Daisies', value: 'daisy' },
  { label: '🪻 Hydrangeas', value: 'hydrangea' },
  { label: '✨ Mixed Flowers', value: 'mixed' }
];

const COLOR_FILTER_OPTIONS = [
  { label: 'All Colors', value: '', dot: 'bg-gradient-to-r from-red-400 via-pink-400 to-yellow-400' },
  { label: 'Red', value: 'red', dot: 'bg-red-500' },
  { label: 'Pink', value: 'pink', dot: 'bg-pink-400' },
  { label: 'White', value: 'white', dot: 'bg-slate-100 border border-gray-300' },
  { label: 'Yellow', value: 'yellow', dot: 'bg-yellow-400' },
  { label: 'Purple', value: 'purple', dot: 'bg-purple-500' },
  { label: 'Peach', value: 'peach', dot: 'bg-orange-300' },
  { label: 'Orange', value: 'orange', dot: 'bg-orange-500' },
  { label: 'Blue', value: 'blue', dot: 'bg-blue-500' }
];

const OCCASION_FILTER_OPTIONS = [
  { label: 'All Occasions', value: '' },
  { label: '🎂 Birthday', value: 'birthday' },
  { label: '💍 Anniversary', value: 'anniversary' },
  { label: '❤️ Love & Romance', value: 'love' },
  { label: '👰 Wedding', value: 'wedding' },
  { label: '🎉 Congratulations', value: 'congratulations' },
  { label: '🌿 Get Well Soon', value: 'get well' },
  { label: '🙏 Thank You', value: 'thank you' },
  { label: '🕊️ Sympathy', value: 'sympathy' }
];

const FilterSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div className="border-b border-sky-100 py-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-left"
      >
        <p className="text-sm font-semibold uppercase tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-pink-500">{title}</p>
        <ChevronDown
          size={18}
          className={`text-sky-500 transform transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {isOpen && <div className="mt-4 space-y-2">{children}</div>}
    </div>
  );
};

export const PRICE_FILTER_MIN = 0;
export const PRICE_FILTER_MAX = 88000;
export const PRICE_HISTOGRAM_BARS = [32, 40, 34, 28, 24, 20, 18, 22];

export type PriceRangeFilterCardProps = {
  isOpen: boolean;
  onToggle: () => void;
  minValue: number;
  maxValue: number;
  onMinChange: (value: number) => void;
  onMaxChange: (value: number) => void;
};

export const PriceRangeFilterCard: React.FC<PriceRangeFilterCardProps> = ({
  isOpen,
  onToggle,
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
}) => {
  const [localMin, setLocalMin] = useState(String(minValue));
  const [localMax, setLocalMax] = useState(String(maxValue));

  useEffect(() => {
    const currentNum = localMin === "" ? PRICE_FILTER_MIN : Number(localMin);
    if (minValue !== currentNum) {
      setLocalMin(String(minValue));
    }
  }, [minValue]);

  useEffect(() => {
    const currentNum = localMax === "" ? PRICE_FILTER_MAX : Number(localMax);
    if (maxValue !== currentNum) {
      setLocalMax(String(maxValue));
    }
  }, [maxValue]);

  const handleMinChange = (val: string) => {
    const numeric = val.replace(/\D/g, "");
    setLocalMin(numeric);
    const numericVal = numeric ? Number(numeric) : PRICE_FILTER_MIN;
    onMinChange(Math.min(PRICE_FILTER_MAX, Math.max(PRICE_FILTER_MIN, numericVal)));
  };

  const handleMaxChange = (val: string) => {
    const numeric = val.replace(/\D/g, "");
    setLocalMax(numeric);
    const numericVal = numeric ? Number(numeric) : PRICE_FILTER_MAX;
    onMaxChange(Math.min(PRICE_FILTER_MAX, Math.max(PRICE_FILTER_MIN, numericVal)));
  };

  const handleMinBlur = () => {
    const numMin = localMin ? Number(localMin) : PRICE_FILTER_MIN;
    const numMax = localMax ? Number(localMax) : PRICE_FILTER_MAX;
    if (numMin > numMax) {
      onMinChange(numMax);
      onMaxChange(numMin);
      setLocalMin(String(numMax));
      setLocalMax(String(numMin));
    }
  };

  const handleMaxBlur = () => {
    const numMin = localMin ? Number(localMin) : PRICE_FILTER_MIN;
    const numMax = localMax ? Number(localMax) : PRICE_FILTER_MAX;
    if (numMax < numMin) {
      onMinChange(numMax);
      onMaxChange(numMin);
      setLocalMin(String(numMax));
      setLocalMax(String(numMin));
    }
  };

  const minPercent = ((minValue - PRICE_FILTER_MIN) / (PRICE_FILTER_MAX - PRICE_FILTER_MIN)) * 100;
  const maxPercent = ((maxValue - PRICE_FILTER_MIN) / (PRICE_FILTER_MAX - PRICE_FILTER_MIN)) * 100;

  const displayMinPercent = Math.min(minPercent, maxPercent);
  const displayMaxPercent = Math.max(minPercent, maxPercent);

  return (
    <div className="w-full mt-3 mb-4 rounded-2xl bg-white shadow-md border border-sky-100 p-4">
      <style>{`
        .price-range-input {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          background: transparent;
          position: absolute;
          top: 0;
          left: 0;
          height: 18px;
          pointer-events: none;
        }
        .price-range-input::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: #ffffff;
          border: 2px solid #67b9df;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
          pointer-events: auto;
          cursor: pointer;
          position: relative;
          z-index: 3;
        }
        .price-range-input::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: #ffffff;
          border: 2px solid #67b9df;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
          pointer-events: auto;
          cursor: pointer;
          position: relative;
          z-index: 3;
        }
      `}</style>

      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between pb-3 border-b border-sky-100"
      >
        <span className="text-base font-semibold text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-pink-500">Price</span>
        <span className="text-lg text-sky-500 leading-none">{isOpen ? "-" : "+"}</span>
      </button>

      <div
        className={cn(
          "overflow-hidden transition-all duration-300 ease-out",
          isOpen ? "max-h-[520px] opacity-100 pt-4" : "max-h-0 opacity-0"
        )}
      >
        <div className="flex items-end gap-[2px] h-12">
          {PRICE_HISTOGRAM_BARS.map((height, index) => (
            <div
              key={`hist-${index}`}
              className="flex-1 bg-gray-300 rounded-t-sm"
              style={{ height: `${height}px` }}
            />
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between text-[13px] text-[#666]">
          <span>₹ 0</span>
          <span>₹ 6000+</span>
        </div>

        <div className="relative mt-4 h-[18px]">
          <div className="absolute top-1/2 -translate-y-1/2 h-1 w-full rounded-full bg-[#ddd]" />
          <div
            className="absolute top-1/2 -translate-y-1/2 h-1 rounded-full bg-gradient-to-r from-sky-400 to-pink-500"
            style={{ left: `${displayMinPercent}%`, right: `${100 - displayMaxPercent}%` }}
          />

          <input
            type="range"
            min={PRICE_FILTER_MIN}
            max={PRICE_FILTER_MAX}
            value={minValue}
            onChange={(e) => onMinChange(Math.min(Number(e.target.value), maxValue))}
            className="price-range-input"
          />
          <input
            type="range"
            min={PRICE_FILTER_MIN}
            max={PRICE_FILTER_MAX}
            value={maxValue}
            onChange={(e) => onMaxChange(Math.max(Number(e.target.value), minValue))}
            className="price-range-input"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Minimum</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-600">₹</span>
              <input
                value={localMin}
                onChange={(e) => handleMinChange(e.target.value)}
                onBlur={handleMinBlur}
                className="w-full h-10 rounded-md border border-[#ddd] bg-white pl-8 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-300/60 focus:border-sky-300"
                inputMode="numeric"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1">Maximum</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-600">₹</span>
              <input
                value={localMax}
                onChange={(e) => handleMaxChange(e.target.value)}
                onBlur={handleMaxBlur}
                className="w-full h-10 rounded-md border border-[#ddd] bg-white pl-8 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-300/60 focus:border-sky-300"
                inputMode="numeric"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const normalizeCategoryValue = (value?: string | null): string => {
  if (!value) return "";

  const trimmed = value.trim();
  const lower = trimmed.toLowerCase();
  const lowerWithSpaces = lower.replace(/-/g, " ");

  if (CATEGORY_SLUG_MAP[lower]) {
    return CATEGORY_SLUG_MAP[lower];
  }

  if (CATEGORY_ALIAS_MAP[lower]) {
    return CATEGORY_ALIAS_MAP[lower];
  }

  if (CATEGORY_ALIAS_MAP[lowerWithSpaces]) {
    return CATEGORY_ALIAS_MAP[lowerWithSpaces];
  }

  return normalizeCategoryLabel(trimmed) || trimmed;
};

export const getProductSellingPrice = (product: any): number => {
  if (!product) return 0;
  if (product.category === 'combos' && product.comboItems && product.comboItems.length > 0) {
    let total = Number(product.price) || 0;
    product.comboItems.forEach((item: any) => {
      if (item.customizationOptions?.allowVariants && item.customizationOptions?.variants?.length > 0) {
        const maxVariant = item.customizationOptions.variants.reduce((max: number, v: any) => v.price > max ? v.price : max, 0);
        total += maxVariant;
      } else {
        total += (Number(item.price) || 0);
      }
    });
    return total;
  }
  return getProductEffectivePrice(product);
};

interface ShopPageProps {
  resolvedCategory?: any;
}

const ShopPage: React.FC<ShopPageProps> = ({ resolvedCategory }) => {
  const { category: pathCategory } = useParams<{ category: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { convertPrice, formatPrice } = useCurrency();
  const isShopFlowersRoute = location.pathname.replace(/\/+$/, "").toLowerCase() === "/shop/flowers";
  
  // Get category from both path params and query params
  const queryCategory = searchParams.get('category');
  // Normalize category from path/query to actual category names used by product data.
  const normalizedPathCategory = normalizeCategoryValue(pathCategory);
  const normalizedQueryCategory = normalizeCategoryValue(queryCategory);
  const normalizedCategory = normalizedPathCategory || normalizedQueryCategory;
  const category = resolvedCategory ? resolvedCategory.name : (normalizedCategory || "");
  const normalizedPathCategoryKey = normalizeCategoryKey(pathCategory);
  const normalizedQueryCategoryKey = normalizeCategoryKey(queryCategory);
  const selectedCategoryKey = resolvedCategory ? resolvedCategory.slug : (normalizedPathCategoryKey || normalizedQueryCategoryKey);
  const isParentCategoryRoute = resolvedCategory ? !resolvedCategory.parentId : PRIMARY_CATEGORIES.some((category) => category.value === selectedCategoryKey);
  const isBudgetFriendlyCategory =
    selectedCategoryKey === "budget-friendly" ||
    normalizeCategoryKey(category) === "budget-friendly" ||
    normalizeCategoryKey(pathCategory) === "budget-friendly" ||
    normalizeCategoryKey(queryCategory) === "budget-friendly";
  
  const [selectedCategory, setSelectedCategory] = useState(isBudgetFriendlyCategory ? "Budget Friendly" : category);
  const [sortBy, setSortBy] = useState("custom");
  const [viewMode, setViewMode] = useState("grid");
  const [minPriceFilter, setMinPriceFilter] = useState(PRICE_FILTER_MIN);
  const [maxPriceFilter, setMaxPriceFilter] = useState(PRICE_FILTER_MAX);
  const [isDesktopPriceOpen, setIsDesktopPriceOpen] = useState(true);
  const [isMobilePriceOpen, setIsMobilePriceOpen] = useState(true);
  const [deliveryOption, setDeliveryOption] = useState("");
  const [occasionFilter, setOccasionFilter] = useState("");
  const [flowerTypeFilter, setFlowerTypeFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [bestsellerOnly, setBestsellerOnly] = useState(false);
  const [newArrivalOnly, setNewArrivalOnly] = useState(false);
  const [products, setProducts] = useState<any[]>(() => (peekCachedProcessedProducts() as any[]) || []);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [dbCategories, setDbCategories] = useState<Category[]>(() => peekCachedActiveCategories() || []);
  const [wishlist, setWishlist] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState<boolean>(() => !peekCachedProcessedProducts());
  const [showFilters, setShowFilters] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [activeFilterSection, setActiveFilterSection] = useState<string | null>(null);

  const {
    addToCart,
    showContactModal,
    contactModalProduct,
    closeContactModal,
  } = useCart();

  const hasActiveFilters = Boolean(
    selectedCategory ||
    flowerTypeFilter ||
    occasionFilter ||
    colorFilter ||
    inStockOnly ||
    bestsellerOnly ||
    newArrivalOnly ||
    deliveryOption ||
    minPriceFilter > PRICE_FILTER_MIN ||
    maxPriceFilter < PRICE_FILTER_MAX
  );

  const handleResetAllFilters = () => {
    setSelectedCategory("");
    setMinPriceFilter(PRICE_FILTER_MIN);
    setMaxPriceFilter(PRICE_FILTER_MAX);
    setSortBy("custom");
    setDeliveryOption("");
    setOccasionFilter("");
    setFlowerTypeFilter("");
    setColorFilter("");
    setInStockOnly(false);
    setBestsellerOnly(false);
    setNewArrivalOnly(false);
    navigate("/shop");
  };

  // Get settings categories
  const { categories: settingsCategories, shopCategories } = useSettings();

  const sourceCategories = dbCategories.length > 0 ? dbCategories : (shopCategories || settingsCategories);
  
  const flowerCategories = sourceCategories
    .filter((cat: any) => cat.showInShop === true)
    .map((cat: any) => ({
      name: cat.name,
      description: cat.description,
      image: cat.image || '/images/roses-1.png',
      category: cat.slug || cat.name?.toLowerCase().replace(/\s+/g, '-'),
      featured: cat.isFeatured || cat.featured || false,
      count: (cat.slug === 'budget-friendly' || cat.name?.toLowerCase() === 'budget friendly')
        ? products.filter((p: any) => {
            const sp = getProductSellingPrice(p);
            return sp > 0 && sp <= 1000 && p.isAvailable !== false && !p.hidden;
          }).length
        : filteredProducts.filter((p: any) => 
            p.category?.toLowerCase() === cat.name?.toLowerCase() || 
            p.categories?.some((productCat: any) => productCat.toLowerCase() === cat.name?.toLowerCase())
          ).length
    }));

  // Handle category click with same-tab navigation
  const handleCategoryClick = (categoryName: string) => {
    const categoryUrl = `/shop/${categoryName}`;
    navigate(categoryUrl);
  };

  // Initialize from URL parameters
  useEffect(() => {
    const urlSearchQuery = searchParams.get('q') || searchParams.get('search');
    if (urlSearchQuery) {
      setSearchQuery(urlSearchQuery);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        const cachedProducts = peekCachedProcessedProducts();
        if (!cachedProducts) {
          setIsLoading(true);
        }

        // Run all 3 catalog requests in PARALLEL (using shared deduplicated cache) instead of sequential waterfall
        const productsPromise = getCachedProcessedProducts().then((processed) => {
          if (!active) return processed;
          setProducts(processed as any[]);
          // Unblock product grid immediately as soon as products arrive
          setIsLoading(false);
          return processed;
        });

        const [productsRes, dbCatsRes, apiCatsRes] = await Promise.allSettled([
          productsPromise,
          getCachedActiveCategories(),
          getCachedProductCategories(),
        ]);

        if (!active) return;

        const processedProducts =
          productsRes.status === "fulfilled" ? (productsRes.value as any[]) : [];

        const allCategories = new Set<string>();
        processedProducts.forEach((product: any) => {
          if (product.category) {
            allCategories.add(String(product.category).toLowerCase());
          }
          if (product.categories && Array.isArray(product.categories)) {
            product.categories.forEach((cat: string) => allCategories.add(String(cat).toLowerCase()));
          }
        });
        const uniqueCategories = Array.from(allCategories).filter(Boolean);

        const dbCats: Category[] =
          dbCatsRes.status === "fulfilled" && Array.isArray(dbCatsRes.value)
            ? dbCatsRes.value
            : [];
        if (dbCats.length > 0) {
          setDbCategories(dbCats);
        }

        const fallbackApiCategories =
          apiCatsRes.status === "fulfilled" && apiCatsRes.value.length > 0
            ? apiCatsRes.value
            : uniqueCategories;

        let filteredShopCategories: string[] = [];
        if (dbCats.length > 0) {
          filteredShopCategories = dbCats
            .filter((c) => c.showInShop === true && c.status === "active")
            .map((c) => c.name);
        } else {
          filteredShopCategories = (shopCategories || settingsCategories || [])
            .filter((c: any) => c.showInShop === true && c.status !== "inactive")
            .map((c: any) => c.name);
        }

        setCategories(
          filteredShopCategories.length > 0 ? filteredShopCategories : fallbackApiCategories
        );
      } catch (error) {
        console.error("❌ Error fetching data:", error);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (resolvedCategory) {
      setSelectedCategory(resolvedCategory.name);
    } else if (isBudgetFriendlyCategory) {
      setSelectedCategory("Budget Friendly");
    } else {
      setSelectedCategory(category);
    }
  }, [category, pathCategory, queryCategory, resolvedCategory, isBudgetFriendlyCategory]);

  // Load wishlist from localStorage on component mount
  useEffect(() => {
    try {
      const wishlistStr = localStorage.getItem("wishlist");
      if (wishlistStr) {
        const wishlistItems = JSON.parse(wishlistStr);
        if (Array.isArray(wishlistItems)) {
          const wishlistIds = wishlistItems.map(item => item.id);
          setWishlist(wishlistIds);
        }
      }
    } catch (error) {
      console.error("Error loading wishlist:", error);
    }
  }, []);

  // Enhanced filtering logic with search, categories, and price range support
  useEffect(() => {
    let filtered = [...products];

    // Search filter - search in title, description, category, and additional categories
    if (searchQuery.trim()) {
      try {
        const index = createSearchIndex(products);
        const fuseResults = index.search(searchQuery);
        filtered = rankSearchResults(fuseResults, searchQuery);
      } catch (err) {
        console.error("Fuzzy search error on ShopPage:", err);
        const query = searchQuery.toLowerCase().trim();
        filtered = filtered.filter(product => {
          const titleMatch = product.title?.toLowerCase().includes(query);
          const descriptionMatch = product.description?.toLowerCase().includes(query);
          const primaryCategoryMatch = product.category?.toLowerCase().includes(query);
          const additionalCategoriesMatch = product.categories?.some(cat => 
            cat.toLowerCase().includes(query)
          );
          
          return titleMatch || descriptionMatch || primaryCategoryMatch || additionalCategoriesMatch;
        });
      }
    }

    // Filter by category - support slug/space variants and parent category groups.
    if (selectedCategoryKey) {
      filtered = filtered.filter(product => {
        if (selectedCategoryKey === 'budget-friendly' || normalizeCategoryKey(selectedCategory) === 'budget-friendly') {
          const finalPrice = getProductSellingPrice(product);
          const isAvailable = product.isAvailable !== false && !product.hidden;
          return isAvailable && finalPrice > 0 && finalPrice <= 1000;
        }

        if (isParentCategoryRoute) {
          return matchesCategoryGroup(product.category, selectedCategoryKey, product.categories, product.subcategory);
        }

        const exactMatches = [
          product.subcategory,
          product.category,
          ...(Array.isArray(product.categories) ? product.categories : []),
        ]
          .map((value) => normalizeCategoryKey(value))
          .filter(Boolean);

        // Surface genuine title-matched sunflower & carnation catalog items even when tagged under broader categories
        const titleLower = String(product.title || product.name || '').toLowerCase();
        if (selectedCategoryKey === 'sunflowers' && titleLower.includes('sunflower')) {
          return true;
        }
        if (selectedCategoryKey === 'carnation' && titleLower.includes('carnation')) {
          return true;
        }

        return exactMatches.some((matchKey) => {
          if (matchKey === selectedCategoryKey) return true;
          if (matchKey === `${selectedCategoryKey}s` || `${matchKey}s` === selectedCategoryKey) return true;
          return matchesCategoryGroup(matchKey, selectedCategoryKey);
        });
      });
    }

    // Numeric INR price filtering for dual-range slider.
    filtered = filtered.filter(product => {
      const productPriceInINR = getProductSellingPrice(product);
      return productPriceInINR >= minPriceFilter && productPriceInINR <= maxPriceFilter;
    });

    // Same Day Delivery filter
    if (deliveryOption === "same-day") {
      filtered = filtered.filter((product: any) => product.sameDay !== false);
    }

    // Flower Type filter
    if (flowerTypeFilter) {
      const ft = flowerTypeFilter.toLowerCase();
      filtered = filtered.filter((p: any) => {
        const text = `${p.title || ''} ${p.description || ''} ${(p.categories || []).join(' ')} ${p.category || ''} ${(p.tags || []).map((t: any) => typeof t === 'string' ? t : t.tag || '').join(' ')}`.toLowerCase();
        return (p.flowerTypes && p.flowerTypes.includes(ft)) || text.includes(ft);
      });
    }

    // Occasion filter
    if (occasionFilter) {
      const occ = occasionFilter.toLowerCase();
      filtered = filtered.filter((p: any) => {
        const text = `${p.title || ''} ${p.description || ''} ${(p.occasions || []).join(' ')} ${(p.categories || []).join(' ')} ${p.category || ''}`.toLowerCase();
        return (p.occasions && p.occasions.includes(occ)) || text.includes(occ);
      });
    }

    // Color filter
    if (colorFilter) {
      const col = colorFilter.toLowerCase();
      filtered = filtered.filter((p: any) => {
        const text = `${p.title || ''} ${p.description || ''} ${(p.categories || []).join(' ')}`.toLowerCase();
        return (p.colors && p.colors.includes(col)) || text.includes(col);
      });
    }

    // In Stock Only filter
    if (inStockOnly) {
      filtered = filtered.filter((p: any) => {
        const stock = p.stock !== undefined ? p.stock : (p.countInStock || 0);
        return stock > 0 && p.isAvailable !== false;
      });
    }

    // Bestseller filter
    if (bestsellerOnly) {
      filtered = filtered.filter((p: any) => p.isBestseller === true);
    }

    // New Arrival filter
    if (newArrivalOnly) {
      filtered = filtered.filter((p: any) => p.isNewArrival === true || p.isNew === true);
    }

    // Helper to get product display order for custom sorting
    const getProductDisplayOrder = (product: any): number => {
      if (!product || !product.displayOrders) return 0;
      const dobj = product.displayOrders;

      if (isBudgetFriendlyCategory || selectedCategoryKey === 'budget-friendly' || selectedCategoryKey === 'budget_friendly') {
        return dobj.budgetFriendly || dobj['budget-friendly'] || dobj.budget_friendly || dobj.categories?.['budget-friendly'] || dobj.categories?.budget_friendly || 0;
      }

      if (selectedCategoryKey) {
        const catKey = selectedCategoryKey.toLowerCase();
        // 1. Try directly with selectedCategoryKey
        if (dobj.categories?.[catKey]) {
          return dobj.categories[catKey];
        }
        // 2. Try with selectedCategory (lowercase)
        if (selectedCategory) {
          const catName = selectedCategory.toLowerCase();
          if (dobj.categories?.[catName]) {
            return dobj.categories[catName];
          }
        }
        // 3. Try with product's own primary category
        if (product.category) {
          const prodCat = product.category.toLowerCase();
          if (dobj.categories?.[prodCat]) {
            return dobj.categories[prodCat];
          }
        }
        // 4. Try with product's other categories
        if (product.categories && Array.isArray(product.categories)) {
          for (const cat of product.categories) {
            const lowerCat = cat.toLowerCase();
            if (dobj.categories?.[lowerCat]) {
              return dobj.categories[lowerCat];
            }
          }
        }
      }

      // Default to shop display order if no category is selected or category-specific order is not found
      return dobj.shop || 0;
    };

    // Enhanced sorting logic: preserve server merchandising and controlled rotation order when default ('custom')
    if (sortBy === "price-asc") {
      filtered.sort((a, b) => getProductSellingPrice(a) - getProductSellingPrice(b));
    } else if (sortBy === "price-desc") {
      filtered.sort((a, b) => getProductSellingPrice(b) - getProductSellingPrice(a));
    } else if (sortBy === "newest") {
      filtered.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    setFilteredProducts(filtered);
  }, [products, selectedCategoryKey, isParentCategoryRoute, minPriceFilter, maxPriceFilter, sortBy, searchQuery, deliveryOption, occasionFilter, flowerTypeFilter, colorFilter, inStockOnly, bestsellerOnly, newArrivalOnly]);

  // Target category SEO lookup (keep /shop/flowers distinct from /flowers)
  const rawCategoryKey = (selectedCategoryKey || normalizeCategoryKey(category) || (resolvedCategory && resolvedCategory.slug) || "").toLowerCase();
  const targetCategoryKey = isShopFlowersRoute ? "shop-flowers" : rawCategoryKey;
  const targetSeo = TARGET_CATEGORY_SEO[targetCategoryKey];
  const isPlantRoute = isPlantCategoryKey(rawCategoryKey);
  const plantSeoConfig = isPlantRoute ? (PLANT_CATEGORY_SEO[rawCategoryKey] || PLANT_CATEGORY_SEO.plants) : null;

  // Exclude parameterized filter/sort URLs from indexation to prevent duplicate thin combinations
  const hasFilterQueryParams = [
    "q",
    "search",
    "minPrice",
    "maxPrice",
    "sort",
    "color",
    "flowerType",
    "occasion",
    "delivery",
    "inStock",
    "bestseller",
    "newArrival",
  ].some((param) => Boolean(searchParams.get(param)));

  // Dynamically derive SEO metadata for categories and search
  let pageTitle = "Shop Flowers, Bouquets, Cakes & Gifts Online | Spring Blossoms Florist";
  let pageDescription = "Shop fresh flowers, handcrafted bouquets, celebration cakes, indoor plants, chocolates, and gift combos online at Spring Blossoms Florist.";
  let pageCanonical = "/shop";
  let shouldNoindex = hasFilterQueryParams;

  if (searchQuery) {
    pageTitle = `Search Results for "${searchQuery}" | Spring Blossoms Florist`;
    pageDescription = `Browse flower and gift search results for "${searchQuery}" at Spring Blossoms Florist.`;
    pageCanonical = "/shop";
    shouldNoindex = true; // Exclude internal search query combinations from index
  } else if (isBudgetFriendlyCategory) {
    pageTitle = "Budget Friendly Flowers & Gifts Under ₹1,000 | Spring Blossoms Florist";
    pageDescription = "Shop beautiful budget-friendly flowers, bouquets and gifts under ₹1,000 from Spring Blossoms Florist. Elegant gifting options at thoughtful prices.";
    pageCanonical = "/shop/budget-friendly";
  } else if (targetSeo) {
    pageTitle = targetSeo.title;
    pageDescription = targetSeo.description;
    pageCanonical = targetSeo.canonical || (pathCategory ? `/shop/${pathCategory.toLowerCase()}` : "/shop");
  } else if (resolvedCategory) {
    pageTitle = resolvedCategory.metaTitle || resolvedCategory.seoTitle || `${resolvedCategory.name} | Spring Blossoms Florist`;
    pageDescription = resolvedCategory.metaDescription || resolvedCategory.seoDescription || resolvedCategory.description || `Explore fresh ${resolvedCategory.name} arrangements and gifts online at Spring Blossoms Florist.`;
    const rawCatUrl = String(resolvedCategory.categoryUrl || '').replace(/\/+$/, '');
    const catSegs = rawCatUrl.split('/').filter(Boolean);
    const normalizedCatCanonical =
      resolvedCategory.slug && catSegs.length >= 2 && catSegs[0] !== 'shop' && catSegs[0] !== 'occasions'
        ? `/${resolvedCategory.slug}`
        : (rawCatUrl || `/${resolvedCategory.slug || selectedCategoryKey}`);
    pageCanonical = normalizedCatCanonical;
  } else if (category && category !== "All") {
    pageTitle = `${category} | Spring Blossoms Florist`;
    pageDescription = `Explore fresh ${category.toLowerCase()} and handcrafted floral gifts online at Spring Blossoms Florist.`;
    pageCanonical = pathCategory ? `/shop/${pathCategory.toLowerCase()}` : (selectedCategoryKey ? `/shop/${selectedCategoryKey}` : "/shop");
  }

  const categoryBreadcrumbs = [
    { name: "Home", item: "/" },
    { name: "Shop", item: "/shop" },
  ];
  if (isPlantRoute && targetCategoryKey !== "plants") {
    categoryBreadcrumbs.push({ name: "Plants", item: "/plants" });
  }
  if (category && category !== "All") {
    categoryBreadcrumbs.push({
      name: plantSeoConfig?.h1 && targetCategoryKey === "plants" ? "Plants" : category,
      item: pageCanonical,
    });
  }

  // Genuine ItemList + Product/Offer structured data (only emitted when live products exist)
  const categoryItemListSchema =
    !shouldNoindex && filteredProducts.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: targetSeo?.h1 || (category && category !== "All" ? category : "Spring Blossoms Florist Catalog"),
          url: `https://sbflorist.in${pageCanonical}`,
          numberOfItems: Math.min(filteredProducts.length, 24),
          itemListElement: filteredProducts.slice(0, 24).map((prod, idx) => {
            const prodId = String(prod._id || prod.id || "");
            const prodTitle = String(prod.title || prod.name || "Handcrafted Floral Gift");
            const prodPrice = Number(getProductSellingPrice(prod) || prod.price || 0);
            const rawImg = (Array.isArray(prod.images) && prod.images[0]) || prod.image || "/images/og-preview.jpg";
            const prodImg = rawImg.startsWith("http") ? rawImg : `https://sbflorist.in${rawImg.startsWith("/") ? rawImg : `/${rawImg}`}`;
            const rawDesc = String(prod.description || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
            const prodDesc =
              rawDesc.length >= 20
                ? rawDesc.length > 260
                  ? `${rawDesc.slice(0, 257).trim()}...`
                  : rawDesc
                : `${prodTitle} handcrafted fresh by Spring Blossoms Florist in Mehdipatnam, Hyderabad with same-day delivery.`;
            const inStock = prod.isAvailable !== false && (prod.stock === undefined || Number(prod.stock) > 0);
            return {
              "@type": "ListItem",
              position: idx + 1,
              url: `https://sbflorist.in/product/${prodId}`,
              item: {
                "@type": "Product",
                name: prodTitle,
                description: prodDesc,
                image: prodImg,
                url: `https://sbflorist.in/product/${prodId}`,
                sku: prodId,
                mpn: prodId,
                brand: { "@type": "Brand", name: "Spring Blossoms Florist" },
                offers: {
                  "@type": "Offer",
                  url: `https://sbflorist.in/product/${prodId}`,
                  priceCurrency: "INR",
                  price: prodPrice,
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
                    shippingRate: {
                      "@type": "MonetaryAmount",
                      value: prodPrice >= 999 ? "0" : "150",
                      currency: "INR",
                    },
                    shippingDestination: {
                      "@type": "DefinedRegion",
                      addressCountry: "IN",
                    },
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
        }
      : undefined;

  return (
    <div className="min-h-screen bg-gradient-to-br from-bloom-blue-50 via-bloom-pink-50 to-bloom-green-50">
      <SEOHead
        title={pageTitle}
        description={pageDescription}
        canonical={pageCanonical}
        noindex={shouldNoindex}
        jsonLd={categoryItemListSchema}
        breadcrumbs={categoryBreadcrumbs}
      />
      <div>
        <div className="w-full max-w-8xl 2xl:max-w-9xl 3xl:max-w-11xl 4xl:max-w-qhd mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 pt-3 pb-8">
          {/* Search Results Header */}
          {searchQuery && (
            <div className="mb-12">
              <div className="text-center">
                <div className="inline-flex items-center gap-2 text-sm text-gray-600 mb-4">
                  <button 
                    onClick={() => {
                      setSearchQuery("");
                      navigate('/shop');
                    }}
                    className="hover:text-primary transition-colors"
                  >
                    Shop
                  </button>
                  <span>›</span>
                  <span className="text-gray-800 font-medium">
                    Search Results
                  </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-black text-gray-800 mb-4">
                  Search Results for "{searchQuery}"
                </h1>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Found {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} matching your search
                </p>
              </div>
            </div>
          )}

          {/* Compact Luxury Side-Scroll Category Strip (Only when no category is selected and no search) */}
          {!selectedCategory && !searchQuery && (
            <ShopCategoriesCarousel
              categories={flowerCategories}
              onSelectCategory={handleCategoryClick}
            />
          )}

          {/* Slim Breadcrumb & Quick Rose Color Pills - Show when a category is selected */}
          {selectedCategory && !searchQuery && (
            <div className="mb-4 sm:mb-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                  <button
                    onClick={() => navigate('/shop')}
                    className="hover:text-primary transition-colors font-medium"
                  >
                    Shop
                  </button>
                  <span>›</span>
                  <span className="text-gray-800 font-semibold">
                    {isBudgetFriendlyCategory
                      ? "Budget Friendly"
                      : selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}
                  </span>
                </div>

                {/* Plants Quick Collection Navigation Pills */}
                {isPlantRoute && (
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { label: "🌿 All Plants", path: "/plants", key: "plants" },
                      { label: "🪴 Indoor Plants", path: "/shop/indoor-plants", key: "indoor-plants" },
                      { label: "☀️ Outdoor Plants", path: "/shop/outdoor-plants", key: "outdoor-plants" },
                      { label: "🌱 Live Plants", path: "/shop/live-plants", key: "live-plants" },
                      { label: "🌵 Succulents & Jade", path: "/shop/succulents", key: "succulents" },
                      { label: "🍃 Air Purifying", path: "/shop/air-purifying", key: "air-purifying" },
                    ].map((chip) => (
                      <Link
                        key={chip.key}
                        to={chip.path}
                        className={cn(
                          "px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border",
                          targetCategoryKey === chip.key ||
                            (chip.key === "outdoor-plants" && targetCategoryKey === "garden-plants")
                            ? "bg-emerald-700 text-white border-emerald-700 shadow-sm"
                            : "bg-white text-slate-700 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50/60"
                        )}
                      >
                        {chip.label}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Roses Quick Color Collection Filter Pills */}
                {targetCategoryKey === 'roses' && (
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { label: 'All Roses', val: '' },
                      { label: '🌹 Red Roses', val: 'red' },
                      { label: '🌸 Pink Roses', val: 'pink' },
                      { label: '🌻 Yellow Roses', val: 'yellow' },
                      { label: '🤍 White Roses', val: 'white' },
                    ].map((chip) => (
                      <button
                        key={chip.val}
                        type="button"
                        onClick={() => setColorFilter(chip.val)}
                        className={cn(
                          "px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border",
                          colorFilter === chip.val
                            ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                            : "bg-white text-slate-700 border-slate-200 hover:border-rose-300 hover:bg-rose-50/50"
                        )}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Main Content: Mobile Horizontal Dropdown Filters + Product Grid */}
          {/* Mobile Horizontal Filter Pills */}
          <div className="lg:hidden">
            <div 
              className="flex overflow-x-auto gap-2 px-2 py-3"
              style={{ 
                scrollBehavior: 'smooth', 
                WebkitOverflowScrolling: 'touch',
                scrollbarWidth: 'none'
              }}
            >
              <style>{`
                .mobile-filter-row::-webkit-scrollbar { display: none; }
                .mobile-filter-row { scrollbar-width: none; }
              `}</style>
              
              <div className="mobile-filter-row flex gap-2 overflow-x-auto flex-nowrap">
                {/* Filters Button */}
                <button
                  onClick={() => {
                    setMobileFilterOpen(true);
                    setActiveFilterSection(null);
                  }}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap',
                    'bg-gradient-to-r from-sky-400 to-pink-500 text-white transition-all duration-200',
                    'hover:shadow-md active:scale-95 flex-shrink-0'
                  )}
                >
                  <Filter size={16} />
                  Filters
                </button>

                {/* Sort By Button */}
                <button
                  onClick={() => {
                    setMobileFilterOpen(true);
                    setActiveFilterSection("sort");
                  }}
                  className={cn(
                    'flex items-center gap-1 px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap',
                    'bg-white border-2 transition-all duration-200 flex-shrink-0',
                    sortBy && sortBy !== "custom" 
                      ? 'border-sky-300 bg-gradient-to-r from-sky-50 to-pink-50 text-pink-700' 
                      : 'border-sky-200 text-sky-700 hover:border-pink-300'
                  )}
                >
                  {sortBy === "custom" ? "Sort: Recommended" : sortBy === "newest" ? "Sort: Newest" : sortBy === "price-asc" ? "Low to High" : "High to Low"}
                  <ChevronDown size={14} />
                </button>

                {/* Price Button */}
                <button
                  onClick={() => {
                    setMobileFilterOpen(true);
                    setIsMobilePriceOpen(true);
                  }}
                  className={cn(
                    'flex items-center gap-1 px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap',
                    'bg-white border-2 transition-all duration-200 flex-shrink-0',
                    (minPriceFilter !== PRICE_FILTER_MIN || maxPriceFilter !== PRICE_FILTER_MAX)
                      ? 'border-sky-300 bg-gradient-to-r from-sky-50 to-pink-50 text-pink-700'
                      : 'border-sky-200 text-sky-700 hover:border-pink-300'
                  )}
                >
                  {(minPriceFilter === PRICE_FILTER_MIN && maxPriceFilter === PRICE_FILTER_MAX)
                    ? "Price"
                    : `Price: ₹${minPriceFilter} - ₹${maxPriceFilter}`}
                  <ChevronDown size={14} />
                </button>

                {/* Category Button */}
                <button
                  onClick={() => {
                    setMobileFilterOpen(true);
                    setActiveFilterSection("category");
                  }}
                  className={cn(
                    'flex items-center gap-1 px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap',
                    'bg-white border-2 transition-all duration-200 flex-shrink-0',
                    selectedCategory
                      ? 'border-sky-300 bg-gradient-to-r from-sky-50 to-pink-50 text-pink-700'
                      : 'border-sky-200 text-sky-700 hover:border-pink-300'
                  )}
                >
                  {selectedCategory ? `Category: ${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}` : 'Category'}
                  <ChevronDown size={14} />
                </button>

                {/* Delivery Button */}
                <button
                  onClick={() => {
                    setMobileFilterOpen(true);
                    setActiveFilterSection("delivery");
                  }}
                  className={cn(
                    'flex items-center gap-1 px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap',
                    'bg-white border-2 transition-all duration-200 flex-shrink-0',
                    deliveryOption
                      ? 'border-sky-300 bg-gradient-to-r from-sky-50 to-pink-50 text-pink-700'
                      : 'border-sky-200 text-sky-700 hover:border-pink-300'
                  )}
                >
                  {deliveryOption ? `Delivery: ${deliveryOption.replace('-', ' ')}` : 'Delivery'}
                  <ChevronDown size={14} />
                </button>

                {/* Occasion Button */}
                <button
                  onClick={() => {
                    setMobileFilterOpen(true);
                    setActiveFilterSection("occasion");
                  }}
                  className={cn(
                    'flex items-center gap-1 px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap',
                    'bg-white border-2 transition-all duration-200 flex-shrink-0',
                    occasionFilter
                      ? 'border-sky-300 bg-gradient-to-r from-sky-50 to-pink-50 text-pink-700'
                      : 'border-sky-200 text-sky-700 hover:border-pink-300'
                  )}
                >
                  {occasionFilter ? `Occasion: ${occasionFilter.replace('-', ' ')}` : 'Occasion'}
                  <ChevronDown size={14} />
                </button>

                {/* Reset Button */}
                <button
                  onClick={() => {
                    setSelectedCategory("");
                    setMinPriceFilter(PRICE_FILTER_MIN);
                    setMaxPriceFilter(PRICE_FILTER_MAX);
                    setSortBy("custom");
                    setDeliveryOption("");
                    setOccasionFilter("");
                    navigate("/shop");
                  }}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap',
                    'bg-white border border-red-300 text-red-600 transition-all duration-200',
                    'hover:bg-red-50 hover:shadow-sm active:scale-95 flex-shrink-0'
                  )}
                >
                  <X size={16} />
                  Reset
                </button>
              </div>
            </div>
            
            {/* Inline Expandable Filter Panel */}
            <div
              className={cn(
                "overflow-hidden transition-all duration-300 ease-out",
                mobileFilterOpen ? "max-h-[1200px] opacity-100 translate-y-0 mt-3 mb-4" : "max-h-0 opacity-0 -translate-y-1"
              )}
            >
              <div className="w-full rounded-2xl bg-white shadow-md border border-gray-200 p-4 max-h-[75vh] overflow-y-auto sidebar-scrollable">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-pink-500">Filters</h2>
                  <button
                    onClick={() => setMobileFilterOpen(false)}
                    className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                    aria-label="Close filters"
                  >
                    <X size={20} className="text-sky-500" />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="border border-sky-100 rounded-lg p-4">
                    <button
                      onClick={() => setActiveFilterSection(activeFilterSection === "sort" ? null : "sort")}
                      className="flex items-center justify-between w-full text-left"
                    >
                      <h3 className="font-semibold text-sky-700">Sort By</h3>
                      <ChevronDown
                        size={18}
                        className={cn(
                          "transition-transform duration-200",
                          activeFilterSection === "sort" && "rotate-180"
                        )}
                      />
                    </button>
                    {activeFilterSection === "sort" && (
                      <div className="mt-3 space-y-2">
                        {[
                          { label: 'Recommended', value: 'custom' },
                          { label: 'Newest', value: 'newest' },
                          { label: 'Price: Low to High', value: 'price-asc' },
                          { label: 'Price: High to Low', value: 'price-desc' },
                        ].map(option => (
                          <label key={option.value} className="flex items-center gap-3 cursor-pointer group">
                            <input
                              type="radio"
                              name="sort"
                              value={option.value}
                              checked={sortBy === option.value}
                              onChange={(e) => setSortBy(e.target.value)}
                              className="w-5 h-5 cursor-pointer"
                            />
                            <span className="text-gray-700 group-hover:text-pink-600 transition-colors">{option.label}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>

                  <PriceRangeFilterCard
                    isOpen={isMobilePriceOpen}
                    onToggle={() => setIsMobilePriceOpen((prev) => !prev)}
                    minValue={minPriceFilter}
                    maxValue={maxPriceFilter}
                    onMinChange={setMinPriceFilter}
                    onMaxChange={setMaxPriceFilter}
                  />

                  <div className="border border-sky-100 rounded-lg p-4">
                    <button
                      onClick={() => setActiveFilterSection(activeFilterSection === "category" ? null : "category")}
                      className="flex items-center justify-between w-full text-left"
                    >
                      <h3 className="font-semibold text-sky-700">Category</h3>
                      <ChevronDown
                        size={18}
                        className={cn(
                          "transition-transform duration-200",
                          activeFilterSection === "category" && "rotate-180"
                        )}
                      />
                    </button>
                    {activeFilterSection === "category" && (
                      <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                        {flowerCategories.map(option => {
                          const isSelected = selectedCategory.toLowerCase() === option.name.toLowerCase() || 
                            ((option.category === 'budget-friendly' || option.name.toLowerCase() === 'budget friendly') && isBudgetFriendlyCategory);
                          return (
                            <label key={option.category} className="flex items-center justify-between cursor-pointer group py-1">
                              <div className="flex items-center gap-3">
                                <input
                                  type="radio"
                                  name="category"
                                  value={option.name}
                                  checked={isSelected}
                                  onChange={() => {
                                    if (option.category === 'budget-friendly' || option.name.toLowerCase() === 'budget friendly') {
                                      navigate('/shop/budget-friendly');
                                    } else {
                                      setSelectedCategory(option.name);
                                    }
                                  }}
                                  className="w-4 h-4 cursor-pointer text-pink-600 focus:ring-pink-500"
                                />
                                <span className={`text-sm transition-colors ${isSelected ? "text-pink-600 font-semibold" : "text-gray-700 group-hover:text-pink-600"}`}>
                                  {option.name}
                                </span>
                              </div>
                              {option.count > 0 && (
                                <span className="text-xs text-gray-400">({option.count})</span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="border border-sky-100 rounded-lg p-4">
                    <button
                      onClick={() => setActiveFilterSection(activeFilterSection === "delivery" ? null : "delivery")}
                      className="flex items-center justify-between w-full text-left"
                    >
                      <h3 className="font-semibold text-sky-700">Delivery</h3>
                      <ChevronDown
                        size={18}
                        className={cn(
                          "transition-transform duration-200",
                          activeFilterSection === "delivery" && "rotate-180"
                        )}
                      />
                    </button>
                    {activeFilterSection === "delivery" && (
                      <div className="mt-3 space-y-2">
                        {[
                          { label: 'Same Day', value: 'same-day' },
                          { label: 'Tomorrow', value: 'tomorrow' },
                          { label: 'Midnight', value: 'midnight' },
                        ].map(option => (
                          <label key={option.value} className="flex items-center gap-3 cursor-pointer group">
                            <input
                              type="radio"
                              name="delivery"
                              value={option.value}
                              checked={deliveryOption === option.value}
                              onChange={(e) => setDeliveryOption(e.target.value)}
                              className="w-5 h-5 cursor-pointer"
                            />
                            <span className="text-gray-700 group-hover:text-pink-600 transition-colors">{option.label}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="border border-sky-100 rounded-lg p-4">
                    <button
                      onClick={() => setActiveFilterSection(activeFilterSection === "occasion" ? null : "occasion")}
                      className="flex items-center justify-between w-full text-left"
                    >
                      <h3 className="font-semibold text-sky-700">Occasion</h3>
                      <ChevronDown
                        size={18}
                        className={cn(
                          "transition-transform duration-200",
                          activeFilterSection === "occasion" && "rotate-180"
                        )}
                      />
                    </button>
                    {activeFilterSection === "occasion" && (
                      <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                        {[
                          { label: 'Birthday', value: 'birthday' },
                          { label: 'Anniversary', value: 'anniversary' },
                          { label: 'Love & Romance', value: 'love' },
                          { label: 'Congratulations', value: 'congratulations' },
                          { label: 'Get Well', value: 'get-well' },
                          { label: 'Thank You', value: 'thank-you' },
                        ].map(option => (
                          <label key={option.value} className="flex items-center gap-3 cursor-pointer group">
                            <input
                              type="radio"
                              name="occasion"
                              value={option.value}
                              checked={occasionFilter === option.value}
                              onChange={(e) => setOccasionFilter(e.target.value)}
                              className="w-5 h-5 cursor-pointer"
                            />
                            <span className="text-gray-700 group-hover:text-pink-600 transition-colors">{option.label}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Flower Type (Mobile) */}
                  <div className="border border-sky-100 rounded-lg p-4">
                    <button
                      onClick={() => setActiveFilterSection(activeFilterSection === "flower" ? null : "flower")}
                      className="flex items-center justify-between w-full text-left"
                    >
                      <h3 className="font-semibold text-sky-700">Flower Type</h3>
                      <ChevronDown
                        size={18}
                        className={cn(
                          "transition-transform duration-200",
                          activeFilterSection === "flower" && "rotate-180"
                        )}
                      />
                    </button>
                    {activeFilterSection === "flower" && (
                      <div className="mt-3 space-y-1.5 max-h-48 overflow-y-auto">
                        {FLOWER_FILTER_OPTIONS.map((f) => (
                          <button
                            key={f.value}
                            onClick={() => setFlowerTypeFilter(flowerTypeFilter === f.value ? "" : f.value)}
                            className={cn(
                              "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between",
                              flowerTypeFilter === f.value
                                ? "bg-gradient-to-r from-sky-400 to-pink-500 text-white font-medium"
                                : "text-gray-700 hover:bg-gray-50"
                            )}
                          >
                            <span>{f.label}</span>
                            {flowerTypeFilter === f.value && <span>✓</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Color (Mobile) */}
                  <div className="border border-sky-100 rounded-lg p-4">
                    <button
                      onClick={() => setActiveFilterSection(activeFilterSection === "color" ? null : "color")}
                      className="flex items-center justify-between w-full text-left"
                    >
                      <h3 className="font-semibold text-sky-700">Color</h3>
                      <ChevronDown
                        size={18}
                        className={cn(
                          "transition-transform duration-200",
                          activeFilterSection === "color" && "rotate-180"
                        )}
                      />
                    </button>
                    {activeFilterSection === "color" && (
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {COLOR_FILTER_OPTIONS.map((c) => (
                          <button
                            key={c.value}
                            onClick={() => setColorFilter(colorFilter === c.value ? "" : c.value)}
                            className={cn(
                              "p-2 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition-all",
                              colorFilter === c.value
                                ? "border-pink-500 bg-pink-50 text-pink-700 shadow-xs"
                                : "border-gray-200 text-gray-700"
                            )}
                          >
                            <span className={`w-3 h-3 rounded-full ${c.dot}`} />
                            <span className="truncate">{c.label.replace('All Colors', 'All')}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Availability & Features (Mobile) */}
                  <div className="border border-sky-100 rounded-lg p-4">
                    <button
                      onClick={() => setActiveFilterSection(activeFilterSection === "features" ? null : "features")}
                      className="flex items-center justify-between w-full text-left"
                    >
                      <h3 className="font-semibold text-sky-700">Availability & Features</h3>
                      <ChevronDown
                        size={18}
                        className={cn(
                          "transition-transform duration-200",
                          activeFilterSection === "features" && "rotate-180"
                        )}
                      />
                    </button>
                    {activeFilterSection === "features" && (
                      <div className="mt-3 space-y-2.5">
                        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={inStockOnly}
                            onChange={(e) => setInStockOnly(e.target.checked)}
                            className="rounded text-primary focus:ring-primary h-4 w-4"
                          />
                          <span>In Stock Only</span>
                        </label>
                        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={bestsellerOnly}
                            onChange={(e) => setBestsellerOnly(e.target.checked)}
                            className="rounded text-primary focus:ring-primary h-4 w-4"
                          />
                          <span>⭐ Best Sellers</span>
                        </label>
                        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newArrivalOnly}
                            onChange={(e) => setNewArrivalOnly(e.target.checked)}
                            className="rounded text-primary focus:ring-primary h-4 w-4"
                          />
                          <span>🆕 New Arrivals</span>
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-sky-100 mt-4 pt-4 space-y-3">
                  <button
                    onClick={() => setMobileFilterOpen(false)}
                    className="w-full py-3 bg-gradient-to-r from-sky-400 to-pink-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
                  >
                    Apply Filters
                  </button>
                  <button
                    onClick={() => {
                      handleResetAllFilters();
                      setMobileFilterOpen(false);
                    }}
                    className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all duration-200"
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[232px_minmax(0,1fr)] xl:grid-cols-[248px_minmax(0,1fr)] gap-5 lg:gap-6 mt-4">
            
            {/* Filters Sidebar - Desktop Only (>= lg) */}
            <div className="hidden lg:block">
              <div className="bg-white/90 backdrop-blur-md rounded-xl shadow-sm border border-sky-100 p-4 sticky top-24 max-h-[calc(100vh-110px)] overflow-y-auto sidebar-scrollable pr-2">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-pink-500 flex items-center gap-2">
                    <Filter size={18} />
                    Filters
                  </h2>
                  <button 
                    onClick={() => {
                      setSelectedCategory("");
                      setMinPriceFilter(PRICE_FILTER_MIN);
                      setMaxPriceFilter(PRICE_FILTER_MAX);
                      setSortBy("custom");
                      navigate("/shop");
                    }}
                    className="text-xs font-medium text-sky-600 hover:text-pink-600"
                  >
                    Reset
                  </button>
                </div>

                <FilterSection title="Category">
                  {categories.map((cat) => {
                    const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase() || 
                      ((cat.toLowerCase() === 'budget friendly' || cat.toLowerCase() === 'budget-friendly') && isBudgetFriendlyCategory);
                    return (
                      <button
                        key={cat}
                        onClick={() => {
                          if (cat.toLowerCase() === 'budget friendly' || cat.toLowerCase() === 'budget-friendly') {
                            navigate('/shop/budget-friendly');
                          } else {
                            setSelectedCategory(cat);
                          }
                        }}
                        className={`w-full text-left px-3 py-1.5 rounded-md transition-colors text-xs hover:bg-gray-100 flex items-center justify-between ${
                          isSelected ? "bg-gradient-to-r from-sky-400 to-pink-500 text-white font-medium" : "text-gray-600"
                        }`}
                      >
                        <span>{cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                        {(cat.toLowerCase() === 'budget friendly' || cat.toLowerCase() === 'budget-friendly') && (
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${isSelected ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                            ≤ ₹1k
                          </span>
                        )}
                      </button>
                    );
                  })}
                </FilterSection>

                <PriceRangeFilterCard
                  isOpen={isDesktopPriceOpen}
                  onToggle={() => setIsDesktopPriceOpen((prev) => !prev)}
                  minValue={minPriceFilter}
                  maxValue={maxPriceFilter}
                  onMinChange={setMinPriceFilter}
                  onMaxChange={setMaxPriceFilter}
                />

                <FilterSection title="Delivery">
                  {[
                    { label: 'All Delivery Options', value: '' },
                    { label: 'Same Day Delivery ⚡', value: 'same-day' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setDeliveryOption(option.value)}
                      className={`w-full text-left px-3 py-1 rounded-md transition-colors text-xs hover:bg-gray-100 ${
                        deliveryOption === option.value ? "bg-gradient-to-r from-sky-400 to-pink-500 text-white font-medium" : "text-gray-600"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </FilterSection>

                <FilterSection title="Flower Type">
                  <div className="space-y-1">
                    {FLOWER_FILTER_OPTIONS.map((flower) => (
                      <button
                        key={flower.value}
                        onClick={() => setFlowerTypeFilter(flowerTypeFilter === flower.value ? "" : flower.value)}
                        className={`w-full text-left px-3 py-1 rounded-md transition-colors text-xs hover:bg-gray-100 flex items-center justify-between ${
                          flowerTypeFilter === flower.value ? "bg-gradient-to-r from-sky-400 to-pink-500 text-white font-medium" : "text-gray-600"
                        }`}
                      >
                        <span>{flower.label}</span>
                        {flowerTypeFilter === flower.value && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                </FilterSection>

                <FilterSection title="Occasion">
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {OCCASION_FILTER_OPTIONS.map((occ) => (
                      <button
                        key={occ.value}
                        onClick={() => setOccasionFilter(occasionFilter === occ.value ? "" : occ.value)}
                        className={`w-full text-left px-3 py-1 rounded-md transition-colors text-xs hover:bg-gray-100 flex items-center justify-between ${
                          occasionFilter === occ.value ? "bg-gradient-to-r from-sky-400 to-pink-500 text-white font-medium" : "text-gray-600"
                        }`}
                      >
                        <span>{occ.label}</span>
                        {occasionFilter === occ.value && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                </FilterSection>

                <FilterSection title="Color">
                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    {COLOR_FILTER_OPTIONS.map((c) => (
                      <button
                        key={c.value}
                        onClick={() => setColorFilter(colorFilter === c.value ? "" : c.value)}
                        className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all border ${
                          colorFilter === c.value
                            ? "border-pink-500 bg-pink-50 text-pink-700 shadow-xs"
                            : "border-gray-200 hover:border-gray-300 text-gray-700"
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${c.dot}`} />
                        <span className="truncate">{c.label.replace('All Colors', 'All')}</span>
                      </button>
                    ))}
                  </div>
                </FilterSection>

                <FilterSection title="Availability & Features">
                  <div className="space-y-2 pt-1">
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer hover:text-primary">
                      <input
                        type="checkbox"
                        checked={inStockOnly}
                        onChange={(e) => setInStockOnly(e.target.checked)}
                        className="rounded text-primary focus:ring-primary h-4 w-4"
                      />
                      <span>In Stock Only</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer hover:text-primary">
                      <input
                        type="checkbox"
                        checked={bestsellerOnly}
                        onChange={(e) => setBestsellerOnly(e.target.checked)}
                        className="rounded text-primary focus:ring-primary h-4 w-4"
                      />
                      <span>⭐ Best Sellers</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer hover:text-primary">
                      <input
                        type="checkbox"
                        checked={newArrivalOnly}
                        onChange={(e) => setNewArrivalOnly(e.target.checked)}
                        className="rounded text-primary focus:ring-primary h-4 w-4"
                      />
                      <span>🆕 New Arrivals</span>
                    </label>
                  </div>
                </FilterSection>

                <FilterSection title="Sort By">
                  {["custom", "newest", "price-asc", "price-desc"].map((sortOption) => (
                    <button
                      key={sortOption}
                      onClick={() => setSortBy(sortOption)}
                      className={`w-full text-left px-3 py-1 rounded-md transition-colors text-xs hover:bg-gray-100 ${
                        sortBy === sortOption ? "bg-gradient-to-r from-sky-400 to-pink-500 text-white font-medium" : "text-gray-600"
                      }`}
                    >
                      {sortOption === "custom" ? "Recommended" : sortOption.replace("-", " ").replace(/\b\w/g, l => l.toUpperCase())}
                    </button>
                  ))}
                </FilterSection>
              </div>
            </div>

            {/* Products Grid & Active Filter Pills Bar */}
            <div className="min-w-0">
              {/* Active Filter Chips & View Mode Controls */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 bg-white/70 backdrop-blur-sm p-3.5 rounded-2xl border border-sky-100/80 shadow-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mr-1">
                    {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'} Found
                  </span>
                  {hasActiveFilters && (
                    <>
                      {selectedCategory && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200">
                          Cat: {selectedCategory}
                          <button onClick={() => setSelectedCategory("")} className="hover:text-red-500"><X size={12} /></button>
                        </span>
                      )}
                      {flowerTypeFilter && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-pink-50 text-pink-700 border border-pink-200">
                          Flower: {flowerTypeFilter}
                          <button onClick={() => setFlowerTypeFilter("")} className="hover:text-red-500"><X size={12} /></button>
                        </span>
                      )}
                      {occasionFilter && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
                          Occasion: {occasionFilter}
                          <button onClick={() => setOccasionFilter("")} className="hover:text-red-500"><X size={12} /></button>
                        </span>
                      )}
                      {colorFilter && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                          Color: {colorFilter}
                          <button onClick={() => setColorFilter("")} className="hover:text-red-500"><X size={12} /></button>
                        </span>
                      )}
                      {(minPriceFilter > PRICE_FILTER_MIN || maxPriceFilter < PRICE_FILTER_MAX) && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          ₹{minPriceFilter} - ₹{maxPriceFilter}
                          <button onClick={() => { setMinPriceFilter(PRICE_FILTER_MIN); setMaxPriceFilter(PRICE_FILTER_MAX); }} className="hover:text-red-500"><X size={12} /></button>
                        </span>
                      )}
                      {deliveryOption === "same-day" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                          ⚡ Same Day
                          <button onClick={() => setDeliveryOption("")} className="hover:text-red-500"><X size={12} /></button>
                        </span>
                      )}
                      {inStockOnly && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                          In Stock
                          <button onClick={() => setInStockOnly(false)} className="hover:text-red-500"><X size={12} /></button>
                        </span>
                      )}
                      {bestsellerOnly && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-orange-50 text-orange-700 border border-orange-200">
                          ⭐ Bestseller
                          <button onClick={() => setBestsellerOnly(false)} className="hover:text-red-500"><X size={12} /></button>
                        </span>
                      )}
                      {newArrivalOnly && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                          🆕 New
                          <button onClick={() => setNewArrivalOnly(false)} className="hover:text-red-500"><X size={12} /></button>
                        </span>
                      )}
                      <button
                        onClick={handleResetAllFilters}
                        className="text-xs text-red-600 hover:text-red-700 font-semibold hover:underline ml-1"
                      >
                        Clear All
                      </button>
                    </>
                  )}
                </div>

                {/* View mode toggle */}
                <div className="flex items-center gap-1.5 ml-auto">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={cn("p-1.5 rounded-lg transition-colors", viewMode === "grid" ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-100")}
                    aria-label="Grid view"
                  >
                    <Grid3X3 size={16} />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={cn("p-1.5 rounded-lg transition-colors", viewMode === "list" ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-100")}
                    aria-label="List view"
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-4 3xl:grid-cols-5 gap-2.5 sm:gap-3.5 lg:gap-4">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="bg-white p-3 sm:p-4 rounded-2xl border border-[#EDE5DD] animate-pulse">
                      <div className="w-full aspect-[4/5] bg-[#EFE9E2] rounded-xl"></div>
                      <div className="mt-3 h-4 bg-[#EFE9E2] rounded w-3/4"></div>
                      <div className="mt-2 h-3 bg-[#F4EFE9] rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                isBudgetFriendlyCategory ? (
                  <div className="text-center py-16 px-4 bg-white/70 backdrop-blur-md rounded-3xl border border-bloom-pink-100 shadow-sm max-w-lg mx-auto my-8">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-sky-100 via-pink-100 to-rose-100 flex items-center justify-center mx-auto mb-4 text-2xl shadow-inner">
                      🌸
                    </div>
                    <span className="text-xs uppercase tracking-widest text-primary font-bold px-3 py-1 bg-primary/10 rounded-full">
                      Affordable Gifting
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mt-4 mb-2">
                      More Beautiful Choices Coming Soon
                    </h3>
                    <p className="text-gray-600 text-sm sm:text-base max-w-md mx-auto mb-6 leading-relaxed">
                      We're curating more thoughtful gifts at prices you'll love.
                    </p>
                    <button
                      onClick={() => navigate('/shop')}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-sky-400 via-pink-500 to-rose-500 text-white text-sm font-semibold hover:shadow-md transition-all active:scale-95"
                    >
                      Continue Shopping →
                    </button>
                  </div>
                ) : isPlantRoute ? (
                  <div className="text-center py-12 px-6 bg-[#FFFDF9] rounded-3xl border border-emerald-200/80 shadow-xs max-w-2xl mx-auto my-6">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                      <Leaf className="w-7 h-7" />
                    </div>
                    <span className="text-[11px] uppercase tracking-widest text-emerald-800 font-bold px-3 py-1 bg-emerald-50 border border-emerald-200/70 rounded-full">
                      SBF Plants Nursery • Hyderabad
                    </span>
                    <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 mt-4 mb-2">
                      Fresh Nursery Batch Being Styled for Online Ordering
                    </h2>
                    <p className="text-slate-600 text-sm sm:text-base max-w-lg mx-auto mb-6 leading-relaxed">
                      Our curated indoor plants, jade plants, money plants, aglaonema duos, peace lilies, and designer planters are available via direct studio booking while our online batch updates.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <a
                        href="tel:+919949683222"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
                      >
                        Order Plants via Studio (+91 99496 83222)
                      </a>
                      <Link
                        to="/combos"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-stone-200 hover:border-emerald-300 text-slate-800 text-sm font-semibold transition-colors"
                      >
                        Explore Gift Combos
                      </Link>
                      <Link
                        to="/bouquets"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-stone-200 hover:border-rose-300 text-slate-800 text-sm font-semibold transition-colors"
                      >
                        Explore Fresh Bouquets
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <ShoppingBag size={48} className="mx-auto text-gray-400 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-800">No products found</h3>
                    <p className="text-gray-500 mt-2">Try adjusting your filters or search query.</p>
                  </div>
                )
              ) : (
                <ProductGrid 
                  products={filteredProducts} 
                  loading={isLoading}
                  className={
                    viewMode === "list"
                      ? "!grid-cols-1 gap-4"
                      : ""
                  }
                  shopView={true}
                />
              )}
            </div>
          </div>

          {/* Bottom Page Intro & Category Editorial SEO Guide */}
          {!searchQuery && (
            !selectedCategory ? (
              <section className="mt-16 bg-white/95 backdrop-blur-sm rounded-3xl border border-rose-100/90 p-6 sm:p-10 shadow-xs text-center">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-3">
                  Shop Flowers, Bouquets, Cakes &amp; Gifts Online
                </h1>
                <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
                  Explore handcrafted flower bouquets, artisanal cakes, indoor plants, gourmet chocolates, and curated gift combos for every celebration.
                </p>
              </section>
            ) : isBudgetFriendlyCategory ? (
              <section className="mt-16 relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-50/70 via-sky-50/50 to-emerald-50/60 border border-bloom-pink-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.03)] px-6 py-10 sm:py-12 text-center">
                <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-pink-200/30 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-40 h-40 bg-sky-200/30 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 max-w-3xl mx-auto">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-bloom-pink-200/70 shadow-xs mb-4">
                    <Sparkles className="w-3.5 h-3.5 text-pink-500" />
                    <span className="text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-gray-700">
                      Affordable • Elegant • Thoughtfully Designed
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight mb-3">
                    Budget Friendly
                  </h1>

                  <p className="text-sm sm:text-base lg:text-lg text-gray-600 leading-relaxed font-normal max-w-xl mx-auto">
                    Beautiful flowers, thoughtful gifts, effortless expressions — all under ₹1,000.
                  </p>

                  <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground/70 font-serif italic">
                    <span>Spring Blossoms Florist</span>
                    <span>•</span>
                    <span>A Reason To Express</span>
                  </div>
                </div>
              </section>
            ) : isPlantRoute && plantSeoConfig ? (
              <PlantsSeoGuide config={plantSeoConfig} renderH1={true} />
            ) : (
              <section className="mt-16 bg-white/95 backdrop-blur-sm rounded-3xl border border-rose-100/90 p-6 sm:p-10 shadow-xs space-y-8">
                <div className={cn("text-center", targetSeo?.h2s && targetSeo.h2s.length > 0 && "border-b border-rose-100 pb-6")}>
                  <h1 className="text-3xl md:text-4xl font-black text-gray-800 mb-3">
                    {targetSeo?.h1 || `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Collection`}
                  </h1>
                  <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
                    {targetSeo?.description || `Discover our beautiful selection of ${selectedCategory.toLowerCase()} carefully curated for your special moments`}
                  </p>
                </div>

                {targetSeo?.h2s && targetSeo.h2s.length > 0 && (
                  <>
                    <div className="border-b border-rose-100 pb-5">
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif">
                        {targetSeo.h2s[0].title}
                      </h2>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {targetSeo.h2s[0].body}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                      {targetSeo.h2s.slice(1).map((h2Item, i) => (
                        <div key={i} className="space-y-2">
                          <h2 className="text-base font-bold text-slate-900">
                            {h2Item.title}
                          </h2>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {h2Item.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </section>
            )
          )}

          {/* Fallback SEO Guide if searchQuery is active on a target category */}
          {searchQuery && targetSeo?.h2s && targetSeo.h2s.length > 0 && (
            <section className="mt-16 bg-white/95 backdrop-blur-sm rounded-3xl border border-rose-100/90 p-6 sm:p-10 shadow-xs space-y-8">
              <div className="border-b border-rose-100 pb-5">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif">
                  {targetSeo.h2s[0].title}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {targetSeo.h2s[0].body}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                {targetSeo.h2s.slice(1).map((h2Item, i) => (
                  <div key={i} className="space-y-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {h2Item.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {h2Item.body}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Contextual Related Collections, Floral Guides & Hyderabad Delivery */}
          {!isPlantRoute && (
            <RelatedLinksStrip
              className="mt-10"
              categories={[
                { label: 'Buy Flowers Online Hyderabad', href: '/flowers' },
                { label: 'Shop Flower Bouquets Online', href: '/shop/flowers' },
                { label: 'Fresh Flower Bouquets', href: '/bouquets' },
                { label: 'Rose Bouquets', href: '/roses' },
                { label: 'Exotic Orchids', href: '/orchids' },
                { label: 'Lily Bouquets', href: '/lilies' },
                { label: 'Sunflowers', href: '/sunflowers' },
                { label: 'Carnations', href: '/carnation' },
                { label: 'Gift Hampers Hyderabad', href: '/gift-hampers' },
                { label: 'Flower & Gift Baskets', href: '/baskets' },
                { label: 'Chocolate Baskets', href: '/chocolate-baskets' },
                { label: 'Premium Chocolates', href: '/premium-chocolates' },
                { label: 'Flowers for All Occasions', href: '/occasions' },
                { label: 'Celebration Cakes', href: '/cakes' },
                { label: 'Flower & Cake Combos', href: '/combos' },
                { label: 'Combo Packs', href: '/combo-packs' },
                { label: 'Anniversary Gifts', href: '/anniversary-gifts' },
                { label: 'Love Arrangements', href: '/love-arrangements' },
                { label: 'Kids Birthday Gifts', href: '/kids-birthday' },
                { label: 'Party Arrangements', href: '/party-arrangements' },
                { label: "Valentine's Gift Shop", href: '/valentine-shop' },
                { label: 'Buy Plants Online', href: '/plants' },
              ]}
              guides={[
                { label: 'Meaning of Different Rose Colors: Complete Guide', href: '/blog/meaning-of-different-rose-colors-complete-guide' },
                { label: 'How to Keep Cut Flowers Fresh Longer: 7 Florist Secrets', href: '/blog/how-to-keep-cut-flowers-fresh-at-home' },
                { label: 'Best Flowers for Birthday & Anniversary Gifting', href: '/blog/best-flowers-for-birthday-and-anniversary-gifting' },
                { label: 'Same-Day & Midnight Flower Delivery Guide in Hyderabad', href: '/blog/best-flower-delivery-guide-hyderabad-secunderabad' },
              ]}
            />
          )}

          {/* Category Contextual FAQs (hidden on plant routes where dedicated Plant FAQs are rendered) */}
          {!isPlantRoute && (
            <ContextualFaq
              location="category"
              title="Bouquet & Floral FAQs"
              subtitle="Helpful questions about flower selection, freshness, vase care, and same-day delivery."
              limit={4}
              className="mt-8"
            />
          )}
        </div>
      </div>

      {/* Contact Modal */}
      <ContactModal 
        isOpen={showContactModal}
        onClose={closeContactModal}
        productTitle={contactModalProduct}
      />
    </div>
  );
};

export default ShopPage; 