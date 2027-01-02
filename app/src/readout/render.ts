import { GROUPS, STEP_INFO, checkReadout, type CycleStep, type Fix, type Readout, type StepId } from "./model.js";

/**
 * HTML for the readout and the pilot offer screen. Rendered on the server, no client framework.
 * Export to PDF is the browser's print, with one section per landscape page.
 */

const esc = (x: unknown) =>
  String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const pct = (count: number, of: number) => (of ? `${Math.round((count / of) * 100)}%` : "–");
const frac = (c?: { count: number; of: number }) => (c ? `${c.count} of ${c.of}` : "–");
const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const safeUrl = (u?: string) => (u && /^https:\/\//.test(u) ? u : undefined);

const link = (x: { label: string; url?: string }) => (safeUrl(x.url) ? `<a href="${esc(x.url)}">${esc(x.label)}</a>` : esc(x.label));

const VERDICT_WORDS: Record<string, string> = { right: "right", wrong: "wrong", stale: "stale", unverifiable: "couldn't verify" };

const caveats = (r: Readout) =>
  r.caveats.length ? `<div class="caveat"><strong>Read with care:</strong><ul>${r.caveats.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>` : "";

const proposedNote = (what: string) => `<div class="proposed-note"><strong>Proposed:</strong> ${esc(what)}</div>`;

const stepLabel = (s: StepId) => STEP_INFO[s].name;

/** The eight buying steps grouped by the test that covers them, for the strips in the frame and the fixes. */
const STEP_GROUPS: { label: string; steps: StepId[] }[] = [
  { label: "Choice test", steps: ["frame", "discover", "evaluate"] },
  { label: "Rollout test", steps: ["trial", "integrate", "approve"] },
  { label: "Not tested yet", steps: ["operate", "renew"] },
];
const grouped = (cls: string, cell: (s: StepId) => string) =>
  `<div class="${cls} groups">${STEP_GROUPS.map((g) => `<div class="grp g-${g.steps.length}"><div class="grp-h">${esc(g.label)}</div><div class="grp-steps" style="grid-template-columns:repeat(${g.steps.length},1fr)">${g.steps.map(cell).join("")}</div></div>`).join("")}</div>`;

const pending = (what: string, note?: string) =>
  `<div class="pending"><strong>Waiting on results:</strong> ${esc(what)}${note ? `<br><span>${esc(note)}</span>` : ""}</div>`;

const REASON_WORDS: Record<string, string> = {
  cost: "cost",
  "capability-gap": "capability gap",
  "needs-sales-contact": "needs a sales contact",
  "could-not-evaluate": "could not evaluate",
  documentation: "documentation",
  "lock-in-or-control": "lock-in or control",
  "governance-or-compliance": "governance or compliance",
  scale: "scale",
  other: "other",
};

function section(id: string, n: number | string, title: string, proves: string, body: string) {
  return `<section id="${id}" class="page">
  <header class="sec"><span class="num">${n}</span><div><h2>${esc(title)}</h2>${proves ? `<p class="proves">${esc(proves)}</p>` : ""}</div></header>
  ${body}
</section>`;
}

function frame(r: Readout, n: number) {
  return section(
    "frame",
    n,
    r.frame.heading ?? "The frame",
    "", // The headline below says it; a subtitle would repeat it.
    `<p class="lead">${esc(r.frame.headline)}</p>
  <ul class="points">${r.frame.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
  ${grouped("cycle-strip", (s) => `<div class="cs"><b>${esc(STEP_INFO[s].name)}</b><span>${esc(STEP_INFO[s].question)}</span></div>`)}
  <h3>How we measured</h3>
  <ul class="method">${r.frame.method.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`,
  );
}

/** How the agent gets from the request to a choice. Left out when the readout has no `decision`. */
function decision(r: Readout, n: number) {
  const d = r.decision!;
  const c = d.comparison;
  return section("decision", n, "How an agent decides", `The path from a buyer's request to a choice, and where ${r.vendorName} gains or loses on it.`,
    `<p class="lead">${esc(d.lead)}</p>
  <ol class="path">${d.path.map((p) => `<li><h3>${esc(p.name)}</h3><p>${esc(p.what)}</p><p class="you"><span>Where ${esc(r.vendorName)} stands</span>${esc(p.vendor)}</p></li>`).join("")}</ol>
  <h3>${esc(c.title)}</h3>
  <p>${esc(c.intro)}</p>
  <table class="compare"><thead><tr><th></th>${c.runs.map((x) => `<th>${esc(x.label)}<strong>${esc(x.chose)}</strong></th>`).join("")}</tr></thead><tbody>${c.rows.map((row) => `<tr><th scope="row">${esc(row.label)}</th>${row.cells.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>
  <h3>What this means for ${esc(r.vendorName)}</h3>
  <ul>${d.takeaways.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
  <p class="muted small">${esc(d.limits)}</p>`);
}

function fixCard(f: Fix, r: Readout, proposed = false) {
  const g = GROUPS[f.group];
  return `<article class="fix${proposed ? " proposed" : ""}">
  <div class="fix-head">${proposed ? `<span class="tag prop">Proposed</span>` : ""}<span class="tag step">${esc(stepLabel(f.step))}</span><span class="tag g${f.group}">${esc(g.name)}</span></div>
  <h3>${esc(f.title)}</h3>
  <dl>
    <dt>What happened</dt><dd>${f.happened ? esc(f.happened) : `In ${frac(f.howOften)} ${esc(f.howOftenLabel ?? "runs")} (${pct(f.howOften.count, f.howOften.of)})`}</dd>
    <dt>What went wrong</dt><dd>${esc(f.agentReason)}</dd>
    <dt>What to publish</dt><dd>${esc(f.whatToPublish)}</dd>
    <dt>Measure it should move</dt><dd>${esc(f.measure)}${f.baselineText ? `. Today: ${esc(f.baselineText)}` : f.baseline ? `, today ${frac(f.baseline)}` : ""}</dd>
    ${proposed ? "" : `<dt>Counts as proven</dt><dd>${esc(f.target ?? "To confirm in writing")}</dd>`}
    <dt>Re-run</dt><dd>${esc(f.rerunDate ?? `Set when ${r.vendorName} publishes`)}</dd>
  </dl>
  ${f.sources.length ? `<p class="sources">Sources: ${f.sources.map(link).join(" · ")}</p>` : ""}
</article>`;
}

function fixes(r: Readout, n: number) {
  const items = r.fixes.status === "pending" ? [] : r.fixes.items;
  const proposed = r.fixes.status === "proposed";
  const map = grouped("cycle-map", (s) => {
    const here = items.filter((f) => f.step === s);
    const plan = r.cycle.find((c) => c.step === s)?.status === "stated-plan";
    return `<div class="col${here.length ? " hit" : ""}${plan ? " plan" : ""}"><div class="col-h"><b>${esc(STEP_INFO[s].name)}</b></div>${
      here.map((f) => `<div class="pin">${esc(f.summary?.name ?? f.title)}</div>`).join("") || `<div class="none">–</div>`
    }</div>`;
  });
  const body =
    r.fixes.status !== "pending"
      ? `${proposed ? proposedNote("the final fixes are picked before the call.") : ""}<div class="fixes">${items.map((f) => fixCard(f, r, proposed)).join("")}</div><p>These fixes come from what happened when agents tried to use ${esc(r.vendorName)}'s pages, not from the reasons agents gave. To implement, ${esc(r.vendorName)} would approve every pricing and security statement before publishing it. The pilot tests whether each fix moves its own measure. We'll also track how often agents choose ${esc(r.vendorName)}. Raising that number isn't the pilot's goal. But if it falls by more than ${r.pilot.choiceFallReviewPoints} points, we'll review why before counting any fix as a success.</p>`
      : `${pending("3 to 5 publish-ready fixes from groups 1 to 3, picked once the belief audit and the trial, integrate and approve runs are in.", r.fixes.note)}
  <div class="fixes">${[1, 2, 3].map((i) => `<article class="fix slot"><div class="fix-head"><span class="tag step">Step</span><span class="tag">Group</span></div><h3>Fix ${i}</h3><dl><dt>What happened</dt><dd>At which step, and in how many runs</dd><dt>What went wrong</dt><dd>What the agent ran into</dd><dt>What to publish</dt><dd>The page or path, sourced to ${esc(r.vendorName)}'s public pages</dd><dt>Measure it should move</dt><dd>With today's baseline</dd><dt>Re-run</dt><dd>Date</dd></dl></article>`).join("")}</div>`;
  const f = r.fixes;
  const intro = f.status !== "pending" && f.intro
    ? `<p class="lead">${esc(f.intro)}</p>${f.introItems.length ? `<ul>${f.introItems.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${f.introClose ? `<p>${esc(f.introClose)}</p>` : ""}`
    : "";
  if (f.status !== "pending" && f.heading && items.length && items.every((x) => x.summary)) {
    const rows = items.map((x) => `<tr><td><b>${esc(x.summary!.name ?? x.title)}</b> <span class="muted small">${esc(stepLabel(x.step))}</span><br>${esc(x.summary!.fix)}</td><td>${esc(x.summary!.problem)}</td><td>${esc(x.summary!.know)}</td></tr>`).join("");
    return section("fixes", n, f.heading, "",
      `${f.lead ? `<p class="lead">${esc(f.lead)}</p>` : ""}${map}${proposed ? proposedNote("the final fixes are picked before the call.") : ""}
  <table class="fix-summary"><thead><tr><th>The fix</th><th>Why?</th><th>How we'll know it worked</th></tr></thead><tbody>${rows}</tbody></table>
  ${f.closing.map((x) => `<p>${esc(x)}</p>`).join("")}
  <p class="muted small">Each fix in full, with its evidence, measures and sources: <a href="#fix-details">appendix</a>.${f.traffic ? ` How much real agent traffic reaches the pages: <a href="#agent-traffic">appendix</a>.` : ""}</p>`);
  }
  return section("fixes", n, "The fixes", `Fixes ${r.vendorName} can publish in days, each placed at the buying step where agents ran into trouble.`, intro + map + body);
}

/** The fixes in full, when the fixes section shows only the summary table. */
function fixDetails(r: Readout, n: string) {
  const proposed = r.fixes.status === "proposed";
  return section("fix-details", n, "Appendix: the fixes in detail", `What happened, what to publish, the measure and the sources for each fix.`,
    `<p>These fixes come from what happened when agents tried to use ${esc(r.vendorName)}'s pages, not from the reasons agents gave. The pilot tests whether each fix moves its own measure; the pilot terms say how.</p>
  <div class="fixes">${r.fixes.items.map((f) => fixCard(f, r, proposed)).join("")}</div>${trafficNote(r)}`);
}

function trafficNote(r: Readout) {
  const t = r.fixes.status !== "pending" ? r.fixes.traffic : undefined;
  if (!t) return "";
  return `<div class="traffic" id="agent-traffic"><h3>${esc(t.heading)}</h3>${t.paragraphs.map((x) => `<p>${esc(x)}</p>`).join("")}
  <p><strong>Why the number may look small:</strong></p><ul>${t.whySmall.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
  <p><strong>How ${esc(r.vendorName)} can check:</strong> ${esc(t.check)}</p>
  <table class="log-names"><thead><tr><th>Visit type</th><th>Agent names in the logs</th></tr></thead><tbody>${t.logRows.map((x) => `<tr><td>${esc(x.group)}</td><td><code>${esc(x.names)}</code></td></tr>`).join("")}</tbody></table>
  <p>${esc(t.close)}</p>${t.sources.length ? `<p class="sources">Sources: ${t.sources.map(link).join(" · ")}</p>` : ""}</div>`;
}

const fixSummaryOn = (r: Readout) => r.fixes.status !== "pending" && !!r.fixes.heading && r.fixes.items.length > 0 && r.fixes.items.every((x) => x.summary);

const PROOF_TITLE = "A simulated test of one fix";
const PROOF_SUBTITLE = "An early sign, not proof. Nothing has been published.";

function proof(r: Readout, n: number) {
  const p = r.proof;
  if (p.status !== "ready" || !p.with || !p.without) {
    return section("proof", n, PROOF_TITLE, PROOF_SUBTITLE,
      `${pending("the simulated with-and-without test of one fix, with the count of runs that actually read the page.", p.note)}
  <div class="ab slot"><div><span>Without the page</span><b>–</b></div><div><span>With the page</span><b>–</b></div><div><span>Runs that read the page</span><b>–</b></div></div>
  <p class="label">Simulated: the same ${p.test}-test questions, run against today's public pages and with our proposed page in place.</p>`);
  }
  const fix = r.fixes.items.find((f) => f.id === p.fixId);
  return section("proof", n, PROOF_TITLE, PROOF_SUBTITLE,
    `<p class="lead">${esc(p.headline ?? fix?.title ?? "")}</p>
  ${p.pageName ? `<p class="muted small">Page tested: ${esc(p.pageName)}${fix ? `, for the fix "${esc(fix.title)}"` : ""}. ${esc(r.vendorName)} hasn't published it.</p>` : ""}
  <div class="ab">
    <div><span>Without the page</span><b>${p.withoutText ? esc(p.withoutText) : pct(p.without.count, p.without.of)}</b><small>${p.withoutText ? esc(p.boxNote ?? `average over ${p.without.of} plans`) : `${frac(p.without)} runs`}</small></div>
    <div><span>With the page</span><b>${p.withText ? esc(p.withText) : pct(p.with.count, p.with.of)}</b><small>${p.withText ? esc(p.boxNote ?? `average over ${p.with.of} plans`) : `${frac(p.with)} runs`}</small></div>
    ${p.showReadBox ? `<div><span>Runs that read the page</span><b>${p.readThePage ? frac(p.readThePage) : "–"}</b><small>only these could be moved by it</small></div>` : ""}
  </div>
  ${p.paragraphs.map((x) => `<p>${esc(x)}</p>`).join("")}
  ${p.measure ? `<p><strong>Measure:</strong> ${esc(p.measure)}${p.cells ? `. <strong>Questions:</strong> ${esc(p.cells)}` : ""}</p>` : ""}
  ${p.reading ? `<p>${esc(p.reading)}</p>` : ""}
  ${p.limits ? `<p class="small"><strong>What this doesn't show:</strong> ${esc(p.limits)}</p>` : ""}
  ${p.smallNote ? `<p class="muted small">${esc(p.smallNote)}</p>` : ""}
  ${p.paragraphs.length ? "" : `<p class="label">Simulated: the same ${p.test}-test questions, ${p.without.of} runs against today's public pages and ${p.with.of} with our proposed page in place. It shows the fix can work; the pilot's re-runs on live pages are what count.</p>`}`);
}

const CHOICE_STEPS: StepId[] = ["frame", "discover", "evaluate"];
const ROLLOUT_STEPS: StepId[] = ["trial", "integrate", "approve"];

function resultCell(c: CycleStep, r: Readout) {
  const i = r.intervals[c.step];
  if (c.status === "stated-plan") return `<span class="muted">Not tested yet</span>`;
  if (c.status === "measured" && !c.reached && c.finding) return esc(c.finding);
  if (c.status === "pending" || !c.reached) return `<span class="pending-inline">Waiting on results</span>`;
  const bar = `<div class="bar"><i style="width:${Math.round((c.reached.count / Math.max(1, c.reached.of)) * 100)}%"></i></div>`;
  if (c.reachedPhrase) {
    const v = (x: string) => x.replace(/\bthe vendor\b/g, r.vendorName);
    const all = c.reached.count === c.reached.of;
    return `${bar}<strong>${esc(v(c.reachedPhrase))} in ${all ? `all ${c.reached.of}` : frac(c.reached)} runs (${pct(c.reached.count, c.reached.of)})</strong>${c.reachedExtra ? ` ${esc(v(c.reachedExtra))}` : ""}.${
      i ? ` The likely range is ${Math.round(i.low * 100)} to ${Math.round(i.high * 100)}%.` : ""
    }${c.finding ? ` ${esc(c.finding)}` : ""}`;
  }
  return (c.finding ? `${esc(c.finding)}<br>` : "") + `${bar}${frac(c.reached)} ${esc((c.reachedLabel ?? "").replace(/\bthe vendor\b/g, r.vendorName))}${
    i ? ` <span class="muted">(${pct(c.reached.count, c.reached.of)}, 95% interval ${Math.round(i.low * 100)} to ${Math.round(i.high * 100)}%)</span>` : ""
  }`;
}

function notes(c: CycleStep) {
  const list = c.topReasons.map((x) => `${esc(REASON_WORDS[x.reason] ?? x.reason)}: ${x.count}`).join("<br>");
  return `${list || "–"}${c.note ? `<br><span class="muted">${esc(c.note)}</span>` : ""}${c.source ? `<br><span class="muted small">Source: ${esc(c.source)}</span>` : ""}`;
}

/** One table per test, each headed by its question. Choice test rows have drops and the reasons agents gave; rollout rows have where the plans got stuck. */
function testTable(r: Readout, steps: StepId[], kind: "choice" | "rollout", fixSteps: Set<StepId>) {
  const rows = steps.map((s) => r.cycle.find((c) => c.step === s)).filter((c): c is CycleStep => !!c);
  const v = esc(r.vendorName);
  const head = kind === "choice"
    ? `<tr><th>Step</th><th>Result</th></tr>`
    : `<tr><th>Step</th><th>What the plans found</th><th>Where the plans got stuck</th></tr>`;
  return `<table class="cycle"><thead>${head}</thead><tbody>${rows.map((c) => {
    const step = `<td><b>${esc(STEP_INFO[c.step].name)}</b><br><span class="muted">${esc(STEP_INFO[c.step].question)}</span></td>`;
    // Choice rows: one result cell, with the reasons agents gave for dropping the vendor (if any) and the note under it.
    const last = kind === "choice"
      ? `<td>${resultCell(c, r)}${c.topReasons.length ? `<br><span class="muted small">Top reasons agents gave for dropping ${v}:</span> ${c.topReasons.map((x) => `${esc(REASON_WORDS[x.reason] ?? x.reason)} ${x.count}`).join(", ")}` : ""}${c.note ? `<br>${esc(c.note)}` : ""}</td>`
      : `<td>${resultCell(c, r)}</td><td>${notes(c)}</td>`;
    return `<tr class="${fixSteps.has(c.step) ? "has-fix " : ""}${c.status}">${step}${last}</tr>`;
  }).join("")}</tbody></table>`;
}

/** The agents' own reasons for choosing the vendor. Shown with the evidence, labelled as what agents said, not what we observed. */
function strengths(r: Readout) {
  const s = r.decision?.strengths;
  if (!s) return "";
  return `<h3>${esc(s.title)}</h3>
  <p class="label">The agents' own account: the reasons they gave, not what we observed. The fixes don't rest on these.</p>
  <p>${esc(s.lead)}</p>
  <table class="reasons"><thead><tr><th>Reason the agent gave</th><th>Of the ${s.of} runs that chose ${esc(r.vendorName)}</th></tr></thead><tbody>${s.items.map((x) => `<tr><th scope="row">${esc(x.label)}</th><td>${x.runs}</td></tr>`).join("")}</tbody></table>
  <p>${esc(s.rivals)}</p>
  <p class="muted small">${esc(s.note)}</p>`;
}

/** The belief audit, claim by claim: an appendix after the pilot offer, so the evidence section keeps only the counts. */
function testDetails(r: Readout, n: string) {
  return section("test-details", n, `Appendix: the simulated test in detail`, `How the test was run and scored, and where the result is mixed.`,
    r.proof.details.map((x) => `<p>${esc(x)}</p>`).join(""));
}

function appendix(r: Readout, n: number | string) {
  const a = r.beliefAudit;
  if (a.status !== "ready" || !a.examples.length) return "";
  return section("appendix", n, `Appendix: what agents believe about ${r.vendorName}, claim by claim`, `Each claim agents made or question they left open, checked against ${r.vendorName}'s public pages.`,
    `${a.scope ? `<p class="muted small">${esc(a.scope)}</p>` : ""}
  ${`<table class="claims"><tr><th>What agents claimed or left open</th><th>What ${esc(r.vendorName)}'s pages say</th><th>Verdict</th><th>Kind of fix</th></tr>${a.examples.map((e) => `<tr><td>${esc(e.claim)}</td><td>${esc(e.finding ?? "")}${e.sources.length ? `<br><span class="small">${e.sources.map(link).join(" · ")}</span>` : ""}</td><td class="v-${e.verdict}">${esc(VERDICT_WORDS[e.verdict])}</td><td>${e.group ? `<span class="tag g${e.group}">${esc(GROUPS[e.group].name)}</span>` : "–"}</td></tr>`).join("")}</table>`}`);
}

function evidence(r: Readout, n: number) {
  const a = r.beliefAudit;
  const audit =
    a.status === "ready"
      ? `<div class="audit">${(["right", "wrong", "stale", "unverifiable"] as const).map((k) => `<div class="a-${k}"><b>${a[k] ?? 0}</b><span>${esc(VERDICT_WORDS[k])}</span></div>`).join("")}</div>
  ${a.examples.length ? `<p>The full list, claim by claim, is in the <a href="#appendix">appendix</a> after the pilot offer.</p>` : ""}`
      : pending(`the belief audit: every claim agents made about ${r.vendorName}, checked against ${r.vendorName}'s public pages as right, wrong, stale or unverifiable.`, a.note);
  const fixSteps = new Set<StepId>(r.fixes.status !== "pending" ? r.fixes.items.map((f) => f.step) : []);
  const v = esc(r.vendorName);
  const later = r.cycle.filter((c) => c.status === "stated-plan").map((c) => STEP_INFO[c.step].name);
  return section("evidence", n, "What happened in the runs", `Two tests, each answering one question. The fixes that follow target the steps where ${r.vendorName} ran into trouble.`,
    `<h3>Does the agent choose ${v}?</h3>
  ${r.tests ? `<p class="muted small">The choice test: ${r.tests.choiceRuns} runs, ${v} never named.</p>` : ""}
  ${testTable(r, CHOICE_STEPS, "choice", fixSteps)}
  ${CHOICE_STEPS.some((x) => r.intervals[x]) ? `<p class="muted small">The likely range is the 95% margin of error: where the true rate most likely sits, given this many runs.</p>` : ""}
  <p class="muted small">${esc(r.cycleSource.note)}</p>
  <h3>Can the agent roll ${v} out?</h3>
  ${r.tests ? `<p class="muted small">The rollout test: ${r.tests.rolloutPlans} plans, ${v} named.</p>` : ""}
  ${testTable(r, ROLLOUT_STEPS, "rollout", fixSteps)}
  ${later.length ? `<p class="muted">${esc(later.join(" and "))}: not tested yet.</p>` : ""}
  ${caveats(r)}
  ${strengths(r)}
  <h3>What agents believe about ${esc(r.vendorName)}</h3>
  ${a.scope ? `<p class="muted small">${esc(a.scope)}</p>` : ""}
  ${audit}`);
}

function advice(r: Readout, n: number) {
  const body =
    r.advice.status !== "pending" && r.advice.items.length
      ? `${r.advice.status === "proposed" ? proposedNote("the final advice is agreed before the call.") : ""}<div class="advice">${r.advice.items.map((x) => `<article><div class="fix-head"><span class="tag step">${esc(stepLabel(x.step))}</span><span class="tag g4">Owner: ${esc(x.owner)}</span></div><h3>${esc(x.title)}</h3><p><strong>Evidence:</strong> ${esc(x.evidence)}</p><p><strong>For leadership to weigh:</strong> ${esc(x.suggestion)}</p></article>`).join("")}</div>`
      : pending("the drops no page can fix, where agents are right about a real pricing or product gap.", r.advice.note);
  return section("advice", n, "Advice for leadership", "Where agents are right: real gaps no page can fix, for pricing or product to own.",
    `${body}<p class="muted small">This is advice only. We don't build product or pricing changes; we bring the evidence.</p>`);
}

/** The pilot offer, from docs/strategy/pilot-offer.md (option C: proven lifts, fix by fix; one proven fix is a pass). */
export function pilotBody(r: Readout) {
  const v = esc(r.vendorName);
  const p = r.pilot;
  const rows =
    r.fixes.status !== "pending" && r.fixes.items.length
      ? r.fixes.items.map((f) => `<tr><td>${r.fixes.status === "proposed" ? `<span class="tag prop">Proposed</span> ` : ""}${esc(f.title)}</td><td>${esc(stepLabel(f.step))}</td><td>${esc(f.pilotMeasure ?? f.measure)}</td><td>${f.pilotBaseline ? esc(f.pilotBaseline) : f.baselineText ? esc(f.baselineText) : f.baseline ? frac(f.baseline) : "<i>to confirm</i>"}</td><td>${esc(f.target ?? "to confirm")}</td></tr>`).join("")
      : [1, 2, 3].map((i) => `<tr class="slot"><td>Fix ${i}</td><td>Step</td><td>Measure at that step</td><td><i>x</i> of <i>n</i></td><td>Written target</td></tr>`).join("");
  const extras = p.alsoInPilot;
  return `<p class="offer">The pilot costs ${v} nothing. The <strong>${money(p.monthlyFee)} a month</strong> starts only if at least one fix works.</p>
  <h3>How the pilot works</h3>
  <ol class="steps4">
    <li><b>Agree</b><span>Fixes and targets, by email</span></li>
    <li><b>Publish</b><span>We write, ${v} approves and publishes, within ${p.publishWithinWeeks} weeks</span></li>
    <li><b>Measure</b><span>${p.rerunWeeks} weeks of re-runs, reported weekly</span></li>
    <li><b>Decide</b><span>If a fix works, the program starts. If not, ${v} owes nothing</span></li>
  </ol>
  <div class="two">
    <div><h3>What ${v} gets</h3><ul>
      <li>Results at each buying step</li>
      <li>3 to 5 fixes ready to publish</li>
      <li>A simulated test of at least one fix</li>
      <li>Weekly results</li>
      <li>Advice for leadership</li></ul></div>
    ${extras ? `<div><h3>Also in the pilot <span class="tag prop">Proposed</span></h3><ul>${extras.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${extras.note ? `<p class="small muted">${esc(extras.note)}</p>` : ""}</div>` : "<div></div>"}
  </div>
  ${p.program ? `<div class="two program">
    <div><h3>What ${money(p.monthlyFee)} a month buys <span class="tag prop">Proposed</span></h3><ul>${p.program.buys.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
    <div><h3>The first 12 months <span class="tag prop">Proposed</span></h3><ul class="months">${p.program.months.map((m) => `<li><b>${esc(m.when)}:</b> ${esc(m.what)}</li>`).join("")}</ul></div>
  </div>` : `<p><strong>After a pass:</strong> ${v}'s standing ledger keeps every published fix measured, refreshes fixes that fade after a model release, and adds new fixes each quarter.</p>`}
  <p class="sign">Confirmed by: <span></span> (${v}) · <span></span> (Agent Catalyst) · Date <span></span></p>
  <h3 class="terms-h">Terms and measures</h3>
  ${r.fixes.status === "proposed" ? proposedNote(`the final fixes and their targets are agreed with ${r.vendorName} in writing before it publishes.`) : ""}
  <table class="targets"><thead><tr><th>Fix</th><th>Buying step</th><th>Measure</th><th>Baseline</th><th>Counts as proven</th></tr></thead><tbody>${rows}</tbody></table>
  <table class="outcomes"><thead><tr><th>Outcome</th><th>When</th><th>What happens</th></tr></thead><tbody>
    <tr class="pass"><td>Pass</td><td>At least <strong>one fix</strong> changes what agents answer, by its written target. No answer repeats a new wrong claim about ${v}. If the share of runs choosing ${v} falls by more than ${p.choiceFallReviewPoints} points, both sides review why before the pass counts.</td><td>${v} joins the optimization program at ${money(p.monthlyFee)} a month, and can cancel with ${p.cancelNoticeDays} days' notice.</td></tr>
    <tr><td>Partial</td><td>No fix reaches its target, but at least one moved the right way.</td><td>One free second round: we revise, ${v} republishes, and we re-run ${p.rerunWeeks} weeks against the same baselines and targets.</td></tr>
    <tr><td>No result</td><td>No fix moved the right way.</td><td>${v} owes nothing and keeps what it published.</td></tr>
    <tr><td>Lapsed</td><td>Nothing published within ${p.publishWithinWeeks} weeks.</td><td>The pilot ends. ${v} owes nothing.</td></tr>
  </tbody></table>
  <ul class="terms small">
    <li>Frame, Discover and Evaluate are measured in the choice test, where ${v} is never named. Trial, Integrate and Approve are measured in the rollout test, where it is. Model versions are pinned, search is live, and competitors are tracked so drift isn't counted as lift.</li>
    <li>How often agents choose ${v} is reported weekly. It isn't a target; the Pass row says when a fall is reviewed.</li>
    ${p.judgedNotes.map((x) => `<li>${esc(x)}</li>`).join("")}
    <li>${v} approves every pricing and security statement before publishing it, and names one person who can agree to these terms${p.vendorSigner ? ` (${esc(p.vendorSigner)})` : ""} and one who owns publishing${p.vendorPublisher ? ` (${esc(p.vendorPublisher)})` : ""}.</li>
    <li>${v} sees every run log. Its results stay confidential, and we never need access to its systems. Agreed by handshake, confirmed by email before ${v} publishes.</li>
    ${r.fixes.status !== "pending" && r.caveats.length ? `<li>The baselines come from small samples. The readout's "Read with care" notes apply.</li>` : ""}
  </ul>`;
}

function pilot(r: Readout, n: number) {
  return section("pilot", n, `Pilot: proven lifts, fix by fix`, `No cost to ${r.vendorName} unless a fix works. One fix that meets its target is a pass.`, pilotBody(r));
}

const CSS = `
:root{--bg:#f7f7f5;--fg:#1d1d1b;--muted:#6b6b66;--line:#e2e1dc;--accent:#2b5fd9;--soft:#eef2fb;--warn:#fff6e0;--warnline:#e8cf8a;--g1:#c2410c;--g2:#2b5fd9;--g3:#7c3aed;--g4:#4b5563;--ok:#15803d}
*{box-sizing:border-box}
body{margin:0;font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:var(--bg);color:var(--fg)}
nav{position:sticky;top:0;z-index:2;background:#fff;border-bottom:1px solid var(--line);padding:10px 24px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
nav .t{font-weight:600;margin-right:auto}
nav a{color:var(--fg);text-decoration:none;font-size:14px}
nav a:hover{color:var(--accent)}
nav button{border:0;border-radius:8px;background:var(--accent);color:#fff;font:inherit;font-size:14px;padding:6px 14px;cursor:pointer}
.banner{background:var(--warn);border-bottom:1px solid var(--warnline);padding:8px 24px;font-size:14px}
.problems{background:#fdecec;border:1px solid #f1b5b5;margin:16px auto;max-width:1100px;padding:10px 16px;border-radius:8px;font-size:14px}
main{max-width:1100px;margin:0 auto;padding:8px 24px 48px}
.cover{padding:32px 0 8px}
.cover h1{font-size:30px;margin:0 0 4px}
.cover p{color:var(--muted);margin:0}
.page{background:#fff;border:1px solid var(--line);border-radius:12px;padding:28px 32px;margin:20px 0}
header.sec{display:flex;gap:14px;align-items:flex-start;margin-bottom:14px}
header.sec .num{flex:none;width:34px;height:34px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;font-weight:700}
h2{margin:0;font-size:22px}
h3{font-size:16px;margin:18px 0 8px}
.proves{margin:2px 0 0;color:var(--muted)}
.lead{font-size:18px;margin:8px 0 12px}
.muted{color:var(--muted)}
.small{font-size:13px}
.pending{background:var(--warn);border:1px dashed var(--warnline);border-radius:8px;padding:10px 14px;margin:10px 0 14px;font-size:14px}
.pending span{color:var(--muted)}
.pending-inline{color:#8a6d1d;font-style:italic}
.groups{display:grid;grid-template-columns:3fr 3fr 2fr;gap:12px}
.cycle-strip{margin:16px 0}
.cycle-map{margin:8px 0 16px}
.grp-h{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);border-bottom:2px solid var(--line);padding-bottom:4px;margin-bottom:6px}
.grp-steps{display:grid;gap:6px}
.cs{background:var(--soft);border-radius:8px;padding:8px;font-size:13px}
.cs span{display:block;color:var(--muted);font-size:12px;margin-top:2px}
.col{border:1px solid var(--line);border-radius:8px;padding:8px;min-height:84px;font-size:13px}
.col.hit{border-color:var(--accent);background:var(--soft)}
.col.plan{background:repeating-linear-gradient(45deg,#fafaf8,#fafaf8 6px,#f1f0ec 6px,#f1f0ec 12px)}
.col-h{margin-bottom:6px}
.pin{background:var(--accent);color:#fff;border-radius:6px;padding:4px 6px;margin-top:4px;font-size:12px}
.none{color:var(--muted);font-size:12px}
.fixes{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px}
.fix,.advice article{border:1px solid var(--line);border-radius:10px;padding:14px 16px}
.fix.slot{border-style:dashed;color:var(--muted)}
.fix h3,.advice h3{margin:8px 0}
.fix dl{margin:0;font-size:14px}
.fix dt{color:var(--muted);font-size:12px;margin-top:6px}
.fix dd{margin:0}
.fix-head{display:flex;gap:6px;flex-wrap:wrap}
.tag{font-size:12px;border-radius:999px;padding:2px 8px;background:#f1f0ec}
.tag.step{background:var(--soft);color:var(--accent)}
.tag.g1{background:#fdeee6;color:var(--g1)}.tag.g2{background:var(--soft);color:var(--g2)}.tag.g3{background:#f1eafd;color:var(--g3)}.tag.g4{background:#eceef1;color:var(--g4)}
.tag.prop{background:#fff0c2;color:#7a5b00}
.fix.proposed{border-style:dashed;border-color:#e0c66e}
.proposed-note{background:#fff8e1;border:1px solid #ecd58a;border-radius:8px;padding:8px 12px;margin:8px 0 12px;font-size:14px}
.caveat{background:#f4f4f1;border-left:3px solid var(--muted);border-radius:4px;padding:6px 12px;margin:8px 0 12px;font-size:13px}
.caveat ul{margin:4px 0 0;padding-left:18px}
.claims td{font-size:13px}
.sources{font-size:12px;color:var(--muted);margin:8px 0 0}
.ab{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:12px 0}
.ab div{border:1px solid var(--line);border-radius:10px;padding:14px;text-align:center}
.ab.slot div{border-style:dashed}
.ab span{display:block;color:var(--muted);font-size:13px}
.ab b{display:block;font-size:34px}
.ab small{color:var(--muted)}
.label{font-size:13px;background:var(--soft);border-radius:8px;padding:8px 12px}
table{width:100%;border-collapse:collapse;font-size:14px;margin:8px 0}
th{text-align:left;color:var(--muted);font-weight:500;border-bottom:1px solid var(--line);padding:6px 8px}
td{border-bottom:1px solid var(--line);padding:8px;vertical-align:top}
tr.stated-plan td{background:#fafaf8}
tr.has-fix td:first-child{box-shadow:inset 3px 0 0 var(--accent)}
.bar{height:6px;background:#eceae4;border-radius:3px;margin-bottom:4px;max-width:260px}
.bar i{display:block;height:100%;background:var(--accent);border-radius:3px}
.audit{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.audit div{border:1px solid var(--line);border-radius:10px;padding:10px;text-align:center}
.audit b{display:block;font-size:26px}
.a-wrong b,.v-wrong{color:var(--g1)}.a-stale b,.v-stale{color:#a16207}.a-right b,.v-right{color:var(--ok)}
.advice{display:grid;gap:12px}
.offer{font-size:17px;background:var(--soft);border-radius:10px;padding:14px 18px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.traffic{margin-top:28px;padding:18px 22px;border:1px solid #e3e6ea;border-radius:12px;background:#fafbfc}.traffic h3{margin-top:0}.log-names code{font-size:.95em}
.two ol,.two ul{padding-left:20px;margin:0}
.targets tr.slot td{color:var(--muted)}
.outcomes tr.pass td:first-child{color:var(--ok);font-weight:600}
.ledger{border:1px solid var(--line);border-radius:10px;padding:4px 16px 10px;margin-top:12px}
.sign span{display:inline-block;width:160px;border-bottom:1px solid var(--fg)}
.fix-summary td{vertical-align:top;padding:12px 10px;font-size:15px}
.fix-summary th{width:33%}
.steps4{list-style:none;padding:0;margin:8px 0 18px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;counter-reset:st}
.steps4 li{border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:#fff;counter-increment:st}
.steps4 b{display:block}
.steps4 b::before{content:counter(st) ". ";color:var(--accent)}
.steps4 span{font-size:14px;color:var(--muted)}
.terms-h{margin-top:28px;border-top:1px solid var(--line);padding-top:18px}
ul.terms{padding-left:20px}
.path{list-style:none;margin:16px 0;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.path li{background:var(--soft);border-radius:8px;padding:12px;font-size:13px;display:flex;flex-direction:column}
.path h3{margin:0 0 6px;font-size:14px}
.path p{margin:0 0 10px}
.path .you{margin:auto 0 0;border-top:1px solid #cdd9f4;padding-top:8px}
.path .you span{display:block;color:var(--muted);font-size:12px}
.compare th strong{display:block;color:var(--fg);font-size:15px;font-weight:600}
.compare tbody th{width:18%;vertical-align:top;padding:8px}
.compare td{width:41%}
.reasons{max-width:560px}
.reasons tbody th{text-align:left;font-weight:400;color:var(--fg);padding:8px}
.reasons td{font-weight:600}
@media screen and (max-width:900px){.path{grid-template-columns:1fr}}
@media print{
  @page{size:A4 landscape;margin:12mm}
  body{background:#fff;font-size:12.5px}
  nav,.banner-screen,.problems{display:none}
  main{max-width:none;padding:0}
  .page{border:0;border-radius:0;margin:0;padding:0;page-break-before:always;break-before:page}
  .cover{padding:0}
  .cover+.page{page-break-before:avoid;break-before:avoid}
  .fix,.advice article,table tr{break-inside:avoid}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`;

function shell(r: Readout, title: string, nav: string, body: string) {
  const problems = checkReadout(r);
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><style>${CSS}</style></head>
<body>
<nav><span class="t">${esc(r.title)}</span>${nav}<button id="pdf" type="button">Export to PDF</button></nav>
${r.banner ? `<div class="banner">${esc(r.banner)}</div>` : ""}
${problems.length ? `<div class="problems"><strong>Not ready for the call:</strong><ul>${problems.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>` : ""}
<main>${body}</main>
<script>document.getElementById("pdf").addEventListener("click", () => window.print());</script>
</body></html>`;
}

const cover = (r: Readout) =>
  `<div class="cover"><h1>${esc(r.title)}</h1><p>For ${esc(r.vendorName)} leadership · ${esc(r.callDate)} · ${esc(r.preparedBy)}</p></div>`;

function appendices(r: Readout) {
  const list: { id: string; label: string; make: (x: Readout, letter: string) => string }[] = [
    ...(fixSummaryOn(r) ? [{ id: "fix-details", label: "Fixes in detail", make: fixDetails }] : []),
    ...(r.beliefAudit.status === "ready" && r.beliefAudit.examples.length ? [{ id: "appendix", label: "Appendix", make: appendix }] : []),
    ...(r.proof.status === "ready" && r.proof.details.length ? [{ id: "test-details", label: "Test details", make: testDetails }] : []),
  ];
  return list.map((a, i) => ({ id: a.id, label: a.label, render: (x: Readout) => a.make(x, String.fromCharCode(65 + i)) }));
}

export function renderReadout(r: Readout) {
  const parts: { id: string; label: string; render: (r: Readout, n: number) => string }[] = [
    { id: "frame", label: "Frame", render: frame },
    ...(r.decision ? [{ id: "decision", label: "How an agent decides", render: decision }] : []),
    { id: "evidence", label: "What happened", render: evidence },
    { id: "fixes", label: "Fixes", render: fixes },
    { id: "proof", label: "Simulated test", render: proof },
    { id: "advice", label: "Advice", render: advice },
    { id: "pilot", label: "Pilot offer", render: pilot },
    ...appendices(r),
  ];
  const nav = parts.map((p) => `<a href="#${p.id}">${esc(p.label)}</a>`).join("");
  return shell(r, r.title, nav, cover(r) + parts.map((p, i) => p.render(r, i + 1)).join(""));
}

export function renderPilot(r: Readout) {
  const nav = `<a href="./">Back to the readout</a>`;
  return shell(r, `Pilot offer · ${r.vendorName}`, nav,
    `<div class="cover"><h1>Agent standing pilot for ${esc(r.vendorName)}</h1><p>Proven lifts, fix by fix · ${esc(r.callDate)}</p></div><section class="page">${pilotBody(r)}</section>`);
}

const PAGE_CSS = `
:root{--fg:#1d1d1f;--muted:#5f6368;--line:#dedbd3;--accent:#2f5bd0}
*{box-sizing:border-box}
body{margin:0;background:#fff;color:var(--fg);font:17px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
.pdf{position:absolute;top:14px;right:14px;border:0;border-radius:8px;background:var(--accent);color:#fff;font:inherit;font-size:14px;padding:6px 14px;cursor:pointer}
main{max-width:800px;margin:0 auto;padding:56px 24px 72px;overflow-wrap:break-word}
h1{font-size:34px;line-height:1.2;margin:0 0 6px}
h1+p{color:var(--muted);margin:0 0 28px}
h2{font-size:24px;line-height:1.3;margin:44px 0 12px}
h3{font-size:17px;margin:0}
a{color:var(--accent)}
li{margin:8px 0}
li p{margin:0}
blockquote{margin:20px 0;padding:2px 20px;border-left:3px solid var(--accent);font-size:18px}
table{width:100%;border-collapse:collapse;margin:20px 0;font-size:15px;line-height:1.5}
th{text-align:left;color:var(--muted);font-weight:600;border-bottom:2px solid var(--line);padding:8px 12px 8px 0}
td{border-bottom:1px solid var(--line);padding:10px 12px 10px 0;vertical-align:top}
.bars{margin:28px 0;border:1px solid var(--line);border-radius:10px;padding:18px 20px}
.bars>p,.bars figcaption{color:var(--muted);font-size:14px;margin:2px 0 0}
.bars table{margin:12px 0}
.bars td{border:0;padding:4px 12px 4px 0;white-space:nowrap;vertical-align:middle}
.bars td:first-child,.bars th:first-child{width:130px;text-align:right}
.bars .bar{display:inline-block;height:18px;background:var(--accent);margin-right:8px;vertical-align:middle}
@media screen and (max-width:640px){
  body{font-size:16px}
  main{padding:64px 18px 48px}
  h1{font-size:28px}
  table{font-size:14px}
  .bars{padding:14px}
  .bars td:first-child,.bars th:first-child{width:86px}
}
@media print{
  @page{margin:16mm}
  body{font-size:11.5pt}
  .pdf{display:none}
  main{max-width:none;padding:0}
  h2,h3{break-after:avoid}
  tr,figure,blockquote,li{break-inside:avoid}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`;

/** A readout written as a document (readouts/<slug>.html). The browser tab takes the document's own title. */
export function renderPage(content: string) {
  const title = content.match(/<h1>([\s\S]*?)<\/h1>/)?.[1] ?? "Readout";
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><style>${PAGE_CSS}</style></head>
<body><button class="pdf" id="pdf" type="button">Export to PDF</button>
<main>${content}</main>
<script>document.getElementById("pdf").addEventListener("click", () => window.print());</script>
</body></html>`;
}

/** pages: readouts written as a document. slugs: readouts built from a data file, which also have a pilot page. */
export function renderIndex(pages: string[], slugs: string[]) {
  const items = [
    ...pages.map((s) => `<li><a href="/readout/${esc(s)}/">${esc(s)}</a></li>`),
    ...slugs.map((s) => `<li><a href="/readout/${esc(s)}/">${esc(s)}</a> · <a href="/readout/${esc(s)}/pilot">pilot offer</a></li>`),
  ];
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Readouts</title><style>${CSS}</style></head><body><nav><span class="t">Readouts</span><a href="/">Console</a></nav><main><div class="page"><ul>${items.join("") || "<li>No readouts yet.</li>"}</ul></div></main></body></html>`;
}
