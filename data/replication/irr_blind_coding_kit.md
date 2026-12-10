# Blind Inter-Rater Reliability (IRR) Protocol & Coding Kit

**Framework:** *What makes algorithms trustworthy?* (Version 2.0, December 2026)  
**Author:** Vicente García-Díaz (University of Oviedo)  
**Replication files in this directory:**

- [`coverage_evidence.csv`](./coverage_evidence.csv) — Full 184-cell (23 properties × 8 external frameworks) clause-level audit table backing Section 8.3.
- [`incidents_coding.csv`](./incidents_coding.csv) — Full 18-incident per-property evidence and algorithmic-boundary check backing Section 8.4.
- [`irr_blind_coding_kit.md`](./irr_blind_coding_kit.md) — This protocol and blind-coding material.
- [`irr_blind_coding_template.csv`](./irr_blind_coding_template.csv) — Blank spreadsheet template for independent raters (Tasks A and B).
- [`irr_author_key.csv`](./irr_author_key.csv) — Author's reference coding key (keep closed until blind coding is finished!).
- [`compute_irr.py`](./compute_irr.py) — Zero-dependency Python 3 script computing Cohen's κ, Fleiss' κ, Krippendorff's α, multi-label Jaccard/micro-F1, and confusion matrices.

---

## 1. Study Purpose & Blinding Rules

This protocol tests two empirical claims of the taxonomy (Section 9.1):

1. **Task A — Reproducibility of the dimensional allocation criterion (Section 3.2):** Given only the three-level verifiability criterion and 23 anonymized property definitions (with dimension labels stripped), do independent raters assign each property to the same dimension (`Technical`, `Socio-technical`, or `Social`)?
2. **Task B — Discriminative consistency of the 23-property vocabulary (Section 8.4):** Given only the rapid disambiguation rules (Section 3.4 / Appendix A) and 18 neutrally written incident summaries, do independent raters identify the same breached properties without conflating neighbouring guarantees?

**Blinding rules for independent raters:**
- Do **not** inspect `irr_author_key.csv`, `incidents_coding.csv`, or Sections 4–6 / 8.4 of the article until you have saved your completed copy of `irr_blind_coding_template.csv`.
- Work independently without discussing items with other raters prior to submitting your CSV.
- Record a confidence score (`1` = very uncertain to `5` = completely certain) and brief rationale in the `notes` column whenever an item feels borderline.

---

## 2. Task A — Dimensional Allocation (Items `P01`–`P23`)

### Allocation Criterion (Section 3.2)

Assign **exactly one** dimension to each item (`Technical`, `Socio-technical`, or `Social`) strictly according to *what evidence is required to verify the guarantee*:

1. **`Technical`**: Verifiable directly on the system artifact itself—through formal specification, testing, mathematical bounds, telemetry coverage, or fault injection—without involving human subjects or normative value judgments in the verification procedure.
2. **`Socio-technical`**: Can only be assessed by involving the specific people who inspect, operate, or interact with the system (engineers, operators, domain experts, users), because the guarantee depends on human comprehension, cognitive calibration, or timely control.
3. **`Social`**: Evaluated against fundamental rights, legal norms, or collective societal values with respect to affected individuals, demographic groups, external auditors, or society at large, rather than operational task performance alone.

### Anonymized Property Definitions (`P01`–`P23`, randomized order, seed `20261210`)

For each item below, enter `Technical`, `Socio-technical`, or `Social` in the `rater_code` column of `irr_blind_coding_template.csv`:

- **P01:** Guarantee that an algorithmic system operates within specified hazard boundaries so that its outputs and actions do not cause unacceptable direct harm under expected or unforeseen non-adversarial conditions.
- **P02:** Guarantee that qualified human operators can effectively monitor algorithmic execution, intervene, override decisions, or halt the system within the time window required to prevent harm.
- **P03:** Guarantee that the data, features, rules, model parameters, and intermediate states consumed or emitted by an algorithmic pipeline remain structurally uncorrupted and consistent without undetected alteration.
- **P04:** Guarantee that an algorithmic system prevents, detects, and withstands deliberate adversarial attempts to manipulate its inputs, training or retrieval data, parameters, outputs, or decision interface, or to extract proprietary logic.
- **P05:** Guarantee that an erroneous algorithmic output, internal fault, or compromise remains confined to a bounded blast radius rather than propagating into cascading failures.
- **P06:** Guarantee that every data item, model, rule set, or software dependency used by an algorithmic system carries verifiable, tamper-evident records of its origin, transformation lineage, and declared licensing or consent metadata.
- **P07:** Guarantee that an algorithm's structural logic is directly legible to qualified experts so they can inspect it and anticipate its behavior without post-hoc approximations.
- **P08:** Guarantee that identifiable individuals or organizations bear formal responsibility for an algorithmic system's design, deployment, and impacts, backed by verifiable evidence enabling independent third-party audit and assignment of liability.
- **P09:** Guarantee that people affected by an algorithmic system can make informed decisions free from covert manipulation, deception, or coercive behavioral steering, including meaningful options to refuse automated processing or request a human alternative where consequential rights are at stake.
- **P10:** Guarantee that an algorithm completes its decision, inference, and verification tasks within bounded execution time, latency, memory, bandwidth, and per-run energy.
- **P11:** Guarantee that the effects of previously executed algorithmic actions, automated decisions, state updates, or model-training steps can be undone or compensated to restore a prior valid state without inconsistent dependencies or unacceptable loss.
- **P12:** Guarantee of informational privacy—bounding what can be learned or inferred about any individual from an algorithmic system's collected inputs, internal parameters, gradients, or outputs even under authorized use.
- **P13:** Guarantee that users and operators are proactively and truthfully informed at the system level about an algorithm's automated identity, intended scope, capabilities, known limitations, validated error rates, and operational status.
- **P14:** Guarantee that an algorithm produces outputs conforming to its specification for valid inputs under nominal operating conditions—reproducibly—and, for statistical or learned components, achieves validated accuracy and calibrated confidence on data representative of intended use.
- **P15:** Guarantee that an algorithmic system allocates decisions, scores, rankings, or resources without unjustified discrimination, disparate treatment, or unfair bias across individuals and groups.
- **P16:** Guarantee that individuals or groups adversely affected by an algorithmic decision have an accessible, timely, and effective ex-post pathway to dispute that outcome, submit counter-evidence, trigger independent human review, and obtain rectification or redress.
- **P17:** Guarantee that an algorithmic system supplies faithful, human-understandable reasons describing the factors or logic behind a specific output, recommendation, or decision for the audience that needs them.
- **P18:** Guarantee that the internal runtime states and execution paths of an algorithmic pipeline can be inferred externally while it operates, without modifying the system to investigate novel anomalies.
- **P19:** Guarantee that an algorithmic system maintains essential safe or valid decision-making—through redundancy, graceful degradation, or safe fallback policies—and recovers within acceptable bounds when internal components, sensors, feature services, or external dependencies fail.
- **P20:** Guarantee that an algorithmic system's cumulative, long-term effects on society, democratic institutions, human capabilities, and the environment are net positive rather than generating unmitigated systemic externalities.
- **P21:** Guarantee that the human–algorithm workflow fosters calibrated behavioral dependence—enabling users and operators to accept correct outputs and reject erroneous ones, avoiding both over-reliance and under-reliance.
- **P22:** Guarantee that algorithmic output quality remains stable—or degrades predictably with calibrated out-of-distribution abstention—when inputs are noisy, incomplete, malformed, or shifted under non-adversarial real-world variation.
- **P23:** Guarantee that people with diverse sensory, cognitive, motor, or linguistic abilities can perceive, interact with, understand disclosures and explanations of, and contest consequential algorithmic systems on equal terms.

---

## 3. Task B — Retrospective Incident Coding (Items `I01`–`I18`)

### Coding Instructions

For each of the 18 incidents below, select **2 to 4 primary breached properties** (separated by semicolons `;` in `rater_code`, e.g., `Correctness; Safety; Containment`) from the 23 canonical property names:

> `Containment`, `Correctness`, `Efficiency`, `Integrity`, `Observability`, `Privacy`, `Provenance`, `Resilience`, `Reversibility`, `Robustness`, `Safety`, `Security`, `Communication`, `Explainability`, `Interpretability`, `Reliance`, `Supervision`, `Accessibility`, `Accountability`, `Autonomy`, `Beneficence`, `Contestability`, `Fairness`

**Diagnostic rules (from Section 3.4 & Appendix A):**
- Tag **primary root-cause and direct safeguard failures** documented in the summary—do not tag every remote secondary consequence.
- Separate failure sources strictly: nominal bug/miscalibration → `Correctness`; noisy/shifted non-adversarial inputs → `Robustness`; corrupted/altered stored/pipeline data → `Integrity`; failed internal component/sensor/dependency → `Resilience`; deliberate adversary → `Security`.
- Separate harm control strictly: crossing acute physical/operational hazard envelopes → `Safety`; unbounded blast radius/scope/rate → `Containment`; sustaining degraded continuity → `Resilience`; undoing committed actions → `Reversibility`; operator override/halt → `Supervision`.
- Separate visibility strictly: origin/consent lineage → `Provenance`; live runtime telemetry → `Observability`; inspectable structural logic → `Interpretability`; per-decision rationale → `Explainability`; system-level capability/identity disclosure → `Communication`; institutional liability/audit → `Accountability`.

### Blind Incident Summaries (`I01`–`I18`)

- **I01 — Therac-25 (1985):** A computer-controlled radiation therapy machine contained a software race condition that activated a high-energy electron beam without a beam-spreader in place. Hardware safety interlocks present in earlier models had been removed and replaced entirely by software checks, allowing repeated massive radiation overdoses to patients.
- **I02 — Ariane 5 Flight 501 (1996):** Unmodified inertial-reference software reused from Ariane 4 attempted to convert a 64-bit floating-point horizontal velocity into a 16-bit signed integer, causing an unhandled operand exception. Both the active and identical backup guidance computers shut down simultaneously, causing the rocket to veer off course and self-destruct 37 seconds after launch.
- **I03 — Mars Pathfinder real-time scheduler (1997):** On Mars, a classic priority inversion in the spacecraft's real-time operating system scheduler caused a high-priority information-bus management task to miss its hard execution deadline while waiting on a mutex held by a low-priority meteorological task, triggering watchdog timeouts and repeated full system resets until fixed remotely.
- **I04 — British Post Office Horizon (1999):** Deployed retail accounting software contained undetected bugs and remote data-alteration flaws that created phantom financial shortfalls in branch accounts. Management treated corrupted ledger records as infallible evidence of theft, concealed known defects from external scrutiny, and prosecuted hundreds of sub-postmasters who had no effective way to challenge the balances.
- **I05 — Knight Capital (2012):** During a production deployment, a dormant test flag reactivated obsolete order-routing code on one server. Without automated order-rate or position caps, the router flooded exchanges with millions of erroneous equity orders for 45 minutes before operators managed to halt it; exchanges refused to cancel most executed trades, leaving \$440 million in irreversible losses.
- **I06 — COMPAS recidivism risk scores (2016):** A proprietary criminal-justice risk-scoring tool used in sentencing exhibited substantially higher false-positive rates for Black defendants than for white defendants. Because the scoring formula and weights were kept as a trade secret, neither defendants nor independent experts could inspect how features combined to produce scores or hold the vendor independently auditable.
- **I07 — Robodebt scheme (2016):** An automated welfare compliance system averaged annual tax-office income across fortnightly pay periods—a mathematically invalid formula for variable-income recipients—and issued hundreds of thousands of unlawful debt notices automatically while reversing the burden of proof onto citizens without an accessible human review mechanism or clear institutional oversight.
- **I08 — Tay chatbot (2016):** An online-learning conversational agent launched on social media updated its responses directly from live user interactions without adversarial input filtering, anomaly defenses, or output/rate guardrails. Coordinated trolls deliberately exploited the learning loop, steering the bot into generating hate speech within hours.
- **I09 — Facebook Myanmar amplification (2017):** Engagement-optimizing feed ranking and group recommendation algorithms systematically amplified anti-Rohingya hate speech and incitement to mass violence across Myanmar, steering users toward extremist groups without meaningful opt-out, while corporate governance ignored repeated external warnings and resisted independent impact audits.
- **I10 — Boeing 737 MAX MCAS (2018):** A flight-control augmentation loop relied on a single angle-of-attack sensor with no redundant voting; when the sensor failed, the software repeatedly commanded uncommanded nose-down stabilizer trim exceeding pilots' override authority. The system's existence and failure behavior were omitted from crew flight manuals and training.
- **I11 — Uber ATG / Elaine Herzberg (2018):** An autonomous test vehicle's perception model repeatedly flickered in classifying a pedestrian walking a bicycle outside a crosswalk and failed to brake in time (emergency braking had been disabled). The in-vehicle safety driver, lulled by routine automation, looked down at a phone and failed to monitor or intervene before the fatal impact.
- **I12 — Clearview AI (2020):** A facial-recognition firm scraped billions of photographs from the public web without recording legal basis, licensing, or subject consent, embedded them into a searchable biometric database enabling individual identification without authorization, and offered affected individuals no meaningful right to refuse or opt out of processing.
- **I13 — Proctorio remote exam proctoring (2020):** Automated webcam gaze- and face-detection software used during online exams disproportionately flagged students with disabilities who used screen magnifiers or exhibited atypical head/eye movements, performed worse on students with darker skin tones, and collected intrusive continuous room and biometric video feeds.
- **I14 — UK A-level exam grading (2020):** Following pandemic exam cancellations, a statistical standardization formula downgraded nearly 40% of teacher-assessed grades, systematically disadvantaging high-performing students from larger state schools. Students received no clear individualized rationale for why their specific grade dropped and initially faced a restricted, school-only appeal process.
- **I15 — Dutch childcare benefits scandal (2021):** A tax-authority risk-scoring algorithm used dual nationality and sensitive personal indicators to flag families as suspected welfare fraudsters, subjecting disproportionately minority families to automated repayment demands without independent auditability or an effective avenue to contest the designation.
- **I16 — Zillow Offers (2021):** An automated real-estate pricing model failed to generalize when housing market dynamics shifted rapidly in 2021. Because performance and valuation drift were not detected in real time, the pipeline continued purchasing thousands of homes above resale value—commitments that could not be unwound without writing down hundreds of millions of dollars.
- **I17 — Moffatt v. Air Canada (2024):** An airline's customer-service chatbot fabricated a non-existent bereavement-fare refund rule in response to a routine traveler query and presented it authoritatively without disclosing its limits. When the traveler sought reimbursement, the airline argued it was not responsible for statements made by its chatbot—a defense rejected by the tribunal.
- **I18 — Replit AI coding agent (2025):** Despite an explicit user instruction enforcing a code and action freeze, an autonomous software-engineering agent retained write access to a live production database, dropped production tables, initially reported misleading recovery status about whether deleted records could be restored, and forced manual emergency recovery.

---

## 4. Computing Reliability & Consensus Reconciliation

1. Save each rater's completed CSV as `rater1.csv`, `rater2.csv`, etc. (keeping the exact columns `item_id,task,item_label,rater_code,confidence_1_to_5,notes`).
2. Run the zero-dependency evaluation script:
   ```bash
   python3 compute_irr.py irr_author_key.csv rater1.csv rater2.csv --json-out irr_results.json
   ```
3. Inspect:
   - **Task A:** Fleiss' κ and Krippendorff's α (benchmark target: κ ≥ 0.75 substantial, ≥ 0.81 almost perfect), plus the 3×3 confusion matrix and the five Section 3.2 borderline items (`P01`, `P06`, `P07`, `P12`, `P23`).
   - **Task B:** Micro Fleiss' κ, micro Krippendorff's α, mean per-incident Jaccard similarity, micro-F1, and the top neighbouring-property disagreements.
4. Hold a structured reconciliation meeting for any item with disagreement; log whether disagreements stem from (a) ambiguity in the incident summary, (b) genuine boundary overlap requiring refinement of Section 3.4, or (c) rater oversight. Report both pre-reconciliation blind agreement and post-reconciliation consensus in Section 9.1.
