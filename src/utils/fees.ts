import type {
  DeliveryZone,
  ItemSurcharge,
  MenuItem,
  OptionSelection,
  ProductFeeRule,
  ProductFeeType,
} from "../types";
import type { DiscountOrderType } from "./discounts";

export interface FeeLine {
  type: ProductFeeType;
  price: number;
}

// the widget does not know the customer's address, so it estimates with the first zone
export const cartDeliveryFee = (
  zones: DeliveryZone[] = [],
  orderType: DiscountOrderType,
  subtotal: number
) => {
  const [zone] = zones;
  return orderType === "delivery" &&
    zone &&
    !(zone.freeFrom && subtotal >= zone.freeFrom)
    ? zone.price
    : 0;
};

export const sumFees = (fees: FeeLine[]): FeeLine[] => {
  const totals = new Map<ProductFeeType, FeeLine>();
  fees.forEach((fee) => {
    const total = totals.get(fee.type);
    totals.set(
      fee.type,
      total ? { ...total, price: total.price + fee.price } : { ...fee }
    );
  });
  return [...totals.values()];
};

export const productFees = (
  rules: ProductFeeRule[] = [],
  orderType: DiscountOrderType,
  item: Pick<MenuItem, "fees" | "options">,
  selected: OptionSelection[] = [],
  count = 1
): FeeLine[] => {
  const quantities = new Map<ProductFeeType, number>();
  [
    ...(item.fees ?? []),
    ...selected.flatMap(({ option, choices }) => {
      const values = item.options?.find((o) => o._id === option)?.values ?? [];
      return choices.flatMap(
        (choiceId) => values.find((c) => c._id === choiceId)?.fees ?? []
      );
    }),
  ].forEach(({ type, quantity }) =>
    quantities.set(type, (quantities.get(type) ?? 0) + quantity)
  );

  return rules
    .filter((rule) => rule.orderTypes.includes(orderType))
    .flatMap((rule) => {
      const quantity = quantities.get(rule.type);
      return quantity
        ? [{ type: rule.type, price: rule.price * quantity * count }]
        : [];
    });
};

export const itemSurcharges = (
  item: Pick<MenuItem, "surcharges">,
  orderType: DiscountOrderType
): ItemSurcharge[] =>
  (item.surcharges ?? []).filter((surcharge) =>
    surcharge.orderTypes.includes(orderType)
  );
