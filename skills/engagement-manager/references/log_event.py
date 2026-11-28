"""Append one event to an engagement's audit trail (events.jsonl).

Usage:
  py log_event.py <engagement_dir> '<json object>'
  echo '<json object>' | py log_event.py <engagement_dir>

Adds ts (UTC ISO) and seq (1, 2, ...) automatically. See audit-trail.md for the schema.
"""
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

EVENTS = {
    "start", "gate", "dispatch", "return", "fact_check", "score", "retask",
    "pass", "conditional_pass", "escalate", "conflict", "synthesis",
    "review", "revise", "deliver", "baseline", "judge", "note",
}
LEVELS = {"orchestrator", "specialist", "worker", "reviewer", "baseline", "judge", "user"}


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    folder = Path(sys.argv[1])
    raw = sys.argv[2] if len(sys.argv) > 2 else sys.stdin.read()
    try:
        ev = json.loads(raw)
    except json.JSONDecodeError as e:
        print(f"Not valid JSON: {e}", file=sys.stderr)
        return 1
    if not isinstance(ev, dict):
        print("Event must be a JSON object", file=sys.stderr)
        return 1

    missing = [k for k in ("agent", "level", "event") if k not in ev]
    if missing:
        print(f"Missing required field(s): {', '.join(missing)}", file=sys.stderr)
        return 1
    if ev["event"] not in EVENTS:
        print(f"Unknown event '{ev['event']}'. Allowed: {', '.join(sorted(EVENTS))}", file=sys.stderr)
        return 1
    if ev["level"] not in LEVELS:
        print(f"Unknown level '{ev['level']}'. Allowed: {', '.join(sorted(LEVELS))}", file=sys.stderr)
        return 1

    folder.mkdir(parents=True, exist_ok=True)
    path = folder / "events.jsonl"
    seq = 0
    if path.exists():
        with path.open(encoding="utf-8") as f:
            seq = sum(1 for line in f if line.strip())
    ev = {"seq": seq + 1, "ts": datetime.now(timezone.utc).isoformat(timespec="seconds"), **ev}
    with path.open("a", encoding="utf-8") as f:
        f.write(json.dumps(ev, ensure_ascii=False) + "\n")
    print(f"logged #{ev['seq']} {ev['agent']} {ev['event']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
