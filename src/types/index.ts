import type {
  DiscountOrderType,
  ItemDiscountPricing,
  PublicDiscount,
} from "../utils/discounts";

// Core data types
export interface Restaurant {
  _id: string;
  slug?: string;
  name: string;
  address?: {
    city?: string;
  };
  delivery: DeliveryConfig;
  derivedData?: { deliveryZone?: DeliveryZone };
  productFees?: ProductFeeRule[];
  schedule?: Schedule;
  status?: "open" | "closed";
}

export interface DeliveryZone {
  upTo: number;
  price: number;
  freeFrom?: number;
  minOrder?: number;
}

export interface DeliveryConfig {
  types: Array<"delivery" | "pickup">;
  supportedPayments: Array<"COD" | "online">;
  schedule?: Schedule;
}

export type ProductFeeType = "sgr";

export interface ProductFeeRule {
  type: ProductFeeType;
  price: number;
  orderTypes: DiscountOrderType[];
}

export interface FeeReference {
  type: ProductFeeType;
  quantity: number;
}

export interface ItemSurcharge {
  _id: string;
  name: string;
  charge: {
    kind: "fixed" | "percentage";
    amount?: number;
    percentage?: number;
  };
  orderTypes: DiscountOrderType[];
}

export interface Schedule {
  monday?: TimeSlot[];
  tuesday?: TimeSlot[];
  wednesday?: TimeSlot[];
  thursday?: TimeSlot[];
  friday?: TimeSlot[];
  saturday?: TimeSlot[];
  sunday?: TimeSlot[];
}

export interface TimeSlot {
  open: string;
  close: string;
}

export interface MenuData {
  _id: string;
  name: string;
  categories: Category[];
}

export interface Category {
  _id: string;
  name: string;
  items: MenuItem[];
  order?: number;
}

export interface MenuItem {
  _id: string;
  name: string;
  description?: string;
  price: number;
  images?: Array<{ url: string; thumbnailUrl: string }>;
  options?: ItemOption[];
  fees?: FeeReference[];
  category: string;
  availableDelivery?: boolean;
  // Promotional pricing embedded by the public API (automatic discounts only).
  discount?: ItemDiscountPricing;
  surcharges?: ItemSurcharge[];
}

export interface ItemOption {
  _id: string;
  title: string;
  type: "single" | "multiple";
  required: boolean;
  values: OptionChoice[];
}

export interface OptionChoice {
  _id: string;
  name: string;
  price: number;
  fees?: FeeReference[];
}

export interface OptionSelection {
  option: string;
  choices: string[];
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
  options?: OptionSelection[];
  note?: string;
  price: number;
}

export interface Cart {
  items: CartItem[];
  totalPrice: number;
  totalCount: number;
}

export interface Metadata {
  currency: string;
  language: string;
  showPrices: boolean;
  useDelivery: boolean;
}

// Widget configuration
export interface WidgetConfig {
  restaurantId: string;
  container?: string | HTMLElement;
  language?: "ro" | "en" | "ru";
  stickyOffset?: number; // Offset from top for sticky elements in pixels (default: 0)
  webappUrl?: string; // Override the webapp URL (for dev/testing, e.g., "http://localhost:8080")
  apiUrl?: string; // Override the API URL (for dev/testing, e.g., "http://localhost:3000")
}

// API Response types
export interface RestaurantResponse {
  data: Restaurant;
  menus: MenuData[];
  metadata: Metadata;
  isPremium: boolean;
  // Restaurant-level automatic discounts returned by the public API.
  discounts?: PublicDiscount[];
}

// Event types
export interface WidgetEvents {
  "menoo:ready": { restaurantId: string };
  "menoo:cart-changed": { cart: Cart };
  "menoo:item-added": { item: CartItem };
  "menoo:item-removed": { item: CartItem };
  "menoo:checkout-started": { cart: Cart };
  "menoo:error": { error: Error; context: string };
  "menoo:mode-changed": { mode: "delivery" | "pickup" };
  "menoo:language-changed": { language: "ro" | "en" | "ru" };
}

// State types
export interface WidgetState {
  restaurant: Restaurant | null;
  menus: MenuData[];
  metadata: Metadata | null;
  cart: Cart;
  mode: "delivery" | "pickup";
  language: "ro" | "en" | "ru";
}
