// src/lib/constants.ts

export const APP_NAME = "Bliss Wear";

export const APP_TAGLINE =
  "Hair, Wigs, Shoes, Bags, Makeup & Beauty Store in Lagos | Pay Before Delivery";

// Public phone numbers from your live Jumia-style setup
export const CALL_TO_ORDER_NUMBERS = [
  "8119825334",
  "9131282536",
] as const;

// WhatsApp customer care (no +234, wa.me needs country code)
export const WHATSAPP_PRIMARY = "2348119825334";
export const WHATSAPP_SECONDARY = "2349131282536";

// Delivery
export const DEFAULT_DELIVERY_FEE = 5000;

// Loyalty
export const LOYALTY_POINTS_PER_NAIRA = 0.01; // 1 point per ₦100 spent

// Category display order (slugs match DB categories)
export const CATEGORY_SLUGS = [
  "hair",
  "underwear",
  "shoes",
  "bags",
  "eyelashes",
  "makeup",
  "nails",
  "skincare",
  "perfume",
  "hair-care-tools",
  "accessories",
] as const;

// Subcategory chips per category (used on category page filter chips)
export const SUBCATEGORY_MAP: Record<string, string[]> = {
  hair: [
    "Wigs",
    "Bundles",
    "Frontals",
    "Closures",
    "Braided Wigs",
    "Ponytails",
  ],
  underwear: [
    "Bras",
    "Panties",
    "Sets",
    "Shapewear",
    "Sleepwear",
  ],
  shoes: ["Heels", "Flats", "Sneakers", "Sandals", "Slippers"],
  bags: ["Handbags", "Clutches", "Tote", "Backpack", "Crossbody"],
  eyelashes: ["Mink", "3D", "25mm", "Natural"],
  makeup: ["Foundation", "Lipstick", "Eyeshadow", "Brushes"],
  nails: ["Polish", "Press-on", "Tips"],
  skincare: ["Serum", "Moisturizer", "Face Mask"],
  perfume: ["Luxury", "Body Mist"],
  "hair-care-tools": [
    "Shampoo",
    "Conditioner",
    "Oil",
    "Straightener",
    "Dryer",
  ],
  accessories: [
    "Jewellery",
    "Clips",
    "Bonnet",
    "Wig Cap",
    "Earrings",
  ],
};

// Pagination
export const DEFAULT_PAGE_SIZE = 20;

// Stock thresholds (also stored per variant; used as fallback UI)
export const DEFAULT_LOW_STOCK_ALERT = 5;

// Secret vault path — only used by server/middleware; never rendered in UI
export const ADMIN_SECRET_PATH =
  process.env.ADMIN_SECRET_PATH || "/x7-k9m2-qz84-vault";

// Guest cookie name
export const GUEST_COOKIE_NAME = "luxe_guest_id";

// Cart storage key
export const CART_STORAGE_KEY = "luxe_her_cart";