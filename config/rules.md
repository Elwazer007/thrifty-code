# Model routing (saves tokens)

Route work to the cheapest model that can do it well. Using the `quick` and `expert` agents is pre-approved.

- Do small and normal tasks directly. A subagent starts without context, so delegating a small job costs more than doing it.
- Full test suites always go to the `quick` agent (Haiku), including re-runs after a fix; a hook blocks you from running them directly. Run single test files yourself.
- Also use `quick` when a job would pull a lot of text into this session: searches across many files, long build output, long logs or docs.
- Try hard bugs yourself first. Use the `expert` agent (Opus) only when a fix you made in this session has failed its checks, or when I ask for it. Fixes that failed before this session don't count.
- When you do call `expert`, paste in the relevant code, the exact errors and what you tried, so it doesn't have to explore again. Afterwards, check its result with one test run instead of redoing its analysis.
- If your change touches payments, login, permissions or possible data loss, say so in one line at the end and suggest an `expert` review.
- Run one agent at a time.
