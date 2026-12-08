"""Converts the WordPress export (wp-export/) into the pages of the new site.

Run once from the repository root (`python3 tools/convert_wp.py`, needs pandoc and
BeautifulSoup). It writes:

- the pages of the new site, with new, shorter addresses: /framework (the reference
  article), /research and /research/<name> (summaries), /popular-science and
  /popular-science/<name>, /about;
- static/img/uploads/... with the images the content uses;
- src/data/posts.json and src/data/properties.json, used by the home page and by
  the property pages (/properties/<slug>).

After the migration the .mdx files are the source: edit them directly.
"""
import html
import json
import os
import re
import shutil
import subprocess

from bs4 import BeautifulSoup, Comment

SRC = "wp-export"
SITE = "https://trustworthy-algorithms.com"
# Pages rebuilt by hand (React) instead of converted.
SKIP_PAGES = {"contact"}
# New addresses of the old pages
PAGE_PATHS = {
    "what-makes-algorithms-trustworthy": "framework",
    "chronological-index-research": "research/index",
    "chronological-index-popular-science": "popular-science/index",
    "about": "about",
}
SECTION = {"research": "research", "popular-science": "popular-science"}
PAGE_TITLES = {
    "chronological-index-research": "Research",
    "chronological-index-popular-science": "Popular science",
}
CITE_SECTION = """
## How to cite {#how-to-cite}

This is a living document. Cite the Zenodo preprint: its DOI always resolves to the latest version of the framework.

**APA 7th edition**

> García-Díaz, V. (2026). *What makes algorithms trustworthy?* Zenodo. https://doi.org/10.5281/zenodo.21224094

**BibTeX**

```bibtex
@misc{garcia_diaz_2026_trustworthy,
  author    = {García-Díaz, Vicente},
  title     = {What makes algorithms trustworthy?},
  month     = {July},
  year      = {2026},
  publisher = {Zenodo},
  doi       = {10.5281/zenodo.21224094},
  url       = {https://doi.org/10.5281/zenodo.21224094}
}
```
"""


def short_slug(slug):
    if slug.startswith("the-student-who-tried-to-dodge"):
        return "huffman-coding"
    return slug.split("-why-")[0]


def load(name):
    return json.load(open(f"{SRC}/{name}.json", encoding="utf-8"))


posts, pages = load("posts"), load("pages")
categories = {c["id"]: c for c in load("categories")}
tags = {t["id"]: t for t in load("tags")}
media_map = load("media-map")
POST_PATHS = {}
for _p in posts:
    _cat = next((categories[c]["slug"] for c in _p["categories"] if c in categories), "research")
    POST_PATHS[_p["slug"]] = f"/{SECTION.get(_cat, 'research')}/{short_slug(_p['slug'])}"


def new_path(old):
    """Old WordPress path (/slug/, /tag/x/, /category/x/) -> new address."""
    path, _, frag = old.partition("#")
    parts = [x for x in path.split("/") if x]
    frag = "#" + frag if frag else ""
    if not parts:
        return "/" + frag
    if parts[0] == "tag" and len(parts) > 1:
        return f"/properties/{parts[1]}{frag}"
    if parts[0] == "category" and len(parts) > 1:
        return f"/{SECTION.get(parts[1], 'research')}{frag}"
    if parts[0] == "contact":
        return "/about#contact"
    if parts[0] in PAGE_PATHS:
        return "/" + PAGE_PATHS[parts[0]].replace("/index", "") + frag
    if parts[0] in POST_PATHS:
        return POST_PATHS[parts[0]] + frag
    return path + frag


def local_url(url):
    """Old absolute address -> path on the new site (images go to /img/uploads/)."""
    for prefix in (SITE, SITE.replace("https://", "https://www.")):
        if url.startswith(prefix + "/wp-content/uploads/"):
            return "/img/uploads/" + url.split("/wp-content/uploads/", 1)[1]
        if url.startswith(prefix):
            return new_path(url[len(prefix):] or "/")
    return url


def preprocess(raw):
    soup = BeautifulSoup(raw, "html.parser")
    for c in soup.find_all(string=lambda s: isinstance(s, Comment)):
        c.extract()
    for a in soup.find_all("a", href=True):
        a["href"] = local_url(a["href"])
        for attr in ("target", "rel"):
            a.attrs.pop(attr, None)
    # Property chips written as <code>[<a>Name</a>]</code>: keep only the links, separated by " · "
    for code in soup.find_all("code"):
        link = code.find("a")
        if link:
            code.replace_with(link)
    for li in soup.find_all("li"):
        strong = li.find("strong")
        if strong and strong.get_text(strip=True).startswith("Properties"):
            links = li.find_all("a")
            for a in links:
                a.extract()
            for child in list(li.children):
                if child is not strong:
                    child.extract()
            li.append(" ")
            for i, a in enumerate(links):
                if i:
                    li.append(" · ")
                li.append(a)
    for img in soup.find_all("img", src=True):
        img["src"] = local_url(img["src"])
    # Headings with an id keep it as {#id} (Docusaurus heading ids)
    for h in soup.find_all(re.compile("^h[1-6]$")):
        if h.get("id"):
            h.append(f" HEADINGID{h['id']}HEADINGID")
    # Boxes with inline styles (How to cite, Version history) become admonitions
    for div in soup.find_all("div", style=True):
        title = div.find(re.compile("^h[2-6]$"))
        kind = "info"
        label = title.get_text(" ", strip=True) if title else ""
        if title:
            title.decompose()
        div.insert(0, BeautifulSoup(f"<p>ADMONSTART{kind}|{label}ADMONSTART</p>", "html.parser"))
        div.append(BeautifulSoup("<p>ADMONEND</p>", "html.parser"))
        div.unwrap()
    for tag in soup.find_all(["span", "figure", "div"]):
        tag.unwrap()
    for tag in soup.find_all(True):
        for attr in ("class", "style", "id"):
            tag.attrs.pop(attr, None)
    return str(soup)


def to_markdown(raw):
    md = subprocess.run(
        ["pandoc", "-f", "html", "-t", "gfm-raw_html", "--wrap=none"],
        input=preprocess(raw), capture_output=True, text=True, check=True,
    ).stdout
    md = re.sub(r"\s*HEADINGID(.+?)HEADINGID", r" {#\1}", md)
    md = re.sub(r"ADMONSTART(\w+)\|(.*?)ADMONSTART", lambda m: f":::{m.group(1)}[{m.group(2)}]" if m.group(2) else f":::{m.group(1)}", md)
    md = md.replace("ADMONEND", ":::")
    return mdx_safe(md)


def mdx_safe(md):
    """Escapes what MDX would read as JSX or expressions, outside code."""
    out, in_code = [], False
    for line in md.split("\n"):
        if line.startswith("```"):
            in_code = not in_code
            out.append(line)
            continue
        if in_code:
            out.append(line)
            continue
        parts = re.split(r"(`[^`]*`|\{#[\w-]+\}$)", line)
        for i in range(0, len(parts), 2):
            p = parts[i]
            p = re.sub(r"<(https?://[^>]+)>", r"[\1](\1)", p)
            p = p.replace("{", "\\{").replace("}", "\\}").replace("<", "&lt;").replace(">", "&gt;") if not p.startswith(">") else p
            parts[i] = p
        out.append("".join(parts))
    md = "\n".join(out)
    # Blockquote markers were escaped above only if not at line start; restore them
    md = re.sub(r"^&gt; ", "> ", md, flags=re.M)
    return re.sub(r"\n{3,}", "\n\n", md).strip() + "\n"


def text(raw):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", raw))).strip()


def yaml_str(s):
    return json.dumps(s, ensure_ascii=False)


os.makedirs("src/pages", exist_ok=True)
os.makedirs("src/data", exist_ok=True)

# Images used by the content
used = set()
for it in posts + pages:
    for url in re.findall(r'https?://(?:www\.)?trustworthy-algorithms\.com/wp-content/uploads/[^"\s)]+', it["content"]["rendered"]):
        used.add(url.split("/wp-content/uploads/", 1)[1])
for it in posts:
    if it.get("featured_media"):
        for m in load("media"):
            if m["id"] == it["featured_media"]:
                used.add(m["source_url"].split("/wp-content/uploads/", 1)[1])
for rel in used:
    src = f"{SRC}/media/{rel}"
    if os.path.exists(src):
        dest = f"static/img/uploads/{rel}"
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        shutil.copyfile(src, dest)

media_by_id = {m["id"]: m for m in load("media")}

# Posts
post_index = []
for p in sorted(posts, key=lambda p: p["date"], reverse=True):
    cats = [categories[c]["slug"] for c in p["categories"] if c in categories]
    props = [tags[t]["slug"] for t in p["tags"] if t in tags]
    title = text(p["title"]["rendered"])
    excerpt = text(p["excerpt"]["rendered"]).replace(" [&hellip;]", "").replace("[…]", "").strip()
    image = None
    if p.get("featured_media") and p["featured_media"] in media_by_id:
        image = "/img/uploads/" + media_by_id[p["featured_media"]]["source_url"].split("/wp-content/uploads/", 1)[1]
    front = [
        "---",
        f"title: {yaml_str(title)}",
        f"description: {yaml_str(excerpt[:300])}",
        f"date: {p['date'][:10]}",
        "last_update:", f"  date: {p['modified'][:10]}",
        f"category: {cats[0] if cats else 'research'}",
        f"properties: {json.dumps(props)}",
        "hide_table_of_contents: true",
        "wrapperClassName: post-page",
        "---",
        "",
        "import PostHeader from '@site/src/components/PostHeader';",
        "",
        f"<PostHeader url={yaml_str(POST_PATHS[p['slug']])} />",
        "",
    ]
    body = "\n" + to_markdown(p["content"]["rendered"])
    url = POST_PATHS[p["slug"]]
    os.makedirs(os.path.dirname(f"src/pages{url}.mdx"), exist_ok=True)
    open(f"src/pages{url}.mdx", "w", encoding="utf-8").write("\n".join(front) + body)
    post_index.append({
        "url": url,
        "slug": p["slug"], "title": title, "date": p["date"][:10], "updated": p["modified"][:10],
        "category": cats[0] if cats else "research", "properties": props, "excerpt": excerpt, "image": image,
    })
json.dump(post_index, open("src/data/posts.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)

# Pages
for p in pages:
    if p["slug"] in SKIP_PAGES:
        continue
    title = PAGE_TITLES.get(p["slug"], text(p["title"]["rendered"]))
    toc = p["slug"] == "what-makes-algorithms-trustworthy"
    raw = p["content"]["rendered"]
    tail = ""
    if toc:
        # The "How to cite" and "Version history" boxes are rewritten as plain sections.
        cut = raw.find("<div style=")
        history = BeautifulSoup(raw[cut:], "html.parser").find("ul")
        raw = raw[:cut]
        tail = CITE_SECTION + "\n## Version history {#version-history}\n\nThis is a living document: changes to the framework are recorded here.\n\n" + to_markdown(str(history))
    front = [
        "---",
        f"title: {yaml_str(title)}",
        f"description: {yaml_str(text(p['excerpt']['rendered'])[:300] or title)}",
        "last_update:", f"  date: {p['modified'][:10]}",
        f"hide_table_of_contents: {'false' if toc else 'true'}",
        f"wrapperClassName: {'article-page' if toc else 'text-page'}",
        "---",
        "",
        f"# {title}",
        "",
        "",
    ]
    body = to_markdown(raw) + tail
    body = body.replace("You can reach me through the [contact page](/about#contact) or on", "You can reach me on")
    body = body.replace("## Contact\n", "## Contact {#contact}\n")
    dest = f"src/pages/{PAGE_PATHS[p['slug']]}.mdx"
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest, "w", encoding="utf-8").write("\n".join(front) + body)

# Properties: name, dimension and the question each one answers (Appendix A of the article)
article = next(p for p in pages if p["slug"] == "what-makes-algorithms-trustworthy")
soup = BeautifulSoup(article["content"]["rendered"], "html.parser")
ref = soup.find(id="property-reference").find_next("table")
props = {}
for row in ref.find_all("tr")[1:]:
    cells = [c.get_text(" ", strip=True) for c in row.find_all(["td", "th"])]
    name, dimension, question = cells[0], cells[1], cells[2]
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    props[slug] = {"name": name, "dimension": dimension, "question": question}
for t in tags.values():
    props.setdefault(t["slug"], {"name": t["name"], "dimension": "", "question": ""})
json.dump(props, open("src/data/properties.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)

print(f"{len(post_index)} posts, {len(pages) - len(SKIP_PAGES)} pages, {len(props)} properties, {len(used)} images")
