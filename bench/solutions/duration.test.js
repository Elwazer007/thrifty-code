import test from "node:test"; import assert from "node:assert/strict"; import { parseDuration as p } from "../src/duration.js";
test("valid", () => { assert.equal(p("1h30m"), 5400); assert.equal(p("2h"), 7200); assert.equal(p("5s"), 5); assert.equal(p("1h1m1s"), 3661); });
test("invalid", () => { for (const t of ["", "5", "1m1h", "1h ", " 1h", "x1h", "1hx", "-1h"]) assert.throws(() => p(t), RangeError); });
