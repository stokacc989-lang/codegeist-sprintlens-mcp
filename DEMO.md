# Demo script (target ≤ 5 minutes)

Record on the seeded dev site (Gate 1 in SETUP-GATES.md). If the live site is unavailable,
`npm run demo` + `npm run mcp:local` produce the identical tool outputs from mock data —
say so on camera; judges value honesty over polish.

## 0:00–0:20 — Problem

"Every standup starts with the same archaeology: what's done, what's blocked, are we on pace?
The answers live in Jira and Confluence, but no AI agent could reach them safely. SprintLens
fixes that with four read-only MCP tools."

## 0:20–3:00 — Live tools in Rovo Studio

Open the published SprintLens agent and ask, in order:

1. **"How healthy is the SCRUM sprint?"**
   Point at: score 44/100, every deduction explained (blocked, flagged, overdue, stale,
   unassigned, scope creep, behind pace). "No vibes — arithmetic."
2. **"What is blocking the SCRUM sprint?"**
   Point at: SCRUM-106 blocked by SCRUM-104, each finding with a next action and owner.
3. **"Give me a standup digest for SCRUM."**
   Point at: per-person Done / In progress / Blocked, paste-ready.
4. **"What is our payment retry policy?"**
   Point at: Confluence policy page returned together with the Jira work implementing it.

## 3:00–3:30 — Same brain inside Jira

Open SCRUM-106 → SprintLens issue panel shows the same health + blockers without leaving Jira.

## 3:30–4:30 — How it works (show repo + manifest)

- `rovo:mcp` module exposes 4 `actionVerb: GET` actions; Atlassian hosts the MCP layer at
  `mcp.atlassian.com/forge/<appId>` for Rovo Studio and third-party clients.
- All calls run `asUser()` with read-only scopes — the agent can never see more than you can.
- **Zero LLM calls.** Forge LLMs are pay-as-you-go; SprintLens computes deterministically and
  lets the calling agent narrate verified facts. Cheap, private, reproducible.
- Pure analysis core, 12 unit tests on mocked clients, local MCP server for zero-account judging.

## 4:30–5:00 — Close

"SprintLens turns sprint status from archaeology into one question. Install link and code are
in the submission. Thanks!"
