# Problem Framer — SCQA, issue tree, Day 1 answer

Loaded by the EM at Step 4. Output goes into the engagement file and Gate 1.

---

## 1. Crisp problem statement

One sentence covering: the decision, the decision-maker, the deadline, the
constraints, and what "solved" looks like.

- Weak: "Sales are declining."
- Strong: "Which two levers should <company> pull to recover <X> margin points in
  <segment> by <date>, without new capex?"

If you can't write it, the brief isn't ready — go back to intake.

## 2. SCQA

- **Situation** — ≤3 sentences of undisputed context. No contested claims.
- **Complication** — what changed or is unknown; why decide now. If the Situation could
  describe 10 other companies, sharpen the Complication.
- **Question** — one sentence, starts with Should / What / How / Which, and some answer
  to it must change the decision.
- **Answer (hypothesis)** — the user's current bet or your best provisional view.
  Specific and falsifiable.

## 3. Issue tree (two levels, max 9 hypotheses)

Pick a decomposition logic and state it:

| Question type | Logic |
|---|---|
| Market entry / new segment | Market attractiveness × Ability to win × Execution risk |
| Competitive response | Threat severity × Response options × Our capability |
| Investment / M&A | Strategic fit × Financial value × Integration risk |
| Growth | Core (price/volume/mix) × Adjacencies × Inorganic |
| Profitability | Revenue (volume × price × mix) × Cost (fixed × variable) |
| Operational problem | Root cause × Impact × Remedy |

Rules:
- Level 1: 2–4 domains, noun phrases, logically parallel.
- Level 2: 2–3 hypotheses per domain, written as assertive, directional, falsifiable
  sentences with a scope/time boundary: `<subject> <direction verb> <claim> <boundary>`.
- Each hypothesis is testable by one subagent. If it needs two, split it.
- **One claim per hypothesis.** If the sentence contains "and", "while", "but", or
  two thresholds (e.g. "≥1bn tags **and** >10% growth"), split it into H<n>a / H<n>b —
  each gets its own verdict, score, and bar. Compound hypotheses come back
  half-supported and have to be split at the quality check anyway.
- **Claim, not cause.** Test what is happening before testing why. "Exports slow to
  <5% growth in 2026" is testable; "Tariffs cause exports to slow" needs attribution
  that desk research rarely settles — only add the causal version if the decision
  depends on the cause, and give it a lower bar.
- Run the MECE test at both levels before moving on.

Failure modes: activity nodes ("analyze competitors") instead of claims; factor lists
without direction; compound claims (two thresholds in one sentence); causal claims
where the fact alone would decide; overlapping nodes; a missing domain (often
execution risk); more than two levels.

## 4. Prune decorative hypotheses

For each hypothesis write:
- **If supported →** <the action this enables>
- **If refuted →** <the action this forces>

If both lead to the same action, the hypothesis is decorative — drop it and list it
under "Not testing" in the plan.

## 5. Rank: impact ÷ effort

| Impact | Score | Test |
|---|---|---|
| Critical | 3 | If false, the recommendation flips |
| Significant | 2 | If false, a major element changes |
| Marginal | 1 | If false, it's refined, not reversed |

| Effort | Score | Test |
|---|---|---|
| Low | 1 | Answerable from public sources quickly |
| Medium | 2 | Needs several sources, filings, or analysis |
| High | 3 | Needs primary data the user must collect |

Ratio = impact ÷ effort. Priority: **≥2.0 must do · 1.0–1.9 should do · <1.0 park**
(a parked hypothesis is stated as a limitation).

## 6. Day 1 answer

One provisional sentence — specific, directional, actionable — plus:
- Confidence in it: low / medium / high
- 2–3 key assumptions it rests on
- Revisit trigger: which hypothesis, if refuted, overturns it

## 7. 80/20 focus list

The 2–3 hypotheses whose verdicts would let you make the recommendation even if
everything else stays inconclusive. Mark them ★. Focus hypotheses get full depth; all
others are light and time-boxed.

## 8. Task plan

For each surviving hypothesis assign:

| Needs… | Subagent |
|---|---|
| Market data, benchmarks, filings, regulations, macro, published reports | `research-desk` |
| Competitor moves, pricing, digital signals, likely responses, war-game | `competitive-intel` |
| TAM/SAM/SOM, share, revenue potential, scenarios | `market-sizer` |
| Survey/interview design or analysis of user-supplied primary data | EM, using `primary-toolkit.md` |

Set each bar from rulebook §7. Note that `market-sizer` may depend on `research-desk`
inputs — if so, let it source its own inputs rather than wait (keep streams parallel).
