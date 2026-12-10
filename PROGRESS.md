# SprintLens MCP — Codegeist 2026 progress

Target: Codegeist 2026 bonus track "Best app with Atlassian MCP" ($1,500 × 6).
Deadline: 23 Dec 2026 03:00 WIB (22 Dec 12:00 PT). Official: https://codegeist2026.devpost.com/
Repo: https://github.com/stokacc989-lang/codegeist-sprintlens-mcp (public)

## Status — DONE (builder scope)
- [x] Research: Forge `rovo:mcp` module (official manifest reference + Jira MCP tutorial),
      Rovo MCP endpoint `https://mcp.atlassian.com/forge/<appId>`, `app.rovo` metadata rules,
      Codegeist bonus rules (rovo:mcp = MCP bonus track; Forge LLMs optional/pay-as-you-go)
- [x] App code: manifest.yml (rovo:mcp + 4 GET actions, Jira issue panel, diagnostics
      webtrigger, read-only scopes, app.rovo metadata), src/index.js, src/clients.js
      (@forge/api asUser, JQL + Agile + CQL), src/lib pure analysis core, UI Kit panel
- [x] Tests: 12/12 passing (node:test, mocked Jira/Confluence clients), manifest checker green,
      local MCP stdio server smoke-tested (initialize/tools/list/tools/call)
- [x] Zero-account demo: `npm run demo` prints all 4 tool outputs from the mock tenant
- [x] GitHub repo pushed and verified two-sided (fresh clone → npm test 12/12)
- [x] SETUP-GATES.md, DEMO.md (≤5 min video script), SUBMISSION.md (Devpost draft, NOT submitted)

## Remaining gates (human — see SETUP-GATES.md)
1. Atlassian dev account + free Cloud dev site + Rovo activation + seed SCRUM demo data (~15 min)
2. `forge login/register/deploy/install` (Jira + Confluence) → verify panel + Rovo agent (~10 min)
3. Demo video record + upload (script in DEMO.md)
4. Devpost submit with SUBMISSION.md text + repo/video/install links, before 23 Dec 2026 03:00 WIB

## Design decisions
- Official bonus path: Forge `rovo:mcp` exposes `action`s as MCP tools on Atlassian MCP
  infrastructure (Rovo Studio + third-party MCP clients). Sources: developer.atlassian.com
  rovo-mcp manifest reference; "Read Jira issues with a Rovo MCP tool" tutorial.
- NO Forge LLMs, NO paid APIs anywhere: all analysis is deterministic (counts, ratios,
  staleness windows). Zero-capital safe.
- Read-only: every action is `actionVerb: GET`; scopes are read-only; `api.asUser()` so tools
  only see what the invoking user can see. Project keys validated before JQL is built.
- Pure-logic core (`src/lib/`) is framework-free and unit-tested; Forge wiring is thin.
- app.id in manifest.yml is a placeholder ARI; `forge register` replaces it at Gate 2.
