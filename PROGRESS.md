# SprintLens MCP — Codegeist 2026 progress

Target: Codegeist 2026 bonus track "Best app with Atlassian MCP" ($1,500 × 6).
Deadline: 23 Dec 2026 03:00 WIB (22 Dec 12:00 PT). Official: https://codegeist2026.devpost.com/

## Status
- [x] Research: Forge `rovo:mcp` module (official docs), Rovo MCP endpoint, Codegeist bonus rules
- [ ] App code: manifest.yml, src (4 MCP tools), UI Kit panel, webtrigger
- [ ] Tests: node:test with mocked Jira/Confluence clients — all green
- [ ] Local MCP demo server + demo script (runs with zero Atlassian account)
- [ ] GitHub repo stokacc989-lang/codegeist-sprintlens-mcp pushed
- [ ] SETUP-GATES.md (Atlassian dev signup → forge deploy/install → Devpost submit → demo video)
- [ ] SUBMISSION.md (Devpost draft — NOT submitted)

## Design decisions
- Official bonus path: Forge `rovo:mcp` module exposes `action`s as MCP tools on
  Atlassian MCP infrastructure (Rovo Studio + third-party MCP clients at
  https://mcp.atlassian.com/forge/<appId>). Source: developer.atlassian.com
  rovo-mcp manifest reference + "Read Jira issues with a Rovo MCP tool" tutorial.
- NO Forge LLMs, NO paid APIs anywhere: all analysis is deterministic
  (counts, ratios, staleness windows). Zero-capital safe.
- Read-only: every action is `actionVerb: GET`; scopes are read-only;
  `api.asUser()` so tools only see what the invoking user can see.
- Pure-logic core (`src/lib/`) is framework-free and unit-tested with mocked
  clients; `src/index.js` is the thin Forge wiring layer.
