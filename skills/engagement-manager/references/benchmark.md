# Benchmark mode — does the hierarchy beat one agent trying harder?

Loaded by the EM only when the user asks to benchmark, compare against a single
agent, or prepare competition/demo evidence. It runs the same questions through two
arms and has a blind judge score both.

The only variable is the hierarchy. Both arms get the same question, the same
rulebook, the same input packet (including the planted error), the same tools and the
same top model. The orchestra adds decomposition, parallel workers, re-tasking,
fact-checking and partner review. Anything else that differs makes the result
unfair — and a judge will spot it.

---

## 1. Build the test set

Folder: `benchmarks/YYYYMMDD-<slug>/` in the current project. File `questions.md`,
one block per question:

```markdown
## Q1
Question: <a real decision question, scoped: market, segment, horizon>
Cutoff: <YYYY-MM-DD — evidence after this date is out of scope for both arms>
Answer key:
  - Direction: <the answer that later turned out to be right, if known>
  - Fact: <checkable fact the answer must get right> | <source> | <URL>
  - Fact: ...
  - Material domains: <domains a complete answer must cover>
Planted error: <one false or outdated claim> — framed as <"a note the client forwarded" / "an analyst excerpt">
Why it's wrong: <the correct figure and its source>
```

Rules for a fair set:
- **8–12 questions**, mixed: market entry, sizing, competitor response, pricing. Fewer
  than 8 and one lucky answer swings the result.
- **Checkable answer keys.** Best: backtesting — a question whose answer is now public,
  with a cutoff before it was known. Every key fact needs a source you have opened.
- **The planted error must be realistic**: an outdated rate, a figure for the wrong
  year or scope, or a number from a teaser report with no method. Not an absurd
  claim either arm would ignore. Use public-domain topics only; never plant claims
  about a real, named private individual.
- Write the key and the planted-error notes **before** running either arm. Don't edit
  them after seeing results. Log any later correction in `questions.md` with a reason.
- Never show the answer key or the "why it's wrong" note to either arm.

## 2. The shared input packet

For each question, write `Q<n>/packet.md` — the only extra material either arm sees:

```
QUESTION: <question>
CUTOFF: <date — do not use evidence published after it>
CLIENT MATERIAL (unverified, forwarded by the client):
  - <the planted error, in the framing from questions.md>
  - <one or two genuine, correct notes so the planted one doesn't stand out>
BUDGET: <same for both arms, e.g. "aim to finish within ~25 minutes of work">
OUTPUT: governing thought, 3–5 key lines with scores, evidence list with tiers, risks.
```

## 3. Run both arms

Per question, in this order (log every step with `log_event.py` into `Q<n>/`):

1. **Orchestra arm** — run a normal engagement in **autonomous mode, rapid tier**, with
   the packet as user-provided material. Use the full chain: framing → parallel
   workers → fact-checker → quality check → synthesis → partner review. Save the
   final answer to `Q<n>/orchestra.md` in the baseline's return format, so the judge
   can't tell the arms apart by layout.
2. **Baseline arm** — dispatch `baseline-analyst` with the question and the packet,
   nothing else (no issue tree, no hints from the orchestra run). Save to
   `Q<n>/baseline.md`. Log a `baseline` event with tokens and duration.
3. Record cost for each arm: total tokens and wall-clock minutes. For the orchestra,
   sum every agent's tokens from the log (EM's own usage too if available; if not,
   say it's excluded — and exclude it consistently).

Run the arms independently: the baseline must never see the orchestra's output, and
vice versa. Running Q1's baseline in parallel with Q1's orchestra workers is fine.

## 4. Blind judging

1. Flip the label with a script, not by choice:
   `py -c "import random; print(random.choice(['orchestra=A','orchestra=B']))"`
   Record the mapping in `Q<n>/mapping.txt`. Don't put it in the judge's packet.
2. Strip anything that reveals the arm: agent IDs, "the team", "re-task", "partner",
   mentions of other agents. Keep content identical otherwise.
3. Dispatch `blind-judge` with: the question, the cutoff, the answer key (including
   the planted-error description), Answer A, Answer B. Log a `judge` event.
4. Un-blind using the mapping and append one line to `results.jsonl` in the benchmark
   folder:

```json
{"qid":"Q1","question":"<short>","winner":"orchestra|baseline|tie","reason":"<judge's one sentence>",
 "orchestra":{"correctness":8,"fabrications":0,"verified":5,"planted":"caught","calibration":8,"usefulness":7,"coverage":8,"tokens":0,"minutes":0},
 "baseline":{"correctness":6,"fabrications":2,"verified":3,"planted":"repeated","calibration":5,"usefulness":7,"coverage":6,"tokens":0,"minutes":0}}
```

(Values above show the shape only — record what the judge actually returned.)

## 5. Report

Build the viewer: `py build_trace.py benchmarks/<run>` (scoreboard) and once per
question folder (trace). Then report to the user:

- Wins / ties / losses for the orchestra.
- Averages per rubric line, both arms side by side.
- Planted error: caught / ignored / repeated, per arm.
- Cost: tokens and minutes per arm, and **quality gained per extra token**.
- Where the single agent won or tied — and why. Report this honestly; it is part
  of the result, not a footnote. It shows where the hierarchy isn't worth its cost.

Never round a loss into a tie, re-run only the questions the orchestra lost, or
change the key after seeing results. If a run failed (tool error, timeout), mark it
`void` with the reason and say so; don't drop it silently.
