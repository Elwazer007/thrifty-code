# thrifty-code

An unofficial saving mode for [Claude Code](https://code.claude.com/docs). It uses a cheaper model for most of the work, and shows an estimate of what you saved in the status bar:

```
Sonnet 5.6 | ctx 12% | 5h 18% 7d 42% | Sonnet 86% + Haiku 14% | API value $0.12 vs ~$0.30 all-Opus | ~59% less
```

It works with your existing Claude login, plan or API key. Your normal `claude` command doesn't change.

## Install

You need [Claude Code](https://code.claude.com/docs) and Node.js 20.11 or newer, on macOS or Linux. Windows is untested.

Try it without installing:

```bash
npx thrifty-code
```

Or install it:

```bash
npm install -g thrifty-code
```

To remove it, run `npm uninstall -g thrifty-code` and delete `~/.thrifty-code`.

## Use

```bash
thrifty-code            # instead of claude
thrifty-code -c         # Claude Code's own options work too
thrifty-code stats      # today and the last 7 days
```

## How it works

| Model | Job |
|---|---|
| **Sonnet** | Leads the session and does most of the work |
| **Haiku** (`quick` agent) | Runs full test suites and reads bulky output, then reports only what matters |
| **Haiku** (`Explore` agent) | Answers questions about how code works across several files |
| **Opus** (`expert` agent) | Hard bugs, after Sonnet's own fix has failed, or when you ask |

- Sonnet decides when to call the others, following the short rules in [`config/rules.md`](config/rules.md).
- One rule is enforced: a hook stops Sonnet from running a full test suite itself, so that output goes to Haiku. Single test files are allowed.
- Everything is passed to that one session. Your Claude settings files aren't edited, and your usual permission prompts stay on.

For sensitive work, such as login, payments or permissions, use normal Claude Code or ask for an `expert` review.

## Does it save?

Treat these as examples, not promises. Costs are at API list prices.

| Work | All Opus | thrifty-code | Result |
|---|---|---|---|
| 7 small tasks in [`bench/`](bench), median of 3 rounds with 0.1.2 | $0.74, 160s | $0.35, 146s | 21/21 passed in both |
| A 12-task feature in a real web app, one run* | $3.45, 533s | $1.83, 517s | Both passed the same 19 browser checks |

The small tasks cost 52% to 59% less in each round.

\* Run with the version of this tool before it was packaged, with the same rules. The Opus version was a little better: it wrote more tests and handled two edge cases that Sonnet missed.

It can also cost **more**. Before the rules were tuned, one hard task cost $0.55 instead of $0.40, because the models repeated each other's work.

Try it yourself. This uses your own Claude usage, about $1.10 at API prices per round (`npm run bench -- --reps 3` runs three):

```bash
git clone https://github.com/Elwazer007/thrifty-code.git
cd thrifty-code && npm run bench
```

Results from other people are welcome, good or bad. Please open an issue.

## What the numbers mean

- **API value** is what the tokens cost at API list prices. On a Claude plan it isn't a bill, and plan limits may count usage differently.
- **"All-Opus" is a guess.** It prices the same tokens as Opus, but Opus might have used fewer. This means the status bar can't show a loss, even when there is one. The benchmark can.
- Prices are in [`config/prices.json`](config/prices.json), with the date they were checked. Replies from models not listed there aren't counted, and the status bar says so.

## Limits

- It replaces your own status line during its sessions. `ctx` is how full the conversation is, and `5h` and `7d` are your plan limits, when Claude Code reports them. It suggests `/compact` at 50%; set `THRIFTY_COMPACT_AT` to change that.
- It uses `--settings`, `--agents` and `--append-system-prompt`, so you can't pass those yourself. Your normal settings files still load.
- The test hook recognises common commands, such as `npm test`, `pytest` and `go test ./...`. It won't catch every custom script.

## Privacy

It sends nothing anywhere itself. It reads Claude Code's logs on your computer, and saves only the paths and start times of its own sessions in `~/.thrifty-code`.

## License

[MIT](LICENSE). Not affiliated with or endorsed by Anthropic. Claude and Claude Code are Anthropic's products.
