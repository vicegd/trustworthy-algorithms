# ACM Computing Surveys (CSUR) LaTeX Submission Package

This directory contains a complete, self-contained **`acmart` (`acmsmall`)** LaTeX manuscript for:

> **What Makes Algorithms Trustworthy? A Paradigm-Agnostic Taxonomy of 23 Operationalizable Properties**  
> Vicente García-Díaz (University of Oviedo, ORCID `0000-0003-2037-8548`)  
> Synchronized with **Version 2.0 (December 2026)** of [`https://trustworthy-algorithms.com/framework`](https://trustworthy-algorithms.com/framework).

## Contents

- `main.tex` — Complete `acmsmall` manuscript (Abstract, CCS Concepts, Keywords, Sections 1–9, Appendix A, Acknowledgments with ACM Generative AI Disclosure, and `ACM-Reference-Format` bibliography).
- `references.bib` — All **115 verified BibTeX entries** (97 scholarly and normative references + 18 primary incident sources from Section 8.4), 100% cited in `main.tex` with clean DOIs/URLs.
- `figures/fig1_architecture.tex` — Vector TikZ source for **Figure 1** (three-dimensional layered architecture and algorithmic delegation boundary).
- `figures/fig2_disambiguation.tex` — Vector TikZ source for **Figure 2** (diagnostic decision trees for the three orthogonal partitions).
- `figures/fig3_dynamics.tex` — Vector TikZ source for **Figure 3** (directed cross-dimensional system dynamics graph of enabling pathways and structural trade-offs).

## Compiling on Overleaf or Local TeX Live

1. Upload the contents of `manuscript-csur/` (preserving the `figures/` subfolder) to a new **Overleaf** project (or compile locally with TeX Live 2022+ where `acmart` is preinstalled):
   ```bash
   pdflatex main.tex
   bibtex main
   pdflatex main.tex
   pdflatex main.tex
   ```
2. **Preprint vs. CSUR Submission Mode:**
   - Default (active on line 12 of `main.tex`):
     ```latex
     \documentclass[acmsmall,screen,nonacm]{acmart}
     ```
     Produces a clean screen-readable preprint PDF without ACM copyright boilerplate.
   - For **ACM Computing Surveys** submission via Manuscript Central, switch line 12 to:
     ```latex
     \documentclass[acmsmall,manuscript,review]{acmart}
     ```
     (Single-column double-spaced review layout with line numbers, as required by ACM TAPS / CSUR.)

## Incorporating Future Inter-Rater Reliability (IRR) Results

The open replication and blind-coding package lives in [`../static/data/replication/`](../static/data/replication/) and is served live at [`https://trustworthy-algorithms.com/framework-data`](https://trustworthy-algorithms.com/framework-data).

Once one or two independent raters complete `irr_blind_coding_template.csv` following `irr_blind_coding_kit.md`:

1. Run the zero-dependency evaluation script:
   ```bash
   python3 ../static/data/replication/compute_irr.py \
     ../static/data/replication/irr_author_key.csv \
     rater1.csv rater2.csv \
     --json-out irr_results.json
   ```
2. Add the reported Task A (Fleiss' κ, Krippendorff's α, 3×3 confusion matrix) and Task B (micro Fleiss' κ, mean Jaccard, micro-F1, top neighbouring-property disagreements) metrics into Section 8.4 and Section 9.1 of `main.tex` (and `src/pages/framework.mdx`), and upgrade the last cell of Table 2 (`tab:positioning`) from `\halfcirc{}` to `\fullcirc{}`.
