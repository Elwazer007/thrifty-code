#!/usr/bin/env node
// Starts Claude Code in a cheaper setup: Sonnet leads, Haiku runs full test suites, Opus takes the hard problems.
// Everything is passed to this one session. No Claude settings file is changed.
const fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const root = path.join(__dirname, ".."), file = (...p) => path.join(root, ...p), args = process.argv.slice(2);

if (args[0] === "stats") { console.log(require("../lib/savings").stats()); process.exit(); }
if (args[0] === "help") {
  console.log(`thrifty-code [claude options]   start Claude Code in saving mode
thrifty-code stats              estimated savings, today and the last 7 days
thrifty-code help               show this help

Any other option goes to Claude Code, for example: thrifty-code -c, or thrifty-code -p "your task"`);
  process.exit();
}
const taken = args.find((a) => /^--(settings|agents|append-system-prompt)(=|$)/.test(a));
if (taken) { console.error(`thrifty-code already uses ${taken.split("=")[0]}. Put your own settings, agents or instructions in Claude Code's normal files; they still load.`); process.exit(2); }

const quote = (s) => (process.platform === "win32" ? `"${s}"` : `'${s.replace(/'/g, `'\\''`)}'`);
const run = (script, ...rest) => ({ type: "command", command: [quote(process.execPath), quote(file("lib", script)), ...rest].join(" ") });
const settings = {
  statusLine: run("savings.js", "--line"),
  hooks: {
    SessionStart: [{ hooks: [{ ...run("record-session.js"), timeout: 10 }] }],
    PreToolUse: [{ matcher: "Bash", hooks: [{ ...run("test-guard.js"), timeout: 10 }] }],
  },
};
const child = spawn("claude", ["--model", "sonnet", "--agents", fs.readFileSync(file("config/agents.json"), "utf8"), "--append-system-prompt", fs.readFileSync(file("config/rules.md"), "utf8"), "--settings", JSON.stringify(settings), ...args], { stdio: "inherit" });
process.on("SIGINT", () => {}); // Ctrl+C belongs to Claude Code
for (const s of ["SIGTERM", "SIGHUP"]) process.on(s, () => child.kill(s));
child.on("error", (e) => { console.error(e.code === "ENOENT" ? "Claude Code isn't installed, or `claude` isn't on your PATH: https://code.claude.com/docs" : e.message); process.exit(127); });
child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
