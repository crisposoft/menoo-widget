import type {
  FeeOrderType,
  FeeType,
  MenuItem,
  OptionSelection,
  RestaurantFee,
} from "../types";

export interface FeeLine {
  type: FeeType;
  name: string;
  price: number;
}

const isProductFee = (fee: RestaurantFee) => fee.type === "sgr";

export const deliveryFeeOf = (
  catalog: RestaurantFee[] = [],
  orderType: FeeOrderType = "delivery"
) =>
  catalog.find(
    (fee) => fee.type === "delivery" && fee.orderTypes.includes(orderType)
  );

export const cartDeliveryFee = (
  catalog: RestaurantFee[] | undefined,
  orderType: FeeOrderType,
  subtotal: number
) => {
  const fee = deliveryFeeOf(catalog, orderType);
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
  orderType: FeeOrderType,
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
    if (!fee || !isProductFee(fee) || !fee.orderTypes.includes(orderType)) {
      return [];
    }
    const { type, name, price } = fee;
    return [{ type, name, price: price * quantity * count }];
  });

  return sumFees(lines);
};
