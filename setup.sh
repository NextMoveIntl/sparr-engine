#!/usr/bin/env bash
# One-time setup of the public engine repository, run by the owner from Git Bash in this folder:
#   bash setup.sh                 everything
#   bash setup.sh --state-only    only the state token (step 1)
# Stores every key as an encrypted GitHub secret of this repository. Nothing secret is printed and
# nothing secret is written to a file. Safe to run again: an empty answer skips a step. It does NOT arm
# the schedules (ENGINE_READY): the cut-over from the old private engine does that, so the two never
# post at the same time.
set -euo pipefail
R=NextMoveIntl/sparr-engine          # this repo (public)
S=NextMoveIntl/sparr_content         # the private state: data/, standards/, releases
M=NextMoveIntl/sparr-media           # the one public folder Instagram fetches from
cd "$(dirname "$0")"
OLD="${SPARR_OLD_DIR:-../sparr_content}"
KEYS="${SPARR_KEYS_DIR:-../../Keys/sparr keys}"
say() { printf '\n\033[1m%s\033[0m\n' "$1"; }
envget() { grep "^$1=" "$OLD/engine/.env" | cut -d= -f2- | tr -d '\r\n"'; }

say "1/6  Access to the private state ($S)"
echo "Open:  https://github.com/settings/personal-access-tokens/new"
echo "  Token name: sparr-engine state   Expiration: 1 year (or the longest your org allows)"
echo "  Resource owner: NextMoveIntl     Repository access: Only select repositories > sparr_content"
echo "  Permissions > Repository > Contents: Read and write   (Metadata: read is added by itself)"
echo "  Generate, copy. If the org asks to approve the token, approve it under NextMoveIntl > Settings > Personal access tokens."
read -r -s -p "Paste the token (hidden), then Enter. Empty skips: " ST; echo
if [ -n "$ST" ]; then
  if GH_TOKEN="$ST" gh api "repos/$S" -q .full_name >/dev/null 2>&1; then printf '%s' "$ST" | gh secret set STATE_TOKEN -R $R; echo "stored (it can read $S)"
  else
    echo "That token cannot read $S. Two usual causes:"
    echo "  - Resource owner was left on your personal account: it must be NextMoveIntl."
    echo "  - The org holds it for approval: https://github.com/organizations/NextMoveIntl/settings/personal-access-token-requests"
    echo "Not stored. Run:  bash setup.sh --state-only"
  fi
fi
unset ST
gh variable set STATE_REPO -R $R --body "$S" >/dev/null
[ "${1:-}" = "--state-only" ] && exit 0

say "2/6  Engine key and Instagram id (from $OLD/engine/.env)"
envget ENGINE_KEY | gh secret set ENGINE_KEY -R $R
envget IG_USER_ID | gh secret set IG_USER_ID -R $R
echo "stored"

say "3/6  Claude (the brain)"
echo "In ANOTHER terminal run:   claude setup-token"
echo "It opens the browser, you approve, it prints a long token starting with sk-ant-oat."
read -r -s -p "Paste that token here (hidden), then Enter. Empty skips: " CT; echo
if [ -n "$CT" ]; then printf '%s' "$CT" | gh secret set CLAUDE_CODE_OAUTH_TOKEN -R $R; echo "stored"; else echo "skipped"; fi
unset CT

say "4/6  ElevenLabs keys and the app's read-only key (from $KEYS)"
if [ -f "$KEYS/elevenlabs.txt" ]; then grep . "$KEYS/elevenlabs.txt" | tr -d '\r' | gh secret set ELEVENLABS_API_KEYS -R $R; echo "ElevenLabs: $(grep -c . "$KEYS/elevenlabs.txt") key(s) stored, line 1 first"; else echo "ElevenLabs: no $KEYS/elevenlabs.txt, skipped"; fi
if [ -f "$KEYS/sparr-content-reader.json" ]; then base64 -w0 "$KEYS/sparr-content-reader.json" | gh secret set APP_SA_B64 -R $R; echo "app reader key stored"; else echo "app: no sparr-content-reader.json, skipped"; fi
VID=$(gh variable get ELEVENLABS_VOICE_ID -R $S 2>/dev/null || true); [ -n "$VID" ] && gh variable set ELEVENLABS_VOICE_ID -R $R --body "$VID" >/dev/null && echo "voice id copied"

say "5/6  The public media folder ($M): a new write key for this repo"
K=$(mktemp -d); ssh-keygen -t ed25519 -N "" -C "sparr-engine publish" -f "$K/k" -q
gh repo deploy-key add "$K/k.pub" -R $M --allow-write --title "sparr-engine publish $(date +%F)" >/dev/null
gh secret set MEDIA_DEPLOY_KEY -R $R < "$K/k"; rm -rf "$K"
gh variable set MEDIA_REPO -R $R --body "$M" >/dev/null
echo "stored"

say "6/6  Public-repo safety and machine size"
# A fork's pull request never runs a workflow without approval.
gh api -X PUT "repos/$R/actions/permissions/fork-pr-contributor-approval" -f approval_policy=all_external_contributors >/dev/null && echo "fork pull requests: approval required"
gh variable set RENDER_CONCURRENCY -R $R --body 4 >/dev/null && echo "RENDER_CONCURRENCY=4 (GitHub's public machines: 4 cores, 16 GB)"

say "Done. Secrets and variables of $R:"
gh secret list -R $R
gh variable list -R $R
echo
echo "Not armed yet: Claude finishes the cut-over (moves the sealed logins, stops the old engine, sets ENGINE_READY)."
