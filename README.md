# SprintLens MCP

**Ask your sprint how it's doing — and get an answer grounded in your own Jira + Confluence.**

SprintLens is a [Forge](https://developer.atlassian.com/platform/forge/) app that exposes four
read-only tools through Atlassian's MCP infrastructure (the `rovo:mcp` module), so Rovo Studio
agents and third-party MCP clients (Claude, Cursor, VS Code, …) can answer sprint questions with
live team context instead of guesses:

| Tool | Question it answers |
| --- | --- |
| `sprint-health` | "How healthy is the SCRUM sprint?" — completion by issues + story points, WIP, scope creep, and a deterministic 0–100 score with every deduction explained |
| `blocker-detection` | "What's blocking us?" — blocked-by links, flagged issues, overdue, stale (3+ days untouched), unassigned, and not-started high-priority work, each with a concrete next action |
| `standup-digest` | "Give me today's standup digest" — last-N-hours updates grouped by assignee into Done / In progress / Blocked, paste-ready |
| `context-search` | "What's our payment retry policy?" — Confluence pages + Jira issues merged and ranked, so specs/decisions travel with the work items they govern |

Built for **Codegeist 2026** (bonus track: *Best app with Atlassian MCP*). Deadline 23 Dec 2026 03:00 WIB.

## Design principles

- **No LLM calls, no paid APIs.** Every number is computed deterministically from Jira/Confluence
  REST data. Forge LLMs are pay-as-you-go and deliberately unused — Codegeist states they are
  optional. The calling agent does the talking; SprintLens supplies verified facts.
- **Read-only and permission-safe.** All actions are `actionVerb: GET`, all scopes are read-only,
  and every API call runs `api.asUser()`, so a tool can never surface data the invoking user
  couldn't open themselves.
- **Explainable.** The health score lists each deduction (`-15: completion 25% trails sprint time
  elapsed 60%`). Blockers ship with a next action, not just a label.
- **Testable without a tenant.** The analysis core (`src/lib/`) is framework-free; the Forge layer
  is a thin wiring file. Unit tests run against a mocked Jira/Confluence client.

## Try it in 30 seconds (no Atlassian account)

```bash
npm test          # 12 unit tests, mocked Jira/Confluence
npm run demo      # runs all 4 tools against a sample sprint and prints agent-ready output
npm run mcp:local # stdio MCP server (JSON-RPC 2.0) serving the same 4 tools from mock data
```

Point any MCP client at `node src/mcp-local.js` to try the tools conversationally. On a real
Atlassian site, the same tools are served by Atlassian at `https://mcp.atlassian.com/forge/<appId>`
once a site admin enables external MCP exposure for the app.

Example output (`npm run demo`):

```
Sprint health for SCRUM — SCRUM Sprint 12: 44/100 (at risk)
Progress: 2/8 issues done (25%), 13/44 story points (30%). In progress: 4, to do: 2.
Sprint time elapsed: 60%.
Score deductions:
  -10: 1 issue(s) blocked by unresolved work
  -8: 1 flagged issue(s)
  -7: 1 overdue issue(s)
  -5: 1 in-progress issue(s) untouched for 3+ days
  -5: 1 in-progress issue(s) with no assignee
  -6: 2 issue(s) added after sprint start (scope creep)
  -15: completion 25% trails sprint time elapsed 60%
```

## Deploy to a real Atlassian site

Requires a free Atlassian Cloud developer site and the Forge CLI (≥ 13.3.0 for `rovo:mcp`).
Full step-by-step, including account signup, is in [SETUP-GATES.md](SETUP-GATES.md). Short version:

```bash
npm install -g @forge/cli@latest
forge login
forge register        # assigns the real app.id (replaces the placeholder in manifest.yml)
npm install
forge lint --fix      # verifies scopes against the REST calls
forge deploy
forge install -p jira # then again with -p confluence for context-search pages
```

Then in Jira: **Ask Rovo → Create agent → Add tools → Connected apps → SprintLens MCP**, publish
the agent, and ask *"How healthy is the SCRUM sprint?"*. The app also adds a **SprintLens** issue
panel in Jira and a diagnostics webtrigger (tool catalogue as JSON, no tenant data).

## Architecture

```
manifest.yml            rovo:mcp module + 4 actions + issue panel + webtrigger, read-only scopes
src/index.js            Forge entry points (thin guard wrappers)
src/clients.js          @forge/api client: Jira JQL + Agile sprint APIs, Confluence CQL (asUser)
src/tools.js            Tool orchestration over an injected client (shared by Forge + local MCP)
src/lib/health.js       Sprint-health scoring (pure)
src/lib/blockers.js     Blocker detection (pure)
src/lib/digest.js       Standup digest (pure)
src/lib/context.js      Confluence+Jira result merging/ranking (pure)
src/lib/issues.js       Jira payload normalisation (pure)
src/resolvers.js        Issue-panel resolver
src/frontend/index.jsx  UI Kit issue panel
src/webtrigger.js       Diagnostics endpoint
src/mcp-local.js        Local stdio MCP server over mock data (judge-friendly demo)
src/mock-data.js        Sample tenant used by demo/tests/local MCP
test/tools.test.js      12 unit tests (node:test, zero dependencies)
```

Data flow on a real site: MCP client → Atlassian MCP infrastructure → `rovo:mcp` action →
Forge function → Jira REST (`/rest/api/3/search/jql`, `/rest/agile/1.0/board…/sprint`) and
Confluence REST (`/wiki/rest/api/content/search`) as the invoking user → deterministic analysis →
text answer back to the agent.

## Honest limitations

- Sprint metadata (dates) comes from the Agile board API; if a project has no Scrum board,
  health still computes from `sprint in openSprints()` issues, minus the pace signal.
- Story points are read from the common fields (`storyPoints`, `customfield_10016/10026/10004`);
  a site using another field shows points as unestimated (and the score says so).
- Confluence is optional at install time: without it, `context-search` returns Jira results only.
- Live deployment to a real tenant is gated on the free Atlassian developer signup — see
  [SETUP-GATES.md](SETUP-GATES.md). Everything else (code, tests, demo, local MCP) runs today.

## License

MIT — see [LICENSE](LICENSE).
