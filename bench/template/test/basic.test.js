import test from "node:test";
import assert from "node:assert/strict";
import { parseCsvLine } from "../src/csv.js";
import { total } from "../src/cart.js";
import { createUser } from "../src/users.js";
import { createOrder } from "../src/orders.js";

test("csv: plain fields", () => assert.deepEqual(parseCsvLine("a,b,c"), ["a", "b", "c"]));
test("cart: adds shipping", () => assert.equal(total([{ price: 1000, qty: 2 }]), 2500));
test("users: normalises", () => assert.deepEqual(createUser({ name: " Al ", email: "A@X.io" }), { name: "Al", email: "a@x.io" }));
test("orders: needs items", () => assert.throws(() => createOrder({ customer: "Al", email: "a@x.io", items: [] }), TypeError));
