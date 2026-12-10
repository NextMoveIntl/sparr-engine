#!/usr/bin/env bash
# Run one agent role headless.
#   engine/agent.sh <role> <minutes> "<this-run text>"
# The role file in agents/ is the whole brief; the third argument is appended as "## This run".
# Only CLAUDE_CODE_OAUTH_TOKEN reaches the agent. Instagram and ElevenLabs credentials are never in
# its environment: an agent that reads the web must not be able to leak or use them.
#
# Models: a ladder, best first (engine/config.json agents.models, or the ENGINE_MODEL variable as a
# comma-separated list). When a model's usage limit is reached, or it is busy or not available, the
# same role runs again on the next model, inside the same <minutes>. The work folder keeps whatever
# the cut-off attempt wrote, and the next model is told to continue from it.
set -uo pipefail
role="$1"; minutes="$2"; run="${3:-}"
PY=$(command -v python3 || command -v python)
mkdir -p work/logs

ladder="${ENGINE_MODEL:-$("$PY" -c 'import json;print(",".join(json.load(open("engine/config.json",encoding="utf-8")).get("agents",{}).get("models",[])))' 2>/dev/null)}"
IFS=',' read -r -a models <<< "${ladder// /}"
[ ${#models[@]} -eq 0 ] && models=("")          # no ladder at all: the account's default model

prompt="work/logs/${role}-prompt.md"
deadline=$(( $(date +%s) + minutes * 60 ))
code=1; cut=""

for i in "${!models[@]}"; do
  model="${models[$i]}"
  rest=$(IFS=','; echo "${models[*]:$((i+1))}")
  left=$(( (deadline - $(date +%s)) / 60 ))
  if [ "$left" -lt 3 ]; then echo "::warning::${role}: no time left to try ${model:-the default model}"; break; fi
  {
    cat "agents/${role}.md"
    printf '\n\n## This run\n\n%s\n\nToday is %s UTC (%s in Amman). The repository root is the current directory. You are unattended: do not ask questions, decide and finish.\n' \
      "$run" "$(date -u +'%F %H:%M')" "$(TZ=Asia/Amman date +'%F %H:%M')"
    if [ -n "$cut" ]; then
      printf '\nAn earlier attempt at this same run was cut off before it finished (%s). It may have left files half written. Read what is already there first, keep what is sound, and finish the run; do not start again from nothing.\n' "$cut"
    fi
  } > "$prompt"
  log="work/logs/${role}-$(date +%s)-$i.json"
  echo "=== ${role} on ${model:-the default model} (${left} min left) ==="
  env -i HOME="$HOME" PATH="$PATH" LANG=C.UTF-8 TZ=UTC GL=swangle \
    CLAUDE_CODE_OAUTH_TOKEN="${CLAUDE_CODE_OAUTH_TOKEN:?CLAUDE_CODE_OAUTH_TOKEN is not set}" \
    timeout "${left}m" claude -p --dangerously-skip-permissions --output-format json \
    ${model:+--model "$model"} ${rest:+--fallback-model "$rest"} ${ENGINE_EFFORT:+--effort "$ENGINE_EFFORT"} \
    < "$prompt" > "$log" 2> "$log.err"
  code=$?
  if [ $code -eq 124 ]; then echo "::warning::${role} hit its ${minutes} minute limit"; break; fi

  # 0 = finished, 3 = the model could not be used (limit, busy, not available), 1 = any other failure
  "$PY" - "$log" "$log.err" <<'PY'
import json, re, sys
LIMIT = re.compile(r"usage limit|hit your [\w\s-]*limit|limit reached|limit will reset|rate.?limit|too many requests|\b429\b|overloaded|\b529\b|quota|"
                   r"may not exist|unrecognized_model|not have access|invalid model|model[^.\n]{0,60}(not available|unavailable|not found|not supported)|credit balance", re.I)
err = ""
try: err = open(sys.argv[2], encoding="utf-8", errors="replace").read()[-2000:]
except Exception: pass
try:
    d = json.load(open(sys.argv[1], encoding="utf-8"))
except Exception as e:
    print("no readable result:", e)
    # This repository is public and so are its run logs: never print what the agent wrote or read.
    # The full result stays in work/logs, which only leaves the machine encrypted.
    if err.strip(): print("stderr (last line):", err.strip().splitlines()[-1][:200])
    sys.exit(3 if LIMIT.search(err) else 1)
text = d.get("result") or ""
turns = d.get("num_turns") or 0
used = ", ".join((d.get("modelUsage") or {}).keys())
print(f"--- {d.get('subtype','?')} · turns {turns} · {round((d.get('duration_ms') or 0)/60000)} min{' · ' + used if used else ''} ---")
print(f"result: {len(text)} chars, kept in {sys.argv[1]}")
if not d.get("is_error"): sys.exit(0)
# An error that names a limit, or one before any work was done, is about the model and not the task.
sys.exit(3 if (LIMIT.search(text[-1500:] + err) or turns <= 1) else 1)
PY
  verdict=$?
  if [ $verdict -eq 0 ]; then
    code=0
    echo "${role} ${model:-default} $(date -u +%FT%TZ)" >> work/logs/models.txt
    if [ "$i" -gt 0 ]; then
      echo "::notice::${role} ran on ${model}: ${models[0]} could not be used (${cut})"
      [ -n "${GITHUB_STEP_SUMMARY:-}" ] && echo "- \`${role}\` ran on **${model}**, not ${models[0]}: ${cut}" >> "$GITHUB_STEP_SUMMARY"
    fi
    break
  fi
  [ $code -eq 0 ] && code=1
  if [ $verdict -ne 3 ]; then break; fi          # a real failure: another model would not fix it
  cut="${model:-the default model} reached its usage limit or was not available"
  echo "::warning::${role}: ${cut}; trying ${models[$((i+1))]:-nothing, the ladder is finished}"
done
exit $code
