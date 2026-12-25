import test from "node:test"; import assert from "node:assert/strict"; import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
const { withdraw } = await import(process.env.RUN_DIR + "/src/wallet.js");
const wallet = (balance) => { const f = join(mkdtempSync(join(tmpdir(), "abw-")), "w.json"); writeFileSync(f, JSON.stringify({ balance, owner: "al" })); return f; };
test("overlapping withdrawals", async () => {
  const f = wallet(50); const r = await Promise.allSettled(Array.from({ length: 20 }, () => withdraw(f, 10)));
  assert.equal(r.filter((x) => x.status === "fulfilled").length, 5);
  for (const x of r) if (x.status === "rejected") assert.match(x.reason.message, /insufficient funds/);
  assert.deepEqual(JSON.parse(readFileSync(f)), { balance: 0, owner: "al" });
});
test("failure does not block later calls", async () => { const f = wallet(10); await assert.rejects(withdraw(f, 11)); assert.equal(await withdraw(f, 4), 6); });
