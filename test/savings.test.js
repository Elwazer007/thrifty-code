const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { spawnSync } = require("node:child_process"), { family, readReplies, total, show, logsOf, stats } = require("../lib/savings");
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
const reply = (id, model, usage, timestamp = new Date().toISOString()) => JSON.stringify({ type: "assistant", timestamp, message: { id, model, usage } });
const temp = (t) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "thrifty-")); t.after(() => fs.rmSync(d, { recursive: true })); return d; };

test("knows model names with a date or [1m], and not unknown ones", () => {
  assert.equal(family("claude-sonnet-5-6[1m]"), "sonnet"); assert.equal(family("claude-haiku-5-5-20260101"), "haiku"); assert.equal(family("claude-new-9"), undefined);
});
test("prices every kind of token", () => {
  const usage = { input_tokens: 1e6, cache_creation_input_tokens: 2e6, cache_creation: { ephemeral_1h_input_tokens: 1e6 }, cache_read_input_tokens: 1e6, output_tokens: 1e6 };
  const t = total(new Map([["a", { model: "claude-sonnet-5-6", usage }]])); near(t.actual, 18.6); near(t.opus, 37.2);
});
test("Haiku costs more over 100,000 prompt tokens", () => {
  near(total(new Map([["a", { model: "claude-haiku-5-5", usage: { input_tokens: 100000 } }]])).actual, 0.01);
  near(total(new Map([["a", { model: "claude-haiku-5-5", usage: { input_tokens: 100001 } }]])).actual, 0.0500005);
});
test("counts a repeated reply once, includes agents, and reports unknown models", (t) => {
  const d = temp(t), log = path.join(d, "s.jsonl"); fs.mkdirSync(path.join(d, "s/subagents"), { recursive: true });
  fs.writeFileSync(log, [reply("a", "claude-sonnet-5-6", { output_tokens: 1 }), reply("a", "claude-sonnet-5-6", { output_tokens: 1e6 }), reply("x", "claude-new-9", { output_tokens: 5 }), "broken"].join("\n"));
  fs.writeFileSync(path.join(d, "s/subagents/agent-1.jsonl"), reply("b", "claude-haiku-5-5", { output_tokens: 1e6 }));
  const r = total(readReplies(logsOf(log))); near(r.actual, 10.5); near(r.opus, 40); assert.equal(r.other, 1); assert.match(show(r), /74% less.*1 replies/);
});
test("stats counts only recorded sessions, from when thrifty-code opened them", (t) => {
  const d = temp(t), log = path.join(d, "s.jsonl"), now = new Date(), hour = 36e5; process.env.THRIFTY_CODE_HOME = path.join(d, "home"); t.after(() => delete process.env.THRIFTY_CODE_HOME);
  const at = (h) => new Date(now - h * hour).toISOString();
  assert.match(stats(now), /no usage yet/);
  fs.writeFileSync(log, [reply("old", "claude-opus-5-6", { output_tokens: 1e6 }, at(60)), reply("new", "claude-sonnet-5-6", { output_tokens: 1e6 }, at(40))].join("\n"));
  fs.writeFileSync(path.join(d, "normal.jsonl"), reply("n", "claude-opus-5-6", { output_tokens: 1e6 }));
  const r = spawnSync(process.execPath, [path.join(__dirname, "../lib/record-session.js")], { input: JSON.stringify({ transcript_path: log }), encoding: "utf8", env: process.env }); assert.equal(r.stdout + r.stderr, "");
  const saved = path.join(d, "home/sessions.jsonl"), s = JSON.parse(fs.readFileSync(saved, "utf8")); assert.equal(s.transcript, log);
  fs.writeFileSync(saved, JSON.stringify({ ...s, at: at(50) }) + "\n" + JSON.stringify({ ...s, at: at(1) }) + "\n");
  assert.match(stats(now), /7 days\s+Sonnet 100% \| API value \$10\.00 vs ~\$20\.00/);
});
test("status line shows context and plan limits when given", () => {
  const { line } = require("../lib/savings");
  assert.equal(line({ model: { display_name: "Sonnet 5.6" } }), "Sonnet 5.6 | no usage yet");
  assert.equal(line({ model: { display_name: "S" }, context_window: { used_percentage: 62.4 }, rate_limits: { five_hour: { used_percentage: 18 }, seven_day: { used_percentage: 41.6 } } }), "S | ctx 62% (try /compact) | 5h 18% 7d 42% | no usage yet");
  assert.equal(line({ model: { display_name: "S" }, context_window: { used_percentage: 10 } }), "S | ctx 10% | no usage yet");
});
