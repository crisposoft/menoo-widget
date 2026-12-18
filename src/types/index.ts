import type { ItemDiscountPricing, PublicDiscount } from "../utils/discounts";

// Core data types
export interface Restaurant {
  _id: string;
  slug?: string;
  name: string;
  address?: {
    city?: string;
  };
  delivery: DeliveryConfig;
  fees: RestaurantFee[];
  schedule?: Schedule;
  status?: "open" | "closed";
}

export interface DeliveryConfig {
  types: Array<"delivery" | "pickup">;
  supportedPayments: Array<"COD" | "online">;
  schedule?: Schedule;
}

export type FeeType =
  | "delivery"
  | "longDistance"
  | "packaging"
  | "card"
  | "sgr";
export type FeeOrderType = "delivery" | "pickup" | "table";

export interface RestaurantFee {
  _id: string;
  type: FeeType;
  name: string;
  price: number;
  orderTypes: FeeOrderType[];
  waiveFrom?: number;
  fromDistance?: number;
  paymentMethods?: Array<"online" | "COD" | "POD" | "pos">;
}

export interface FeeReference {
  fee: string;
  quantity: number;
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
  available?: boolean;
  // Promotional pricing embedded by the public API (automatic discounts only).
  discount?: ItemDiscountPricing;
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
