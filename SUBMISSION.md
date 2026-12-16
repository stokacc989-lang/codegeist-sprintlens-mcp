# Devpost submission draft — SprintLens MCP (Codegeist 2026)

> Draft only. Paste into https://codegeist2026.devpost.com/ at Gate 4 (SETUP-GATES.md).
> Bonus track: **Best app with Atlassian MCP**. Deadline 23 Dec 2026 03:00 WIB.

## Project name

SprintLens MCP

## Tagline

Ask your sprint how it's doing — four read-only MCP tools that answer with your own Jira +
Confluence facts, scored and explained, with zero LLM calls.

## Inspiration

Every standup starts with archaeology: what's done, what's blocked, are we on pace? The answers
exist in Jira and Confluence, but AI agents either can't reach them or reach them unsafely.
Atlassian's new `rovo:mcp` module changes that: a Forge app can expose its actions as MCP tools
on Atlassian's own MCP infrastructure. We built the sprint companion we always wanted in that
channel — one that reports verified facts instead of generating plausible ones.

## What it does

SprintLens exposes four tools to Rovo Studio agents and third-party MCP clients
(Claude, Cursor, VS Code, …):

- **sprint-health** — completion by issues and story points, WIP, scope added after sprint
  start, overdue/stale/unassigned signals, pace vs. time elapsed, and a deterministic 0–100
  health score where every deduction is explained (`-15: completion 25% trails sprint time
  elapsed 60%`).
- **blocker-detection** — blocked-by links to unresolved work, flagged issues, overdue items,
  in-progress work untouched for 3+ days, unassigned in-progress work, and not-started
  high-priority issues — each with severity and a concrete next action.
- **standup-digest** — issues updated in the last N hours grouped by assignee into Done /
  In progress / Blocked, paste-ready for the team channel.
- **context-search** — Confluence pages and Jira issues merged and ranked for a topic, so the
  spec or ADR travels with the work items it governs.

The same analysis appears in a Jira issue panel, and a diagnostics webtrigger publishes the
tool catalogue for verification.

## How we built it

A Forge app (`manifest.yml`) declares one `rovo:mcp` module exposing four `actionVerb: GET`
actions, plus `app.rovo` discovery metadata, a UI Kit issue panel, and a webtrigger. Handlers
call the Jira REST API (`/rest/api/3/search/jql`, Agile board/sprint endpoints) and Confluence
CQL search via `@forge/api`, always `asUser()` with read-only scopes. The analysis core
(`src/lib/`) is framework-free pure JavaScript — health scoring, blocker rules, digest grouping,
result merging — unit-tested with mocked Jira/Confluence clients (12 tests, zero dependencies).
A local stdio MCP server serves the identical tools from mock data so anyone can evaluate
SprintLens with no Atlassian account.

## Challenges

- Making the health score *explainable*: a bare number invites distrust, so every point lost
  names the issue set that caused it.
- Sites differ: story points live in different custom fields, boards may be team-managed
  without classic sprints, Confluence may not be installed. SprintLens degrades gracefully in
  each case and says what it could not measure.
- Keeping JQL injection impossible: project keys are validated against a strict pattern before
  any query is built, and all REST paths are inline `route` literals so `forge lint` can verify
  scopes.

## Accomplishments

- Four genuinely useful MCP tools behind one `rovo:mcp` module, each answering a question teams
  ask daily.
- Zero LLM calls and zero paid APIs: deterministic, reproducible, free to run — the calling
  agent narrates, SprintLens verifies.
- Permission-safe by construction: read-only scopes + `asUser()` execution.
- Judge-friendly: `npm test`, `npm run demo`, and a local MCP server reproduce every tool
  output in under a minute.

## What we learned

MCP tool quality is mostly *description* quality: the agent chooses tools from their names,
descriptions, and input docs, so we wrote those like API contracts. We also learned that
deterministic analysis beats generated summaries for status reporting — teams trust numbers
they can audit.

## What's next

- Sprint-over-sprint trend memory (Forge storage) for velocity-aware pace warnings.
- Optional write tools (comment the digest to a Confluence page) behind explicit confirmation.
- Marketplace listing after Codegeist.

## Built with

Forge, `rovo:mcp`, Rovo Studio, Jira REST API, Jira Agile REST API, Confluence REST API,
UI Kit, Node.js, Model Context Protocol.

## Links to add at submission

- GitHub: https://github.com/stokacc989-lang/codegeist-sprintlens-mcp
- Demo video: [add PUBLIC YouTube URL (<5 min) — script in DEMO.md]
- Forge installation link for judges: [add after production deploy + Distribution=Sharing, Gate 2/4]
- Try it without an account: `npm run demo` / `npm run mcp:local` (see README)
