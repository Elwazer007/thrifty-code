// Prices Claude Code's local usage records, and the same tokens as if Opus had done everything.
//   node savings.js --line   status line (reads Claude Code's JSON on stdin)
//   node savings.js          today and the last 7 days, thrifty-code sessions only
const fs = require("fs"), path = require("path"), { sessionsFile } = require("./paths");
const prices = require("../config/prices.json"), { families } = prices;
const FAMILY = Object.fromEntries(Object.entries(families).flatMap(([name, f]) => f.models.map((m) => [m, name])));
const family = (model = "") => FAMILY[model.replace(/\[1m\]$/, "").replace(/-\d{8}$/, "")];
const cost = (tokens, price) => tokens.reduce((sum, n, i) => sum + n * price[i], 0) / 1e6;
const ls = (dir) => { try { return fs.readdirSync(dir); } catch { return []; } };

/** A session's own log, plus the logs of the agents it called. */
function logsOf(transcript) {
  const dir = path.join(transcript.replace(/\.jsonl$/, ""), "subagents");
  return [transcript, ...ls(dir).filter((f) => f.endsWith(".jsonl")).map((f) => path.join(dir, f))];
}

/** Adds the replies in these logs to `seen`, by message id. A reply is logged several times; the last one counts. */
function readReplies(files, since = 0, seen = new Map()) {
  for (const file of files) {
    let text; try { text = fs.readFileSync(file, "utf8"); } catch { continue; }
    for (const line of text.split("\n")) {
      if (!line.includes('"assistant"') || !line.includes('"usage"')) continue;
      let r; try { r = JSON.parse(line); } catch { continue; }
      if (r.type === "assistant" && r.message?.usage && !(Date.parse(r.timestamp) < since)) seen.set(r.message.id, r.message);
    }
  }
  return seen;
}

function total(replies) {
  const out = { tokens: {}, actual: 0, opus: 0, other: 0 };
  for (const { model, usage: u } of replies.values()) {
    const name = family(model);
    if (!name) { if (model !== "<synthetic>") out.other++; continue; }
    const hour = u.cache_creation?.ephemeral_1h_input_tokens || 0;
    const t = [u.input_tokens || 0, (u.cache_creation_input_tokens || 0) - hour, hour, u.cache_read_input_tokens || 0, u.output_tokens || 0];
    const f = families[name], long = f.over && t[0] + t[1] + t[2] + t[3] > f.over;
    out.tokens[name] = (out.tokens[name] || 0) + t.reduce((a, b) => a + b);
    out.actual += cost(t, long ? f.priceOver : f.price);
    out.opus += cost(t, families.opus.price);
  }
  return out;
}

function show(t) {
  const skipped = t.other ? `${t.other} replies from models without a known price not counted` : "";
  const all = Object.values(t.tokens).reduce((a, b) => a + b, 0);
  if (!all) return skipped || "no usage yet";
  const mix = Object.entries(t.tokens).sort((a, b) => b[1] - a[1]).map(([f, n]) => `${f[0].toUpperCase() + f.slice(1)} ${n / all < 0.01 ? "<1" : Math.round((100 * n) / all)}%`).join(" + ");
  return [mix, `API value $${t.actual.toFixed(2)} vs ~$${t.opus.toFixed(2)} all-Opus`, `~${Math.round(100 * (1 - t.actual / t.opus))}% less`, skipped].filter(Boolean).join(" | ");
}

/** Every recorded session with the first time thrifty-code opened it. */
function sessions() {
  const first = new Map(); let text = ""; try { text = fs.readFileSync(sessionsFile(), "utf8"); } catch {}
  for (const line of text.split("\n")) try { const s = JSON.parse(line), at = Date.parse(s.at); if (!(first.get(s.transcript) <= at)) first.set(s.transcript, at); } catch {}
  return first;
}

function stats(now = new Date()) {
  const midnight = new Date(now).setHours(0, 0, 0, 0), weekAgo = new Date(midnight); weekAgo.setDate(weekAgo.getDate() - 6);
  const lines = [["Today", midnight], ["7 days", +weekAgo]].map(([label, since]) => {
    const seen = new Map(); for (const [transcript, at] of sessions()) readReplies(logsOf(transcript), Math.max(at, since), seen);
    return `${label.padEnd(7)} ${show(total(seen))}`;
  });
  return [...lines, "", "Only sessions started with thrifty-code. This is an estimate at API list prices, not a bill.", "It assumes Opus would have used the same number of tokens.", `Prices checked ${prices.lastChecked}: ${prices.source}`].join("\n");
}

/** The status line: model, context and plan limits when Claude Code sends them, then the savings estimate. */
function line(input = {}, compactAt = Number(process.env.THRIFTY_COMPACT_AT) || 50) {
  const pct = (v) => (Number.isFinite(v) ? `${Math.round(v)}%` : "");
  const ctx = input.context_window?.used_percentage, five = input.rate_limits?.five_hour?.used_percentage, week = input.rate_limits?.seven_day?.used_percentage;
  const limits = [five != null && `5h ${pct(five)}`, week != null && `7d ${pct(week)}`].filter(Boolean).join(" ");
  const parts = [input.model?.display_name || "Claude"];
  if (Number.isFinite(ctx)) parts.push(`ctx ${pct(ctx)}${ctx >= compactAt ? " (try /compact)" : ""}`);
  if (limits) parts.push(limits);
  parts.push(input.transcript_path ? show(total(readReplies(logsOf(input.transcript_path)))) : "no usage yet");
  return parts.join(" | ");
}

module.exports = { family, readReplies, total, show, stats, logsOf, line };
if (require.main === module) {
  if (process.argv[2] === "--line") {
    let input = {}; try { input = JSON.parse(fs.readFileSync(0, "utf8")); } catch {}
    console.log(line(input));
  } else console.log(stats());
}
