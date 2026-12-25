import { text, mail } from "./validate.js";
export function createOrder({ customer, email, items }) {
  const c = text(customer, "customer"), e = mail(email);
  if (!Array.isArray(items) || items.length === 0) throw new TypeError("items are required");
  return { customer: c, email: e, items: [...items] };
}
