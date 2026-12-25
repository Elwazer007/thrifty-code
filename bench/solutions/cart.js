export const subtotal = (items) => items.reduce((s, i) => s + i.price * i.qty, 0);
export function total(items, { shipping = 500, freeShippingOver = 5000, coupon } = {}) {
  let sub = subtotal(items);
  if (coupon) {
    const { percent, minSubtotal = 0 } = coupon;
    if (typeof percent !== "number" || !(percent >= 1 && percent <= 100)) throw new RangeError("percent");
    if (sub === 0) return 0;
    if (sub >= minSubtotal) sub -= Math.round((sub * percent) / 100);
  } else if (sub === 0) return 0;
  return sub > freeShippingOver ? sub : sub + shipping;
}
