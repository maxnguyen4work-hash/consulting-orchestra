# Quality Check — score, pass, or re-task

Loaded by the EM at Step 7, for every FINDING block a subagent returns.

---

## 1. Validate the block

Each FINDING must contain: hypothesis ID, verdict (supported / refuted /
inconclusive), score, evidence list (claim + source + tier + date + URL), gaps.
Missing fields → re-task type `format` (doesn't count toward the 3-attempt ceiling).

## 2. Re-score independently

Don't accept the subagent's score as given. Re-score with rulebook §5:
- Check tiers against rulebook §4 (subagents tend to over-tier).
- Trace independence — same original source = one corroborator.
- Use the **fact-checker's results** (SKILL.md Step 7) instead of your own spot-check:
  drop every `not_found` / `contradicted` claim; downgrade `over_tiered` claims to the
  fact-checker's tier; treat `partial` as the narrower claim the source supports. If a
  ★ hypothesis's key claim is dropped, the finding fails. `unreachable` claims count as
  unverified — they can't carry a ★ finding alone. Only spot-check yourself if the
  fact-checker could not run, and log that.

Use the lower of your score and the subagent's.

## 2b. Cross-stream consistency (after all streams return)

Subagents work in isolation, so they can disagree on shared facts without knowing it.
Before verdicts, list every **time-sensitive fact** used by more than one stream —
tariff and duty rates, regulations, prices, exchange rates, latest-period figures,
company events — and check they match. If they don't, the most recent dated Tier A/B
source wins; correct the other finding and log it under Conflicts. (Test run lesson:
one stream used a tariff rate superseded months earlier.)

Also drop any sub-claim whose source doesn't contain it on spot-check, and say so in
the findings log — never keep an unverified number because it "sounds right".

## 2c. Compound or causal findings

If a finding is half-supported because the hypothesis bundled two claims, split it
(H<n>a / H<n>b) and score each part. If it's blocked only on attribution ("is X the
cause?"), narrow it to the observable fact when the decision doesn't hinge on the
cause. Record either change in the task plan.

## 3. Verdict

| Condition | Verdict | Action |
|---|---|---|
| Score ≥ bar, sources check out | **Pass** | To synthesis |
| Score ≥ bar but one key point rests on Tier C, or a spot-check was partial | **Conditional pass** | To synthesis with caveat noted in the findings log |
| Score < bar | **Re-task** | Back to the owning subagent |
| Verdict "inconclusive" | **Re-task** | With narrowing instructions |
| Refuted with score ≥ bar | **Pass** | A refutation is a result — flag if it hits the Day 1 answer |

## 4. Classify before re-tasking

| Type | Meaning | Fix |
|---|---|---|
| `gap` | Needed data never found | Name the exact data point, source type, period |
| `conflict` | Sources disagree | Ask for the specific fact that would resolve it |
| `scope_miss` | Answered an adjacent question | Restate the hypothesis precisely |
| `quality` | Weak sources / bad method | Specify a better source tier or method |
| `structural` | Unanswerable with desk research | Don't re-task — go straight to the user |

## 5. Re-task message (surgical, never "find more")

```
RE-TASK H<n> (attempt <k>/3) — type: <type>
Hypothesis: <full statement>
Missing: <exact data point>
Look in: <specific source types / sites / filings / period>
Return: FINDING block for H<n> only
```

Example of surgical: "Find the official statistics agency figure for <metric> in
<country>, 2023–2025, annual units, not revenue. Tier A only."

## 6. Ceiling

Track attempts per hypothesis in the engagement file. After the 3rd failed attempt,
stop and ask the user:

```
H<n> couldn't reach the bar after 3 attempts.
Best evidence: <summary, score>
Still unknown: <gap>
Options: A) accept at <score> with caveat  B) narrow to "<narrower version>"  C) drop and state as a limitation
```

## 7. Unlock synthesis

Synthesis starts when every hypothesis is passed, conditionally passed, or resolved
by the user. Log any conflicts (don't resolve them here — the synthesizer does).
