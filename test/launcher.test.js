const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), os = require("node:os"), path = require("node:path"), { spawnSync } = require("node:child_process");
const bin = path.join(__dirname, "../bin/thrifty-code.js");
function withFakeClaude(t, args, exit = 0) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "thrifty bin ")); t.after(() => fs.rmSync(d, { recursive: true }));
  fs.writeFileSync(path.join(d, "claude"), `#!${process.execPath}\nconsole.log(JSON.stringify(process.argv.slice(2)));process.exit(${exit})`, { mode: 0o755 });
  return spawnSync(process.execPath, [bin, ...args], { encoding: "utf8", env: { ...process.env, PATH: d } });
}
test("passes the setup and the user's options to claude, and returns its exit code", (t) => {
  const r = withFakeClaude(t, ["-p", "it's $HOME"], 3), a = JSON.parse(r.stdout); assert.equal(r.status, 3);
  assert.deepEqual(a.slice(0, 2), ["--model", "sonnet"]); assert.deepEqual(a.slice(-2), ["-p", "it's $HOME"]);
  assert.deepEqual(Object.keys(JSON.parse(a[a.indexOf("--agents") + 1])), ["quick", "expert", "Explore"]);
  const s = JSON.parse(a[a.indexOf("--settings") + 1]);
  for (const c of [s.statusLine, s.hooks.SessionStart[0].hooks[0], s.hooks.PreToolUse[0].hooks[0]]) assert.equal(spawnSync("sh", ["-c", c.command], { input: "{}" }).status, 0, c.command);
});
test("refuses options it needs itself", (t) => { const r = withFakeClaude(t, ["--settings=x"]); assert.equal(r.status, 2); assert.equal(r.stdout, ""); });
test("explains a missing claude", () => { const r = spawnSync(process.execPath, [bin], { encoding: "utf8", env: { PATH: "/nonexistent" } }); assert.equal(r.status, 127); assert.match(r.stderr, /isn't installed/); });
