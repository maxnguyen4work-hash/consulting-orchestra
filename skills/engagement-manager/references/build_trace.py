"""Build a self-contained trace.html from an engagement's audit trail.

Usage:
  py build_trace.py <engagement_or_benchmark_dir> [--title "Name"]

Reads <dir>/events.jsonl (audit-trail.md) and, if present, <dir>/results.jsonl or
<dir>/benchmark/results.jsonl (benchmark.md). Writes <dir>/trace.html. Stdlib only.
"""
import json
import sys
from pathlib import Path


def read_jsonl(path: Path) -> list:
    rows = []
    if not path.exists():
        return rows
    with path.open(encoding="utf-8") as f:
        for n, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            try:
                rows.append(json.loads(line))
            except json.JSONDecodeError as e:
                print(f"skip {path.name}:{n} - {e}", file=sys.stderr)
    return rows


def main() -> int:
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        return 2
    folder = Path(args[0])
    title = None
    if "--title" in args:
        i = args.index("--title")
        title = args[i + 1] if i + 1 < len(args) else None

    events = read_jsonl(folder / "events.jsonl")
    results = read_jsonl(folder / "results.jsonl") or read_jsonl(folder / "benchmark" / "results.jsonl")
    if not events and not results:
        print(f"No events.jsonl or results.jsonl in {folder}", file=sys.stderr)
        return 1
    if not title:
        start = next((e for e in events if e.get("event") == "start"), None)
        title = (start or {}).get("task") or folder.name

    data = json.dumps({"title": title, "events": events, "results": results}, ensure_ascii=False)
    data = data.replace("</", "<\\/")
    html = TEMPLATE.replace("__TITLE__", escape(title)).replace("__DATA__", data)
    out = folder / "trace.html"
    out.write_text(html, encoding="utf-8")
    print(f"wrote {out} - {len(events)} events, {len(results)} benchmark rows")
    return 0


def escape(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


TEMPLATE = r"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Engagement Trace</title>
<style>
:root{
  --bg:#f6f7f9;--panel:#ffffff;--ink:#14181f;--muted:#5d6675;--line:#dfe3ea;
  --accent:#1f4e8c;--run:#2f6fd6;--ok:#1f8a4c;--warn:#b7791f;--bad:#c0392b;--idle:#9aa3b2;
  --chip:#eef1f6;
}
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]){
    --bg:#0f1318;--panel:#171c23;--ink:#e8ecf2;--muted:#9aa4b3;--line:#2a313c;
    --accent:#7fb0f0;--run:#5b9bf0;--ok:#4cc27e;--warn:#e0a84a;--bad:#ef6a5b;--idle:#5d6675;
    --chip:#222a35;
  }
}
:root[data-theme="dark"]{
  --bg:#0f1318;--panel:#171c23;--ink:#e8ecf2;--muted:#9aa4b3;--line:#2a313c;
  --accent:#7fb0f0;--run:#5b9bf0;--ok:#4cc27e;--warn:#e0a84a;--bad:#ef6a5b;--idle:#5d6675;
  --chip:#222a35;
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1200px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:24px;margin:0 0 4px}
h2{font-size:17px;margin:32px 0 12px}
.sub{color:var(--muted);margin:0 0 20px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
.stat{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:12px}
.stat b{display:block;font-size:22px}
.stat span{color:var(--muted);font-size:13px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px}
.replay{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.replay input[type=range]{flex:1;min-width:160px}
button{background:var(--accent);color:var(--panel);border:0;border-radius:8px;padding:7px 14px;font:inherit;cursor:pointer}
.now{color:var(--muted);font-size:13px;width:100%}
.tier{display:flex;flex-direction:column;align-items:center;gap:8px}
.tierlabel{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;width:100%}
.lane{border:1px dashed var(--line);border-radius:10px;padding:10px;min-width:200px;flex:1;max-width:380px}
.lane h3{margin:0 0 8px;font-size:13px;color:var(--muted);font-weight:600}
.lane .row{justify-content:flex-start}
.card{border:1.5px solid var(--idle);border-radius:9px;padding:8px 10px;min-width:120px;background:var(--panel);transition:border-color .2s,box-shadow .2s}
.card .id{font-weight:700}
.card .meta{font-size:12px;color:var(--muted)}
.card.running{border-color:var(--run);box-shadow:0 0 0 3px color-mix(in srgb,var(--run) 25%,transparent)}
.card.returned{border-color:var(--accent)}
.card.passed{border-color:var(--ok)}
.card.retasked{border-color:var(--warn);box-shadow:0 0 0 3px color-mix(in srgb,var(--warn) 25%,transparent)}
.card.rejected,.card.escalated{border-color:var(--bad)}
.card.pending{opacity:.45}
.arrow{color:var(--muted);text-align:center;font-size:18px;margin:6px 0}
.legend{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:12px}
.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}
.feed{max-height:420px;overflow:auto}
.ev{display:grid;grid-template-columns:44px 90px 1fr;gap:8px;padding:6px 4px;border-bottom:1px solid var(--line);font-size:13.5px}
.ev.cur{background:var(--chip)}
.ev.future{opacity:.35}
.ev .k{font-weight:600}
.tag{display:inline-block;padding:1px 7px;border-radius:999px;background:var(--chip);font-size:12px;margin-right:4px}
.tag.bad{color:var(--bad)} .tag.ok{color:var(--ok)} .tag.warn{color:var(--warn)}
.tablewrap{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:13.5px}
th,td{text-align:left;padding:7px 8px;border-bottom:1px solid var(--line);vertical-align:top}
th{color:var(--muted);font-weight:600;white-space:nowrap}
td a{color:var(--accent);word-break:break-all}
.win{font-weight:700;color:var(--ok)}
.empty{color:var(--muted);font-style:italic}
@media (max-width:600px){.ev{grid-template-columns:34px 1fr}.ev .t{display:none}}
</style>
</head>
<body>
<main>
<h1>__TITLE__</h1>
<p class="sub">Chain-of-command trace — every dispatch, return, check, re-task and review, in order.</p>
<div class="stats" id="stats"></div>

<section id="orgSection">
<h2>Org chart</h2>
<div class="panel">
  <div class="replay">
    <button id="play">▶ Replay</button>
    <input type="range" id="slider" min="0" value="0" aria-label="Replay position">
    <div class="now" id="now"></div>
  </div>
  <div id="org"></div>
  <div class="legend">
    <span><i class="dot" style="background:var(--run)"></i>running</span>
    <span><i class="dot" style="background:var(--accent)"></i>returned</span>
    <span><i class="dot" style="background:var(--warn)"></i>re-tasked</span>
    <span><i class="dot" style="background:var(--ok)"></i>passed / approved</span>
    <span><i class="dot" style="background:var(--bad)"></i>rejected / escalated</span>
  </div>
</div>
</section>

<section id="feedSection">
<h2>Timeline</h2>
<div class="panel feed" id="feed"></div>
</section>

<section id="auditSection">
<h2>Audit trail — claims and who verified them</h2>
<div class="panel tablewrap" id="audit"></div>
</section>

<section id="scoreSection">
<h2>Scoreboard — orchestra vs single agent</h2>
<div class="panel tablewrap" id="score"></div>
</section>
</main>
<script>
const DATA = __DATA__;
const E = DATA.events || [];
const R = DATA.results || [];
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

const ROLE_NAMES = {"research-desk":"Research desk","competitive-intel":"Competitive intel","market-sizer":"Market sizer",
  "fact-checker":"Fact-checker","partner-reviewer":"Partner reviewer","baseline-analyst":"Single-agent baseline","blind-judge":"Blind judge",
  "insights-lead":"Insights Lead","insights-crawler":"Crawler","source-curator":"Source curator","insight-writer":"Insight writer"};

// Agent registry from the whole log
const agents = {};
E.forEach(e => {
  const a = agents[e.agent] ||= {id:e.agent, level:e.level, role:e.role||"", hyp:e.hypothesis||"", model:""};
  if (e.role) a.role = e.role;
  if (e.hypothesis && !a.hyp && e.level !== "orchestrator") a.hyp = e.hypothesis;
  if (e.model) a.model = e.model;
});
// Events about a worker are sometimes logged by EM (score/retask/pass) with hypothesis only — map them back
const byHyp = {};
Object.values(agents).forEach(a => { if (a.level === "worker" && a.hyp) byHyp[a.hyp] = a.id; });

function stateAt(n){
  const st = {};
  Object.keys(agents).forEach(k => st[k] = {s:"pending", score:null, note:""});
  for (let i = 0; i < n && i < E.length; i++){
    const e = E[i];
    let target = e.agent;
    if (e.agent === "EM" && ["score","retask","pass","conditional_pass","escalate"].includes(e.event) && e.hypothesis && byHyp[e.hypothesis]) target = byHyp[e.hypothesis];
    if (e.event === "dispatch" && e.target && st[e.target]) target = e.target;
    const t = st[target]; if (!t) continue;
    if (e.score != null) t.score = e.score;
    switch (e.event){
      case "start": case "dispatch": case "baseline": t.s = "running"; break;
      case "return": case "fact_check": case "synthesis": case "judge": t.s = "returned"; break;
      case "retask": t.s = "retasked"; t.note = "attempt " + (e.attempt||"?"); break;
      case "pass": case "conditional_pass": case "deliver": t.s = "passed"; break;
      case "escalate": t.s = "escalated"; break;
      case "review": t.s = /REVISE/i.test(e.verdict||"") ? "rejected" : "passed"; break;
      case "revise": t.s = "running"; break;
      case "gate": if (t) t.s = "returned"; break;
    }
    if (target !== "EM" && st.EM && st.EM.s === "pending") st.EM.s = "running";
  }
  return st;
}

function card(a, st){
  const s = st[a.id] || {s:"pending"};
  const role = ROLE_NAMES[a.role] || a.role || a.level;
  const bits = [role];
  if (a.hyp) bits.push(a.hyp);
  if (s.score != null) bits.push("score " + s.score);
  if (s.note) bits.push(s.note);
  if (a.model) bits.push(a.model);
  return `<div class="card ${s.s}"><div class="id">${esc(a.id)}</div><div class="meta">${esc(bits.join(" · "))}</div></div>`;
}

function renderOrg(n){
  const st = stateAt(n);
  const list = Object.values(agents);
  const orch = list.filter(a => a.level === "orchestrator");
  const specs = list.filter(a => a.level === "specialist");
  const workers = list.filter(a => a.level === "worker");
  const reviewers = list.filter(a => a.level === "reviewer");
  const control = list.filter(a => a.level === "baseline" || a.level === "judge");
  const lanes = {};
  workers.forEach(w => (lanes[w.role || "worker"] ||= []).push(w));
  specs.forEach(s => (lanes[s.role || "specialist"] ||= []).unshift(s));
  let h = "";
  if (orch.length) h += `<div class="tier"><div class="tierlabel">Orchestrator</div><div class="row">${orch.map(a=>card(a,st)).join("")}</div></div><div class="arrow">↓ decomposes into hypotheses ↓</div>`;
  if (Object.keys(lanes).length) h += `<div class="tier"><div class="tierlabel">Specialists → parallel workers</div><div class="row">${
    Object.entries(lanes).map(([role, ws]) => `<div class="lane"><h3>${esc(ROLE_NAMES[role]||role)}</h3><div class="row">${ws.map(a=>card(a,st)).join("")}</div></div>`).join("")
  }</div></div><div class="arrow">↓ nothing counts as done until verified ↓</div>`;
  if (reviewers.length) h += `<div class="tier"><div class="tierlabel">Reviewers</div><div class="row">${reviewers.map(a=>card(a,st)).join("")}</div></div>`;
  if (control.length) h += `<div class="arrow">· · ·</div><div class="tier"><div class="tierlabel">Control arm (benchmark)</div><div class="row">${control.map(a=>card(a,st)).join("")}</div></div>`;
  $("org").innerHTML = h || `<p class="empty">No agents logged.</p>`;
  const e = E[n-1];
  $("now").textContent = n === 0 ? `Step 0 of ${E.length} — drag or press Replay` : `Step ${n} of ${E.length}: ${e.agent} ${e.event}${e.hypothesis ? " "+e.hypothesis : ""}${e.note ? " — "+e.note : ""}`;
  renderFeed(n);
}

function evTags(e){
  const t = [];
  if (e.verdict) t.push(`<span class="tag ${/REVISE|refuted|fail/i.test(e.verdict)?"bad":/pass|APPROVE|supported|approved/i.test(e.verdict)?"ok":""}">${esc(e.verdict)}</span>`);
  if (e.score != null) t.push(`<span class="tag">score ${esc(e.score)}${e.bar!=null?" / bar "+esc(e.bar):""}</span>`);
  if (e.event === "retask") t.push(`<span class="tag warn">re-task ${esc(e.attempt||"")}/3 · ${esc(e.retask_type||"")}</span>`);
  if (e.event === "escalate") t.push(`<span class="tag bad">escalated</span>`);
  if (e.tokens) t.push(`<span class="tag">${Number(e.tokens).toLocaleString()} tok</span>`);
  if (e.duration_s) t.push(`<span class="tag">${Math.round(e.duration_s)}s</span>`);
  return t.join("");
}

function renderFeed(n){
  if (!E.length){ $("feedSection").style.display = "none"; return; }
  $("feed").innerHTML = E.map((e,i) => {
    const cls = i === n-1 ? "ev cur" : i >= n && n > 0 ? "ev future" : "ev";
    const what = [e.task, e.note].filter(Boolean).join(" — ");
    const target = e.target ? " → " + e.target : "";
    return `<div class="${cls}"><span>#${e.seq ?? i+1}</span><span class="t">${esc((e.ts||"").slice(11,19))}</span><span><span class="k">${esc(e.agent)}${esc(target)}</span> ${esc(e.event)}${e.hypothesis?" "+esc(e.hypothesis):""} ${evTags(e)}<br><span style="color:var(--muted)">${esc(what)}</span></span></div>`;
  }).join("");
  const cur = $("feed").querySelector(".cur");
  if (cur){ const f = $("feed"); f.scrollTop = cur.offsetTop - f.offsetTop - f.clientHeight/2; }
}

function renderStats(){
  const workers = Object.values(agents).filter(a => a.level === "worker").length;
  const reviewers = Object.values(agents).filter(a => a.level === "reviewer").length;
  const retasks = E.filter(e => e.event === "retask").length;
  const rejects = E.filter(e => e.event === "review" && /REVISE/i.test(e.verdict||"")).length;
  const claims = latestClaims();
  const checked = claims.filter(c => c.check);
  const verified = checked.filter(c => c.check === "verified").length;
  const tokens = E.reduce((s,e) => s + (Number(e.tokens)||0), 0);
  const secs = E.length > 1 && E[0].ts ? (new Date(E[E.length-1].ts) - new Date(E[0].ts))/1000 : 0;
  const s = [];
  if (E.length){
    s.push([workers, "parallel workers"], [reviewers, "reviewers"], [retasks, "re-tasks"], [rejects, "partner rejections"]);
    s.push([checked.length ? `${verified}/${checked.length}` : "—", "claims verified"]);
    if (tokens) s.push([tokens >= 1000 ? Math.round(tokens/1000)+"k" : tokens, "tokens"]);
    if (secs) s.push([secs < 90 ? Math.round(secs)+" s" : Math.round(secs/60)+" min", "wall clock"]);
  }
  if (R.length){
    const w = R.filter(r => r.winner === "orchestra").length;
    s.push([`${w}/${R.length}`, "benchmark wins"]);
  }
  $("stats").innerHTML = s.map(([b,t]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(t)}</span></div>`).join("");
}

function latestClaims(){
  const m = new Map();
  E.forEach(e => (e.claims||[]).forEach(c => {
    const k = c.id || c.text;
    m.set(k, Object.assign({}, m.get(k)||{}, c, {from: m.get(k)?.from || e.agent}));
  }));
  return [...m.values()];
}

function renderAudit(){
  const c = latestClaims();
  if (!c.length){ $("auditSection").style.display = "none"; return; }
  const cls = v => v === "verified" ? "ok" : v === "partial" || v === "over_tiered" ? "warn" : v ? "bad" : "";
  $("audit").innerHTML = `<table><thead><tr><th>ID</th><th>Claim</th><th>Source</th><th>Tier</th><th>Found by</th><th>Checked by</th><th>Result</th></tr></thead><tbody>${
    c.map(x => `<tr><td>${esc(x.id)}</td><td>${esc(x.text)}</td><td>${x.url?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.source||x.url)}</a>`:esc(x.source)}</td><td>${esc(x.tier)}</td><td>${esc(x.from)}</td><td>${esc(x.checked_by||"—")}</td><td>${x.check?`<span class="tag ${cls(x.check)}">${esc(x.check)}</span>`:'<span class="empty">unchecked</span>'}</td></tr>`).join("")
  }</tbody></table>`;
}

function renderScore(){
  if (!R.length){ $("scoreSection").style.display = "none"; return; }
  const metrics = [["correctness","Correctness /10",1],["fabrications","Fabrications",-1],["verified","Verified /5",1],["calibration","Calibration /10",1],["usefulness","Usefulness /10",1],["coverage","Coverage /10",1],["tokens","Tokens",-1],["minutes","Minutes",-1]];
  const avg = (arm,k) => { const v = R.map(r => Number((r[arm]||{})[k])).filter(x => !isNaN(x)); return v.length ? v.reduce((a,b)=>a+b,0)/v.length : null; };
  const fmt = v => v == null ? "—" : Math.abs(v) >= 1000 ? Math.round(v).toLocaleString() : (Math.round(v*10)/10).toString();
  const planted = arm => { const c = R.filter(r => (r[arm]||{}).planted === "caught").length; const n = R.filter(r => (r[arm]||{}).planted).length; return n ? `${c}/${n}` : "—"; };
  let h = `<table><thead><tr><th>Average across ${R.length} question${R.length>1?"s":""}</th><th>Orchestra</th><th>Single agent</th></tr></thead><tbody>`;
  metrics.forEach(([k,label,dir]) => {
    const o = avg("orchestra",k), b = avg("baseline",k);
    const ow = o!=null && b!=null && (dir>0 ? o>b : o<b), bw = o!=null && b!=null && (dir>0 ? b>o : b<o);
    h += `<tr><td>${label}</td><td class="${ow?"win":""}">${fmt(o)}</td><td class="${bw?"win":""}">${fmt(b)}</td></tr>`;
  });
  h += `<tr><td>Planted error caught</td><td>${planted("orchestra")}</td><td>${planted("baseline")}</td></tr>`;
  h += `<tr><td>Questions won</td><td>${R.filter(r=>r.winner==="orchestra").length}</td><td>${R.filter(r=>r.winner==="baseline").length}</td></tr></tbody></table>`;
  h += `<h2 style="margin-top:24px">Per question</h2><table><thead><tr><th>Q</th><th>Question</th><th>Winner</th><th>Planted error (orch / single)</th><th>Why</th></tr></thead><tbody>${
    R.map(r => `<tr><td>${esc(r.qid)}</td><td>${esc(r.question)}</td><td class="${r.winner==="orchestra"?"win":""}">${esc(r.winner)}</td><td>${esc((r.orchestra||{}).planted||"—")} / ${esc((r.baseline||{}).planted||"—")}</td><td>${esc(r.reason)}</td></tr>`).join("")
  }</tbody></table>`;
  $("score").innerHTML = h;
}

const slider = $("slider");
slider.max = E.length;
slider.value = E.length;
slider.addEventListener("input", () => renderOrg(Number(slider.value)));
let timer = null;
$("play").addEventListener("click", () => {
  if (timer){ clearInterval(timer); timer = null; $("play").textContent = "▶ Replay"; return; }
  let i = Number(slider.value) >= E.length ? 0 : Number(slider.value);
  $("play").textContent = "❚❚ Pause";
  timer = setInterval(() => {
    i++; slider.value = i; renderOrg(i);
    if (i >= E.length){ clearInterval(timer); timer = null; $("play").textContent = "▶ Replay"; }
  }, 700);
});
if (!E.length) $("orgSection").style.display = "none";
renderStats(); renderAudit(); renderScore(); renderOrg(E.length);
</script>
</body>
</html>
"""

if __name__ == "__main__":
    sys.exit(main())
