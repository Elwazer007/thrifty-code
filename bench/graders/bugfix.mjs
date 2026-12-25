import test from "node:test"; import assert from "node:assert/strict";
const { parseCsvLine: p } = await import(process.env.RUN_DIR + "/src/csv.js");
test("comma", () => assert.deepEqual(p('a,"b,c",d'), ["a", "b,c", "d"]));
test("escaped quote", () => assert.deepEqual(p('"say ""hi""",x'), ['say "hi"', "x"]));
test("empties", () => assert.deepEqual(p('a,,"",'), ["a", "", "", ""]));
test("only escaped quote", () => assert.deepEqual(p('""""'), ['"']));
test("plain", () => assert.deepEqual(p("a,b"), ["a", "b"]));
