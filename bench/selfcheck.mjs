import { cpSync, existsSync, mkdtempSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { grade } from "./grade.mjs";
const h = import.meta.dirname, sol = { bugfix: ["src/csv.js"], feature: ["src/cart.js"], refactor: ["src/validate.js", "src/users.js", "src/orders.js"], tests: ["test/duration.test.js"], question: [], bulky: [], hard: ["src/wallet.js"] };
let bad = 0;
for (const [task, files] of Object.entries(sol)) for (const solved of [false, true]) {
  const d = mkdtempSync(join(tmpdir(), "abchk-")); cpSync(join(h, "template"), d, { recursive: true }); if (existsSync(join(h, "extras", task))) cpSync(join(h, "extras", task), d, { recursive: true });
  if (solved) for (const f of files) cpSync(join(h, "solutions", f.split("/")[1]), join(d, f));
  const g = grade(task, d, solved ? "5500, because > is strict; use >=. case 137: expected 0, actual 637" : "5000"); rmSync(d, { recursive: true });
  if (g.pass !== solved) bad++; console.log(g.pass === solved ? "ok " : "BAD", task, solved ? "solved" : "unsolved", "->", g.pass, g.detail);
}
process.exit(bad ? 1 : 0);
