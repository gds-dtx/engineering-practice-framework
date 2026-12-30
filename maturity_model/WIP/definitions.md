# Engineering Maturity Model: Definitions

DRAFT: for working group review. These definitions are the rules for writing and reviewing the level descriptors in [maturity_model_v1.md](maturity_model_v1.md).

## How the model is structured

The model has **5 aspects**, each assessed across **3 verticals** (people, process and technology), at **5 levels**. Each cell in the model answers this question: *what does this vertical look like for this aspect at this level?*

## Verticals

| Vertical | In short | The test |
| --- | --- | --- |
| People (capability and ownership) | Who can do it and who owns it | Would this change if different people were on the team? |
| Process (ways of working and decisions) | How we decide and do the work | Could you write it down as a rule or step that anyone on the team would follow? |
| Technology (tools, automation and system design) | What the system does or enforces for us | Does it still happen if nobody remembers to do it? |

### People

The capability, accountability and culture of the team. This covers whether skills are spread across the team or held by a few, whether ownership is clear, and whether behaviour supports the practice.

- **Includes:** how widely and deeply skills are spread, named accountability, key-person risk, onboarding, workload and wellbeing, learning and teaching others.
- **Does not include:** the steps people follow (process), or attending training as an end in itself.
- **Evidence:** skills matrix, rota coverage, who has done the task recently, survey results.

### Process

The agreed ways of working, decisions and controls. This covers the steps, rules, approvals and feedback loops the team follows, and how they are governed.

- **Includes:** definition of done, review rules, change policy, incident and post-incident process, decision records, and how targets are set and used to make decisions.
- **Does not include:** who is skilled enough to follow the process (people), or the tool that enforces it (technology).
- **Evidence:** written policies, templates in use, decision records, review notes, targets that are reviewed regularly.

### Technology

The tools, automation and technical design that carry out or enforce the practice, and the technical qualities of the service itself.

- **Includes:** CI/CD, scanning tools, observability, platforms and golden paths, automated measurement, and properties of the service such as coupling, recoverability and supply chain integrity.
- **Does not include:** documents and diagrams (process), or the decision to adopt a technique (process).
- **Evidence:** pipeline configuration, platform usage, automated reports, how the system behaves.

## Boundary rules

Use these rules when a statement could belong in more than one vertical.

1. **Rule in process, mechanism in technology.** "Routine changes are pre-approved" is process. "The pipeline creates the change record and enforces the gates" is technology.
2. **Each vertical measures something different.**
   - People measures human signals: workload, toil, skill gaps, wellbeing.
   - Process measures how the work performs: lead time, escaped defects, fix times. It also covers using targets to make decisions.
   - Technology collects the data automatically and measures the system: SLIs, build times, fitness functions.
3. **Accountability in people, mechanism in process.** "Anyone on the team can lead an incident" is people. "The on-call rota and escalation path" is process.
4. **Culture in people, ritual in process.** "The team raises mistakes openly" is people. "Post-incident reviews use the blameless template" is process.
5. **Describe what people can do, not training they attended.** Write "more than half the team has led a release in the last quarter", not "the team is trained in the release process".

## Writing rules for level descriptors

1. **One idea for each cell.** Do not repeat content that belongs to another vertical or another aspect.
2. **Make it observable.** Each descriptor should have signals that a team could point to as evidence.
3. **Follow the level ladder** below, so that every cell in a row is at the same level of maturity.
4. **Describe outcomes, not products.** Name tools only as examples in the signals, so the model still works when tools change.
5. **Make each level build on the one before.** A team at level 3 also meets levels 1 and 2.

## Levels

The levels are based on CMMI. Level 3 is good practice. Levels 4 and 5 describe excellent, mature practice.

| Level | CMMI name | Plain English name | What it means |
| --- | --- | --- | --- |
| 1 | Initial | Individual know-how | Work depends on individual effort, and responses are often reactive. |
| 2 | Managed | Team routine | The team has owners, basic plans and repeatable practices for its work. |
| 3 | Defined | Shared practice | The team uses shared organisational standards and ways of working, adapted to its context. |
| 4 | Quantitatively Managed | Predictable outcomes | The team uses reliable measurements to understand performance and guide decisions. |
| 5 | Optimising | Continuous improvement | The team tests improvements, measures their effect and shares what it learns. |

### Level ladder for each vertical

Each cell in the model should be the aspect-specific version of the matching cell in this table.

| Level | People | Process | Technology |
| --- | --- | --- | --- |
| 1 | Depends on a few individuals | Ad hoc, decided case by case | Manual or missing |
| 2 | Shared across the team, with named ownership | Agreed by the team and followed consistently | Automated by the team and repeatable |
| 3 | Skilled to the organisation's standard; new joiners can do it | The organisation's standard, adapted on purpose | Built on the shared platform or golden path |
| 4 | Skill gaps and workload are found from data and acted on | Guided by targets and measures | Measures itself automatically against targets |
| 5 | Teaches others and shapes the organisation's practice | Improved through analysis and experiments, and shared | Corrects itself, supports experiments, and is contributed back |

## Aspects

### Architecture and design

How the team decides the shape of its service (components, boundaries, dependencies and technology choices), and how easily that shape can change as needs change.

- **Question:** Are we designing services that meet needs and can evolve?
- **Includes:** design decisions and how they are recorded, non-functional requirements, coupling and service boundaries, reuse of shared patterns, technical debt in the design.
- **Does not include:** quality at code level (development and quality), the deployment pipeline (delivery and change), threat modelling (security and resilience).
- **Progression:** design knowledge moves from people's heads, to written down, to shared patterns with reviews, to measured against targets, to evolving through experiments.

### Development and quality

How the team writes, reviews and tests code, so that it can be confident a change is correct and maintainable before it is merged.

- **Question:** Can we build software confidently and check that it works?
- **Includes:** coding standards, peer review, definition of done, test strategy and automation, CI on each change, static analysis, the developer feedback loop.
- **Does not include:** what happens after merge (delivery and change), running live services (operations and observability).
- **Progression:** quality moves from depending on who wrote the code, to agreed and checked by peers, to built into standard tooling, to measured, to preventing whole types of defect.

### Delivery and change

How a change gets from merged code to users in production safely, often and predictably, including how it is approved and how it is undone.

- **Question:** Can we release useful changes safely and reliably?
- **Includes:** release ownership, deployment automation, environments and infrastructure as code, change approval, rollback, progressive delivery, DORA measures.
- **Does not include:** testing each change (development and quality), responding to incidents after release (operations and observability).
- **Progression:** releases move from risky events owned by a few people, to a scripted team routine, to a golden path with pre-approved changes, to predictable against speed and stability targets, to removing friction on purpose.

### Operations and observability

How the team knows how its live service is behaving for users, and how it responds, recovers and learns when something goes wrong.

- **Question:** Can we understand how services are behaving and respond when something goes wrong?
- **Includes:** monitoring, logging, tracing, alerting, SLOs and error budgets, on-call, handling incidents, post-incident reviews, toil.
- **Does not include:** planning and testing backups, disaster recovery and continuity (security and resilience), deployment safety (delivery and change).
- **Progression:** the team moves from hearing about problems from users, to being alerted to known failures, to seeing user-facing symptoms against SLOs, to deciding whether to release or stabilise using error budgets, to automating recovery and removing whole types of failure.

### Security and resilience

How the team protects its service, data and supply chain from threats, and makes sure the service can withstand and recover from serious disruption.

- **Question:** Can we protect services and help them withstand and recover from disruption?
- **Includes:** security skills and ownership, threat modelling, vulnerability management, secrets, dependency and supply chain security (SBOM, provenance), backups, disaster recovery, CAF outcomes.
- **Does not include:** day-to-day handling of incidents (operations and observability). The pipeline itself belongs to delivery and change, but the security checks in the pipeline belong here.
- **Progression:** security moves from someone else's job considered late, to basic hygiene with a named champion, to secure by design across the lifecycle, to tracked against CAF and recovery targets, to removing whole types of vulnerability.

### Boundaries between aspects

| Topic | Belongs to | Not to |
| --- | --- | --- |
| Tests and checks on each change | Development and quality | Delivery and change |
| The pipeline from merge to production | Delivery and change | Development and quality |
| Security checks in the pipeline | Security and resilience | Delivery and change |
| Responding to and recovering from incidents | Operations and observability | Security and resilience |
| Planning and testing for major disruption (backups, disaster recovery) | Security and resilience | Operations and observability |
