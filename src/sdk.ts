import { apiClient } from "./core/api-client";
import { i18n } from "./services/i18n";
import {
  pinia,
  useDiscountsStore,
  useMenusStore,
  useMetadataStore,
  useOrderStore,
  useRestaurantStore,
} from "./stores";
import type { Cart, WidgetConfig } from "./types";
import { transformCartForApi, type ApiOrderItem } from "./utils/cart";
import { cartDeliveryFee, cartProductFees } from "./utils/fees";

// Import and register components
import { registerComponents } from "./components";

// Ensure components are registered
registerComponents();

export class MenooSDK {
  private config: WidgetConfig | null = null;
  private container: HTMLElement | null = null;
  private initialized = false;

  /**
   * Initialize the Menoo Widget
   */
  async init(config: WidgetConfig): Promise<void> {
    if (this.initialized) {
      console.warn("Menoo Widget is already initialized");
      return;
    }

    this.config = config;

    // Override API URL if provided
    if (config.apiUrl) {
      apiClient.setBaseUrl(config.apiUrl);
    }

    // Resolve container
    if (typeof config.container === "string") {
      this.container = document.querySelector(config.container);
    } else if (config.container instanceof HTMLElement) {
      this.container = config.container;
    } else {
      this.container = document.getElementById("menoo-widget");
    }

    if (!this.container) {
      throw new Error("Container element not found");
    }

    // Set language
    const language = config.language || "ro";
    await i18n.setLanguage(language);

    // Initialize metadata store
    const metadataStore = useMetadataStore(pinia);
    metadataStore.setLanguage(language);

    // Load restaurant data
    try {
      const data = await apiClient.fetchRestaurant(
        config.restaurantId,
        language,
        true,
      );

      // Initialize stores
      const restaurantStore = useRestaurantStore(pinia);
      const menusStore = useMenusStore(pinia);
      const metadataStore = useMetadataStore(pinia);
      const orderStore = useOrderStore(pinia);
      const discountsStore = useDiscountsStore(pinia);

      restaurantStore.updateRestaurant(data.data);
      menusStore.updateMenus(data.menus);
      metadataStore.updateMetadata(data.metadata);
      discountsStore.setDiscounts(data.discounts ?? []);
      orderStore.initCart(config.restaurantId);
      orderStore.syncItemsWithMenu(data.menus);

      // Render layout
      this.renderFullLayout();

      // Setup event listeners
      this.setupEventListeners();

      this.initialized = true;

      // Emit ready event
      window.dispatchEvent(
        new CustomEvent("menoo:ready", {
          detail: { restaurantId: config.restaurantId },
        }),
      );
    } catch (error) {
      console.error("Failed to initialize Menoo Widget:", error);
      // Emit error event
      window.dispatchEvent(
        new CustomEvent("menoo:error", {
          detail: { error, phase: "initialization" },
        }),
      );
      throw error;
    }
  }

  /**
   * Destroy the widget and cleanup
   */
  destroy(): void {
    if (!this.initialized || !this.container) return;

    this.container.innerHTML = "";
    this.initialized = false;
    this.config = null;
  }

  /**
   * Get current cart
   */
  getCart(): Cart {
    const orderStore = useOrderStore(pinia);
    return orderStore.getCart;
  }

  /**
   * Get cart formatted for API submission
   */
  getCartForApi(): { restaurant: string; type: string; items: ApiOrderItem[] } {
    const orderStore = useOrderStore(pinia);
    const restaurantStore = useRestaurantStore(pinia);
    const restaurantId = restaurantStore.data?._id || this.config?.restaurantId;

    return {
      restaurant: restaurantId || "",
      type: orderStore.type,
      items: transformCartForApi(orderStore.getCart.items),
    };
  }

  /**
   * Get item count in cart
   */
  getItemCount(): number {
    const orderStore = useOrderStore(pinia);
    return orderStore.itemCount;
  }

  /**
   * Get total price
   */
  getTotalPrice(): number {
    const orderStore = useOrderStore(pinia);
    const restaurantStore = useRestaurantStore(pinia);
    const cart = orderStore.getCart;
    const deposit = cartProductFees(
      restaurantStore.data?.productFees,
      orderStore.type,
      cart.items
    ).reduce((total, fee) => total + fee.price, 0);

    return (
      cart.totalPrice +
      deposit +
      cartDeliveryFee(
        restaurantStore.data?.derivedData?.deliveryZone,
        orderStore.type,
        cart.totalPrice
      )
    );
  }

  /**
   * Clear cart
   */
  clearCart(): void {
    const orderStore = useOrderStore(pinia);
    orderStore.clearCart();
  }

  /**
   * Open checkout - Redirects to webapp checkout page
   */
  openCheckout(): void {
    const restaurantStore = useRestaurantStore(pinia);
    const restaurantId = restaurantStore.data?._id || this.config?.restaurantId;
    const language = i18n.getLanguage();

    if (!restaurantId) {
      console.error("Cannot open checkout: Restaurant ID not found");
      return;
    }

    // Get cart data in API format (item IDs only for security)
    const cartData = this.getCartForApi();

    // Encode cart to base64
    const encodedCart = btoa(encodeURIComponent(JSON.stringify(cartData)));

    // Determine base URL: use config override, or environment-based default
    const baseUrl = this.config?.webappUrl || "https://menoo.ro";

    // Redirect with cart data in URL
    window.location.href = `${baseUrl}/${language}/embedded/widget/${restaurantId}?cart=${encodedCart}`;
  }

  /**
   * Add event listener
   */
  addEventListener(event: string, callback: EventListener): void {
    window.addEventListener(event, callback);
  }

  /**
   * Remove event listener
   */
  removeEventListener(event: string, callback: EventListener): void {
    window.removeEventListener(event, callback);
  }

  private renderFullLayout(): void {
    if (!this.container) return;

    // Simple render with single widget component
    this.container.innerHTML = `
      <menoo-widget sticky-offset="${
        this.config?.stickyOffset || 0
      }"></menoo-widget>
    `;
  }

  private setupEventListeners(): void {
    if (!this.container) return;

    // Listen for checkout event from widget
    const widget = this.container.querySelector("menoo-widget");
    if (widget) {
      widget.addEventListener("checkout-clicked", () => {
        this.openCheckout();
      });
    }
  }
}

// Export singleton instance
export const menooSDK = new MenooSDK();

// Global API for script tag usage
if (typeof window !== "undefined") {
  (window as any).MenooSDK = menooSDK;
}

export default menooSDK;
