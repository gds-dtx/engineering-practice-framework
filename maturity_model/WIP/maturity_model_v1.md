# Engineering Maturity Model

## Aim

This lean maturity model covers 5 aspects across 3 verticals. The aspects are designed to broadly match up to the service development process, designing a service (Architecture and design), building the service (development and quality), deploying the service (delivery and change), running the service (operations and observability), with the final aspect covering how a service is protected (security and resilience). Full descriptions are given in [definitions](definitions.md). The aspects are summarised as:

* Architecture and design; Are we designing services that meet needs and can evolve? or How the team decides the shape of its service (components, boundaries, dependencies and technology choices), and how easily that shape can adapt as needs change.
* Development and quality; Can we build software confidently and check that it works? or How the team writes, reviews and tests code, so that it can be confident a change is correct and maintainable before it is merged.
* Delivery and change; Can we release useful changes safely and reliably? How a change gets from merged code to users in production safely, often and predictably, including how it is approved and how it is undone. 
* Operations and observability; Can we understand how services are behaving and respond when something goes wrong? How the team knows how its live service is behaving for users, and how it responds, recovers and learns when something goes wrong.
* Security and resilience; Can we protect services and help them withstand and recover from disruption? How the team protects its service, data and supply chain from threats, and makes sure the service can withstand and recover from serious disruption.

The verticals are defined as:

* People (capability and ownership): Who can do it, who owns it and how they behave. Team composition, culture and accountability are all measured here.
* Process (ways of working and decisions): How work is decided and done. Governance, ways of working and decision making are measured here.
* Technology (tools and automation): What the system and tooling do for you. Availability and quality of tools and automation that carry out, support or enforce practice are measured here.

The maturity model is designed such that level 3 indicates good practice, and levels 4 and 5 describe excellent, mature practice. The model has been designed to be carried out by a team in a short period of time, for example during sprint retro and/or quarterly planning sessions.

DRAFT: this model contains information intended for review, it is not a reflection of the completed maturity model.


## Combined model

| Level | Name | Architecture and design | Development and quality | Delivery and change | Operations and observability | Security and resilience |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Individual know-how | <ul><li>Design knowledge sits with one or two people, and others rarely understand why the system is shaped the way it is.</li><li>Design decisions are made informally and are not recorded, so the reasons are lost over time.</li><li>Technology is chosen case by case, and the system is tightly coupled and hard to change safely.</li></ul> | <ul><li>Developers work in their own way, and code quality depends on who wrote it.</li><li>Testing and review happen when there's time, and "done" means different things to different people.</li><li>Code may not all be in version control, and builds and tests rely on manual steps on individual machines.</li></ul> | <ul><li>Releases rely on one or two people who know the steps, or are handed to another team.</li><li>Changes are batched into large, infrequent releases, with approval and planning done case by case.</li><li>Builds and deployments are partly manual, so releases are risky and infrequent.</li></ul> | <ul><li>Problems in live services are fixed by whoever is around, often the same few people.</li><li>Incidents are handled ad hoc by whoever notices, and nothing is written down afterwards.</li><li>Monitoring is limited, and the team often hears about problems from users first.</li></ul> | <ul><li>Security is seen as someone else's job, and team members have little security training.</li><li>Security and resilience are considered late, often only when an audit or incident forces it.</li><li>Security checks and backups are manual or missing, and dependencies aren't tracked.</li></ul> |
| 2 | Team routine | <ul><li>The team has a named owner for design decisions, and everyone takes part in discussing significant changes.</li><li>The team records significant decisions and agrees the requirements that matter for the service.</li><li>The team keeps current architecture diagrams and an inventory of its components and dependencies.</li></ul> | <ul><li>The team agrees coding standards, reviews each other's code, and shares knowledge of the codebase.</li><li>Every change is peer reviewed, and the team works to an agreed definition of done and test approach.</li><li>All code is in version control, CI runs automated tests on every change, and failures are fixed quickly.</li></ul> | <ul><li>The team owns its releases, and more than one person can release and roll back changes.</li><li>The team plans its releases, works in small batches, and has an agreed way to approve and roll back changes.</li><li>Deployment is scripted and repeatable, and every environment is deployed the same way.</li></ul> | <ul><li>The team owns its live services, with an agreed on-call rota and clear incident roles.</li><li>The team logs incidents, follows basic runbooks, and reviews major incidents.</li><li>The team collects logs and metrics for its services and has alerts for the main failures.</li></ul> | <ul><li>Everyone completes basic security training, and the team has a named security champion.</li><li>The team models threats for significant changes, fixes vulnerabilities within agreed timescales, and maintains a recovery plan.</li><li>The team scans dependencies, keeps secrets out of code, and backs up its data automatically.</li></ul> |
| 3 | Shared practice | <ul><li>The team has access to trained design and architecture skills, using consistent principles and patterns.</li><li>The team follows the organisation's design review process, scaled to risk, and aligns choices with the Technology Code of Practice and Service Standard points 11 and 13.</li><li>The service is built on the organisation's shared patterns, with loosely coupled components that can change independently.</li></ul> | <ul><li>The team is trained in consistent engineering standards and testing practices, and adapts them on purpose to its context. Knowledge is documented and easy to find.</li><li>The team follows the organisation's quality standards and test strategy, and follows an agreed branching strategy.</li><li>The team uses the organisation's standard development tooling, with linting, static analysis, and automated tests built into CI.</li></ul> | <ul><li>The team has clear delivery roles and responsibilities, and new members learn to release as part of their onboarding.</li><li>The team follows the organisation's change process, using pipeline controls to pre-approve routine changes.</li><li>The team uses an agreed CI/CD pipeline and golden path, with automated tests and security scans gating releases.</li></ul> | <ul><li>The team is trained in the organisation's incident response process or provides up-to-date runbooks to the incident response team. The team carries out blameless post-incident reviews.</li><li>The team follows the organisation's incident and blameless postmortem process, with SLOs for key user journeys.</li><li>The team uses an observability platform, with logs, metrics, and traces, and alerts based on symptoms users see.</li></ul> | <ul><li>The team is trained in the organisation's secure coding standards and incident response practices and owns its service's security.</li><li>The team follows the organisation's secure development lifecycle and applies secure-by-design principles.</li><li>The team integrates security tooling, with code, dependency, and secret scanning in the pipeline, and SBOMs and provenance for each release.</li></ul> |
| 4 | Predictable outcomes | <ul><li>The team uses evidence such as Well-Architected findings and works to ensure lessons learnt can inform future decisions.</li><li>NFRs have measurable targets, and the team tracks architecture risk items and technical debt to guide design work.</li><li>Automated checks and regular Well-Architected reviews measure how the architecture performs against its targets.</li></ul> | <ul><li>The team uses developer experience surveys and system data to find friction and target skills and support. Documentation is regularly reviewed and kept up-to-date.</li><li>The team sets quality targets and tracks escaped defects, rework, and test results to guide its priorities.</li><li>The team measures feedback loop speed and test effectiveness, and keeps them within agreed targets.</li></ul> | <ul><li>The whole team is trained to deliver through the organisation's standard pipeline, and owns changes from commit to production.</li><li>The team sets targets for both delivery speed and stability, and uses them to plan and predict releases.</li><li>The team uses advanced techniques such as progressive delivery and feature flags, and shares measured improvements.</li></ul> | <ul><li>The team measures on-call load and toil, and acts to keep them within agreed limits.</li><li>Error budgets and recovery time targets guide decisions on whether to release or stabilise.</li><li>SLIs and SLOs are measured automatically, and alert quality and detection time are tracked.</li></ul> | <ul><li>The team uses evidence from findings and exercises to target its security skills and awareness.</li><li>The team tracks vulnerability fix times, CAF outcome gaps, and recovery test results against targets.</li><li>Security and resilience measures are collected automatically and reported against targets.</li></ul> |
| 5 | Continuous improvement | <ul><li>Team members have strong understanding and confidence in their project architecture.</li><li>They are empowered to make decisions.</li><li>The team records and learns from experiments with new design approaches and contributes to shared patterns.</li><li>The team regularly revisits its architecture against outcomes, tries alternative designs safely, and shares what it learns.</li><li>The architecture evolves through measured experiments, and improvements are contributed back to shared platforms/components.</li></ul> | <ul><li>The team experiments with ways of working, measures the effect on quality and flow, and shares what works.</li><li>The team analyses the root causes of defects, changes its practices to prevent whole types of fault, and shares the changes.</li><li>The team trials new tools and techniques, such as AI-assisted development, measures the impact, and shares the results.</li></ul> | <ul><li>The team reviews its DORA metrics together and uses them to decide where to improve its delivery skills and habits.</li><li>The team keeps removing friction from its change process, measures the effect, and shares what it learns.</li><li>DORA metrics are collected automatically from the pipeline and shown on a dashboard against team targets.</li></ul> | <ul><li>The team reduces toil through engineering, and shares operational learning with other teams.</li><li>The team analyses incident trends to remove whole classes of failure, and shares the fixes.</li><li>The team automates diagnosis and recovery where it's safe, and improves its observability from incident evidence.</li></ul> | <ul><li>Team members lead security learning across teams and help shape the organisation's security practice.</li><li>The team removes whole classes of vulnerability and failure, runs regular exercises, and shares the lessons.</li><li>The team hardens its supply chain and resilience through automation and experiments, and shares improvements with others.</li></ul> |

## Architecture and design

### People

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | How design knowledge is held is not known. | |
| 1 | Individual know-how | Design knowledge sits with one or two people. | Design questions always go to the same person |
| 2 | Team routine | A named owner leads design, and the team discusses significant changes. | Named design owner; design discussed in team rituals |
| 3 | Shared practice | The team has design skills to the organisation's standard, and new joiners learn the architecture. | Architecture training; onboarding covers architecture; cross-team design forums attended |
| 4 | Predictable outcomes | Design skill gaps are found from review data and acted on. | Skills matrix covers design; training targeted at review findings |
| 5 | Continuous improvement | Team members coach others and shape the organisation's design patterns. | Patterns or guidance contributed; sessions for other teams |

### Process

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | How design decisions are made is not known. | |
| 1 | Individual know-how | Design decisions are made informally and not recorded. | No decision records; NFRs not written down |
| 2 | Team routine | The team records significant decisions and agrees its NFRs. | ADRs in the repo; agreed NFRs |
| 3 | Shared practice | The team follows the organisation's design review process, scaled to risk. | Design reviews for significant changes; shared ADR template; Technology Code of Practice and Service Standard alignment |
| 4 | Predictable outcomes | Measurable NFR targets and tracked design debt guide design work. | NFR targets with measurements; architecture risk and debt trend |
| 5 | Continuous improvement | The team revisits its architecture against outcomes, trials alternatives and shares what it learns. | Architecture retrospectives; measured design experiments; lessons shared |

### Technology

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | The system's components and dependencies are not known. | |
| 1 | Individual know-how | The system is tightly coupled, and technology is chosen case by case. | Changes in one area break another; bespoke components |
| 2 | Team routine | Service boundaries and dependencies are declared and tracked in code. | Dependency manifests; generated component inventory; APIs between components |
| 3 | Shared practice | The service is built on shared patterns, with loosely coupled components. | Golden-path templates; components deploy independently; open standards |
| 4 | Predictable outcomes | Automated checks measure the architecture against its NFR targets. | Fitness functions in CI; cost and performance per component |
| 5 | Continuous improvement | The architecture supports safe experiments, and improvements are contributed back. | Results from architecture trials; contributions to shared platforms |

## Development and quality

### People

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | Who can review or test code is not known. | |
| 1 | Individual know-how | Code quality depends on who wrote it. | Knowledge silos; one or two reviewers |
| 2 | Team routine | Review and knowledge of the codebase are shared across the team. | Review spread across the team; pairing or mobbing |
| 3 | Shared practice | The team codes and tests to the organisation's standards, and new joiners contribute quickly. | Standards training; first merged change in week one; communities of practice attended |
| 4 | Predictable outcomes | Survey and system data find skill gaps and friction, and the team acts on them. | DevEx survey results tracked; actions from results |
| 5 | Continuous improvement | Team members teach engineering practice and shape organisational standards. | Talks or guides for other teams; contributions to standards |

### Process

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | Review and definition-of-done practice is not known. | |
| 1 | Individual know-how | Testing and review happen when there's time. | No definition of done; defects found by users |
| 2 | Team routine | Every change is peer reviewed against an agreed definition of done and test approach. | Required review on main; definition of done; test approach written down |
| 3 | Shared practice | The team follows the organisation's quality standards and test strategy, adapted on purpose. | Shared test strategy; quality gates agreed; branching strategy |
| 4 | Predictable outcomes | Quality targets guide the team's priorities. | Escaped defect rate; rework rate; targets reviewed regularly |
| 5 | Continuous improvement | Root-cause analysis changes practice to prevent whole types of defect, and the changes are shared. | Defect root-cause analysis; falling repeat-defect rate; changes adopted elsewhere |

### Technology

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | Code may not be in version control, and there is no build or test tooling. | |
| 1 | Individual know-how | Builds and tests run manually on individual machines. | Manual builds; "works on my machine" |
| 2 | Team routine | CI builds and tests every change. | CI on every pull request; automated unit and integration tests |
| 3 | Shared practice | Standard tooling runs linting, static analysis and tests in CI. | Standard CI templates; reproducible development environments |
| 4 | Predictable outcomes | Feedback loop speed and test effectiveness are measured automatically against targets. | Build time against target; mutation testing trend; flaky test dashboard |
| 5 | Continuous improvement | Tooling prevents defect types automatically, and improvements are contributed back. | Flaky tests auto-quarantined; measured tool trials (e.g. AI assistants); tooling reused elsewhere |

## Delivery and change

### People

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | Who can release is not known. | |
| 1 | Individual know-how | Releases rely on one or two people, or are handed to another team. | Release knowledge held by individuals; hand-offs |
| 2 | Team routine | The team owns its releases, and more than one person can release and roll back. | Release rota; several people have released recently |
| 3 | Shared practice | New joiners learn to release through the standard pipeline as part of onboarding. | Onboarding includes a first release; delivery roles agreed |
| 4 | Predictable outcomes | Release load and delivery skill gaps are found from data and acted on. | Releases spread across the team; gaps acted on |
| 5 | Continuous improvement | Team members coach others on delivery and shape the organisation's practice. | Sessions for other teams; contributions to delivery guidance |

### Process

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | How changes are approved and released is not known. | |
| 1 | Individual know-how | Releases are large and infrequent, and approved case by case. | Big-bang releases; no rollback plan |
| 2 | Team routine | The team releases in small batches, with agreed approval and rollback steps. | Release checklist; rollback steps agreed |
| 3 | Shared practice | The team follows the organisation's change process, with routine changes pre-approved. | Standard change types; CAB only for high risk; change records from the pipeline |
| 4 | Predictable outcomes | Speed and stability targets guide release planning. | DORA targets reviewed; release predictability tracked |
| 5 | Continuous improvement | The team removes friction from its change process through experiments, and shares the results. | Approval steps removed with evidence; changes adopted elsewhere |

### Technology

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | How deployments happen is not known. | |
| 1 | Individual know-how | Deployments are manual. | Long manual deploys; monthly or slower releases |
| 2 | Team routine | Deployment and rollback are scripted, and environments are defined as code. | Scripted deploys; infrastructure as code |
| 3 | Shared practice | Releases use the shared pipeline or golden path, with no manual steps. | Pipeline template in use; automated release gates |
| 4 | Predictable outcomes | Delivery metrics are collected automatically from the pipeline against targets. | DORA dashboard against targets |
| 5 | Continuous improvement | Progressive delivery rolls back on its own, and improvements are contributed back. | Canary with automatic rollback; feature flags; pipeline contributions |

## Operations and observability

### People

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | Who supports the live service is not known. | |
| 1 | Individual know-how | Problems are fixed by whoever is around, often the same few people. | No on-call; the same people are called every time |
| 2 | Team routine | The team owns its live service, with an on-call rota and incident roles. | On-call rota; incident roles named |
| 3 | Shared practice | The team is trained in the organisation's incident process, and new joiners join the rota. | Incident training; blameless culture; fair rota coverage |
| 4 | Predictable outcomes | On-call load and toil are measured and kept within agreed limits. | Pages per shift; toil below about 50%; wellbeing survey |
| 5 | Continuous improvement | Team members share operational learning and shape the organisation's practice. | Incident learning sessions for other teams |

### Process

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | How incidents are handled is not known. | |
| 1 | Individual know-how | Incidents are handled ad hoc, and nothing is recorded. | No incident records; no runbooks |
| 2 | Team routine | Incidents are logged, runbooks are followed, and major incidents are reviewed. | Incident tickets; runbooks in the repo; review notes |
| 3 | Shared practice | The team follows the organisation's incident and blameless review process, with SLOs for key journeys. | Shared postmortem template; SLOs defined; problem records |
| 4 | Predictable outcomes | Error budgets and recovery targets guide whether to release or stabilise. | Error budget policy applied; recovery time trend |
| 5 | Continuous improvement | Incident trend analysis removes whole classes of failure, and the fixes are shared. | Falling repeat-incident rate; fixes adopted elsewhere |

### Technology

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | What monitoring exists is not known. | |
| 1 | Individual know-how | Monitoring is limited, and users report problems first. | Few or no alerts |
| 2 | Team routine | Logs and metrics are collected, with alerts for the main failures. | Central logging; alerts routed to on-call |
| 3 | Shared practice | A shared observability platform provides traces and symptom-based alerts. | Distributed tracing; SLO dashboards |
| 4 | Predictable outcomes | SLIs, SLOs, alert quality and detection time are measured automatically. | Automated SLO reports; actionable-alert ratio; time to detect |
| 5 | Continuous improvement | Diagnosis and recovery are automated where safe, and tooling is shared. | Auto-remediation for known failures; tooling reused |

## Security and resilience

### People

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | Who owns security is not known. | |
| 1 | Individual know-how | Security is seen as someone else's job. | No security training; questions passed to a central team |
| 2 | Team routine | Everyone has basic security training, and there is a named champion. | Training records; named security champion |
| 3 | Shared practice | The team is trained to the organisation's secure coding standard and owns its service's security. | Secure coding and threat modelling training; champion network attended |
| 4 | Predictable outcomes | Findings and exercise results are used to target security skills. | Training linked to recurring vulnerability types |
| 5 | Continuous improvement | Team members lead security learning across teams. | Sessions for other teams; contributions to security guidance |

### Process

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | Security and recovery practice is not known. | |
| 1 | Individual know-how | Security and resilience are considered late, when an audit or incident forces it. | No threat model; no recovery plan |
| 2 | Team routine | Significant changes are threat modelled, vulnerabilities are fixed to agreed timescales, and a recovery plan exists. | Threat models in the repo; fix timescales; RTO and RPO set |
| 3 | Shared practice | The team follows the organisation's secure development lifecycle and tests disaster recovery. | CAF outcomes rated; SSDF or SAMM practices; disaster recovery tests |
| 4 | Predictable outcomes | Fix times, CAF gaps and recovery test results are tracked against targets. | Time to fix by severity; CAF outcomes against target profile |
| 5 | Continuous improvement | The team removes whole classes of vulnerability, runs exercises and shares the lessons. | Vulnerability classes eliminated; game days; lessons shared |

### Technology

| Level | Name | Description | Signals |
| --- | --- | --- | --- |
| 0 | Not known | What security tooling and backups exist is not known. | |
| 1 | Individual know-how | Security checks and backups are manual or missing. | No scanning; secrets in code; untested backups |
| 2 | Team routine | Dependencies are scanned, secrets are managed, and backups are automated. | Dependency scanning; secrets manager; automated backups; MFA on admin access |
| 3 | Shared practice | Security scanning and SBOMs are built into the shared pipeline. | SAST and secret scanning in CI; SBOM per release; secure configuration baselines |
| 4 | Predictable outcomes | Security and recovery measures are collected automatically against targets. | Vulnerability dashboard; SLSA Build Level 2 provenance; automated restore tests with timings |
| 5 | Continuous improvement | Policy checks and resilience tests run automatically, and tooling is contributed back. | SLSA Build Level 3; deploy-time policy checks; chaos tests; tooling reused |
