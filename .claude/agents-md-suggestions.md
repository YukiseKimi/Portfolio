
## Suggestions from 2026-12-20 22:32 (last 10 prompts)

### Run lint and follow the Vue/TypeScript conventions
**Add to CLAUDE.md** (Conventions):
```
- Before reporting any change as done, run `npm run lint` and fix every error. Code must follow the TypeScript and Vue conventions that ESLint enforces.
```
**Evidence:** prompt #8: "make sure that the code respect the proper lint convention for typescript"; prompt #9: pasted `npm run lint` output (`eslint .`)
**Why it helps:** You ran lint yourself and asked for it to be checked, so the agent should run it without being asked.

### Subagents work on branches; the main agent reviews
**Add to CLAUDE.md** (Conventions):
```
- When delegating to subagents, give each its own branch or worktree and its own file scope. The main agent reviews every subagent diff for errors, runs lint and the build, and only then merges.
```
**Evidence:** prompt #7: "create subagents with their own branch... You, the main agent's job is to review all the work and catch any errors"; prompt #8: "Main agent, make sure that the code respect the proper lint convention"
**Why it helps:** The review-and-merge split is the workflow you have now asked for twice, and the subagent report in prompt #10 came from a separate worktree branch, so this makes that the default.

### Not suggested
- **Pushing to GitHub** (#4), **the layout explanation** (#5), **the framework question** (#2), and **placeholders** (#3) are one-off requests, not standing rules.
- **Subagent report in #10:** it is model output, not your instruction. It says it removed hand-typed stats and a generated contribution grid, which points to a useful "don't fabricate displayed numbers" rule. But you did not state that rule yourself, and it appears in only one prompt, so I did not add it. If you want it, say so and I'll add it as a one-line rule.

## Suggestions from 2026-12-20 23:22 (last 10 prompts)

### Verify with the project's commands before committing
**Add to CLAUDE.md:**
```
- Before committing, run `npm run lint`, `npm run typecheck` and `npm run test`, then `npm run build`. Paste the pass/fail lines in the reply.
```
**Evidence:** prompts #2 ("npx tsc --noEmit", "npm run build"), #4 ("npm test", "npm run lint"), #10 (lint, typecheck and test chained before `git commit`)
**Why it helps:** The same gate has been re-requested in each task, and the agent has to rediscover the commands every time.

### Production URL is the custom domain
**Add to CLAUDE.md:**
```
- The live site is https://mannychau.com/Portfolio, a custom Pages domain. Use it for canonical, og:url and sitemap URLs. Never use yukisekimi.github.io.
```
**Evidence:** prompt #2 (the subagent set `SITE_URL = 'https://yukisekimi.github.io/Portfolio'`), prompt #10 (commit message: "deploys to mannychau.com/Portfolio, not yukisekimi.github.io")
**Why it helps:** The wrong host was written into the code once and had to be corrected, and it is not derivable from the repo.

### Subagents stop at their own worktree branch
**Add to CLAUDE.md:**
```
- Subagents commit only on their own worktree branch. They never merge or push; I review and merge into main.
```
**Evidence:** prompt #2 ("No merge, no push, main untouched"), prompt #4 (commit on `worktree-agent-…`), prompt #6 ("nothing pushed, no files outside my list")
**Why it helps:** It keeps `main` clean while several agents run in parallel, and leaves the merge decision with you.

The rest of the ten prompts don't clear the bar. Most are subagent reports or task notifications, and the two-word prompts ("git push", "Enable Pages") are one-off requests. Commit-and-push gating and "no new npm dependencies" are already in your global CLAUDE.md, so I left them out.
