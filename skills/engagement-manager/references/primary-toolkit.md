# Primary Research Toolkit — on demand only

Claude cannot field surveys or run interviews. Use this file only to (a) **design**
instruments the user will field, or (b) **analyze** primary data the user brings back.
Any data analysis runs as real code on the user's file — never estimate statistics by eye.

---

## A. Ethics and data protection (always, before designing anything)

- Consent statement on every instrument: purpose (generic, client not named), voluntary,
  confidential, how data is stored and when it's deleted, contact for questions.
- Collect the minimum personal data. Keep contact details separate from responses,
  linked by a random ID; delete the link after fieldwork validation.
- Anonymize transcripts before analysis ("[Executive A, Company 1]").
- Note the data-protection law of each respondent country (e.g. Vietnam Decree
  13/2023, Thailand PDPA, Singapore PDPA, Indonesia PDP Law, EU GDPR) and flag any
  cross-border transfer for the user to check with their legal/compliance team.
- Expert recruitment screener asks about conflicts of interest (employment, paid
  advisory, equity, board roles in the last 12 months). COI experts: include with
  disclosure, and treat their claims about that company as Tier C.

## B. Sampling and sample size

1. Define the population: who, where, when, exclusions.
2. Method: stratified quota for surveys; purposive for expert interviews.
3. Sample size for a proportion: `n = Z² × p(1−p) / e²` (95% → Z = 1.96; unknown p → 0.5).
   95% confidence, ±5% margin → n ≈ 385. Finite population: `n / (1 + (n−1)/N)`.
4. Each subgroup you want to compare needs its own n ≥ 100.
5. To recruit: `n ÷ expected completion rate` (warm list 30–50%, qualified panel
   15–25%, cold outreach 5–10%).
6. Qualitative: aim for saturation, not significance — experts 5–8 (homogeneous) to
   8–12 (mixed); customer depth interviews 8–12 per segment. Never claim statistical
   significance from interviews.
7. Screener: 5–8 questions, < 3 minutes, at least one hard knockout, doesn't reveal
   the topic or sponsor.

## C. Survey design

1. **Measurement map first:** hypothesis → construct → question type → scale. If a
   hypothesis can't be measured by survey, say so and route it to desk research.
2. Flow: screener → warm-up → core → willingness-to-pay → profiling → close.
3. Question rules: one idea per question, neutral wording, balanced scales (5-point
   Likert), "don't know" where honest, randomize option order, ≤15 minutes total.
4. WTP: Van Westendorp (4 price questions → acceptable price range) for early
   pricing; Gabor-Granger or conjoint for sharper price/feature trade-offs.
5. Quality controls: one attention check, speeder cut-off (< 1/3 of median time),
   straight-lining check.
6. Pre-test with 5 people (think-aloud), then a soft launch (~10% of sample) before
   full fielding.

## D. Interview discussion guide

Sections: intro + consent (3–5 min) → rapport/context (5–10) → core by hypothesis
(20–40) → projective/future (5–10) → close (3–5): "anything we missed?" and "who else
should I talk to?"

For each core question write: an open, non-leading opener; 3–5 probes (elaborate,
clarify, concrete example, why-ladder, contrast); and one devil's-advocate question.
Add facilitator notes: [PROBE], [LISTEN FOR], [SKIP IF], [TIME CHECK].
Include a debrief template: key quotes, verdict per hypothesis (support/refute/unclear),
surprises, follow-ups.

## E. Analyzing survey data (run code — `py` on Windows)

| Question | Test |
|---|---|
| Mean vs a benchmark | One-sample t-test |
| Two group means | Welch's t-test (Mann-Whitney if non-normal) |
| 3+ group means | ANOVA (Kruskal-Wallis if non-normal) |
| Proportion vs benchmark / two proportions | z-test |
| Two categorical variables | Chi-square (expected count ≥ 5 per cell) |
| Relationship | Pearson (Spearman if non-linear/outliers) |

- α = 0.05 (0.01 for high-stakes hypotheses). Report effect size with every test
  (Cohen's d, Cramér's V, r, η²) — significant but tiny effects aren't actionable.
- Sanity check: t = (mean − benchmark) ÷ (SD ÷ √n). Recompute, don't eyeball.
- **Multiple comparisons:** testing several hypotheses or many cross-tabs on one
  dataset → apply Benjamini-Hochberg FDR across the family. Results that fail after
  correction are "exploratory", not findings.
- p-value ≠ probability the hypothesis is true; "not significant" ≠ "no effect".
- Output a FINDING block (same format as subagents) with tier A for a representative
  sample of adequate n, B otherwise.

## F. Analyzing interview transcripts

1. Build a codebook per hypothesis (code, definition, include/exclude rule, example).
2. Code every transcript; allow new codes for surprises.
3. Track saturation: new codes per interview — stop when 2–3 consecutive interviews add none.
4. Report each theme as "<k> of <n> respondents" with 1–2 anonymized quotes. Never
   turn interview counts into percentages of a market.
5. Check COI concentration: if most supporting voices share one affiliation, say so.
6. Output FINDING blocks; interview-only findings are Tier B and capped by the rulebook's
   one-stream rule.
