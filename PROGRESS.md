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

## Remaining gates (human/browser — see SETUP-GATES.md, corrected 16 Dec 2026)
1. Atlassian account + `forge login` + `forge site provision` DEMO site (free dev site has
   NO Rovo — root cause of the missing Rovo agent) + seed SCRUM data (~15 min)
2. `forge register/lint/deploy/install --demo-site` (Jira + Confluence) → verify panel +
   Rovo agent; then `forge deploy -e production` + Distribution=Sharing for judges' link
3. Demo video record + **public** YouTube upload (script in DEMO.md; unlisted fails rules)
4. Devpost submit with SUBMISSION.md text + repo/video/install links, before 23 Dec 2026 03:00 WIB

## Diagnosis 16 Dec 2026 (agent-side, verified locally)
- Name note: lane was tracked as "ShipCheck"; the actual project is **SprintLens MCP**.
- Local: `npm test` 12/12, `npm run lint:manifest` OK, `npm run demo` prints all 4 tools.
- Fixed: `package.json` now declares `@forge/bridge` + `react` (panel imports both; they
  previously resolved only transitively via @forge/react — fragile on deploy).
- Fixed docs: demo-site route, production+Sharing installation link, public video.
- NOT done / not ready: no Atlassian account session, app.id still placeholder, never
  deployed, panel + Rovo agent never verified on a real site, no video, not submitted.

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

## Push malam 17 Des 21:00 WIB
- npm test 12/12 pass terverifikasi ulang. Forge CLI 16.1.0 ada di ~/workspace/.npm-forge. Token Atlassian BELUM ada (~/workspace/.forge-config/token tidak ada) — satu-satunya jalur deploy; butuh parent browser id.atlassian.com Continue with Google junikovlak → buat API token label forge-codegeist → simpan 0600 tanpa chat/log. Deadline 23 Des 03:00 WIB.

## Cek 22 Des 10:19 WIB (deadline 23 Des 03:00 WIB, sisa ~16j41m)
- npm test 12/12, lint:manifest OK, demo 4 tools keluar — terverifikasi ulang hari ini.
- Forge CLI 16.1.0, `forge whoami` = Not logged in, token file tetap TIDAK ada.
- deploy-once.sh diperbaiki: XDG_CONFIG_HOME konsisten ~/workspace/.forge-config
  (sebelumnya /tmp — bisa ke-wipe), semua forge command --non-interactive,
  register --accept-terms, baca token dari ~/workspace/.forge-config/token (0600).
- Blocker persis tetap: Atlassian API token via parent cloud browser. Setelah token
  ada: `./deploy-once.sh junikovlak@gmail.com` lalu verifikasi panel/Rovo, Sharing link,
  video publik <5mnt, Devpost submit. Cair Rp0, zero capital.
