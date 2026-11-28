# Consulting Orchestra for Claude Code

A team of AI agents that runs a consulting engagement from start to finish. An **Engagement Manager** skill leads it, and **8 specialist subagents** do the work.

## How it works

1. **Intake & framing**: the Engagement Manager sizes the job, frames the problem and writes the hypotheses to test.
2. **Parallel fan-out**: one worker per hypothesis: `research-desk`, `competitive-intel`, `market-sizer`.
3. **Independent checks**: `fact-checker` opens every cited source, and `partner-reviewer` red-teams the storyline before anything counts as done.
4. **Synthesis & deck**: the approved ghost deck goes to a deliverable skill. `deck-scout` matches each slide to a reference layout, and an 80-chart arsenal (`chart-arsenal.md`) covers the visuals.
5. **Audit trail**: every step is logged, and you can replay it as an org-chart trace.

**Benchmark mode** runs the orchestra against a single-agent control (`baseline-analyst`). A `blind-judge` then scores both answers without knowing which is which.

## Contents

```
skills/engagement-manager/   SKILL.md + references (rulebook, framer, synthesizer, deck kit, chart arsenal, trace tools)
agents/                      baseline-analyst, blind-judge, competitive-intel, deck-scout,
                             fact-checker, market-sizer, partner-reviewer, research-desk
```

## Install

```bash
git clone https://github.com/maxnguyen4work-hash/consulting-orchestra
cp -r consulting-orchestra/skills/engagement-manager ~/.claude/skills/
mkdir -p ~/.claude/agents/consulting && cp consulting-orchestra/agents/*.md ~/.claude/agents/consulting/
```

Then in Claude Code type `/engagement-manager`, or just ask a strategy question such as "should we enter market X?".

**Optional:** the deck builder needs Node + `pptxgenjs`, and some trace and render scripts need Python 3. `deck-scout` looks for a folder of reference decks. Set its path where the files say `<your-reference-decks-folder>`.

## License

MIT, see [LICENSE](LICENSE).
