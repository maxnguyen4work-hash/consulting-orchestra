# Audit trail — event log + trace viewer

Every engagement (rapid or full, and every benchmark run) keeps a machine-readable
log next to `engagement.md`: `events.jsonl`, one JSON object per line. The engagement
file is for people to read; the event log is the system of record that feeds the trace
viewer and the benchmark scoreboard.

Paths:
- Logger: `~/.claude/skills/engagement-manager/references/log_event.py`
- Viewer builder: `~/.claude/skills/engagement-manager/references/build_trace.py`

```bash
py "<refs>/log_event.py" "<engagement_dir>" '{"agent":"EM","level":"orchestrator","event":"start","task":"<title>"}'
py "<refs>/build_trace.py" "<engagement_dir>"      # writes <engagement_dir>/trace.html
```

The logger adds `seq` and `ts`. Log at the moment it happens — never reconstruct the
log afterwards from memory.

## Agent IDs

Each agent instance gets one stable ID for the whole engagement:

| Who | ID pattern | level |
|---|---|---|
| Engagement Manager | `EM` | orchestrator |
| Research-desk worker on H1 | `RD-H1` | worker |
| Competitive-intel worker on H2 | `CI-H2` | worker |
| Market-sizer worker on H4 | `MS-H4` | worker |
| Bundled light hypotheses (one worker) | `RD-L` | worker |
| Fact-checker, round n | `FC-<n>` | reviewer |
| Partner reviewer | `PR` | reviewer |
| Single-agent baseline (benchmark) | `BASE-<Qid>` | baseline |
| Blind judge (benchmark) | `JUDGE-<Qid>` | judge |
| The user (gates) | `USER` | user |

`role` is the agent type (`research-desk`, `competitive-intel`, `market-sizer`,
`fact-checker`, `partner-reviewer`, `baseline-analyst`, `blind-judge`). `parent` is the
ID of whoever dispatched it — always `EM` in this orchestra.

## Fields

| Field | Required | Example |
|---|---|---|
| `agent` | yes | `"RD-H1"` |
| `level` | yes | `orchestrator · worker · reviewer · baseline · judge · user` (`specialist` is allowed for a lead that manages workers) |
| `event` | yes | see below |
| `role` | on first event of an agent | `"research-desk"` |
| `parent` | on `dispatch` | `"EM"` |
| `hypothesis` | when about one | `"H1"` |
| `task` | on `start`, `dispatch` | short text |
| `verdict` | on `return`, `score`, `review`, `judge` | `supported`, `pass`, `REVISE`… |
| `score`, `bar` | on `return`, `score` | `65`, `65` |
| `attempt` | on `retask` | `2` |
| `retask_type` | on `retask` | `gap · conflict · scope_miss · quality · structural · format` |
| `claims` | on `return`, `fact_check` | list, see below |
| `tokens`, `duration_s` | on `return` (copy from the Agent tool's result) | `48210`, `312` |
| `model` | on `dispatch` | `"sonnet"` |
| `note` | any | one short sentence |

`claims` items: `{"id":"H1-E2","text":"<claim with number, unit, year>","source":"<title, publisher>","url":"<URL>","tier":"A","check":"verified","checked_by":"FC-1"}`.
Workers' `return` events carry claims without `check`; the `fact_check` event repeats
them with `check` and `checked_by` filled in.

## Events

| Event | When |
|---|---|
| `start` | EM opens the engagement |
| `gate` | Gate 1 / Gate 2 shown and answered (`verdict`: approved / auto-approved / changed) |
| `dispatch` | EM sends a task to a worker or reviewer |
| `return` | A worker or reviewer comes back |
| `fact_check` | Fact-checker results for a claim list |
| `score` | EM's independent re-score of a finding |
| `retask` | EM sends a finding back (with `attempt`, `retask_type`, `note` = what's missing) |
| `pass` / `conditional_pass` | Finding unlocked for synthesis |
| `escalate` | Ceiling hit or structural gap → user |
| `conflict` | Cross-stream conflict found and resolved |
| `synthesis` | Provisional governing thought written (`note` = the sentence) |
| `review` | Partner verdict (`verdict` = APPROVE / REVISE, `note` = required changes count) |
| `revise` | EM applied partner changes |
| `deliver` | Deliverable produced |
| `baseline` / `judge` | Benchmark arms (see benchmark.md) |
| `note` | Anything else worth showing on the timeline |

## Trace viewer

`build_trace.py` writes a self-contained `trace.html`:
- **Org chart** — EM → worker lanes per specialist role → reviewers, coloured by state
  (running, returned, re-tasked, passed, escalated). A replay slider steps through the
  log so the hierarchy can be watched working, event by event.
- **Timeline** — every event in order, with re-tasks and partner rejections highlighted.
- **Audit trail** — every claim → source → tier → who checked it → verdict.
- **Scoreboard** — if `benchmark/results.jsonl` exists in the folder (see benchmark.md).

Run it at the end of every rapid/full engagement and at each phase in demo mode.
