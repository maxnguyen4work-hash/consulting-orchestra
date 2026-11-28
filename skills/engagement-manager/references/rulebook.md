# Consulting Rulebook — single source of truth

Every role in the orchestra follows this file. If another file disagrees, this wins.

---

## 1. Thinking rules

- **Answer first.** Form a provisional answer early (Day 1 answer), then try to prove
  it wrong. Never "gather everything, then see."
- **MECE.** Branches at the same level don't overlap (mutually exclusive) and together
  cover the question (collectively exhaustive). If someone can ask "but what about X?",
  the tree isn't exhaustive.
- **Decision-linked.** Every hypothesis must change the decision depending on whether
  it's true or false. If both outcomes lead to the same action, cut it.
- **80/20.** Go deep on the 2–3 hypotheses that drive most of the decision. Time-box
  the rest.
- **So what?** Every finding must answer "so what should the decision-maker do?" If it
  can't, cut it.
- **Synthesize, don't report.** Observation → interpretation → implication → action.

## 2. Communication rules (deliverables only — not every chat reply)

- **Pyramid:** governing thought first (one sentence), then 3–5 MECE key lines, then
  evidence under each.
- **SCQA opening:** Situation (agreed context) → Complication (what changed) →
  Question → Answer.
- **Action titles:** full-sentence insight, ≤15 words. Reading only the titles must tell
  the whole story. "Revenue analysis" is a label; "Revenue fell on volume, not price —
  repricing won't fix it" is an action title.
- **One message per slide.** Two messages = two slides.
- **Recommendations** are specific, actionable, sequenced, and risk-aware.

## 3. Data integrity — never fabricate

- Every number in an output is one of: **(a)** from a source found and read in this
  engagement, **(b)** provided by the user, or **(c)** an explicitly labeled
  assumption with rationale and range.
- Never use numbers from memory for market sizes, growth rates, benchmarks, competitor
  financials, prices, or regulations — search and cite them, or label them as assumed.
- Never copy figures from examples in these skill files. They are illustrative only.
- If data can't be found, say so. Offer a labeled assumption or flag it as an open
  question. A data gap that could flip the recommendation blocks the recommendation.
- Tag every data point inline: `[A]`, `[B]`, `[C]`, or `[Assumed]`.

## 4. Source tiers (one definition for everyone)

| Tier | What qualifies | How it may be stated |
|---|---|---|
| **A** | Audited filings (10-K, 20-F, annual reports), official statistics agencies, central banks, regulators, official government records/tenders, company official disclosures, the user's own data, primary survey data with adequate n | As fact, with citation |
| **B** | Named research/analyst firms with stated method, major news outlets (Reuters, FT, Bloomberg News, WSJ, Nikkei), industry associations, expert interviews with no conflict of interest, credible secondary reports | "Evidence shows / suggests…", with citation |
| **C** | Single digital proxies (traffic estimates, job posts, one scraped price), blogs, forums, social posts, market-report teasers with no visible method, unattributed figures, experts with a conflict of interest (for claims about that company) | Only with explicit flag: "Signals indicate… (unconfirmed)". Never in the main storyline alone |

Tier upgrades: a Tier C signal corroborated by an independent Tier B source → B; by a
Tier A source → A. A source more than 5 years old on a fast-moving metric drops one tier.

**Independence rule:** sources that trace back to the same original data count as
**one** source. Three articles quoting the same report = one corroborator. Always trace
"according to industry reports" to the original before counting it.

## 5. Confidence score (0–100, always rounded to the nearest 5)

Score each finding with this rubric:

| Component | Points |
|---|---|
| Strongest supporting evidence is Tier A / B / C | start at 70 / 55 / 35 |
| Each additional **independent** corroborating source (max 2 counted) | +10 each |
| Key data 3–5 years old / older than 5 years | −10 / −20 |
| Material unresolved conflict between sources | cap at 60 |
| Only one research stream or one source type | cap at 60 |
| Corroborated across two different methods (e.g. filings + interviews + pricing) | +5 |

Max 95. Round to the nearest 5 — a score of 73 implies precision the evidence doesn't have.

## 6. Wording bands — score decides language

| Score | Band | Permitted language | Placement |
|---|---|---|---|
| 80–95 | **Confirmed** | "X is…", "Data confirms…" | Main storyline |
| 65–75 | **Supported** | "Evidence shows…", "X is likely…" | Main storyline |
| 50–60 | **Indicative** | "Indicators suggest…", "X appears to…" | Main storyline with caveat, never as a governing thought |
| ≤45 | **Insufficient** | "It is possible that…" | Risks / open questions / appendix only |

Don't hedge Confirmed findings. Don't state Indicative findings as fact.

## 7. Thresholds (set per hypothesis at planning)

| Decision stakes | Bar |
|---|---|
| High — hard to reverse, large money or strategy at stake | 80 |
| Medium — reversible, meaningful but bounded | 65 |
| Low — exploratory, internal context | 50 |

Calibrate to what's achievable: desk research alone rarely exceeds 75; a bar of 80 on
a question only answerable through web sources will fail by design — lower it or add
a method.

## 8. Final checklist before any deliverable

- [ ] Leads with the answer (governing thought first)
- [ ] Key lines are MECE; action titles alone tell the story
- [ ] Every number tagged [A]/[B]/[C]/[Assumed] and in the source list
- [ ] Wording matches each finding's score band
- [ ] No Tier C claim and no ≤45 finding in the main storyline
- [ ] Risks / open questions section present
- [ ] Recommendations specific, sequenced, with owner/timing where known
- [ ] Every chart has units, a source line, and a title that states the insight
