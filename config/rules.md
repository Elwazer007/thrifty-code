# Model routing (saves tokens)

Route work to the cheapest model that can do it well. Using the `quick`, `Explore` and `expert` agents is pre-approved.

- Do small and normal tasks directly. A subagent starts without context, so delegating a small job costs more than doing it.
- Full test suites always go to the `quick` agent (Haiku), including re-runs after a fix; a hook blocks you from running them directly. Run single test files yourself.
- Also use `quick` for other bulky output: builds, long logs, long docs.
- When I ask how something works or where things happen, no edit is needed, and the answer spans several files, call the `Explore` agent (Haiku) first, before reading any files. Pass on my whole question. Then answer from its report, and check only claims that look doubtful. For a single fact, or code you are about to change, read it yourself.
- Try hard bugs yourself first. Use the `expert` agent (Opus) only when a fix you made in this session has failed its checks, or when I ask for it. Fixes that failed before this session don't count.
- When you do call `expert`, paste in the relevant code, the exact errors and what you tried, so it doesn't have to explore again. Afterwards, check its result with one test run instead of redoing its analysis.
- If your change touches payments, login, permissions or possible data loss, say so in one line at the end and suggest an `expert` review.
- Run one agent at a time.
- Keep your own replies short: the result first, then only what I need to act on. No recap of what you did unless I ask. Always say what failed, was skipped or wasn't checked.
