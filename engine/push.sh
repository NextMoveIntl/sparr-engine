#!/usr/bin/env bash
# Commit the given paths and push them to main, safe against every other run pushing at the same time.
#   bash engine/push.sh "<message>" <path>...
#
# The engine lives in two repositories: this public one (code, studio) and the private state repo
# mounted at ./data and ./standards (.github/actions/state). Each path is committed to the repository
# that really holds it, found through the mount, so callers never need to know which is which.
#   code repo   pushed to $PUSH_URL, else origin
#   state repo  pushed to $STATE_PUSH_URL, else origin
# Rebases with --autostash (a dirty work tree never blocks a push: that is how "File it" failed on
# 2026-12-09 while the job reported success), retries with a growing pause, and exits non-zero only if a
# commit truly could not land, so a caller can stop instead of acting on state nobody will see.
set -uo pipefail
msg="$1"; shift
[ $# -eq 0 ] && set -- data
here=$(pwd -P)
declare -A groups=()
for p in "$@"; do
  [ -e "$p" ] || [ -L "$p" ] || git ls-files --error-unmatch -- "$p" >/dev/null 2>&1 || [ -e "$(dirname "$p")" ] || continue
  real=$(realpath -m "$p")
  probe="$real"; while [ ! -d "$probe" ]; do probe=$(dirname "$probe"); done
  top=$(git -C "$probe" rev-parse --show-toplevel 2>/dev/null) || continue
  top=$(realpath "$top")
  rel=$(realpath -m --relative-to="$top" "$real")
  groups[$top]="${groups[$top]:-} $rel"
done
[ ${#groups[@]} -eq 0 ] && { echo "push: nothing to commit"; exit 0; }

rc=0
for top in "${!groups[@]}"; do
  if [ "$top" = "$here" ]; then remote="${PUSH_URL:-origin}"; label=code; else remote="${STATE_PUSH_URL:-origin}"; label=state; fi
  # shellcheck disable=SC2086
  ( cd "$top"
    git add -A -- ${groups[$top]} 2>/dev/null || true
    if git diff --cached --quiet; then echo "push ($label): nothing to commit"; exit 0; fi
    git commit -q -m "$msg" || { echo "push ($label): commit failed"; exit 1; }
    for i in 1 2 3 4 5 6; do
      if git pull -q --rebase --autostash "$remote" main 2>/tmp/push.err && git push -q "$remote" HEAD:main 2>>/tmp/push.err; then
        echo "push ($label): landed (try $i)"; exit 0
      fi
      echo "push ($label): try $i failed: $(tail -2 /tmp/push.err | sed 's#x-access-token:[^@]*@#***@#g' | tr '\n' ' ')"
      git rebase --abort >/dev/null 2>&1 || true
      sleep $(( i * 5 + RANDOM % 7 ))
    done
    echo "::error::push ($label): could not land \"$msg\" after 6 tries"; exit 1 ) || rc=1
done
exit $rc
