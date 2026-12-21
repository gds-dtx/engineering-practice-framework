// Engineering maturity self-assessment (single-page app).
// The pages are built at load time from the markdown model, so editing the .md
// (and pushing to GitHub Pages) updates this app with no build step.
//
// Routes (hash-based, so GitHub Pages needs no server config):
//   #/               start page: intro, team/date, import
//   #/overview       the combined model table, if the markdown has one
//   #/aspect/<slug>  one page per "## Aspect" in the markdown
//   #/report         radar, score table, JSON download

const MODEL_PATH = "../maturity_model/WIP/maturity_model_v1.md";
const STORAGE_KEY = "maturity-assessment:" + MODEL_PATH;

let model = null;      // { title, intro: [para], aspects: [{ name, slug, verticals: [{ name, levels: [{level, name, desc, signals}] }] }] }
let modelHash = "";
let state = { team: "", date: "", answers: {} };
let chart = null;
let hadDraft = false;

// ---------- utilities ----------

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Minimal inline markdown: escape, then `code` and **bold**.
const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""); }

// ---------- markdown parsing ----------

function splitRow(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
}

function parseTable(lines) {
  // lines: consecutive lines starting with "|"
  if (lines.length < 2) return null;
  const header = splitRow(lines[0]).map((h) => h.toLowerCase());
  const col = (...names) => header.findIndex((h) => names.some((n) => h.includes(n)));
  const iLevel = col("level");
  const iName = col("name");
  const iDesc = col("plain english", "description", "descriptor");
  const iSig = col("signal");
  if (iLevel < 0) return null;
  const levels = [];
  for (const line of lines.slice(1)) {
    const cells = splitRow(line);
    if (cells.every((c) => /^:?-{2,}:?$/.test(c) || c === "")) continue; // separator
    const n = parseInt(cells[iLevel], 10);
    if (Number.isNaN(n)) continue;
    levels.push({
      level: n,
      name: iName >= 0 ? cells[iName] || "" : "",
      desc: iDesc >= 0 ? cells[iDesc] || "" : "",
      signals: iSig >= 0 && cells[iSig] ? cells[iSig].split(";").map((s) => s.trim()).filter(Boolean) : [],
    });
  }
  return levels.length ? levels : null;
}

// A cell may hold "<ul><li>a</li><li>b</li></ul>"; return its items as plain text.
function cellItems(cell) {
  const strip = (s) => s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  const lis = [...cell.matchAll(/<li>([\s\S]*?)<\/li>/gi)].map((m) => strip(m[1])).filter(Boolean);
  return lis.length ? lis : [strip(cell)].filter(Boolean);
}

// The combined model: a table with Level and Name plus one column per aspect, outside any ### vertical.
function parseOverviewTable(lines) {
  if (lines.length < 2) return null;
  const header = splitRow(lines[0]);
  const lower = header.map((h) => h.toLowerCase());
  const iLevel = lower.findIndex((h) => h.includes("level"));
  const iName = lower.findIndex((h) => h.includes("name"));
  if (iLevel < 0) return null;
  const iCols = header.map((_, i) => i).filter((i) => i !== iLevel && i !== iName);
  if (!iCols.length) return null;
  const toRow = (cells) => ({ level: parseInt(cells[iLevel], 10), name: cells[iName] || "", cells: iCols.map((i) => cellItems(cells[i] || "")) });
  const rows = lines.slice(2).map(splitRow).map(toRow).filter((r) => !Number.isNaN(r.level));
  return rows.length ? { columns: iCols.map((i) => header[i]), rows } : null;
}

function parseModel(md) {
  // Drop markdown link-reference "comments" such as: [note to self]: #
  const lines = md.replace(/\r\n?/g, "\n").split("\n").filter((l) => !/^\s*\[[^\]]*\]:\s*#\s*$/.test(l));

  const out = { title: "", intro: [], aspects: [], overview: null, warnings: [] };
  let aspect = null;     // current ## section
  let vertical = null;   // current ### section
  let introSection = null;
  let tableBuf = [];
  let paraBuf = [];

  const flushTable = () => {
    if (!tableBuf.length) return;
    const levels = parseTable(tableBuf);
    if (vertical && !vertical.levels && levels) vertical.levels = levels;
    else if (!vertical && aspect && !aspect.overview) aspect.overview = parseOverviewTable(tableBuf);
    tableBuf = [];
  };
  const flushPara = () => {
    if (!paraBuf.length) return;
    const text = paraBuf.join(" ").trim();
    if (text && introSection) introSection.push(text);
    paraBuf = [];
  };
  const closeAspect = () => {
    flushTable(); flushPara();
    if (!aspect) return;
    const vs = aspect.verticals.filter((v) => v.levels);
    aspect.verticals.filter((v) => !v.levels).forEach((v) =>
      out.warnings.push(`“${aspect.name} › ${v.name}” has no level table and was skipped.`));
    if (vs.length) out.aspects.push({ name: aspect.name, verticals: vs });
    else if (aspect.overview && !out.overview) out.overview = { name: aspect.name, intro: aspect.paras, ...aspect.overview };
    else if (aspect.paras.length) out.intro.push(...aspect.paras); // prose-only section (e.g. "Aim")
    aspect = null; vertical = null;
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    let m;
    if ((m = line.match(/^#\s+(.+)/))) { flushPara(); out.title = m[1].trim(); continue; }
    if ((m = line.match(/^##\s+(.+)/))) {
      closeAspect();
      aspect = { name: m[1].trim(), verticals: [], paras: [] };
      introSection = aspect.paras;
      continue;
    }
    if ((m = line.match(/^###\s+(.+)/))) {
      flushTable(); flushPara();
      if (!aspect) continue;
      vertical = { name: m[1].trim(), levels: null };
      aspect.verticals.push(vertical);
      introSection = null; // prose under a vertical isn't intro
      continue;
    }
    if (/^\s*\|/.test(line)) { flushPara(); tableBuf.push(line); continue; }
    flushTable();
    if (line.trim() === "") flushPara();
    else paraBuf.push(line.trim());
  }
  closeAspect();

  // Unique URL slugs per aspect.
  const seen = {};
  out.aspects.forEach((a) => {
    let s = slug(a.name) || "aspect";
    if (seen[s]) s += "-" + ++seen[s]; else seen[s] = 1;
    a.slug = s;
  });
  return out;
}

// ---------- state ----------

function answer(aspect, vertical) {
  return (state.answers[aspect] && state.answers[aspect][vertical]) || { level: null, notes: "" };
}
function setAnswer(aspect, vertical, patch) {
  state.answers[aspect] = state.answers[aspect] || {};
  state.answers[aspect][vertical] = { ...answer(aspect, vertical), ...patch };
  save();
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, modelHash })); } catch (e) { /* storage unavailable */ }
}
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      state = { team: s.team || "", date: s.date || "", answers: s.answers || {} };
      hadDraft = assessedCount() > 0 || !!state.team;
    }
  } catch (e) { /* ignore */ }
}

function aspectAverage(a) {
  const vals = a.verticals.map((v) => answer(a.name, v.name).level).filter((x) => x != null);
  return { avg: vals.length ? vals.reduce((s, x) => s + x, 0) / vals.length : null, n: vals.length, of: a.verticals.length };
}

function assessedCount() {
  if (!model) return 0;
  return model.aspects.reduce((s, a) => s + aspectAverage(a).n, 0);
}
function totalCells() { return model.aspects.reduce((s, a) => s + a.verticals.length, 0); }

// ---------- shared bits ----------

function fmt(x) { return x == null ? "—" : (Math.round(x * 10) / 10).toFixed(1); }

function verticalNames() {
  const names = [];
  model.aspects.forEach((a) => a.verticals.forEach((v) => { if (!names.includes(v.name)) names.push(v.name); }));
  return names;
}

function steps() {
  return [
    { id: "start", label: "Start", href: "#/" },
    ...(model.overview ? [{ id: "overview", label: "Overview", href: "#/overview" }] : []),
    ...model.aspects.map((a) => ({ id: "aspect:" + a.slug, label: a.name, href: "#/aspect/" + a.slug, aspect: a })),
    { id: "report", label: "Report", href: "#/report" },
  ];
}

function statusTag(a) {
  const { n, of } = aspectAverage(a);
  if (n === of) return `<strong class="govuk-tag govuk-tag--green">Completed</strong>`;
  if (n === 0) return `<strong class="govuk-tag govuk-tag--grey">Not started</strong>`;
  return `<strong class="govuk-tag govuk-tag--light-blue">${n} of ${of} done</strong>`;
}

function renderStepper(currentId) {
  const all = steps();
  const idx = all.findIndex((s) => s.id === currentId);
  const items = all.map((s, i) => {
    const cur = s.id === currentId;
    return `<li class="app-stepper__item${cur ? " app-stepper__item--current" : ""}">
      <a class="app-stepper__link" href="${s.href}" title="${esc(s.label)}" ${cur ? 'aria-current="step"' : ""}>
        <span class="app-stepper__num">${i + 1}</span>
        <span class="app-stepper__text"><span class="app-stepper__label">${esc(s.label)}</span>${s.aspect ? statusTag(s.aspect) : ""}</span>
      </a></li>`;
  }).join("");
  $("#stepper").innerHTML = `
    <p class="govuk-body-s app-stepper__count">Step ${idx + 1} of ${all.length}: <strong>${esc(all[idx].label)}</strong></p>
    <ol class="app-stepper__list">${items}</ol>`;
}

function backLink(step) {
  return step ? `<a href="${step.href}" class="govuk-back-link">Back</a>` : "";
}

// GOV.UK message components. kind: "error" | "warn" | "ok" | "" (clear)
let bannerKind = "";
function banner(kind, html) {
  const b = $("#banner");
  bannerKind = html ? kind : "";
  if (!html) { b.hidden = true; b.innerHTML = ""; return; }
  if (kind === "error") {
    b.innerHTML = `<div class="govuk-error-summary"><div role="alert">
      <h2 class="govuk-error-summary__title">There is a problem</h2>
      <div class="govuk-error-summary__body">${html}</div></div></div>`;
  } else {
    const ok = kind === "ok";
    b.innerHTML = `<div class="govuk-notification-banner${ok ? " govuk-notification-banner--success" : ""}" role="${ok ? "alert" : "region"}" aria-labelledby="nb-title">
      <div class="govuk-notification-banner__header"><h2 class="govuk-notification-banner__title" id="nb-title">${ok ? "Success" : "Important"}</h2></div>
      <div class="govuk-notification-banner__content">${html}</div></div>`;
  }
  b.hidden = false;
}

// ---------- views ----------

const views = {};

views.start = () => {
  const done = assessedCount();
  const first = model.aspects[0];
  $("#view").innerHTML = `
    <div class="govuk-grid-row"><div class="govuk-grid-column-two-thirds">
      <span class="govuk-caption-l">${esc(model.title || "Engineering maturity model")}</span>
      <h1 class="govuk-heading-xl page-title" tabindex="-1">Assess your team's engineering maturity</h1>
      ${model.intro.map((p) => `<p class="govuk-body">${inline(p)}</p>`).join("")}

      <h2 class="govuk-heading-m">How it works</h2>
      <ul class="govuk-list govuk-list--bullet">
        <li>there is one page for each of the ${model.aspects.length} aspects</li>
        <li>for each of ${verticalNames().map((v) => esc(v.toLowerCase())).join(", ").replace(/, ([^,]*)$/, " and $1")}, choose the level that best matches what the team does today</li>
        <li>you can add evidence, skip a question and come back to it later</li>
        <li>at the end you'll see your maturity profile and can download your results</li>
      </ul>
      <p class="govuk-body">Your answers are saved in this browser as you go.</p>

      <div class="govuk-form-group">
        <label class="govuk-label govuk-label--s" for="team">Team or service name</label>
        <input class="govuk-input govuk-!-width-two-thirds" id="team" type="text" spellcheck="false" value="${esc(state.team)}">
      </div>
      <div class="govuk-form-group">
        <label class="govuk-label govuk-label--s" for="date">Assessment date</label>
        <input class="govuk-input govuk-input--width-10" id="date" type="date" value="${esc(state.date)}">
      </div>

      <a href="${model.overview ? "#/overview" : "#/aspect/" + first.slug}" role="button" draggable="false" class="govuk-button govuk-button--start">
        ${hadDraft && done ? "Continue" : "Start now"}
        <svg class="govuk-button__start-icon" xmlns="http://www.w3.org/2000/svg" width="17.5" height="19" viewBox="0 0 33 40" aria-hidden="true" focusable="false"><path fill="currentColor" d="M0 0h13l20 20-20 20H0l20-20z"/></svg>
      </a>
      ${done ? `<p class="govuk-body">You've assessed ${done} of ${totalCells()} areas. <a class="govuk-link" href="#/report">View your report</a></p>` : ""}

      <h2 class="govuk-heading-m govuk-!-margin-top-6">Continue a previous assessment</h2>
      <div class="govuk-form-group">
        <label class="govuk-label" for="file-import">Upload a results file you downloaded earlier</label>
        <div class="govuk-hint" id="file-import-hint">This must be a .json file. It replaces any answers saved in this browser.</div>
        <input class="govuk-file-upload" id="file-import" type="file" accept="application/json,.json" aria-describedby="file-import-hint">
      </div>
    </div></div>`;
  $("#team").addEventListener("input", (e) => { state.team = e.target.value; save(); });
  $("#date").addEventListener("input", (e) => { state.date = e.target.value; save(); });
  $("#file-import").addEventListener("change", (e) => { if (e.target.files[0]) importJSON(e.target.files[0]); e.target.value = ""; });
};

views.overview = () => {
  const o = model.overview;
  const first = model.aspects[0];
  $("#view").innerHTML = `
    ${backLink(steps()[0])}
    <div class="govuk-grid-row"><div class="govuk-grid-column-two-thirds">
      <span class="govuk-caption-l">Before you start</span>
      <h1 class="govuk-heading-xl page-title" tabindex="-1">${esc(o.name)}</h1>
      ${o.intro.map((p) => `<p class="govuk-body">${inline(p)}</p>`).join("")}
      <p class="govuk-body">This summarises each level across all ${o.columns.length} aspects. The next pages ask about each aspect in more detail.</p>
    </div></div>
    <div class="app-table-scroll" role="region" aria-label="${esc(o.name)} table" tabindex="0">
      <table class="govuk-table app-overview-table">
        <caption class="govuk-table__caption govuk-table__caption--m govuk-visually-hidden">${esc(o.name)}</caption>
        <thead class="govuk-table__head"><tr class="govuk-table__row">
          <th scope="col" class="govuk-table__header">Level</th>
          ${o.columns.map((c) => `<th scope="col" class="govuk-table__header">${esc(c)}</th>`).join("")}
        </tr></thead>
        <tbody class="govuk-table__body">
          ${o.rows.map((r) => `<tr class="govuk-table__row">
            <th scope="row" class="govuk-table__header app-overview-level">${r.level}${r.name ? `<span class="app-overview-name">${esc(r.name)}</span>` : ""}</th>
            ${r.cells.map((items) => `<td class="govuk-table__cell">${items.length > 1
              ? `<ul class="govuk-list govuk-list--bullet">${items.map((i) => `<li>${inline(i)}</li>`).join("")}</ul>`
              : items.map((i) => `<p class="govuk-body-s">${inline(i)}</p>`).join("")}</td>`).join("")}
          </tr>`).join("")}
        </tbody>
      </table>
    </div>
    <div class="govuk-button-group">
      <a href="#/aspect/${first.slug}" role="button" draggable="false" class="govuk-button">Continue</a>
    </div>`;
};

views.aspect = (a) => {
  const ai = model.aspects.indexOf(a);
  const all = steps();
  const si = all.findIndex((s) => s.id === "aspect:" + a.slug);
  const prev = all[si - 1], next = all[si + 1];
  $("#view").innerHTML = `
    ${backLink(prev)}
    <div class="govuk-grid-row"><div class="govuk-grid-column-two-thirds">
      <span class="govuk-caption-l">Aspect ${ai + 1} of ${model.aspects.length}</span>
      <h1 class="govuk-heading-xl page-title" tabindex="-1">${esc(a.name)}</h1>
      <p class="govuk-body govuk-!-margin-bottom-8" id="aspect-score"></p>

      ${a.verticals.map((v) => {
        const key = `${ai}-${slug(v.name)}`;
        const ans = answer(a.name, v.name);
        return `
        <div class="govuk-form-group app-vertical">
          <fieldset class="govuk-fieldset">
            <legend class="govuk-fieldset__legend govuk-fieldset__legend--l">
              <h2 class="govuk-fieldset__heading">${esc(v.name)}<span class="app-legend-tag" data-unset="${key}"></span></h2>
            </legend>
            <div class="govuk-hint">Choose the level that best describes your team today.</div>
            <div class="govuk-radios">
              ${v.levels.map((l) => {
                const id = `r-${key}-${l.level}`;
                return `
                <div class="govuk-radios__item">
                  <input class="govuk-radios__input" id="${id}" name="r-${key}" type="radio" value="${l.level}" aria-describedby="${id}-hint"
                    data-a="${esc(a.name)}" data-v="${esc(v.name)}" ${ans.level === l.level ? "checked" : ""}>
                  <label class="govuk-label govuk-radios__label" for="${id}"><span class="app-level-label">${l.level}${l.name ? " – " + esc(l.name) : ""}</span></label>
                  <div id="${id}-hint" class="govuk-hint govuk-radios__hint">
                    <p>${inline(l.desc)}</p>
                    ${l.signals.length ? `<ul class="govuk-list govuk-list--bullet govuk-body-s app-signals">${l.signals.map((s) => `<li>${inline(s)}</li>`).join("")}</ul>` : ""}
                  </div>
                </div>`;
              }).join("")}
              <div class="govuk-radios__divider">or</div>
              <div class="govuk-radios__item">
                <input class="govuk-radios__input" id="r-${key}-none" name="r-${key}" type="radio" value=""
                  data-a="${esc(a.name)}" data-v="${esc(v.name)}" ${ans.level == null ? "checked" : ""}>
                <label class="govuk-label govuk-radios__label" for="r-${key}-none">Not assessed yet</label>
              </div>
            </div>
          </fieldset>
          <div class="govuk-form-group govuk-!-margin-top-6 govuk-!-margin-bottom-0">
            <label class="govuk-label govuk-label--s" for="n-${key}">Evidence or notes for ${esc(v.name.toLowerCase())} (optional)</label>
            <div class="govuk-hint" id="n-${key}-hint">For example, links, metrics or examples that support this level.</div>
            <textarea class="govuk-textarea" id="n-${key}" rows="3" aria-describedby="n-${key}-hint"
              data-a="${esc(a.name)}" data-v="${esc(v.name)}">${esc(ans.notes || "")}</textarea>
          </div>
        </div>`;
      }).join("")}

      <div class="govuk-button-group">
        <a href="${next.href}" role="button" draggable="false" class="govuk-button">${next.id === "report" ? "Save and view report" : "Save and continue"}</a>
        ${prev && prev.aspect ? `<a class="govuk-link" href="${prev.href}">Previous: ${esc(prev.label)}</a>` : ""}
      </div>
    </div></div>`;
  updateAspectStatus(a);
};

function updateAspectStatus(a) {
  const ai = model.aspects.indexOf(a);
  const { avg, n, of } = aspectAverage(a);
  const el = $("#aspect-score");
  if (el) el.innerHTML = n ? `Average level so far: <strong>${fmt(avg)}</strong> (${n} of ${of} assessed)` : `None of the ${of} areas on this page are assessed yet.`;
  a.verticals.forEach((v) => {
    const u = document.querySelector(`[data-unset="${ai}-${slug(v.name)}"]`);
    if (u) u.innerHTML = answer(a.name, v.name).level == null ? `<strong class="govuk-tag govuk-tag--grey">Not assessed</strong>` : "";
  });
}

views.report = () => {
  const all = steps();
  const missing = [];
  model.aspects.forEach((a) => a.verticals.forEach((v) => {
    if (answer(a.name, v.name).level == null) missing.push({ a, v });
  }));
  $("#view").innerHTML = `
    ${backLink(all[all.length - 2])}
    <span class="govuk-caption-l">${esc(state.team || "Unnamed team")}${state.date ? " · " + esc(state.date) : ""}</span>
    <h1 class="govuk-heading-xl page-title" tabindex="-1">Your maturity profile</h1>

    ${missing.length ? `<div class="govuk-inset-text">
      <p class="govuk-body govuk-!-font-weight-bold govuk-!-margin-bottom-2">You have not assessed ${missing.length} of ${totalCells()} areas yet</p>
      <p class="govuk-body">These are left out of the averages.</p>
      <ul class="govuk-list">${missing.map(({ a, v }) => `<li><a class="govuk-link" href="#/aspect/${a.slug}">${esc(a.name)}: ${esc(v.name)}<span class="govuk-visually-hidden"> (change)</span></a></li>`).join("")}</ul>
    </div>` : ""}

    <div class="govuk-grid-row">
      <div class="govuk-grid-column-two-thirds">
        <h2 class="govuk-heading-m">Average level by aspect</h2>
        <div class="govuk-checkboxes govuk-checkboxes--small govuk-!-margin-bottom-4">
          <div class="govuk-checkboxes__item">
            <input class="govuk-checkboxes__input" id="toggle-verticals" type="checkbox">
            <label class="govuk-label govuk-checkboxes__label" for="toggle-verticals">Show ${verticalNames().slice(0, 3).map((v) => esc(v.toLowerCase())).join(", ").replace(/, ([^,]*)$/, " and $1")} separately</label>
          </div>
        </div>
        <div class="app-chart-box"><canvas id="radar" role="img" aria-label="Radar chart of the average maturity level for each aspect. The same values are in the table."></canvas></div>
      </div>
    </div>
    <div class="govuk-grid-row">
      <div class="govuk-grid-column-full">
        <div class="app-table-scroll"><table class="govuk-table" id="score-table"></table></div>
        <p class="govuk-body-s">The aspect average is the mean of the assessed areas only. Level 3 indicates good practice. Set a target for each aspect that fits the service's needs and risk, rather than aiming for level 5 everywhere.</p>
      </div>
    </div>

    <div class="app-report-actions">
      <h2 class="govuk-heading-m">Save your results</h2>
      <p class="govuk-body">Download your answers and notes as a file. You can upload it on the start page later to review or update this assessment.</p>
      <div class="govuk-button-group">
        <button type="button" class="govuk-button" id="btn-export">Download results (JSON)</button>
        <button type="button" class="govuk-button govuk-button--warning" id="btn-reset">Start a new assessment</button>
      </div>
    </div>`;
  renderTable();
  renderChart();
  $("#toggle-verticals").addEventListener("change", renderChart);
  $("#btn-export").addEventListener("click", exportJSON);
  $("#btn-reset").addEventListener("click", () => {
    if (!confirm("This will clear all answers and notes saved in this browser. Download your results first if you need them.")) return;
    state = { team: "", date: new Date().toISOString().slice(0, 10), answers: {} };
    hadDraft = false;
    save();
    location.hash = "#/";
  });
};

// ---------- report pieces ----------

function renderTable() {
  const vnames = verticalNames();
  const head = `<caption class="govuk-table__caption govuk-table__caption--m">Levels by area</caption>
    <thead class="govuk-table__head"><tr class="govuk-table__row"><th scope="col" class="govuk-table__header">Aspect</th>${vnames.map((v) => `<th scope="col" class="govuk-table__header govuk-table__header--numeric">${esc(v)}</th>`).join("")}<th scope="col" class="govuk-table__header govuk-table__header--numeric">Average</th></tr></thead>`;
  const body = model.aspects.map((a) => {
    const cells = vnames.map((vn) => {
      const has = a.verticals.some((v) => v.name === vn);
      const lv = has ? answer(a.name, vn).level : null;
      return `<td class="govuk-table__cell govuk-table__cell--numeric">${has ? (lv ?? "—") : "n/a"}</td>`;
    }).join("");
    return `<tr class="govuk-table__row"><th scope="row" class="govuk-table__header"><a class="govuk-link" href="#/aspect/${a.slug}">${esc(a.name)}</a></th>${cells}<td class="govuk-table__cell govuk-table__cell--numeric"><strong>${fmt(aspectAverage(a).avg)}</strong></td></tr>`;
  }).join("");
  $("#score-table").innerHTML = head + `<tbody class="govuk-table__body">${body}</tbody>`;
}

function wrapLabel(s, max = 16) {
  const words = s.split(" "); const lines = []; let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

function withAlpha(hex, a) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

function chartData() {
  const byVertical = $("#toggle-verticals").checked;
  const surface = cssVar("--surface");
  const mk = (label, data, color, fill) => ({
    label, data, spanGaps: true,
    borderColor: color, backgroundColor: fill ? withAlpha(color, 0.18) : "transparent",
    borderWidth: 2, pointRadius: 4, pointHoverRadius: 6,
    pointBackgroundColor: color, pointBorderColor: surface, pointBorderWidth: 2, fill,
  });
  if (!byVertical) {
    return [mk("Average", model.aspects.map((a) => aspectAverage(a).avg), cssVar("--series-1"), true)];
  }
  const series = ["--series-1", "--series-2", "--series-3"];
  return verticalNames().slice(0, 3).map((vn, i) =>
    mk(vn, model.aspects.map((a) => (a.verticals.some((v) => v.name === vn) ? answer(a.name, vn).level : null)), cssVar(series[i]), false));
}

function destroyChart() { if (chart) { chart.destroy(); chart = null; } }

function renderChart() {
  const canvas = $("#radar");
  if (!canvas) return;
  if (typeof Chart === "undefined") { $(".app-chart-box").innerHTML = `<p class="govuk-body">The chart could not be loaded. The table shows your scores.</p>`; return; }
  const text = cssVar("--govuk-text"), text2 = cssVar("--govuk-secondary-text"), grid = cssVar("--grid"), surface = cssVar("--surface");
  const byVertical = $("#toggle-verticals").checked;
  Chart.defaults.font.family = "arial, sans-serif";
  destroyChart();
  chart = new Chart(canvas, {
    type: "radar",
    data: { labels: model.aspects.map((a) => wrapLabel(a.name)), datasets: chartData() },
    options: {
      responsive: true, maintainAspectRatio: false, animation: { duration: 250 },
      interaction: { mode: "nearest", intersect: false },
      scales: {
        r: {
          min: 0, max: 5, beginAtZero: true,
          ticks: { stepSize: 1, color: text2, backdropColor: surface, font: { size: 12 } },
          grid: { color: grid }, angleLines: { color: grid },
          pointLabels: { color: text, font: { size: 13, weight: "700" } },
        },
      },
      plugins: {
        legend: { display: byVertical, position: "bottom", labels: { color: text, usePointStyle: true, boxWidth: 8, font: { size: 14 } } },
        tooltip: {
          backgroundColor: text, titleFont: { size: 14 }, bodyFont: { size: 14 },
          callbacks: {
            title: (items) => model.aspects[items[0].dataIndex].name,
            label: (item) => {
              const a = model.aspects[item.dataIndex];
              if (item.dataset.label === "Average") {
                const { avg, n, of } = aspectAverage(a);
                return `Average ${fmt(avg)} (${n} of ${of} assessed)`;
              }
              return `${item.dataset.label}: ${item.raw ?? "not assessed"}`;
            },
          },
        },
      },
    },
  });
}

// ---------- import / export ----------

function exportJSON() {
  const data = { modelPath: MODEL_PATH, modelHash, exportedAt: new Date().toISOString(), team: state.team, date: state.date, answers: state.answers };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `maturity-${slug(state.team || "team")}-${state.date || new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function importJSON(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let data;
    try { data = JSON.parse(reader.result); } catch (e) { banner("error", `<p class="govuk-body">The selected file is not valid JSON. Upload a file downloaded from this tool.</p>`); return; }
    if (!data || typeof data.answers !== "object") { banner("error", `<p class="govuk-body">The selected file is not an assessment results file.</p>`); return; }
    state = { team: data.team || "", date: data.date || "", answers: data.answers };
    const missing = [];
    for (const [an, vs] of Object.entries(data.answers)) {
      const a = model.aspects.find((x) => x.name === an);
      for (const vn of Object.keys(vs || {})) if (!a || !a.verticals.some((v) => v.name === vn)) missing.push(`${an}: ${vn}`);
    }
    const changed = data.modelHash && data.modelHash !== modelHash;
    let html = `<h3 class="govuk-notification-banner__heading">${assessedCount()} answers uploaded${state.team ? " for " + esc(state.team) : ""}</h3>`;
    if (changed) html += `<p class="govuk-body">The model has changed since these results were downloaded. Check that the chosen levels still match the current wording.</p>`;
    if (missing.length) html += `<p class="govuk-body">These answers no longer match the model and have been ignored: ${missing.map(esc).join("; ")}.</p>`;
    hadDraft = true;
    save();
    route();
    banner(changed || missing.length ? "warn" : "ok", html);
  };
  reader.readAsText(file);
}

// ---------- router ----------

let currentRoute = null;

function route() {
  const h = location.hash.replace(/^#/, "") || "/";
  let id = "start";
  let render = views.start;
  const m = h.match(/^\/aspect\/(.+)$/);
  if (m) {
    const a = model.aspects.find((x) => x.slug === decodeURIComponent(m[1]));
    if (a) { id = "aspect:" + a.slug; render = () => views.aspect(a); }
  } else if (h === "/overview" && model.overview) {
    id = "overview"; render = views.overview;
  } else if (h === "/report") {
    id = "report"; render = views.report;
  } else if (h !== "/") {
    history.replaceState(null, "", "#/");
  }
  const changed = currentRoute !== null && currentRoute !== id;
  if (changed && bannerKind !== "error") banner("", "");
  destroyChart();
  document.body.classList.toggle("app-wide", id === "overview");
  render();
  renderStepper(id);
  if (changed) {
    window.scrollTo(0, 0);
    const t = document.querySelector(".page-title");
    if (t) t.focus({ preventScroll: true });
  }
  currentRoute = id;
}

// ---------- boot ----------

function bindEvents() {
  const view = $("#view");
  view.addEventListener("change", (e) => {
    const t = e.target;
    if (t.type !== "radio") return;
    setAnswer(t.dataset.a, t.dataset.v, { level: t.value === "" ? null : Number(t.value) });
    const a = model.aspects.find((x) => x.name === t.dataset.a);
    if (a) updateAspectStatus(a);
    renderStepper(currentRoute);
  });
  view.addEventListener("input", (e) => {
    const t = e.target;
    if (t.tagName === "TEXTAREA") setAnswer(t.dataset.a, t.dataset.v, { notes: t.value });
  });
  window.addEventListener("hashchange", route);
  // The skip link targets #main-content, which would otherwise be treated as a route.
  document.querySelector("[data-skip-link]").addEventListener("click", (e) => {
    e.preventDefault();
    $("#main-content").focus();
  });
}

async function boot() {
  $("#model-path").textContent = MODEL_PATH.replace(/^\.\.\//, "");
  let md;
  try {
    const res = await fetch(MODEL_PATH, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    md = await res.text();
  } catch (e) {
    $("#view").innerHTML = "";
    banner("error", `<p class="govuk-body">The model could not be loaded from <code>${esc(MODEL_PATH)}</code> (${esc(e.message)}).</p>` +
      (location.protocol === "file:" ? `<p class="govuk-body">Open this page through a web server, for example run <code>python3 -m http.server</code> from the repo root.</p>` : ""));
    return;
  }
  modelHash = hash(md);
  model = parseModel(md);
  if (!model.aspects.length) {
    $("#view").innerHTML = "";
    banner("error", `<p class="govuk-body">No aspects were found in the model. Each aspect needs a <code>## Heading</code>, then <code>### Vertical</code> headings, each followed by a <code>| Level | Name | … |</code> table.</p>`);
    return;
  }
  if (model.title) document.title = model.title + " self-assessment";
  load();
  if (!state.date) state.date = new Date().toISOString().slice(0, 10);
  bindEvents();
  route();
  if (model.warnings.length) banner("warn", model.warnings.map((w) => `<p class="govuk-body">${esc(w)}</p>`).join(""));
}

boot();
