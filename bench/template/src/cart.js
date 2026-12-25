// All money values are integer cents.
export function subtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function total(items, { shipping = 500, freeShippingOver = 5000 } = {}) {
  const sub = subtotal(items);
  if (sub === 0) return 0;
  return sub > freeShippingOver ? sub : sub + shipping;
}
