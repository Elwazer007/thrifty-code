// node bench/run.mjs [--tasks bugfix,hard] [--reps 1] [--timeout 300]
// Runs the same small tasks with all-Opus Claude Code and with thrifty-code, then checks the results. Uses your own Claude usage.
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path"; import { parseArgs } from "node:util"; import { grade } from "./grade.mjs";
const here = import.meta.dirname, prompts = JSON.parse(readFileSync(join(here, "tasks.json"), "utf8"));
const { values: o } = parseArgs({ options: { tasks: { type: "string", default: Object.keys(prompts).join() }, reps: { type: "string", default: "1" }, timeout: { type: "string", default: "300" }, out: { type: "string", default: "bench-results.json" } } });
const unknown = o.tasks.split(",").filter((t) => !prompts[t]); if (unknown.length) { console.error("Unknown task: " + unknown); process.exit(2); }
const MODES = { normal: ["claude", "--model", "opus"], thrifty: [process.execPath, join(here, "../bin/thrifty-code.js")] };
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^CLAUDE(CODE|_CODE_)/.test(k)));
env.THRIFTY_CODE_HOME = join(tmpdir(), "thrifty-bench-home"); // keeps these runs out of your own stats
// Your own settings are left out so both modes start equal. Bash may only run node, in a temporary folder.
const flags = (task) => ["-p", prompts[task], "--output-format", "json", "--setting-sources", "project", "--strict-mcp-config", "--no-session-persistence", "--permission-mode", "acceptEdits", "--tools", "Bash,Read,Edit,Write,Grep,Glob,Agent", "--allowedTools", "Bash(node:*)", "Agent"];
function once(mode, task) {
  const dir = mkdtempSync(join(tmpdir(), "thrifty-bench-")), extra = join(here, "extras", task);
  cpSync(join(here, "template"), dir, { recursive: true }); if (existsSync(extra)) cpSync(extra, dir, { recursive: true });
  return new Promise((done) => {
    const start = Date.now(), [cmd, ...first] = MODES[mode]; let out = "", err = "", late = false;
    const p = spawn(cmd, [...first, ...flags(task)], { cwd: dir, env, stdio: ["ignore", "pipe", "pipe"], detached: true });
    const timer = setTimeout(() => { late = true; try { process.kill(-p.pid, "SIGTERM"); } catch {} }, o.timeout * 1000);
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d)); p.on("error", (e) => (err += e.message));
    p.on("close", (code) => {
      clearTimeout(timer); let r = {}; for (const line of out.split("\n")) if (line.startsWith("{")) try { r = JSON.parse(line); } catch {}
      let g; try { g = grade(task, dir, r.result ?? ""); } catch (e) { g = { pass: false, detail: "grader error: " + e.message }; }
      rmSync(dir, { recursive: true, force: true });
      const error = late ? "timeout" : code || r.is_error || !r.type ? (r.result || err || `exit ${code}`).slice(-300) : undefined;
      const row = { mode, task, pass: g.pass && !error, detail: g.detail, seconds: (Date.now() - start) / 1000, cost: r.total_cost_usd ?? 0, models: Object.keys(r.modelUsage ?? {}), error };
      console.log(`${mode.padEnd(8)}${task.padEnd(9)}${row.pass ? "PASS" : "FAIL"}  ${row.seconds.toFixed(0)}s  $${row.cost.toFixed(3)}  ${row.models.join(", ")}${error ? "  ERROR: " + error : ""}`);
      done(row);
    });
  });
}
const rows = (await Promise.all(Object.keys(MODES).map(async (mode) => {
  const jobs = Array.from({ length: +o.reps }, () => o.tasks.split(",")).flat(), got = [];
  await Promise.all([0, 1].map(async () => { for (let t; (t = jobs.shift()); ) got.push(await once(mode, t)); })); return got;
}))).flat();
for (const mode of Object.keys(MODES)) { const r = rows.filter((x) => x.mode === mode), sum = (k) => r.reduce((a, x) => a + x[k], 0); console.log(`${mode}: ${r.filter((x) => x.pass).length}/${r.length} passed, $${sum("cost").toFixed(2)} at API prices, ${sum("seconds").toFixed(0)}s of work`); }
writeFileSync(o.out, JSON.stringify(rows, null, 2)); console.log("Saved to " + o.out);
