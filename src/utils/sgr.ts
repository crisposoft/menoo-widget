import type { CartItem } from "../types";

export const SGR_DEPOSIT_PER_UNIT = 0.5;

export const isSgrAvailable = (currency?: string) => currency === "RON";

export const sgrDeposit = (units?: number) =>
  (units ?? 0) * SGR_DEPOSIT_PER_UNIT;

export const cartItemSgrUnits = ({ item, options }: CartItem) =>
  (options ?? []).reduce((units, selection) => {
    const option = item.options?.find((o) => o._id === selection.option);
    return (
      units +
      selection.choices.reduce(
        (sum, choiceId) =>
          sum + (option?.values.find((c) => c._id === choiceId)?.sgrUnits ?? 0),
        0,
      )
    );
  }, item.sgrUnits ?? 0);

export const cartDeposit = (items: Array<CartItem>) =>
  items.reduce(
    (total, cartItem) =>
      total + sgrDeposit(cartItemSgrUnits(cartItem)) * cartItem.quantity,
    0,
  );
