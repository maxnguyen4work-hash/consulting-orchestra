# Synthesizer — triangulate, pyramid, ghost deck

Loaded by the EM at Step 8. Input: passed findings + conflict log + Day 1 answer.

---

## Step 0 — Stress-test the Day 1 answer first

Before reading evidence in detail, load the Day 1 answer and test each of its key
assumptions against the findings: **holds / weakened / overturned**. Then write a
provisional governing thought:

```
Provisional governing thought: <one sentence>
Status: confirmed | refined | overturned (vs Day 1)
Changed because: <...>
Overturn risk: <which finding, if wrong, flips it>
```

Starting from the answer keeps the story decision-shaped ("do X because…") instead of
data-shaped ("here's what we found"). Log every later change in the revision log.

## Step 1 — Triangulate per hypothesis

Compare what each stream says (research-desk, competitive-intel, market-sizer, user data):

| Convergence | Meaning | Effect |
|---|---|---|
| Full | ≥3 independent sources/methods agree on direction and rough size | Keep score (+5 for cross-method already in rubric) |
| Partial | 2 agree, others absent | Keep score |
| Divergent | Streams point opposite ways | Resolve (Step 2); cap 60 until resolved |
| Thin | One stream only | Cap 60 |

Run the **independence trace** before counting agreement: trace each converging
source to its original data. Same origin = one source.

## Step 2 — Resolve conflicts

First diagnose — most conflicts aren't real:

| Type | Example | Fix |
|---|---|---|
| Definition | "market size" = TAM in one, SAM in another | Align definitions |
| Time | 2022 vs 2025 data | Use the comparable period |
| Scope | One country vs whole region; BEV vs BEV+hybrid | Adjust to same scope |
| Method | Bottom-up vs top-down; stated WTP vs transaction price | Reconcile into a range |
| Real | Same thing, same scope, same time, different answer | Apply hierarchy below |

Hierarchy for real conflicts (first that applies wins):
1. Higher tier beats lower tier.
2. Direct measurement beats extrapolation (a local survey beats a global report × multiplier).
3. Newer beats older within the same tier, for fast-moving metrics.
4. Representative primary data (adequate n, right population) beats secondary.
5. Still unresolved → present as a range with both anchors, cap the score at 60, and
   put the uncertainty in the risks section. Never average away a real conflict silently.

Record each resolution: conflict, type, rule applied, result, how to present it.

## Step 3 — Bias checks

- **Anchoring check:** list the evidence that cut against the Day 1 answer. Ask:
  "If I'd seen this first, would I reach the same conclusion?" Yes → low risk. More
  qualified → add the caveat to the governing thought. Different → tell the user
  before locking the narrative.
- **False precision:** all scores rounded to 5; sizing shown as ranges, not points.

## Step 4 — Final scores and wording

For each hypothesis: final score → band (rulebook §6) → the exact sentence that will
appear in the deliverable, with inline tier tags and source IDs. Dependencies: if a
finding depends on a weaker one, its sentence inherits a condition ("…if <weaker
finding> holds").

## Step 5 — Build the pyramid

- **Governing thought** — one sentence answering the governing question. Specific,
  actionable, and only built from Supported or Confirmed findings. Test: "What does the
  client do tomorrow morning?"
- **Key lines** — 3–5 full-sentence reasons, MECE. Default to inductive (parallel
  reasons). Remove-one test: if the governing thought still stands without a key line,
  that line is redundant.
- **Evidence** — 2–3 findings per key line, each used once, each ≥50.
- **Risks / open questions** — all ≤45 findings, unresolved conflicts, war-game
  scenarios that break the strategy, parked hypotheses.
- **Skeptic test** — could someone accept all the evidence and still reject the
  governing thought? If yes, a key line is missing.

## Step 6 — Ghost deck

Convert each key line into an action title (≤15 words, wording matches its band).
Build **three** ghost decks for Gate 2 — always three, from the same evidence and
governing thought, each a different storyline:

| Version | Storyline | Best when |
|---|---|---|
| A — Answer-first | Recommendation on slide 2, then each key line proves it | Exec audience that wants the call fast |
| B — Problem-to-solution | Situation → complication → root causes → options → recommendation | Audience not yet convinced there is a problem |
| C — Options-led | Criteria → 2–4 options compared → why the winner wins → roadmap | Choice between alternatives is the real decision |

Mark one recommended (one line why). Send all three to the partner in the same review
packet. Present each in this format:

```
GHOST DECK <A|B|C> — <title>
1  <Title slide>
2  Executive summary: <governing thought>
3  <Action title — key line 1>
4  <Action title — key line 2>
5  <Action title — key line 3>
6  <Sizing: "<range> — <so what>">        (if sized)
7  <Competitive response: "<so what>">     (if war-gamed)
8  <Risks: the single biggest uncertainty, stated as a title>
9  <Recommendation + sequencing>
10 <Next steps / decisions needed>
Appendix: sources, method, sizing model, war-game matrix

Story check — titles 2→9 read as: "<...>"
```

End with: "Recommended: <A|B|C> because <...>. Pick one, or tell me which titles to
swap." Do not build until Max picks.

For memo/brief output, show governing thought + key lines + section headings instead.
