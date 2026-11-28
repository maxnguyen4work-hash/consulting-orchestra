# Consulting Orchestra for Claude Code

**Turn a "should we…?" business question into a fact-checked, consulting-grade answer, run the way a real consulting team works.**

An **Engagement Manager** (EM) skill runs the engagement. It frames the problem, splits it into hypotheses and sends each one to its own specialist agent. Independent reviewers then check the work before you see anything. You talk only to the EM.

---

## Why not just ask the AI?

Ask a normal chat AI "Should we enter market X?" and you get one long answer, written in one pass. It sounds confident. Some of its numbers may be made up, and nobody checked them.

| | Plain AI chat | Consulting Orchestra |
|---|---|---|
| **Structure** | Answers whatever you typed | Frames the question first: SCQA, issue tree, a provisional "Day 1 answer" and a short list of the 80/20 hypotheses |
| **Your control** | None until the answer appears | **Gate 1:** you approve the plan before any research starts |
| **Depth** | One context window does everything | **One worker per key hypothesis**, running in parallel. Each gets its own full context. |
| **Sources** | Often vague or invented | Every claim is cited. A separate **fact-checker** opens every source and drops claims it can't find or that the source contradicts. |
| **Confidence** | Everything sounds equally sure | Each finding gets a score, and the wording is limited by that score ("suggests" vs "shows") |
| **Weak findings** | Kept in anyway | Re-tasked back to the worker that owns them, up to 3 times. After that you decide whether to lower the bar, narrow the hypothesis or drop it. |
| **Self-review** | The AI grades its own homework | A **partner-reviewer** with fresh context red-teams the storyline before you see it |
| **Deliverable** | A wall of text | **Gate 2:** you pick 1 of 3 storylines, or ghost decks. The deck is built from a slide reference library and an 80-chart arsenal. |
| **Traceability** | None | A full **audit trail**, plus a replayable `trace.html` org chart of who did what and when |

It also sizes the job first, so you don't pay for the full team when a quick answer will do:

| Tier | When | What runs |
|---|---|---|
| Quick scan | One factual question | EM alone, or with one researcher |
| Rapid assessment | 2–5 hypotheses, for internal use or leadership | Framing, 1–2 specialists, quality check, then a memo |
| Full engagement | Board- or client-ready, with money at stake | The whole team, the fact-checker, the partner review and a deck |

---

## Example

> **You:** `/engagement-manager` Should our mid-size bubble-tea chain open 20 stores in Hanoi next year?

**1. Intake.** The EM asks at most 2 rounds of questions: your budget, your current markets, the deadline and who the output is for. Then it picks a tier, in this case **Full engagement**.

**2. Plan (Gate 1).** You get one compact plan and approve it:
```
PLAN: Hanoi expansion   Tier: Full engagement
Decision: Open 20 stores in Hanoi in 2027, yes or no
Day 1 answer (provisional): Yes, but start with 8 stores in 2 districts
 ★ H1 Hanoi demand for premium tea is large enough      → market-sizer (bar 65)
 ★ H2 Incumbents won't start a price war against us     → competitive-intel (bar 65)
 ★ H3 Rent and labour allow payback in under 24 months  → research-desk (bar 65)
   H4 No licensing blockers                             → research-desk, light
Verification: fact-checker on every ★ claim, partner review before Gate 2
```

**3. Parallel work.** Four workers run at the same time:
- The **market-sizer** builds a bottom-up market size (TAM/SAM/SOM) in real code, with a Monte Carlo range.
- **Competitive-intel** profiles the incumbents and war-games their likely response.
- The **research-desk** pulls rent, wage and licensing data, with citations.

**4. Verification.** The fact-checker opens every cited URL. Suppose a rent figure comes back **"not found"**: that claim is dropped, and H3 is re-tasked for better evidence. A finding that scores below its bar gets sent back again.

**5. Red team.** The partner-reviewer attacks the storyline, for example: *"Payback assumes Ho Chi Minh City ticket sizes. Show Hanoi data or soften the claim."* The EM fixes it before you see anything.

**6. Pick a storyline (Gate 2).** You get 3 ghost decks. They use the same verified facts in different story orders, and one is marked as recommended. You pick one, and the deck is built.

**7. What you get:** the deck or memo, an engagement file with every finding, score and source, and `trace.html`, which replays the whole team's work as an animated org chart.

*Example for illustration only. The orchestra produces whatever your question and the evidence support.*

**Benchmark mode:** run the same question through the orchestra and through a single strong agent (`baseline-analyst`). A `blind-judge` then scores both answers without knowing which is which, so you can test whether the team actually beats one AI.

---

## The team

| Agent | Role |
|---|---|
| `engagement-manager` (skill) | Single point of contact: intake, framing, dispatch, synthesis, gates |
| `research-desk` | Secondary research: official stats, filings, regulations, news, all cited |
| `competitive-intel` | Competitor profiles, pricing and strategy inference, war-games |
| `market-sizer` | Bottom-up TAM/SAM/SOM with top-down cross-checks, Monte Carlo and sensitivity, run as code |
| `fact-checker` | Opens every cited source and confirms each claim, number, unit and date |
| `partner-reviewer` | Red-team partner: approves, or sends back numbered required changes |
| `deck-scout` | Matches each slide to the best reference slide in your deck library |
| `baseline-analyst` / `blind-judge` | Benchmark mode only: the single-agent control and the blind scorer |

## Install

```bash
git clone https://github.com/maxnguyen4work-hash/consulting-orchestra
cp -r consulting-orchestra/skills/engagement-manager ~/.claude/skills/
mkdir -p ~/.claude/agents/consulting && cp consulting-orchestra/agents/*.md ~/.claude/agents/consulting/
```

Restart Claude Code. Then type `/engagement-manager`, or just ask a strategy question such as "should we enter market X?".

**Requirements and notes**
- Research, framing, fact-checking and memos work out of the box.
- Decks need Node + `pptxgenjs`. The EM hands deck building to a separate `framework-deck` skill, which isn't in this repo. Without it, ask for a memo or brief instead.
- `deck-scout` needs your own library of reference decks. Point it at your folder wherever the files say `<your-reference-decks-folder>`.
- The trace, render and market-sizing scripts need Python 3.
- The managers reply in a terse "caveman" style to save tokens. Deliverables are written normally. Remove the "Talk mode" section in `SKILL.md` if you prefer full sentences.

## License

MIT, see [LICENSE](LICENSE).
