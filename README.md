# Engineering Practice Framework

> **Status: Work in progress.** This repository is under active development and its contents are subject to change.

This directory holds working material for the Engineering Practice Framework.

## Current focus: Maturity model

Work has begun on an engineering maturity model. Research and reference materials can be found in the [`maturity_model`](maturity_model/) folder:

- [`maturity_model/research/`](maturity_model/research/) – research and reference materials
- [`maturity_model/WIP/`](maturity_model/WIP/) – draft proposals and approaches in progress

## Assessment tool

A self-assessment form and radar chart, at [`assessment/`](assessment/). It reads [`maturity_model/WIP/maturity_model_v1.md`](maturity_model/WIP/maturity_model_v1.md) each time the page loads, so any edit to the model shows up on the next refresh. There is no build step.

- **Live:** https://gds-dtx.github.io/engineering_practice_framework/assessment/ (GitHub Pages, deployed from `main`, `/ (root)`)
- **Locally:** run `python3 -m http.server 8000` from the repo root, then open http://localhost:8000/assessment/

How the markdown must be structured for the form to pick it up:

- `## Aspect` headings become the radar axes. A `##` section with no level tables, such as "Aim", is shown as intro text.
- `### Vertical` headings (People, Process, Technology) each need a table with a `Level` column. The `Name`, `In plain English` and `Signals` columns are optional, and Signals are separated by `;`.
- Lines written as `[note]: #` are treated as comments and hidden.

Answers autosave in the browser. **Export JSON** saves an assessment and **Import JSON** restores it, with a warning if the model has changed since the export. To point the tool at a new model version, change `MODEL_PATH` at the top of [`assessment/app.js`](assessment/app.js).
