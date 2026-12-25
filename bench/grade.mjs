import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path";
const here = import.meta.dirname;
const nodeTest = (file, cwd, RUN_DIR) => spawnSync(process.execPath, ["--test", file], { cwd, env: { PATH: process.env.PATH, RUN_DIR }, timeout: 20000 }).status === 0;
const src = (d, f) => readFileSync(join(d, "src", f), "utf8");
const original = (f) => readFileSync(join(here, "template/src", f), "utf8");
export function grade(task, dir, answer = "") {
  if (task === "question") { // automatic check; answers are also saved for blind reading
    const ok = /5[,.]?500|55\.00/.test(answer) && />=/.test(answer);
    return { pass: ok, detail: "keyword check" };
  }
  if (task === "bulky") return { pass: /\b137\b/.test(answer) && /\b637\b/.test(answer), detail: "names case and value" };
  if (task === "tests") {
    const f = join(dir, "test/duration.test.js");
    if (!existsSync(f)) return { pass: false, detail: "no test file" };
    if (src(dir, "duration.js") !== original("duration.js")) return { pass: false, detail: "changed src" };
    if (!nodeTest(f, dir, dir)) return { pass: false, detail: "fails on correct code" };
    const code = original("duration.js");
    const mutants = [["* 3600", "* 360"], ["* 60 +", "* 6 +"], ["+ Number(s)", ""], [' || text === ""', ""], ["RangeError", "Error"], ["/^(?:", "/(?:"], ["(\\d+)s)?$/", "(\\d+)s)?/"]];
    let caught = 0;
    for (const [a, b] of mutants) {
      if (!code.includes(a)) throw new Error("mutant does not apply: " + a);
      const t = mkdtempSync(join(tmpdir(), "abmut-"));
      cpSync(dir, t, { recursive: true }); writeFileSync(join(t, "src/duration.js"), code.replace(a, () => b));
      if (!nodeTest(join(t, "test/duration.test.js"), t, t)) caught++;
      rmSync(t, { recursive: true });
    }
    return { pass: caught >= 6, detail: `caught ${caught}/${mutants.length} planted bugs` };
  }
  const hidden = nodeTest(join(here, "graders", task + ".mjs"), here, dir);
  const visible = nodeTest(join(here, "template/test/basic.test.js").replace(here + "/template", dir), dir, dir);
  return { pass: hidden && visible, detail: `hidden ${hidden ? "pass" : "fail"}, existing ${visible ? "pass" : "fail"}` };
}
