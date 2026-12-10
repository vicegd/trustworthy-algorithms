# Reproducible Literature Search and Screening Protocol

**Companion artifact for:** *What makes algorithms trustworthy?* (Version 2.0)  
**Author:** Vicente García-Díaz (University of Oviedo, ORCID `0000-0003-2037-8548`)  
**Search cutoff date:** `2026-12-10`  
**License:** CC BY 4.0

---

## 1. Search Strategy Overview

To ensure that the evidence base underlying the 23-property taxonomy is auditable and reproducible without paywalled bibliographic databases, we combine three explicit tracks following software-engineering survey and snowballing guidelines (Wohlin, 2014; Usman et al., 2017):

- **Track A — Structured API search across three open bibliographic indices** (top 50 relevance-ranked records per query block per database, cutoff `2026-12-10`), executed via [`run_literature_search.py`](./run_literature_search.py).
- **Track B — Official normative baselines and bidirectional snowballing** (backward and forward citation chasing from Track A seeds and normative baselines to locate canonical originators from 1960–2026 and peer-reviewed property-delimitation studies, which predate or do not use the phrase *"trustworthy AI"*).
- **Track C — Primary incident corpus** (18 documented real-world algorithmic failures selected separately under the criteria in Section 8.4).

---

## 2. Databases, Exact Query Strings, and Cutoff (Track A)

All Track A queries were executed on **10 December 2026** (`cutoff = 2026-12-10`, `rows/size/max_results = 50` per query block):

| Query ID | Thematic Block | Crossref (`api.crossref.org/works`, `query.title`, `type:journal-article,proceedings-article,book,book-chapter`, `until-pub-date:2026-12-10`) | OpenAIRE Research Graph (`api.openaire.eu/search/publications`, `keywords`, filtered `<= 2026-12-10`) | arXiv `cs.*` (`export.arxiv.org/api/query`, `AND cat:cs.*`, filtered `<= 2026-12-10`) |
|---|---|---|---|---|
| **Q1** | Trustworthy AI / algorithms taxonomies & surveys | `"trustworthy AI" "trustworthy algorithms" taxonomy framework survey` | `"trustworthy AI" taxonomy framework` | `(ti:"trustworthy AI" OR ti:"trustworthy artificial intelligence" OR ti:"trustworthy algorithms") AND (abs:taxonomy OR abs:framework OR abs:survey)` |
| **Q2** | Dependable computing & software/AI quality models | `"dependable" "software quality" "ISO/IEC 25059" "ISO/IEC 25010" taxonomy trustworthiness` | `"dependable computing" taxonomy` | `(ti:"software quality" OR ti:"dependable" OR abs:"ISO/IEC 25059" OR abs:"ISO/IEC 25010") AND (abs:trustworthy OR abs:trustworthiness OR abs:taxonomy)` |
| **Q3** | Human–AI oversight, reliance, contestability & accountability | `"appropriate reliance" "human oversight" "contestable" "algorithmic accountability"` | `"algorithmic accountability"` | `(ti:"appropriate reliance" OR ti:"contestable" OR ti:"contestability" OR ti:"algorithmic accountability" OR ti:"human oversight") AND (abs:algorithm OR abs:AI)` |

---

## 3. Inclusion and Exclusion Criteria

**Inclusion criteria (all must hold for scholarly/normative sources):**
- **IC1 (Scope):** Addresses verifiable guarantees of algorithmic trustworthiness, dependable computing, software/AI quality, human–automation interaction, or algorithmic governance at the system or property level.
- **IC2 (Contribution type):** Proposes a foundational definition of a candidate property, establishes a formal or empirical boundary between neighbouring properties, synthesizes multi-property taxonomies/surveys, or specifies concrete verification methods/normative baselines.
- **IC3 (Publication type & language):** Peer-reviewed journal article, conference paper, scholarly book/chapter, official international standard/statute/policy instrument, or technical preprint in English published on or before `2026-12-10`.

**Exclusion criteria (any triggers exclusion in Track A screening):**
- **EC1 (Domain-specific application):** Single-domain application study (e.g., 6G, clinical imaging, smart grids, fintech, marketing) without a cross-paradigm taxonomic or property-delimitation contribution.
- **EC2 (Single-technique method or tool):** Incremental algorithmic method, architecture, or empirical benchmark that does not define or delimit trustworthiness properties.
- **EC3 (Non-scholarly / editorial / stub):** Editorial, keynote, book review, preface, erratum, proceedings front matter, non-English item, or incomplete metadata stub.
- **EC4 (Derivative or overlapping survey):** Derivative survey, commentary, or framework overlapping with retained canonical sources without adding a new property boundary or delimitation criterion.

---

## 4. Reproducible Screening Counts (PRISMA-style Summary)

Every one of the 377 deduplicated Track A records is logged with its stage-1 and stage-2 decision, exclusion code, and rationale in [`literature_screening_log.csv`](./literature_screening_log.csv).

| Stage / Track | Details | Count |
|---|---|---:|
| **Track A — Identification** | Crossref (`Q1`: 50, `Q2`: 50, `Q3`: 50 = 150) + OpenAIRE (`Q1`: 50, `Q2`: 2, `Q3`: 50 = 102) + arXiv `cs.*` (`Q1`: 50, `Q2`: 50, `Q3`: 50 = 150) | **402** |
| **Track A — Deduplication** | Duplicates removed by normalized DOI, arXiv ID, and title | **−25** |
| **Track A — Title & metadata screening** | Unique records screened against IC1–IC3 / EC1–EC3 | **377** |
| **Track A — Excluded at title/metadata** | EC1 domain-specific (75), EC2 single-technique (18), EC3 non-scholarly/editorial/stub (27) | **−120** |
| **Track A — Eligibility assessment** | Conceptual, taxonomic, survey, and governance candidates assessed against IC2 / EC4 | **257** |
| **Track A — Excluded at eligibility** | EC4 derivative/overlapping frameworks without new delimitation beyond retained canonical works | **−252** |
| **Track A — Included directly** | Retained directly from API search (Li et al., 2023; Lyons et al., 2021; Moreira et al., 2025; Schemmer et al., 2023; Raees & Papangelis, 2026) | **5** |
| **Track B — Official normative & standards baselines** | EU HLEG (2019), EU ALTAI (2020), EU AI Act (2024), NIST AI RMF (2023), NIST AI 100-2 (2025), OECD (2024), ISO/IEC 25010 (2023a), 25059 (2023b), 42001 (2023c), TR 24028 (2020), W3C PROV-DM (2013), W3C WCAG 2.2 (2023) | **+12** |
| **Track B — Bidirectional snowballing** | Canonical originators & peer-reviewed delimitation/verification studies (1960–2026) traced via backward/forward snowballing (Wohlin, 2014) | **+81** |
| **Subtotal — Scholarly & normative base** | Track A (5) + Track B normative baselines (12) + Track B snowballing (81) | **98** |
| **Track C — Primary incident sources** | Public investigation, tribunal, regulatory, and specialist accounts for the 18 retrospective cases (Section 8.4) | **+18** |
| **Total references included** | Complete reference list in *What makes algorithms trustworthy?* (Version 2.0) | **116** |
