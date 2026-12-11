#!/usr/bin/env bash
# Stop hook: before a session ends, remind Claude to save a session log entry in
# konanholt/claude-work (sessions/). Skips if that repo isn't attached, if an entry was
# written in the last 3 hours, or if the hook already fired once this stop (no loops).
input=$(cat)
if printf '%s' "$input" | python3 -c 'import sys,json; sys.exit(0 if json.load(sys.stdin).get("stop_hook_active") else 1)' 2>/dev/null; then
  exit 0
fi
LOG=/home/user/claude-work/sessions
[ -d "$LOG" ] || exit 0
if [ -n "$(find "$LOG" -name '2*.md' -mmin -180 2>/dev/null | head -1)" ]; then
  exit 0
fi
python3 - <<'PY'
import json
print(json.dumps({"decision": "block", "reason":
  "Before ending: save this session's log. Add sessions/YYYY-MM-DD-topic.md in konanholt/claude-work "
  "(goal, what was done, decisions and preferences, lessons, open items) and a row in sessions/INDEX.md, "
  "push it on a branch and open a draft PR. No secrets or personal details. "
  "If nothing worth recording happened, say so in one line and finish."}))
PY
exit 0
