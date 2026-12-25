export function createOrder({ customer, email, items }) {
  if (typeof customer !== "string" || customer.trim() === "") throw new TypeError("customer is required");
  if (typeof email !== "string" || !/^[^@\s]+@[^@\s]+$/.test(email)) throw new TypeError("email is invalid");
  if (!Array.isArray(items) || items.length === 0) throw new TypeError("items are required");
  return { customer: customer.trim(), email: email.toLowerCase(), items: [...items] };
}
