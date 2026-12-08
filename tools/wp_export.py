"""Downloads the public content of the old WordPress site (posts, pages, taxonomies
and media) through its REST API into wp-export/, to migrate it to the new site."""
import json, os, re, sys, time, urllib.request, urllib.parse

BASE = "https://trustworthy-algorithms.com"
OUT = "wp-export"
UA = {"User-Agent": "Mozilla/5.0 (migration of trustworthy-algorithms.com by its owner)"}


def get(url, binary=False):
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                data = r.read()
                return (data, dict(r.headers)) if binary else (json.loads(data), dict(r.headers))
        except Exception as e:
            print("retry", url, e, file=sys.stderr)
            time.sleep(3 * (attempt + 1))
    raise SystemExit(f"failed: {url}")


def collect(kind, extra=""):
    items, page = [], 1
    while True:
        data, h = get(f"{BASE}/wp-json/wp/v2/{kind}?per_page=100&page={page}{extra}")
        items += data
        if page >= int(h.get("X-WP-TotalPages", h.get("x-wp-totalpages", 1))):
            return items
        page += 1


os.makedirs(f"{OUT}/media", exist_ok=True)
summary = {}
for kind, extra in (("posts", "&status=publish"), ("pages", "&status=publish"), ("categories", ""), ("tags", ""), ("media", "")):
    items = collect(kind, extra)
    json.dump(items, open(f"{OUT}/{kind}.json", "w"), ensure_ascii=False, indent=1)
    summary[kind] = len(items)

# Site info and menus (if exposed)
for name, path in (("site", "/wp-json"), ("menus", "/wp-json/wp/v2/navigation?per_page=100")):
    try:
        data, _ = get(BASE + path)
        if name == "site":
            data = {k: data.get(k) for k in ("name", "description", "url", "home", "site_icon_url", "site_logo")}
        json.dump(data, open(f"{OUT}/{name}.json", "w"), ensure_ascii=False, indent=1)
    except SystemExit:
        pass

# Images used in the content and in the media library
urls = set()
for kind in ("posts", "pages"):
    for it in json.load(open(f"{OUT}/{kind}.json")):
        html = it["content"]["rendered"] + it.get("excerpt", {}).get("rendered", "")
        urls |= set(re.findall(r'(?:src|href)="(https?://(?:www\.)?trustworthy-algorithms\.com/wp-content/uploads/[^"]+?\.(?:png|jpe?g|gif|webp|svg|pdf))"', html, re.I))
for m in json.load(open(f"{OUT}/media.json")):
    if m.get("source_url"):
        urls.add(m["source_url"])
mapping = {}
for u in sorted(urls):
    rel = urllib.parse.urlparse(u).path.split("/wp-content/uploads/", 1)[-1]
    dest = f"{OUT}/media/{rel}"
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if not os.path.exists(dest):
        try:
            data, _ = get(u, binary=True)
            open(dest, "wb").write(data)
        except SystemExit:
            continue
    mapping[u] = rel
json.dump(mapping, open(f"{OUT}/media-map.json", "w"), indent=1)
summary["files"] = len(mapping)
json.dump(summary, open(f"{OUT}/summary.json", "w"), indent=1)
print(summary)
