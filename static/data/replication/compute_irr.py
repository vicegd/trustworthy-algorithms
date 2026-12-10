#!/usr/bin/env python3
"""
Inter-Rater Reliability (IRR) Calculator for the 23-Property Trustworthy Algorithms Taxonomy.

Zero external dependencies (Python 3.10+ standard library only).

Computes reliability metrics for both blind-coding tasks defined in
`irr_blind_coding_kit.md`:

  Task A (`A_dimension`): Single-label classification of 23 anonymized property
      definitions into {Technical, Socio-technical, Social}.
      Reports: pairwise Cohen's kappa, multi-rater Fleiss' kappa, nominal
      Krippendorff's alpha, raw agreement, 3x3 confusion matrices, and per-item
      disagreement breakdown (flagging the 5 borderline properties from Section 3.2).

  Task B (`B_incident`): Multi-label coding of 18 documented algorithmic incidents
      against the 23 properties (18 x 23 = 414 binary property decisions per rater).
      Reports: micro- and macro-averaged pairwise Cohen's kappa, multi-rater
      Fleiss' kappa, nominal Krippendorff's alpha, mean per-incident Jaccard
      similarity, micro-F1 (when author key is provided), per-property agreement,
      and most-frequent pairwise substitutions across neighbouring properties.

Usage:
    python3 compute_irr.py irr_author_key.csv rater1.csv rater2.csv
    python3 compute_irr.py --author-key irr_author_key.csv rater1.csv rater2.csv --json-out irr_results.json
"""

from __future__ import annotations

import argparse
import csv
import itertools
import json
import math
import pathlib
import sys
from collections import Counter, defaultdict

DIMENSIONS = ["Technical", "Socio-technical", "Social"]
BORDERLINE_ITEMS = {"P01", "P06", "P07", "P12", "P23"}  # Randomized IDs for Privacy, Provenance, Safety, Interpretability, Accessibility

ALL_PROPERTIES = [
    "Containment",
    "Correctness",
    "Efficiency",
    "Integrity",
    "Observability",
    "Privacy",
    "Provenance",
    "Resilience",
    "Reversibility",
    "Robustness",
    "Safety",
    "Security",
    "Communication",
    "Explainability",
    "Interpretability",
    "Reliance",
    "Supervision",
    "Accessibility",
    "Accountability",
    "Autonomy",
    "Beneficence",
    "Contestability",
    "Fairness",
]
PROP_CANON = {p.lower(): p for p in ALL_PROPERTIES}
DIM_CANON = {
    "technical": "Technical",
    "tech": "Technical",
    "socio-technical": "Socio-technical",
    "sociotechnical": "Socio-technical",
    "socio-tech": "Socio-technical",
    "social": "Social",
}


def normalize_dim(raw: str) -> str:
    key = raw.strip().lower()
    if not key:
        return ""
    if key not in DIM_CANON:
        raise ValueError(f"Unrecognized dimension label: {raw!r}. Expected one of {DIMENSIONS}.")
    return DIM_CANON[key]


def normalize_props(raw: str) -> set[str]:
    if not raw.strip():
        return set()
    parts = [p.strip() for p in raw.replace(",", ";").split(";") if p.strip()]
    out = set()
    for p in parts:
        key = p.lower()
        if key not in PROP_CANON:
            raise ValueError(f"Unrecognized property name: {p!r}.")
        out.add(PROP_CANON[key])
    return out


def load_rater_csv(path: pathlib.Path) -> tuple[dict[str, str], dict[str, set[str]]]:
    task_a: dict[str, str] = {}
    task_b: dict[str, set[str]] = {}
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        required = {"item_id", "task", "rater_code"}
        if not reader.fieldnames or not required.issubset(set(reader.fieldnames)):
            raise ValueError(f"{path} is missing required columns {sorted(required)}.")
        for row in reader:
            item_id = row["item_id"].strip()
            task = row["task"].strip()
            code = row["rater_code"].strip()
            if not item_id:
                continue
            if task == "A_dimension":
                if code:
                    task_a[item_id] = normalize_dim(code)
            elif task == "B_incident":
                if code:
                    task_b[item_id] = normalize_props(code)
            else:
                raise ValueError(f"{path}: unexpected task {task!r} for item {item_id!r}.")
    return task_a, task_b


def cohen_kappa(y1: list[str | int], y2: list[str | int], categories: list[str | int]) -> float:
    assert len(y1) == len(y2)
    n = len(y1)
    if n == 0:
        return float("nan")
    po = sum(1 for a, b in zip(y1, y2) if a == b) / n
    c1 = Counter(y1)
    c2 = Counter(y2)
    pe = sum((c1[k] / n) * (c2[k] / n) for k in categories)
    if math.isclose(1.0 - pe, 0.0, abs_tol=1e-12):
        return 1.0 if math.isclose(po, 1.0, abs_tol=1e-12) else 0.0
    return (po - pe) / (1.0 - pe)


def fleiss_kappa(ratings_per_item: list[list[str | int]], categories: list[str | int]) -> float:
    """Fleiss' kappa for fixed number of raters per item."""
    if not ratings_per_item:
        return float("nan")
    n_items = len(ratings_per_item)
    k_raters = len(ratings_per_item[0])
    if k_raters < 2:
        return float("nan")
    for r in ratings_per_item:
        if len(r) != k_raters:
            raise ValueError("Fleiss' kappa requires equal rater counts per item.")

    cat_totals = Counter()
    p_i_sum = 0.0
    for r in ratings_per_item:
        counts = Counter(r)
        for c in categories:
            cat_totals[c] += counts[c]
        p_i = (sum(counts[c] * counts[c] for c in categories) - k_raters) / (k_raters * (k_raters - 1))
        p_i_sum += p_i

    p_bar = p_i_sum / n_items
    total_ratings = n_items * k_raters
    p_e = sum((cat_totals[c] / total_ratings) ** 2 for c in categories)
    if math.isclose(1.0 - p_e, 0.0, abs_tol=1e-12):
        return 1.0 if math.isclose(p_bar, 1.0, abs_tol=1e-12) else 0.0
    return (p_bar - p_e) / (1.0 - p_e)


def krippendorff_alpha_nominal(ratings_per_item: list[list[str | int]]) -> float:
    """Nominal Krippendorff's alpha supporting variable rater counts per unit."""
    units = [u for u in ratings_per_item if len(u) >= 2]
    if not units:
        return float("nan")

    # Observed disagreement Do and total value counts
    total_counts = Counter()
    n_total = 0
    do_num = 0.0
    for u in units:
        m_u = len(u)
        n_total += m_u
        counts = Counter(u)
        total_counts.update(counts)
        # Number of disagreeing ordered pairs in unit u, divided by (m_u - 1)
        disagree_pairs = m_u * m_u - sum(v * v for v in counts.values())
        do_num += disagree_pairs / (m_u - 1)

    if n_total < 2:
        return float("nan")
    d_o = do_num / n_total
    # Expected disagreement De
    de_pairs = n_total * n_total - sum(v * v for v in total_counts.values())
    d_e = de_pairs / (n_total * (n_total - 1))
    if math.isclose(d_e, 0.0, abs_tol=1e-12):
        return 1.0 if math.isclose(d_o, 0.0, abs_tol=1e-12) else 0.0
    return 1.0 - (d_o / d_e)


def evaluate_task_a(raters: dict[str, dict[str, str]]) -> dict:
    rater_names = list(raters.keys())
    all_items = sorted({iid for d in raters.values() for iid in d.keys()})
    common_items = [iid for iid in all_items if all(iid in raters[r] for r in rater_names)]

    pairwise = {}
    for r1, r2 in itertools.combinations(rater_names, 2):
        shared = [iid for iid in all_items if iid in raters[r1] and iid in raters[r2]]
        y1 = [raters[r1][iid] for iid in shared]
        y2 = [raters[r2][iid] for iid in shared]
        raw = sum(1 for a, b in zip(y1, y2) if a == b) / len(shared) if shared else float("nan")
        kap = cohen_kappa(y1, y2, DIMENSIONS)
        cm = {d1: {d2: 0 for d2 in DIMENSIONS} for d1 in DIMENSIONS}
        for a, b in zip(y1, y2):
            cm[a][b] += 1
        pairwise[f"{r1} vs {r2}"] = {
            "n_items": len(shared),
            "raw_agreement": round(raw, 4),
            "cohen_kappa": round(kap, 4),
            "confusion_matrix": cm,
        }

    ratings_common = [[raters[r][iid] for r in rater_names] for iid in common_items]
    ratings_any = [[raters[r][iid] for r in rater_names if iid in raters[r]] for iid in all_items]

    fleiss = fleiss_kappa(ratings_common, DIMENSIONS) if len(rater_names) >= 2 and common_items else float("nan")
    alpha = krippendorff_alpha_nominal(ratings_any)

    disagreements = []
    for iid in all_items:
        votes = {r: raters[r][iid] for r in rater_names if iid in raters[r]}
        if len(set(votes.values())) > 1:
            disagreements.append({
                "item_id": iid,
                "borderline_sec32": iid in BORDERLINE_ITEMS,
                "votes": votes,
            })

    return {
        "n_raters": len(rater_names),
        "n_common_items": len(common_items),
        "fleiss_kappa": round(fleiss, 4) if not math.isnan(fleiss) else None,
        "krippendorff_alpha": round(alpha, 4) if not math.isnan(alpha) else None,
        "pairwise": pairwise,
        "disagreements": disagreements,
    }


def evaluate_task_b(raters: dict[str, dict[str, set[str]]]) -> dict:
    rater_names = list(raters.keys())
    all_incidents = sorted({iid for d in raters.values() for iid in d.keys()})
    common_incidents = [iid for iid in all_incidents if all(iid in raters[r] for r in rater_names)]

    pairwise = {}
    substitutions: Counter[tuple[str, str]] = Counter()

    for r1, r2 in itertools.combinations(rater_names, 2):
        shared = [iid for iid in all_incidents if iid in raters[r1] and iid in raters[r2]]
        if not shared:
            continue
        vec1: list[int] = []
        vec2: list[int] = []
        jaccards: list[float] = []
        tp = fp = fn = 0

        for iid in shared:
            s1 = raters[r1][iid]
            s2 = raters[r2][iid]
            inter = s1 & s2
            union = s1 | s2
            jaccards.append(len(inter) / len(union) if union else 1.0)
            tp += len(inter)
            fp += len(s2 - s1)
            fn += len(s1 - s2)
            for p in ALL_PROPERTIES:
                vec1.append(1 if p in s1 else 0)
                vec2.append(1 if p in s2 else 0)
            # Track candidate neighbouring confusions (only-in-r1 paired with only-in-r2 on same incident)
            for a in sorted(s1 - s2):
                for b in sorted(s2 - s1):
                    pair = tuple(sorted((a, b)))
                    substitutions[pair] += 1

        micro_kap = cohen_kappa(vec1, vec2, [0, 1])
        prop_kappas = []
        for idx, p in enumerate(ALL_PROPERTIES):
            pv1 = [vec1[i * len(ALL_PROPERTIES) + idx] for i in range(len(shared))]
            pv2 = [vec2[i * len(ALL_PROPERTIES) + idx] for i in range(len(shared))]
            prop_kappas.append(cohen_kappa(pv1, pv2, [0, 1]))
        macro_kap = sum(prop_kappas) / len(prop_kappas)
        micro_f1 = (2 * tp) / (2 * tp + fp + fn) if (2 * tp + fp + fn) else 1.0

        pairwise[f"{r1} vs {r2}"] = {
            "n_incidents": len(shared),
            "n_binary_decisions": len(vec1),
            "mean_jaccard": round(sum(jaccards) / len(jaccards), 4),
            "micro_f1": round(micro_f1, 4),
            "micro_cohen_kappa": round(micro_kap, 4),
            "macro_cohen_kappa": round(macro_kap, 4),
        }

    # Multi-rater Fleiss' kappa & Krippendorff's alpha across all (incident, property) binary units
    binary_units_common: list[list[int]] = []
    binary_units_any: list[list[int]] = []
    per_property_fleiss: dict[str, float | None] = {}

    for p in ALL_PROPERTIES:
        p_units = []
        for iid in common_incidents:
            unit = [1 if p in raters[r][iid] else 0 for r in rater_names]
            binary_units_common.append(unit)
            p_units.append(unit)
        for iid in all_incidents:
            unit_any = [1 if p in raters[r][iid] else 0 for r in rater_names if iid in raters[r]]
            if len(unit_any) >= 2:
                binary_units_any.append(unit_any)
        fk_p = fleiss_kappa(p_units, [0, 1]) if len(rater_names) >= 2 and p_units else float("nan")
        per_property_fleiss[p] = round(fk_p, 4) if not math.isnan(fk_p) else None

    micro_fleiss = fleiss_kappa(binary_units_common, [0, 1]) if len(rater_names) >= 2 and binary_units_common else float("nan")
    micro_alpha = krippendorff_alpha_nominal(binary_units_any)

    top_confusions = [
        {"pair": list(pair), "co_disagreements": count}
        for pair, count in substitutions.most_common(10)
    ]

    return {
        "n_raters": len(rater_names),
        "n_common_incidents": len(common_incidents),
        "n_binary_units": len(binary_units_common),
        "micro_fleiss_kappa": round(micro_fleiss, 4) if not math.isnan(micro_fleiss) else None,
        "micro_krippendorff_alpha": round(micro_alpha, 4) if not math.isnan(micro_alpha) else None,
        "pairwise": pairwise,
        "per_property_fleiss_kappa": per_property_fleiss,
        "top_neighbour_disagreements": top_confusions,
    }


def print_report(res_a: dict, res_b: dict) -> None:
    print("=" * 72)
    print("TASK A — DIMENSIONAL ALLOCATION (23 properties -> 3 dimensions)")
    print("=" * 72)
    print(f"Raters: {res_a['n_raters']} | Common items: {res_a['n_common_items']}")
    print(f"Multi-rater Fleiss' kappa     : {res_a['fleiss_kappa']}")
    print(f"Nominal Krippendorff's alpha  : {res_a['krippendorff_alpha']}")
    for pair, stats in res_a["pairwise"].items():
        print(
            f"  {pair}: raw={stats['raw_agreement']:.4f}, "
            f"Cohen's kappa={stats['cohen_kappa']:.4f} (n={stats['n_items']})"
        )
    if res_a["disagreements"]:
        print(f"Disagreements ({len(res_a['disagreements'])} items):")
        for d in res_a["disagreements"]:
            flag = " [borderline §3.2]" if d["borderline_sec32"] else ""
            print(f"  - {d['item_id']}{flag}: {d['votes']}")
    else:
        print("Disagreements: none (100% unanimous)")

    print()
    print("=" * 72)
    print("TASK B — RETROSPECTIVE INCIDENT CODING (18 incidents x 23 properties)")
    print("=" * 72)
    print(f"Raters: {res_b['n_raters']} | Common incidents: {res_b['n_common_incidents']} ({res_b['n_binary_units']} binary units)")
    print(f"Micro Fleiss' kappa           : {res_b['micro_fleiss_kappa']}")
    print(f"Micro Krippendorff's alpha    : {res_b['micro_krippendorff_alpha']}")
    for pair, stats in res_b["pairwise"].items():
        print(
            f"  {pair}: Jaccard={stats['mean_jaccard']:.4f}, micro-F1={stats['micro_f1']:.4f}, "
            f"micro-kappa={stats['micro_cohen_kappa']:.4f}, macro-kappa={stats['macro_cohen_kappa']:.4f}"
        )
    if res_b["top_neighbour_disagreements"]:
        print("Most frequent neighbouring-property disagreements:")
        for item in res_b["top_neighbour_disagreements"][:5]:
            print(f"  - {item['pair'][0]} <-> {item['pair'][1]}: {item['co_disagreements']}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Compute Inter-Rater Reliability (IRR) for the Trustworthy Algorithms Taxonomy.")
    parser.add_argument("files", nargs="+", type=pathlib.Path, help="Two or more completed rater CSV files (e.g. irr_author_key.csv rater1.csv rater2.csv).")
    parser.add_argument("--json-out", type=pathlib.Path, default=None, help="Optional path to write full JSON metrics report.")
    args = parser.parse_args()

    if len(args.files) < 2:
        print("Error: Provide at least two CSV files to compute inter-rater reliability.", file=sys.stderr)
        return 2

    raters_a: dict[str, dict[str, str]] = {}
    raters_b: dict[str, dict[str, set[str]]] = {}

    for p in args.files:
        name = p.stem
        ta, tb = load_rater_csv(p)
        raters_a[name] = ta
        raters_b[name] = tb

    res_a = evaluate_task_a(raters_a)
    res_b = evaluate_task_b(raters_b)
    print_report(res_a, res_b)

    if args.json_out:
        args.json_out.write_text(json.dumps({"task_a": res_a, "task_b": res_b}, indent=2) + "\n", encoding="utf-8")
        print(f"\nWrote JSON report to {args.json_out}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
