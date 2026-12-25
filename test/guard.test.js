const test = require("node:test"), assert = require("node:assert"), { spawnSync } = require("node:child_process"), path = require("node:path");
const file = path.join(__dirname, "../lib/test-guard.js"), { isFullSuite } = require(file);
const full = ["node --test", "ls -la && node --version && node --test 2>&1", "node --test 2>&1 | tail -40", "npm test", "CI=1 npm run test:unit", "pnpm test", "npx vitest run", "npx jest --coverage", "pytest -q", "python3 -m pytest", "uv run pytest", "go test ./...", "cargo test", "cd app; yarn test > out.txt", "php artisan test", "flutter test", "npm test 2>/dev/null", "npm test &> log"];
const ok = ["node --test test/basic.test.js", "npm test -- src/cart.test.js", "npx vitest run src/a.test.ts", "npx jest -t name", "pytest tests/test_a.py -q", "go test ./pkg/cart", "cargo test parses", "npm install", "grep -rn 'npm test' .", "echo \"run npm test\"", "git commit -m 'npm test passes'", "cat > README.md <<'EOF'\nnpm test\nEOF", "cat package.json", "npm run build", "node server.js", "jest --version"];
for (const c of full) test("full suite: " + JSON.stringify(c), () => assert.equal(isFullSuite(c), true));
for (const c of ok) test("allowed: " + JSON.stringify(c), () => assert.equal(isFullSuite(c), false));
const hook = (input) => spawnSync(process.execPath, [file], { input: JSON.stringify(input), encoding: "utf8" }).stdout;
test("the lead is blocked, a helper agent is not", () => {
  const tool_input = { command: "npm test" };
  assert.equal(JSON.parse(hook({ tool_input })).hookSpecificOutput.permissionDecision, "deny");
  assert.equal(hook({ tool_input, agent_id: "a1" }), "");
});
