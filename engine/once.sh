#!/usr/bin/env bash
# One run per slot. Three things may start a scheduled workflow: the clock (clock/, every 5 min),
# GitHub's own cron (late or never, the fallback) and a hand start. The first tick run in a slot does the
# work; any later tick run in the same slot cancels itself here, before it touches anything.
#   bash engine/once.sh <workflow.yml>
# A hand start for one id or a rehearsal is not a tick (run-name) and always runs. A re-run attempt
# always runs. A tick outside every slot's grace belongs to no slot and runs. Earlier tick runs that
# failed do not count: the slot is still open for a retry. Needs GH_TOKEN with actions: write.
set -uo pipefail
wf="$1"; R="$GITHUB_REPOSITORY"; me="$GITHUB_RUN_ID"
[ "${GITHUB_RUN_ATTEMPT:-1}" != "1" ] && { echo "once: re-run attempt, runs"; exit 0; }
self=$(gh api "repos/$R/actions/runs/$me" -q '[.created_at, .display_title] | @tsv' 2>/dev/null) || { echo "once: could not read this run, carrying on"; exit 0; }
created="${self%%$'\t'*}"; title="${self#*$'\t'}"
case "$title" in *"· tick") ;; *) echo "once: not a tick ($title), runs"; exit 0 ;; esac
slot=$(node engine/schedule.mjs slot "$wf" "$created") || { echo "once: schedule unreadable, carrying on"; exit 0; }
[ -z "$slot" ] && { echo "once: started outside every slot, runs"; exit 0; }
ahead=$(gh api "repos/$R/actions/workflows/$wf/runs?created=%3E%3D$slot&per_page=50" -q "
  [.workflow_runs[]
   | select(.id != $me)
   | select(.display_title | endswith(\"· tick\"))
   | select(.status != \"completed\" or .conclusion == \"success\")
   | select(.created_at < \"$created\" or (.created_at == \"$created\" and .id < $me))
   | .id] | map(tostring) | join(\" \")" 2>/dev/null) || { echo "once: could not list the slot, carrying on"; exit 0; }
if [ -n "$ahead" ]; then
  echo "::notice::slot $slot already has run $ahead. This start cancels itself."
  echo "### Skipped: slot $slot already taken by run $ahead" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
  gh run cancel "$me" -R "$R" >/dev/null 2>&1 || true
  sleep 90; exit 1
fi
echo "once: first in slot $slot"
