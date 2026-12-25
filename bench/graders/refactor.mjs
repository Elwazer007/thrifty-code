import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const d = process.env.RUN_DIR + "/src/";
const { createUser } = await import(d + "users.js"); const { createOrder } = await import(d + "orders.js");
const src = (f) => readFileSync(d + f, "utf8");
test("shared file used", () => { assert.ok(src("validate.js").length > 0); for (const f of ["users.js", "orders.js"]) { assert.match(src(f), /validate\.js/); assert.doesNotMatch(src(f), /\[\^@/); } });
test("messages", () => {
  const e = (message) => ({ name: "TypeError", message });
  assert.throws(() => createUser({ name: " ", email: "a@b" }), e("name is required"));
  assert.throws(() => createOrder({ customer: 1, email: "a@b", items: [1] }), e("customer is required"));
  assert.throws(() => createUser({ name: "a", email: "x" }), e("email is invalid"));
  assert.throws(() => createOrder({ customer: "a", email: "x", items: [] }), e("email is invalid"));
  assert.throws(() => createOrder({ customer: "a", email: "a@b", items: [] }), e("items are required"));
});
test("results", () => assert.deepEqual(createOrder({ customer: " a ", email: "A@B", items: [1] }), { customer: "a", email: "a@b", items: [1] }));
