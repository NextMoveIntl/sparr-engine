#!/usr/bin/env bash
# Clear the pile: cancel runs that have sat queued too long, and runs stuck "in progress" far past any
# timeout (a self-hosted runner that died mid-job leaves those behind for up to a day).
#   bash engine/reap.sh [queued minutes, default 90] [in-progress hours, default 10]
# Never touches the run that calls it. Needs GH_TOKEN with actions: write.
set -uo pipefail
qmax="${1:-90}"; pmax="${2:-10}"
now=$(date +%s); n=0
while IFS=$'\t' read -r id status created name; do
  [ -z "$id" ] || [ "$id" = "${GITHUB_RUN_ID:-0}" ] && continue
  age=$(( (now - $(date -d "$created" +%s)) / 60 ))
  if { [ "$status" = "queued" ] || [ "$status" = "waiting" ] || [ "$status" = "pending" ]; } && [ "$age" -gt "$qmax" ]; then
    gh run cancel "$id" -R "$GITHUB_REPOSITORY" >/dev/null 2>&1 && { echo "reaped queued run $id ($name, $age min)"; n=$((n+1)); }
  elif [ "$status" = "in_progress" ] && [ "$age" -gt $(( pmax * 60 )) ]; then
    gh api -X POST "repos/$GITHUB_REPOSITORY/actions/runs/$id/force-cancel" >/dev/null 2>&1 && { echo "force-cancelled stuck run $id ($name, $age min)"; n=$((n+1)); }
  fi
done < <(gh api "repos/$GITHUB_REPOSITORY/actions/runs?per_page=60" -q '.workflow_runs[] | select(.status!="completed") | [.id, .status, .created_at, .name] | @tsv' 2>/dev/null)
echo "reap: $n run(s) cleared"
