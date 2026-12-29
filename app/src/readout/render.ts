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
    "The frame",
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
      here.map((f) => `<div class="pin">${esc(f.title)}</div>`).join("") || `<div class="none">–</div>`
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
  return section("fixes", n, "The fixes", `Fixes ${r.vendorName} can publish in days, each placed at the buying step where agents ran into trouble.`, intro + map + body);
}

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
  return (c.finding ? `${esc(c.finding)}<br>` : "") + `<div class="bar"><i style="width:${Math.round((c.reached.count / Math.max(1, c.reached.of)) * 100)}%"></i></div>${frac(c.reached)} ${esc((c.reachedLabel ?? "").replace(/\bthe vendor\b/g, r.vendorName))}${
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
      ? r.fixes.items.map((f) => `<tr><td>${r.fixes.status === "proposed" ? `<span class="tag prop">Proposed</span> ` : ""}${esc(f.title)}</td><td>${esc(stepLabel(f.step))}</td><td>${esc(f.measure)}</td><td>${f.baselineText ? esc(f.baselineText) : f.baseline ? frac(f.baseline) : "<i>to confirm</i>"}</td><td>${esc(f.target ?? "to confirm")}</td></tr>`).join("")
      : [1, 2, 3].map((i) => `<tr class="slot"><td>Fix ${i}</td><td>Step</td><td>Measure at that step</td><td><i>x</i> of <i>n</i></td><td>Written target</td></tr>`).join("");
  return `<p class="offer">The pilot costs ${v} nothing. The <strong>${money(p.monthlyFee)} a month</strong> starts only if at least one fix works.</p>
  <h3>How the pilot works</h3><ol class="steps">
    <li><strong>Agree:</strong> we settle the fixes, and the target for each one, by email.</li>
    <li><strong>Publish:</strong> we write the fixes. ${v} approves them and publishes within <strong>${p.publishWithinWeeks} weeks</strong>.</li>
    <li><strong>Measure:</strong> we re-run the same tests for ${p.rerunWeeks} weeks, starting the day ${v} publishes, and report each week.</li>
    <li><strong>Decide:</strong> if at least one fix meets its target, ${v} joins the optimization program at ${money(p.monthlyFee)} a month and can cancel with ${p.cancelNoticeDays} days' notice. If a fix improves but misses its target, we do one more free round. If nothing improves, ${v} owes nothing and keeps what it published.</li></ol>
  <div class="two">
    <div><h3>What ${v} gets in the pilot</h3><ol>
      <li>What happens at each buying step, with what won instead and why.</li>
      <li>3 to 5 fixes, ready to publish, each tied to a problem agents ran into.</li>
      <li>A simulated test of at least one fix before ${v} publishes anything.</li>
      <li>A short written result each week of the re-runs.</li>
      <li>Advice for leadership on the problems no page can fix.</li></ol>
      ${p.alsoInPilot ? `<h3>Also in the pilot <span class="tag prop">Proposed</span></h3><ul>${p.alsoInPilot.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${p.alsoInPilot.note ? `<p class="small">${esc(p.alsoInPilot.note)}</p>` : ""}` : ""}</div>
    <div><h3>What ${v} does</h3><ul>
      <li>Name one person who can agree to these terms${p.vendorSigner ? ` (${esc(p.vendorSigner)})` : ""} and one who owns publishing${p.vendorPublisher ? ` (${esc(p.vendorPublisher)})` : ""}.</li></ul>
      <h3>How each fix is judged</h3><p class="small">Written down and confirmed by email before ${v} publishes. Frame, Discover and Evaluate are measured in the choice test, where ${v} is never named; Trial, Integrate and Approve in the rollout test, where it is. Pinned model versions, live web search, competitors tracked so drift isn't counted as lift. We'll also track how often agents choose ${v}, and report it every week. Raising that number isn't the pilot's goal. But if it falls by more than ${p.choiceFallReviewPoints} points, we'll review why before counting any fix as a success. ${p.judgedNotes.map((x) => esc(x)).join(" ")}${p.judgedNotes.length ? " " : ""}${v} sees every run log.</p></div>
  </div>
  ${r.fixes.status === "proposed" ? proposedNote(`the final fixes and their targets are agreed with ${r.vendorName} in writing before it publishes.`) : ""}
  ${r.fixes.status !== "pending" && r.caveats.length ? `<p class="muted small">The baselines come from small samples. The readout's "Read with care" notes apply.</p>` : ""}
  <table class="targets"><thead><tr><th>Fix</th><th>Buying step</th><th>Measure</th><th>Baseline</th><th>Counts as proven</th></tr></thead><tbody>${rows}</tbody></table>
  <table class="outcomes"><thead><tr><th>Outcome</th><th>Definition</th><th>What happens</th></tr></thead><tbody>
    <tr class="pass"><td>Pass</td><td>At least <strong>one fix</strong> changes what agents answer, by its written target. No answer repeats a new wrong claim about ${v}. If the share of runs choosing ${v} falls by more than ${p.choiceFallReviewPoints} points, both sides review why before the pass counts.</td><td>${v} signs up for the optimization program at ${money(p.monthlyFee)} a month, and can cancel with ${p.cancelNoticeDays} days' notice. Every fix stays measured.</td></tr>
    <tr><td>Partial</td><td>No fix reaches its target, but at least one moved the right way.</td><td>One free second round: we revise, ${v} republishes, we re-run ${p.rerunWeeks} weeks against the original baselines and targets.</td></tr>
    <tr><td>No result</td><td>No fix moved the right way.</td><td>${v} owes nothing, and keeps everything it published.</td></tr>
    <tr><td>Lapsed</td><td>Nothing published within ${p.publishWithinWeeks} weeks.</td><td>The pilot ends. ${v} owes nothing.</td></tr>
  </tbody></table>
  <div class="ledger"><h3>After a pass: ${v}'s standing ledger</h3><ul>
    <li>Every fix ${v} has published stays measured, and ${v} sees whether its lift holds or fades after each model release. Fixes that fade get refreshed.</li>
    <li>New fixes each quarter, aimed at the steps where ${v} still loses.</li>
    <li>A quarterly view of the whole cycle against ${v}'s first baseline: steps improved, proven lifts, and the trend in how often ${v} is chosen.</li></ul></div>
  <p class="terms small">${v}'s name never appears in the choice-test questions and its results stay confidential. We never need access to ${v}'s systems. Agreed by handshake: the table of fixes and targets and the monthly fee are confirmed by email before ${v} publishes.</p>
  <p class="sign">Confirmed by: <span></span> (${v}) · <span></span> (Agent Catalyst) · Date <span></span></p>`;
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
.two ol,.two ul{padding-left:20px;margin:0}
.targets tr.slot td{color:var(--muted)}
.outcomes tr.pass td:first-child{color:var(--ok);font-weight:600}
.ledger{border:1px solid var(--line);border-radius:10px;padding:4px 16px 10px;margin-top:12px}
.sign span{display:inline-block;width:160px;border-bottom:1px solid var(--fg)}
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

export function renderReadout(r: Readout) {
  const parts: { id: string; label: string; render: (r: Readout, n: number) => string }[] = [
    { id: "frame", label: "Frame", render: frame },
    ...(r.decision ? [{ id: "decision", label: "How an agent decides", render: decision }] : []),
    { id: "evidence", label: "What happened", render: evidence },
    { id: "fixes", label: "Fixes", render: fixes },
    { id: "proof", label: "Simulated test", render: proof },
    { id: "advice", label: "Advice", render: advice },
    { id: "pilot", label: "Pilot offer", render: pilot },
    ...(r.beliefAudit.status === "ready" && r.beliefAudit.examples.length ? [{ id: "appendix", label: "Appendix", render: (x: Readout) => appendix(x, "A") }] : []),
    ...(r.proof.status === "ready" && r.proof.details.length ? [{ id: "test-details", label: "Test details", render: (x: Readout) => testDetails(x, r.beliefAudit.status === "ready" && r.beliefAudit.examples.length ? "B" : "A") }] : []),
  ];
  const nav = parts.map((p) => `<a href="#${p.id}">${esc(p.label)}</a>`).join("");
  return shell(r, r.title, nav, cover(r) + parts.map((p, i) => p.render(r, i + 1)).join(""));
}

export function renderPilot(r: Readout) {
  const nav = `<a href="./">Back to the readout</a>`;
  return shell(r, `Pilot offer · ${r.vendorName}`, nav,
    `<div class="cover"><h1>Agent standing pilot for ${esc(r.vendorName)}</h1><p>Proven lifts, fix by fix · ${esc(r.callDate)}</p></div><section class="page">${pilotBody(r)}</section>`);
}

export function renderIndex(slugs: string[]) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Readouts</title><style>${CSS}</style></head><body><nav><span class="t">Readouts</span><a href="/">Console</a></nav><main><div class="page"><ul>${slugs.map((s) => `<li><a href="/readout/${esc(s)}/">${esc(s)}</a> · <a href="/readout/${esc(s)}/pilot">pilot offer</a></li>`).join("") || "<li>No readouts yet.</li>"}</ul></div></main></body></html>`;
}
