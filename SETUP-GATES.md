# Setup gates — what remains between this repo and a submitted Codegeist entry

Everything in this repo runs locally with zero accounts (`npm test`, `npm run demo`,
`npm run mcp:local`). The steps below are the human-gated parts, in order. Nothing here costs
money: the Atlassian developer site, Forge, and Devpost entry are all free, and the app makes
no paid API calls (no Forge LLMs).

Deadline: **23 Dec 2026 03:00 WIB** (22 Dec 12:00 PT). Work backwards: submit by 22 Dec.

## Gate 1 — Atlassian developer account + free Cloud dev site (~10 min, human)

Forge deploy needs an Atlassian account and a development site. This repo intentionally does
not create accounts.

1. Go to http://go.atlassian.com/cloud-dev and sign up / sign in with your email.
2. Create a developer site (free Cloud Developer License). Pick a site name, e.g. `sprintlens-dev`.
3. Enable Jira and Confluence on the site when prompted (both are included in the dev license).
4. Activate Rovo on the site (required to expose `rovo:mcp` tools in Rovo Studio):
   Atlassian Administration → Rovo → activate for the site.
5. Seed demo data so judges see real signals (5 min):
   - Create a Scrum project with key `SCRUM`.
   - Create ~8 issues mirroring `src/mock-data.js` (2 done, a blocked pair via "is blocked by",
     one flagged, one overdue, one unassigned in-progress).
   - Start a sprint containing them.
   - Create a Confluence space `ENG` with a "Payment retry policy" page.

## Gate 2 — Forge deploy + install (~10 min, human runs 5 commands)

```bash
npm install -g @forge/cli@latest   # need >= 13.3.0 for rovo:mcp
forge login                        # browser sign-in with the Gate 1 account
cd codegeist-sprintlens-mcp
forge register                     # assigns the real app.id into manifest.yml
npm install
forge lint --fix                   # confirms scopes; accept any scope additions it proposes
forge deploy
forge install -p jira              # select your dev site, confirm read-only scopes
forge install -p confluence        # enables Confluence pages in context-search
```

Verify:
- `forge webtrigger` → open the diagnostics URL; expect JSON with `"status": "ok"` and 4 tools.
- Jira → open any SCRUM issue → **SprintLens** panel shows the health report.
- Jira → **Ask Rovo → Create agent → skip to manual step → Tools → Add tools → Connected apps →
  SprintLens MCP** → add all 4 tools → name it "SprintLens" → Publish.
- Ask the agent: *"How healthy is the SCRUM sprint?"*, *"What is blocking SCRUM?"*,
  *"Standup digest for SCRUM"*, *"What is our payment retry policy?"*.

Optional (third-party MCP clients): Atlassian Administration → Apps → Sites → your site →
Connected apps → SprintLens → enable external MCP exposure. Tools then live at
`https://mcp.atlassian.com/forge/<appId>` (UUID from `app.id` in manifest.yml).

If `forge lint` proposes extra scopes (e.g. for Agile endpoints on your site), accept them,
re-run `forge deploy` + `forge install`, and commit the updated manifest.

## Gate 3 — Demo video (≤ 5 min, human records)

Script is in [DEMO.md](DEMO.md). Record: problem (15s) → Rovo agent answering the 4 questions
on the seeded site (3 min) → issue panel (30s) → architecture + "no LLM, read-only, tested"
(45s) → close. Upload unlisted to YouTube; paste the link into Devpost.

## Gate 4 — Devpost submission (human clicks submit)

1. https://codegeist2026.devpost.com/ → Register (free) → Create project.
2. Paste the draft from [SUBMISSION.md](SUBMISSION.md); select the **Best app with Atlassian MCP**
   bonus track (and the main category that fits best — one main prize + one bonus can stack).
3. Add: GitHub repo URL, demo video URL, Forge installation link for judges
   (Developer Console → your app → Distribution → installation link; or invite judges to the
   dev site), screenshots of the Rovo agent + issue panel.
4. Confirm eligibility declarations (Indonesia is eligible; exclusions are Brazil, Quebec,
   Russia, Belarus, Crimea, Cuba, Iran, North Korea, Syria, Sudan, Myanmar + OFAC).
5. Submit before **23 Dec 2026 03:00 WIB**. Do not wait for the last hour.

## What is already done (no gate)

- [x] Forge app: `manifest.yml` (`rovo:mcp` + 4 GET actions, issue panel, webtrigger, `app.rovo` metadata)
- [x] Deterministic analysis core with 12 passing unit tests on mocked Jira/Confluence clients
- [x] Local stdio MCP server + zero-account demo (`npm run demo`)
- [x] Public GitHub repo with README, demo script, submission draft
