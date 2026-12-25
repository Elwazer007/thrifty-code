export function createUser({ name, email }) {
  if (typeof name !== "string" || name.trim() === "") throw new TypeError("name is required");
  if (typeof email !== "string" || !/^[^@\s]+@[^@\s]+$/.test(email)) throw new TypeError("email is invalid");
  return { name: name.trim(), email: email.toLowerCase() };
}
