// Engineering maturity self-assessment.
// The form is built at load time from the markdown model, so editing the .md
// (and pushing to GitHub Pages) updates this page with no build step.

const MODEL_PATH = "../maturity_model/WIP/maturity_model_v1.md";
const STORAGE_KEY = "maturity-assessment:" + MODEL_PATH;

let model = null;      // { title, intro: [para], aspects: [{ name, verticals: [{ name, levels: [{level, name, desc, signals}] }] }] }
let modelHash = "";
let state = { team: "", date: "", answers: {} };
let chart = null;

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

function banner(kind, html) {
  const b = $("#banner");
  if (!html) { b.hidden = true; b.innerHTML = ""; return; }
  b.className = "banner " + kind;
  b.innerHTML = html;
  b.hidden = false;
}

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

function parseModel(md) {
  // Drop markdown link-reference "comments" such as: [note to self]: #
  const lines = md.replace(/\r\n?/g, "\n").split("\n").filter((l) => !/^\s*\[[^\]]*\]:\s*#\s*$/.test(l));

  const out = { title: "", intro: [], aspects: [], warnings: [] };
  let aspect = null;     // current ## section
  let vertical = null;   // current ### section
  let introSection = null;
  let tableBuf = [];
  let paraBuf = [];

  const flushTable = () => {
    if (!tableBuf.length) return;
    const levels = parseTable(tableBuf);
    if (vertical && !vertical.levels && levels) vertical.levels = levels;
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
  refresh();
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, modelHash })); } catch (e) { /* storage unavailable */ }
}
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) { const s = JSON.parse(raw); state = { team: s.team || "", date: s.date || "", answers: s.answers || {} }; }
  } catch (e) { /* ignore */ }
}

function aspectAverage(a) {
  const vals = a.verticals.map((v) => answer(a.name, v.name).level).filter((x) => x != null);
  return { avg: vals.length ? vals.reduce((s, x) => s + x, 0) / vals.length : null, n: vals.length, of: a.verticals.length };
}

// ---------- rendering ----------

function renderIntro() {
  if (model.title) { $("#model-title").textContent = model.title; document.title = model.title + " · Self-Assessment"; }
  $("#model-path").textContent = MODEL_PATH.replace(/^\.\.\//, "");
  $("#intro").innerHTML = model.intro.map((p) => `<p>${inline(p)}</p>`).join("");
}

function renderForm() {
  const form = $("#form");
  form.innerHTML = model.aspects.map((a, ai) => `
    <details class="aspect" id="aspect-${slug(a.name)}" ${ai === 0 ? "open" : ""}>
      <summary><span class="title">${esc(a.name)}</span><span class="aspect-score" data-aspect="${esc(a.name)}"></span></summary>
      <div class="aspect-body">
        ${a.verticals.map((v) => {
          const key = `${ai}-${slug(v.name)}`;
          const ans = answer(a.name, v.name);
          return `
          <div class="vertical">
            <h3>${esc(v.name)} <span class="unset" data-unset="${key}"></span></h3>
            <fieldset class="levels">
              <legend class="sr-only" hidden>${esc(a.name)} – ${esc(v.name)}</legend>
              ${v.levels.map((l) => `
                <label class="level">
                  <input type="radio" name="r-${key}" value="${l.level}" data-a="${esc(a.name)}" data-v="${esc(v.name)}" ${ans.level === l.level ? "checked" : ""}>
                  <span><span class="lnum">${l.level}</span><span class="lname">${esc(l.name)}</span></span>
                  <p class="ldesc">${inline(l.desc)}</p>
                  ${l.signals.length ? `<div class="tags">${l.signals.map((s) => `<span class="tag">${inline(s)}</span>`).join("")}</div>` : ""}
                </label>`).join("")}
              <label class="level none">
                <input type="radio" name="r-${key}" value="" data-a="${esc(a.name)}" data-v="${esc(v.name)}" ${ans.level == null ? "checked" : ""}>
                <span>Not assessed</span>
              </label>
            </fieldset>
            <label class="notes"><span>Evidence / notes</span>
              <textarea data-a="${esc(a.name)}" data-v="${esc(v.name)}" placeholder="What evidence supports this level?">${esc(ans.notes || "")}</textarea>
            </label>
          </div>`;
        }).join("")}
      </div>
    </details>`).join("");
}

function fmt(x) { return x == null ? "—" : (Math.round(x * 10) / 10).toFixed(1); }

function verticalNames() {
  const names = [];
  model.aspects.forEach((a) => a.verticals.forEach((v) => { if (!names.includes(v.name)) names.push(v.name); }));
  return names;
}

function renderTable() {
  const vnames = verticalNames();
  const head = `<thead><tr><th>Aspect</th>${vnames.map((v) => `<th>${esc(v)}</th>`).join("")}<th>Average</th></tr></thead>`;
  const body = model.aspects.map((a) => {
    const cells = vnames.map((vn) => {
      const has = a.verticals.some((v) => v.name === vn);
      const lv = has ? answer(a.name, vn).level : null;
      return `<td>${has ? (lv ?? "—") : "n/a"}</td>`;
    }).join("");
    return `<tr><td>${esc(a.name)}</td>${cells}<td class="avg">${fmt(aspectAverage(a).avg)}</td></tr>`;
  }).join("");
  $("#score-table").innerHTML = head + `<tbody>${body}</tbody>`;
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

function renderChart() {
  if (typeof Chart === "undefined") { $(".chart-box").innerHTML = `<p class="muted">Chart library failed to load; the table shows your scores.</p>`; return; }
  const text = cssVar("--text"), text2 = cssVar("--text-2"), grid = cssVar("--grid"), surface = cssVar("--surface");
  const byVertical = $("#toggle-verticals").checked;
  const cfg = {
    type: "radar",
    data: { labels: model.aspects.map((a) => wrapLabel(a.name)), datasets: chartData() },
    options: {
      responsive: true, maintainAspectRatio: false, animation: { duration: 250 },
      interaction: { mode: "nearest", intersect: false },
      scales: {
        r: {
          min: 0, max: 5, beginAtZero: true,
          ticks: { stepSize: 1, color: text2, backdropColor: surface, font: { size: 11 } },
          grid: { color: grid }, angleLines: { color: grid },
          pointLabels: { color: text, font: { size: 12, weight: "600" } },
        },
      },
      plugins: {
        legend: { display: byVertical, position: "bottom", labels: { color: text, usePointStyle: true, boxWidth: 8 } },
        tooltip: {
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
  };
  if (chart) chart.destroy();
  chart = new Chart($("#radar"), cfg);
}

function updateChart() {
  if (!chart) return renderChart();
  chart.data.datasets = chartData();
  chart.options.plugins.legend.display = $("#toggle-verticals").checked;
  chart.update();
}

function refresh() {
  renderTable();
  updateChart();
  model.aspects.forEach((a, ai) => {
    const { avg, n, of } = aspectAverage(a);
    const el = document.querySelector(`.aspect-score[data-aspect="${CSS.escape(a.name)}"]`);
    if (el) el.textContent = n ? `avg ${fmt(avg)} · ${n}/${of} assessed` : "not assessed";
    a.verticals.forEach((v) => {
      const u = document.querySelector(`[data-unset="${ai}-${slug(v.name)}"]`);
      if (u) u.textContent = answer(a.name, v.name).level == null ? "not assessed" : "";
    });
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
    try { data = JSON.parse(reader.result); } catch (e) { banner("error", "That file isn't valid JSON."); return; }
    if (!data || typeof data.answers !== "object") { banner("error", "That file doesn't look like an exported assessment."); return; }
    state = { team: data.team || "", date: data.date || "", answers: data.answers };
    const missing = [];
    for (const [an, vs] of Object.entries(data.answers)) {
      const a = model.aspects.find((x) => x.name === an);
      for (const vn of Object.keys(vs || {})) if (!a || !a.verticals.some((v) => v.name === vn)) missing.push(`${an} › ${vn}`);
    }
    const msgs = [];
    if (data.modelHash && data.modelHash !== modelHash) msgs.push("The model has changed since this assessment was exported. Check that the chosen levels still match the current wording.");
    if (missing.length) msgs.push(`These answers no longer match a section in the model and are ignored: ${missing.map(esc).join("; ")}.`);
    banner(msgs.length ? "warn" : "", msgs.map((m) => `<p style="margin:0">${m}</p>`).join(""));
    syncMeta(); save(); renderForm(); refresh();
  };
  reader.readAsText(file);
}

function syncMeta() { $("#team").value = state.team; $("#date").value = state.date; }

// ---------- boot ----------

function bindEvents() {
  $("#form").addEventListener("change", (e) => {
    const t = e.target;
    if (t.type === "radio") setAnswer(t.dataset.a, t.dataset.v, { level: t.value === "" ? null : Number(t.value) });
  });
  $("#form").addEventListener("input", (e) => {
    const t = e.target;
    if (t.tagName === "TEXTAREA") {
      state.answers[t.dataset.a] = state.answers[t.dataset.a] || {};
      state.answers[t.dataset.a][t.dataset.v] = { ...answer(t.dataset.a, t.dataset.v), notes: t.value };
      save();
    }
  });
  $("#team").addEventListener("input", (e) => { state.team = e.target.value; save(); });
  $("#date").addEventListener("input", (e) => { state.date = e.target.value; save(); });
  $("#toggle-verticals").addEventListener("change", renderChart);
  $("#btn-export").addEventListener("click", exportJSON);
  $("#file-import").addEventListener("change", (e) => { if (e.target.files[0]) importJSON(e.target.files[0]); e.target.value = ""; });
  $("#btn-print").addEventListener("click", () => window.print());
  $("#btn-reset").addEventListener("click", () => {
    if (!confirm("Clear all answers and notes?")) return;
    state = { team: "", date: "", answers: {} };
    save(); syncMeta(); renderForm(); refresh();
  });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", renderChart);
  window.addEventListener("beforeprint", () => chart && chart.resize());
}

async function boot() {
  let md;
  try {
    const res = await fetch(MODEL_PATH, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    md = await res.text();
  } catch (e) {
    banner("error", `Couldn't load the model from <code>${esc(MODEL_PATH)}</code> (${esc(e.message)}). ` +
      (location.protocol === "file:" ? "Open this page through a web server, e.g. <code>python3 -m http.server</code> from the repo root." : ""));
    return;
  }
  modelHash = hash(md);
  model = parseModel(md);
  if (!model.aspects.length) {
    banner("error", "No aspects found in the model. Each aspect needs a <code>## Heading</code>, then <code>### Vertical</code> headings, each followed by a <code>| Level | Name | … |</code> table.");
    return;
  }
  if (model.warnings.length) banner("warn", model.warnings.map((w) => `<p style="margin:0">${esc(w)}</p>`).join(""));
  load();
  if (!state.date) state.date = new Date().toISOString().slice(0, 10);
  renderIntro(); syncMeta(); renderForm(); bindEvents(); renderChart(); refresh();
}

boot();
