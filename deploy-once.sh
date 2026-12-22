#!/usr/bin/env bash
# One-command Forge deploy after Atlassian API token exists. Token NEVER in argv/chat/logs.
# Parent (cloud browser): id.atlassian.com -> API tokens -> create label "forge-codegeist"
# -> save token to ~/workspace/.forge-config/token mode 0600, then run:
#   cd ~/workspace/codegeist && ./deploy-once.sh junikovlak@gmail.com
# Alternative: printf '%s' "$TOKEN" | TOKEN_VIA_STDIN=1 ./deploy-once.sh junikovlak@gmail.com
# Alternative: already `forge login` done (same XDG_CONFIG_HOME below) -> ./deploy-once.sh
set -euo pipefail
cd "$(dirname "$0")"
FORGE="$HOME/workspace/.npm-forge/node_modules/.bin/forge"
# ~/.config chown EPERM in this VM; workspace config persists (NOT /tmp: cleaner wipes it).
export XDG_CONFIG_HOME="${XDG_CONFIG_HOME:-$HOME/workspace/.forge-config}"
export FORGE_NON_INTERACTIVE=on
mkdir -p "$XDG_CONFIG_HOME/@forge/cli-nodejs"
[ -f "$XDG_CONFIG_HOME/@forge/cli-nodejs/config.json" ] || cp ~/.config/@forge/cli-nodejs/config.json "$XDG_CONFIG_HOME/@forge/cli-nodejs/config.json" 2>/dev/null || true
"$FORGE" settings set usage-analytics false --non-interactive >/dev/null 2>&1 || true
EMAIL="${1:-junikovlak@gmail.com}"
TOKEN_FILE="$HOME/workspace/.forge-config/token"

if ! "$FORGE" whoami --non-interactive >/dev/null 2>&1; then
  if [ -f "$TOKEN_FILE" ]; then
    chmod 600 "$TOKEN_FILE" || true
    "$FORGE" login --email "$EMAIL" --read-token --non-interactive < "$TOKEN_FILE"
  elif [ "${TOKEN_VIA_STDIN:-}" = "1" ]; then
    "$FORGE" login --email "$EMAIL" --read-token --non-interactive
  else
    echo "BLOCKER: belum login dan $TOKEN_FILE tidak ada." >&2
    echo "Parent browser: id.atlassian.com (Continue with Google / saved login) ->" >&2
    echo "https://id.atlassian.com/manage-profile/security/api-tokens -> Create API token" >&2
    echo "label forge-codegeist -> simpan ke $TOKEN_FILE mode 0600 (jangan chat/argv/log)." >&2
    exit 1
  fi
fi
"$FORGE" whoami --non-interactive

[ -d node_modules ] || npm ci --no-audit --no-fund
npm test
npm run lint:manifest

# Demo site (Rovo) — idempotent: rerun shows existing site. Pool full = retry later.
"$FORGE" site provision --non-interactive

# Register assigns real app.id if still placeholder
if grep -q "00000000-0000-0000-0000-000000000000" manifest.yml; then
  "$FORGE" register --non-interactive --accept-terms
fi

"$FORGE" lint --fix --non-interactive || "$FORGE" lint --non-interactive
git --no-pager diff --stat -- manifest.yml || true
"$FORGE" deploy --non-interactive
"$FORGE" install --demo-site -p jira --confirm-scopes --non-interactive
"$FORGE" install --demo-site -p confluence --confirm-scopes --non-interactive
"$FORGE" deploy -e production --non-interactive
echo "DEPLOY_DONE — next (browser): verify webtrigger diagnostics status ok, Jira SprintLens panel,"
echo "Rovo agent + 4 tools + 4 demo questions, seed SCRUM/ENG if empty,"
echo "Developer Console Distribution=Sharing -> installation link, public YouTube <5min, Devpost submit."
echo "Then commit+push manifest.yml changes from register/lint, and delete $TOKEN_FILE."
git --no-pager status --short
