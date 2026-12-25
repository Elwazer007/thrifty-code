// PreToolUse hook for thrifty-code: the lead model may not run a full test suite; subagents may.
function isFullSuite(command) {
  // Ignore heredoc bodies and quoted text, so writing about "npm test" doesn't count as running it.
  const plain = command.replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?\n\s*\2(?=\n|$)/g, "").replace(/'[^']*'|"[^"]*"/g, "QUOTED");
  return plain.split(/&&|\|\||[;|\n()]/).some((part) => {
    let w = part.replace(/(\d*|&)>>?\s*(&\d|[^\s&]+)|<\s*\S+/g, " ").trim().split(/\s+/).filter(Boolean);
    while (w.length && (/^\w+=/.test(w[0]) || ["env", "time", "command", "npx", "bunx", "uv", "poetry"].includes(w[0]))) { const runner = ["uv", "poetry"].includes(w[0]); w.shift(); if (runner && w[0] === "run") w.shift(); }
    if (["pnpm", "yarn"].includes(w[0]) && ["exec", "dlx"].includes(w[1])) w = w.slice(2);
    if (/^python[\d.]*$/.test(w[0]) && w[1] === "-m") w = w.slice(2);
    const [cmd, ...a] = w; if (!cmd || a.some((x) => ["--help", "--version", "-h"].includes(x))) return false;
    const narrowed = (args) => args.some((x) => (!x.startsWith("-") && x !== "run" && x !== "." && x !== "./...") || /^(-t|-k|-g|--grep|--filter|--testNamePattern|--test-name-pattern|-run)\b/.test(x));
    if (cmd === "node") return a.includes("--test") && !narrowed(a);
    if (["npm", "pnpm", "yarn", "bun"].includes(cmd)) { const r = a[0] === "run" ? a.slice(1) : a; return /^(test|t|tst)(:[\w:-]+)?$/.test(r[0] || "") && !narrowed(r.slice(1)); }
    if (["jest", "vitest", "pytest", "mocha", "ava", "rspec", "phpunit", "vendor/bin/phpunit", "./vendor/bin/phpunit"].includes(cmd)) return !narrowed(a);
    if (["go", "cargo", "flutter", "dart", "swift", "make", "mvn", "./mvnw", "gradle", "./gradlew", "playwright", "deno", "dotnet"].includes(cmd)) return a[0] === "test" && (cmd !== "go" || a.includes("./...")) && !narrowed(a.slice(1));
    return cmd === "php" && a[0] === "artisan" && a[1] === "test" && !narrowed(a.slice(2));
  });
}
if (require.main === module) {
  let input = {}; try { input = JSON.parse(require("fs").readFileSync(0, "utf8")); } catch {}
  if (!input.agent_id && isFullSuite(input.tool_input?.command || "")) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "thrifty-code: send the full test suite to the `quick` agent with this exact command and ask for only the failures. To run one test file yourself, name the file. Nothing in this command ran, so redo any other parts separately." } }));
}
module.exports = { isFullSuite };
