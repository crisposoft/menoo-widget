import { CartItem, DeliveryZone, ItemSurcharge, MenuItem, OptionSelection, ProductFeeRule, ProductFeeType } from '../types';
import { DiscountOrderType } from './discounts';
export interface FeeLine {
    type: ProductFeeType;
    price: number;
}
export declare const cartDeliveryFee: (zone: DeliveryZone | undefined, orderType: DiscountOrderType, subtotal: number) => number;
export declare const productFees: (rules: ProductFeeRule[] | undefined, orderType: DiscountOrderType, item: Pick<MenuItem, "fees" | "options">, selected?: OptionSelection[], count?: number) => FeeLine[];
export declare const cartProductFees: (rules: ProductFeeRule[] | undefined, orderType: DiscountOrderType, items: CartItem[]) => FeeLine[];
export declare const itemSurcharges: (item: Pick<MenuItem, "surcharges">, orderType: DiscountOrderType) => ItemSurcharge[];
