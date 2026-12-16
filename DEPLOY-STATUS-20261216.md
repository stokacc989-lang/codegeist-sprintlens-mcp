# Codegeist SprintLens deploy status — 16 Dec 2026 ~07:10 WIB

Cair Rp0. Deadline 23 Dec 2026 03:00 WIB.

## Done + verified this run
- Read diagnosis; repo `~/workspace/codegeist`, remote github.com/stokacc989-lang/codegeist-sprintlens-mcp.
- `npm test` 12/12 pass (mocked tenant).
- Committed 4 pending files (PROGRESS.md, SETUP-GATES.md, SUBMISSION.md, package.json) as `ef49df3` "Fix panel deps, correct demo-site route and submission requirements" and **pushed** to origin/main (2dfb13d..ef49df3). Working tree clean after push.
- Installed Forge CLI **16.1.0** at `~/workspace/.npm-forge/node_modules/.bin/forge` (718 packages). Not on PATH by default.
- Forge config EPERM chown on `~/.config/@forge/...` solved with `XDG_CONFIG_HOME=$HOME/workspace/.forge-config`.
- Analytics prompt solved: `forge settings set usage-analytics false --non-interactive` ✔.
- `forge whoami --non-interactive` → **Not logged in**. `forge lint` also blocked by login. No Atlassian API token found in codegeist/hunt dirs.

## Blocker (exact)
Forge CLI login needs an Atlassian account session or API token for junikovlak@gmail.com.
Generic subagent cannot operate live browser, so sign-in must be done by parent browser task:
1. Cloud browser → id.atlassian.com → Continue with Google junikovlak@gmail.com (saved login; if Google password screen, that's the card/code blocker to report).
2. Create API token: https://id.atlassian.com/manage-profile/security/api-tokens → Create API token, label "forge-codegeist". Copy token into a 0600 file, never chat/logs/argv: e.g. `~/workspace/.forge-config/token` via stdin.
3. Then agent-side:
   ```
   export PATH="$HOME/workspace/.npm-forge/node_modules/.bin:$PATH"
   export XDG_CONFIG_HOME="$HOME/workspace/.forge-config" FORGE_NON_INTERACTIVE=on
   forge login --email junikovlak@gmail.com --read-token --non-interactive < ~/workspace/.forge-config/token
   forge whoami --non-interactive
   forge site provision --non-interactive   # free 90-day demo site w/ Rovo; retry if pool full
   cd ~/workspace/codegeist
   forge register --non-interactive
   npm install
   forge lint --fix --non-interactive       # accept scope additions, commit manifest
   forge deploy --non-interactive
   forge install --demo-site -p jira --non-interactive
   forge install --demo-site -p confluence --non-interactive
   ```
4. Verify: webtrigger diagnostics `"status":"ok"`, SprintLens panel on SCRUM issue, Rovo Studio agent + 4 tools, 4 demo questions.
5. `forge deploy -e production` → Developer Console Distribution=Sharing → installation link for judges.
6. Public YouTube video <5 min + Devpost submit before 23 Dec 03:00 WIB.

## Notes
- manifest.yml app.id still placeholder `ari:cloud:ecosystem::app/00000000-...` until `forge register`.
- npm install in repo is slow via proxy (timed out at 110s once, no lockfile yet); retry in background before deploy.
- Nothing paid, no card requested, zero capital intact.
