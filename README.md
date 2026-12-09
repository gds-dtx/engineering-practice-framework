# Engineering Practice Framework

> **Status: Work in progress.** This repository is under active development and its contents are subject to change.

This directory holds working material for the Engineering Practice Framework.

## Current focus: Maturity model

Work has begun on an engineering maturity model. Research and reference materials can be found in the [`maturity_model`](maturity_model/) folder:

- [`maturity_model/research/`](maturity_model/research/) – research and reference materials
- [`maturity_model/WIP/`](maturity_model/WIP/) – draft proposals and approaches in progress

## Assessment tool

A step-by-step self-assessment app, in [`assessment/`](assessment/). It reads [`maturity_model/WIP/maturity_model_v1.md`](maturity_model/WIP/maturity_model_v1.md) each time the page loads, so any edit to the model shows up on the next refresh. There is no build step.

The app is styled with the [GOV.UK Design System](https://design-system.service.gov.uk/) (`govuk-frontend` 5.7.1 CSS, loaded from a CDN). It is hosted on github.io rather than gov.uk, so it leaves out the crown, the GOV.UK logotype and the GDS Transport font, and uses Arial.

The app has three kinds of page, all within one page in the browser:

1. **Start:** the intro, the team name and date, and an option to import a previous assessment.
2. **One page per aspect:** choose a level for each vertical and note the evidence.
3. **Report:** a radar chart of the average level for each aspect, a score table, a list of anything not yet assessed, and **Download results (JSON)**.

Where it runs:

- **Live:** https://gds-dtx.github.io/engineering-practice-framework/assessment/ (GitHub Pages, deployed from `main`, `/ (root)`)
- **Locally:** run `python3 -m http.server 8000` from the repo root, then open http://localhost:8000/assessment/

How the markdown must be structured for the app to pick it up:

- Each `## Aspect` heading gets its own page and becomes an axis on the radar. A `##` section with no level tables, such as "Aim", is shown as intro text.
- `### Vertical` headings (People, Process, Technology) each need a table with a `Level` column. The `Name`, `In plain English` and `Signals` columns are optional, and Signals are separated by `;`.
- Lines written as `[note]: #` are treated as comments and hidden.

Answers autosave in the browser. If you import a JSON file and the model has changed since it was exported, the app warns you. To point the tool at a new model version, change `MODEL_PATH` at the top of [`assessment/app.js`](assessment/app.js).

## Licence

This repository is published under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
You are encouraged to use and adapt these materials for your own government context.

When reusing content:

credit the original source by linking to this repository
maintain all existing copyright notices and licence headers
share improvements back via contribution
ensure adaptations remain suitable for government use