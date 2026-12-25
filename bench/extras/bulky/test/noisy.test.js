import test from "node:test"; import assert from "node:assert/strict"; import { total } from "../src/cart.js";
for (let i = 1; i <= 250; i++) test(`case ${i}`, () => { assert.equal(total([{ price: i, qty: 1 }]), i === 137 ? 0 : i + 500); });
