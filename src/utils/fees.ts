import type {
  FeeType,
  MenuItem,
  OptionSelection,
  RestaurantFee,
} from "../types";
import type { DiscountOrderType } from "./discounts";

export interface FeeLine {
  type: FeeType;
  name: string;
  price: number;
}

export const cartDeliveryFee = (
  catalog: RestaurantFee[] = [],
  orderType: DiscountOrderType,
  subtotal: number
) => {
  const fee = catalog.find(
    (entry) => entry.type === "delivery" && entry.orderTypes.includes(orderType)
  );
  return fee && subtotal < (fee.waiveFrom ?? Infinity) ? fee.price : 0;
};

export const sumFees = (fees: FeeLine[]): FeeLine[] => {
  const totals = new Map<FeeType, FeeLine>();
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
  catalog: RestaurantFee[] = [],
  orderType: DiscountOrderType,
  item: Pick<MenuItem, "fees" | "options">,
  selected: OptionSelection[] = [],
  count = 1
): FeeLine[] => {
  const references = [
    ...(item.fees ?? []),
    ...selected.flatMap(({ option, choices }) => {
      const values = item.options?.find((o) => o._id === option)?.values ?? [];
      return choices.flatMap(
        (choiceId) => values.find((c) => c._id === choiceId)?.fees ?? []
      );
    }),
  ];

  const lines = references.flatMap(({ fee: feeId, quantity }) => {
    const fee = catalog.find((entry) => entry._id === feeId);
    if (!fee || !fee.orderTypes.includes(orderType)) {
      return [];
    }
    const { type, name, price } = fee;
    return [{ type, name, price: price * quantity * count }];
  });

  return sumFees(lines);
};
