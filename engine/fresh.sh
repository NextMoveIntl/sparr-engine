#!/usr/bin/env bash
# A run that waited too long for a machine is stale: it stops itself instead of acting on an old moment.
#   bash engine/fresh.sh <max minutes between trigger and start>
# When the runner was asleep or busy for hours, GitHub hands it the pile of queued runs the moment it is
# free. A produce that should have started at 04:30 and starts at 13:00 only collides with the 13:30 one;
# a publish from three hours ago only repeats the one that comes next. Neither is lost: the schedule
# brings a fresh run. Needs GH_TOKEN with actions: write.
set -uo pipefail
max="${1:-60}"
created=$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID" -q .created_at 2>/dev/null || echo "")
[ -z "$created" ] && { echo "fresh: could not read the run, carrying on"; exit 0; }
waited=$(( ( $(date +%s) - $(date -d "$created" +%s) ) / 60 ))
if [ "${GITHUB_RUN_ATTEMPT:-1}" = "1" ] && [ "$waited" -gt "$max" ]; then
  echo "::notice::stale run: triggered $waited min ago (limit $max). Stopping; the next scheduled run does this job."
  echo "### Skipped: this run waited $waited min for a machine (limit $max)" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
  gh run cancel "$GITHUB_RUN_ID" -R "$GITHUB_REPOSITORY" >/dev/null 2>&1 || true
  sleep 90; exit 1
fi
echo "fresh: started $waited min after its trigger"
