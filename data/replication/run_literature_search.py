#!/usr/bin/env python3
"""
Reproducible literature search runner for:
  "What makes algorithms trustworthy?" (Version 2.0, cutoff: 2026-12-10)

Queries three open bibliographic APIs (Crossref, OpenAIRE Research Graph, arXiv cs.*)
with three exact query blocks (Q1, Q2, Q3), deduplicates by normalized DOI, arXiv ID,
and title, and writes a JSON summary and deduplicated CSV candidate pool.

Zero external dependencies (Python 3.10+ standard library only).
Usage:
  python3 run_literature_search.py [--out-dir ./search_output]
"""

from __future__ import annotations

import argparse
import csv
import json
import pathlib
import re
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

CUTOFF_DATE = "2026-12-10"
PER_QUERY_LIMIT = 50
USER_AGENT = "TrustworthyAlgorithmsSurvey/2.0 (mailto:garciavicente@uniovi.es)"

QUERIES = {
    "Q1": {
        "label": "Trustworthy AI / algorithms taxonomies & surveys",
        "crossref": '"trustworthy AI" "trustworthy algorithms" taxonomy framework survey',
        "openaire": '"trustworthy AI" taxonomy framework',
        "arxiv": '(ti:"trustworthy AI" OR ti:"trustworthy artificial intelligence" OR ti:"trustworthy algorithms") AND (abs:taxonomy OR abs:framework OR abs:survey)',
    },
    "Q2": {
        "label": "Dependable computing & software/AI quality models",
        "crossref": '"dependable" "software quality" "ISO/IEC 25059" "ISO/IEC 25010" taxonomy trustworthiness',
        "openaire": '"dependable computing" taxonomy',
        "arxiv": '(ti:"software quality" OR ti:"dependable" OR abs:"ISO/IEC 25059" OR abs:"ISO/IEC 25010") AND (abs:trustworthy OR abs:trustworthiness OR abs:taxonomy)',
    },
    "Q3": {
        "label": "Human-AI oversight, reliance, contestability & algorithmic accountability",
        "crossref": '"appropriate reliance" "human oversight" "contestable" "algorithmic accountability"',
        "openaire": '"algorithmic accountability"',
        "arxiv": '(ti:"appropriate reliance" OR ti:"contestable" OR ti:"contestability" OR ti:"algorithmic accountability" OR ti:"human oversight") AND (abs:algorithm OR abs:AI)',
    },
}


def fetch_url(url: str, timeout: int = 25) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def norm_doi(doi: str | None) -> str:
    if not doi:
        return ""
    d = doi.strip().lower()
    d = re.sub(r"^https?://(dx\.)?doi\.org/", "", d)
    return d.strip()


def norm_title(title: str | None) -> str:
    if not title:
        return ""
    t = re.sub(r"<[^>]+>", " ", title)
    return re.sub(r"[^a-z0-9]+", " ", t.lower()).strip()


def search_crossref(qid: str, query: str) -> tuple[int, list[dict]]:
    params = urllib.parse.urlencode({
        "query.title": query,
        "filter": f"type:journal-article,type:proceedings-article,type:book,type:book-chapter,until-pub-date:{CUTOFF_DATE}",
        "rows": PER_QUERY_LIMIT,
        "select": "DOI,title,author,issued,container-title,type",
    })
    url = f"https://api.crossref.org/works?{params}"
    data = json.loads(fetch_url(url).decode("utf-8"))
    total = int(data["message"].get("total-results", 0))
    records = []
    for item in data["message"].get("items", []):
        titles = item.get("title") or []
        title = titles[0] if titles else ""
        doi = norm_doi(item.get("DOI"))
        issued = (item.get("issued") or {}).get("date-parts") or [[None]]
        year = str(issued[0][0]) if issued and issued[0] and issued[0][0] else ""
        authors = [a.get("family") or a.get("name") or "" for a in (item.get("author") or [])[:5]]
        authors = [a for a in authors if a]
        venue = (item.get("container-title") or [""])[0]
        records.append({
            "source_db": "Crossref",
            "query_id": qid,
            "doi": doi,
            "arxiv_id": "",
            "title": re.sub(r"\s+", " ", title).strip(),
            "authors": "; ".join(authors),
            "year": year,
            "venue": re.sub(r"\s+", " ", venue).strip(),
            "pub_type": item.get("type", ""),
            "url": f"https://doi.org/{doi}" if doi else "",
        })
    return total, records


def search_openaire(qid: str, query: str) -> tuple[int, list[dict]]:
    params = urllib.parse.urlencode({
        "keywords": query,
        "format": "json",
        "size": PER_QUERY_LIMIT,
    })
    url = f"https://api.openaire.eu/search/publications?{params}"
    data = json.loads(fetch_url(url).decode("utf-8"))
    header = data.get("response", {}).get("header", {})
    total = int((header.get("total") or {}).get("$", 0))
    results = (data.get("response", {}).get("results") or {}).get("result") or []
    if isinstance(results, dict):
        results = [results]
    records = []
    for r in results:
        meta = r.get("metadata", {}).get("oaf:entity", {}).get("oaf:result", {})
        date_f = meta.get("dateofacceptance")
        date_str = date_f.get("$", "") if isinstance(date_f, dict) else str(date_f or "")
        if date_str and date_str[:10] > CUTOFF_DATE:
            continue
        t_field = meta.get("title")
        if isinstance(t_field, list):
            title = t_field[0].get("$", "") if isinstance(t_field[0], dict) else str(t_field[0])
        elif isinstance(t_field, dict):
            title = t_field.get("$", "")
        else:
            title = str(t_field or "")
        doi = ""
        pids = meta.get("pid") or []
        if isinstance(pids, dict):
            pids = [pids]
        for p in pids:
            if isinstance(p, dict) and p.get("@classid") == "doi":
                doi = norm_doi(p.get("$", ""))
                break
        year = date_str[:4] if len(date_str) >= 4 else ""
        creators = meta.get("creator") or []
        if isinstance(creators, dict):
            creators = [creators]
        authors = [(c.get("$", "") if isinstance(c, dict) else str(c)).strip() for c in creators[:5]]
        authors = [a for a in authors if a]
        journal = meta.get("journal")
        venue = journal.get("$", "") if isinstance(journal, dict) else ""
        records.append({
            "source_db": "OpenAIRE",
            "query_id": qid,
            "doi": doi,
            "arxiv_id": "",
            "title": re.sub(r"\s+", " ", title).strip(),
            "authors": "; ".join(authors),
            "year": year,
            "venue": re.sub(r"\s+", " ", venue).strip(),
            "pub_type": "publication",
            "url": f"https://doi.org/{doi}" if doi else "",
        })
    return total, records


def search_arxiv(qid: str, query: str) -> tuple[int, list[dict]]:
    params = urllib.parse.urlencode({
        "search_query": f"({query}) AND cat:cs.*",
        "start": 0,
        "max_results": PER_QUERY_LIMIT,
        "sortBy": "relevance",
        "sortOrder": "descending",
    })
    url = f"https://export.arxiv.org/api/query?{params}"
    root = ET.fromstring(fetch_url(url))
    ns = {
        "atom": "http://www.w3.org/2005/Atom",
        "opensearch": "http://a9.com/-/spec/opensearch/1.1/",
        "arxiv": "http://arxiv.org/schemas/atom",
    }
    total_el = root.find("opensearch:totalResults", ns)
    total = int(total_el.text) if total_el is not None and total_el.text else 0
    records = []
    for entry in root.findall("atom:entry", ns):
        title = (entry.findtext("atom:title", "", ns) or "").strip()
        pub = (entry.findtext("atom:published", "", ns) or "")[:10]
        if pub and pub > CUTOFF_DATE:
            continue
        year = pub[:4] if len(pub) >= 4 else ""
        id_url = (entry.findtext("atom:id", "", ns) or "").strip()
        arxiv_id = re.sub(r"v\d+$", "", re.sub(r"^https?://arxiv\.org/abs/", "", id_url))
        doi = norm_doi(entry.findtext("arxiv:doi", "", ns))
        authors = [a.text.strip() for a in entry.findall("atom:author/atom:name", ns)[:5] if a.text]
        records.append({
            "source_db": "arXiv (cs.*)",
            "query_id": qid,
            "doi": doi,
            "arxiv_id": arxiv_id,
            "title": re.sub(r"\s+", " ", title).strip(),
            "authors": "; ".join(authors),
            "year": year,
            "venue": f"arXiv:{arxiv_id}",
            "pub_type": "preprint",
            "url": f"https://doi.org/{doi}" if doi else f"https://arxiv.org/abs/{arxiv_id}",
        })
    return total, records


def main() -> None:
    ap = argparse.ArgumentParser(description="Run reproducible 3-database literature search.")
    ap.add_argument("--out-dir", type=pathlib.Path, default=pathlib.Path("search_output"))
    args = ap.parse_args()
    args.out_dir.mkdir(parents=True, exist_ok=True)

    summary = {"run_utc": datetime.now(timezone.utc).isoformat(), "cutoff_date": CUTOFF_DATE, "queries": {}}
    all_records: list[dict] = []

    for qid, qcfg in QUERIES.items():
        qsum = {"label": qcfg["label"], "databases": {}}
        for db_name, fn, qtext in [
            ("Crossref", search_crossref, qcfg["crossref"]),
            ("OpenAIRE", search_openaire, qcfg["openaire"]),
            ("arXiv (cs.*)", search_arxiv, qcfg["arxiv"]),
        ]:
            total, recs = fn(qid, qtext)
            qsum["databases"][db_name] = {"total_hits": total, "retrieved": len(recs)}
            all_records.extend(recs)
            print(f"{qid} | {db_name:12s} | total_hits={total:8d} | retrieved={len(recs)}")
            time.sleep(0.5)
        summary["queries"][qid] = qsum

    seen_doi: set[str] = set()
    seen_arxiv: set[str] = set()
    seen_title: set[str] = set()
    unique_records: list[dict] = []
    dup_count = 0

    for rec in all_records:
        d, ax, nt = rec["doi"], rec["arxiv_id"], norm_title(rec["title"])
        if not nt or (d and d in seen_doi) or (ax and ax in seen_arxiv) or (nt in seen_title):
            dup_count += 1
            continue
        if d:
            seen_doi.add(d)
        if ax:
            seen_arxiv.add(ax)
        seen_title.add(nt)
        unique_records.append(rec)

    summary.update({
        "raw_retrieved": len(all_records),
        "duplicates_removed": dup_count,
        "unique_records": len(unique_records),
    })
    (args.out_dir / "search_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    with (args.out_dir / "search_unique.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["source_db", "query_id", "doi", "arxiv_id", "year", "authors", "title", "venue", "pub_type", "url"])
        w.writeheader()
        w.writerows(unique_records)
    print(f"Done: raw={len(all_records)}, duplicates={dup_count}, unique={len(unique_records)}")


if __name__ == "__main__":
    main()
