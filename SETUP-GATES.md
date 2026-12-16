# Setup gates — what remains between this repo and a submitted Codegeist entry

Everything in this repo runs locally with zero accounts (`npm test`, `npm run demo`,
`npm run mcp:local`). The steps below are the human-gated parts, in order. Nothing here costs
money: the Atlassian developer site, Forge, and Devpost entry are all free, and the app makes
no paid API calls (no Forge LLMs).

Deadline: **23 Dec 2026 03:00 WIB** (22 Dec 12:00 PT). Work backwards: submit by 22 Dec.

## Gate 1 — Atlassian account + Forge DEMO site (NOT the free dev site) (~10 min, human)

⚠️ CORRECTION 16 Dec 2026: the free Cloud Developer License site does **not** include Rovo
(Atlassian staff, community thread 104595: "The Cloud developer site does not include Rovo.
We recommend using a demo site instead"). Following the old Gate 1 is exactly why the Rovo
agent never appears. The supported free route is a Forge **demo site**: enterprise editions
of Jira, Confluence, JSM **and Rovo**, seeded data, 90 days, one per developer
(developer.atlassian.com/platform/forge/provision-a-demo-development-site/).

1. Sign up / sign in with an Atlassian account (free).
2. `npm install -g @forge/cli@latest && forge login` (browser sign-in).
3. `forge site provision` — provisions the demo site. If it prints FAILED but a site was
   created, run it again; it shows the existing site URL. If the pool is at capacity, retry later.
4. Seed/adjust demo data so judges see real signals (5 min):
   - Create a Scrum project with key `SCRUM`.
   - Create ~8 issues mirroring `src/mock-data.js` (2 done, a blocked pair via "is blocked by",
     one flagged, one overdue, one unassigned in-progress).
   - Start a sprint containing them.
   - Create a Confluence space `ENG` with a "Payment retry policy" page.

## Gate 2 — Forge deploy + install (~10 min, human runs 5 commands)

```bash
cd codegeist-sprintlens-mcp
forge register                     # assigns the real app.id into manifest.yml (placeholder now)
npm install
forge lint --fix                   # confirms scopes; accept any scope additions it proposes
forge deploy                       # development environment
forge install --demo-site -p jira        # demo site from Gate 1 (has Rovo)
forge install --demo-site -p confluence  # enables Confluence pages in context-search
# Judges' installation link needs PRODUCTION + sharing (Gate 4):
forge deploy -e production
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
(45s) → close. Upload **public** to YouTube (rules require public, <5 min — unlisted does NOT satisfy); paste the link into Devpost. Verify the link opens signed-out.

## Gate 4 — Devpost submission (human clicks submit)

1. https://codegeist2026.devpost.com/ → Register (free) → Create project.
2. Paste the draft from [SUBMISSION.md](SUBMISSION.md); select the **Best app with Atlassian MCP**
   bonus track (and the main category that fits best — one main prize + one bonus can stack).
3. Add: GitHub repo URL, **public** demo video URL, category + bonus track, explanation of
   how the Forge/Atlassian requirement is met, testing instructions, and the Forge
   installation link for judges: Developer Console → app → Distribution → Edit distribution
   controls → **Sharing** (NOT "Sharing within organization" — outsiders cannot install
   with that) → fill app details → choose Jira → copy installation link. The app must be
   deployed to **production** first (`forge deploy -e production`); a development deploy
   cannot be installed by judges. Screenshots of the Rovo agent + issue panel.
4. Confirm eligibility declarations (Indonesia is eligible; exclusions are Brazil, Quebec,
   Russia, Belarus, Crimea, Cuba, Iran, North Korea, Syria, Sudan, Myanmar + OFAC).
5. Submit before **23 Dec 2026 03:00 WIB**. Do not wait for the last hour.

## What is already done (no gate)

- [x] Forge app: `manifest.yml` (`rovo:mcp` + 4 GET actions, issue panel, webtrigger, `app.rovo` metadata)
- [x] Deterministic analysis core with 12 passing unit tests on mocked Jira/Confluence clients
- [x] Local stdio MCP server + zero-account demo (`npm run demo`)
- [x] Public GitHub repo with README, demo script, submission draft
