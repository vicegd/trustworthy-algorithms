// The list of resources lives in the README of vicegd/awesome-trustworthy-algorithms
// (edited there, by hand or through pull requests). Before each build, this script
// reads that README and rewrites src/data/resources.json, which feeds the Resources
// page and the "Tools, standards and reading" section of each property.
// If the README cannot be read, the committed resources.json is kept as it is.
// Usage: node tools/sync-resources.mjs [path/to/README.md]
import fs from 'node:fs';

const RAW = 'https://raw.githubusercontent.com/vicegd/awesome-trustworthy-algorithms/main/README.md';
const OUT = new URL('../src/data/resources.json', import.meta.url);
const properties = JSON.parse(fs.readFileSync(new URL('../src/data/properties.json', import.meta.url)));
const slugByName = Object.fromEntries(Object.entries(properties).map(([slug, p]) => [p.name.toLowerCase(), slug]));

async function readme() {
  if (process.argv[2]) return fs.readFileSync(process.argv[2], 'utf8');
  const res = await fetch(RAW);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

export function parse(md) {
  const out = {general: [], properties: {}, incidents: [], venues: []};
  let target = null; // array the next items go to
  const unknown = [];
  for (const line of md.split('\n')) {
    const h2 = line.match(/^## (.+)$/);
    if (h2) {
      target = /^frameworks/i.test(h2[1])
        ? out.general
        : /^incidents/i.test(h2[1])
          ? out.incidents
          : /^venues/i.test(h2[1])
            ? out.venues
            : null;
      continue;
    }
    const h3 = line.match(/^### (.+)$/);
    if (h3) {
      const slug = slugByName[h3[1].trim().toLowerCase()];
      if (!slug) unknown.push(h3[1]);
      target = slug ? (out.properties[slug] = []) : null;
      continue;
    }
    // - [Name](url) *(Kind)*: Note
    const m = line.match(/^- \[(.+?)\]\((\S+?)\)\s*\*\((.+?)\)\*:\s*(.+)$/);
    if (m && target === out.incidents) {
      // *(Incident, 2016)*: What happened. Properties: Fairness, Accountability.
      const props = m[4].match(/^(.*?)\s*Properties:\s*(.+?)\.?\s*$/);
      const slugs = props ? props[2].split(',').map((n) => slugByName[n.trim().toLowerCase()]).filter(Boolean) : [];
      const year = (m[3].match(/\d{4}/) || [''])[0];
      target.push({name: m[1], url: m[2], year, note: (props ? props[1] : m[4]).trim(), properties: slugs});
    } else if (m && target) target.push({name: m[1], url: m[2], kind: m[3], note: m[4].trim()});
  }
  if (unknown.length) console.warn(`Sections that are not properties (ignored): ${unknown.join(', ')}`);
  return out;
}

/**
 * Activity of the tools hosted on GitHub (stars, last push, archived), so that the
 * list shows which ones are alive. Uses GITHUB_TOKEN when present (in Actions);
 * a repository that cannot be read is simply left without this information.
 */
async function addGithubActivity(data) {
  const all = [...data.general, ...Object.values(data.properties).flat()];
  const headers = {Accept: 'application/vnd.github+json', 'User-Agent': 'trustworthy-algorithms.com'};
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  let n = 0;
  for (const r of all) {
    const m = r.url.match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/);
    if (!m) continue;
    try {
      const res = await fetch(`https://api.github.com/repos/${m[1]}/${m[2]}`, {headers});
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const g = await res.json();
      r.github = {stars: g.stargazers_count, pushed: g.pushed_at.slice(0, 10), archived: g.archived};
      n += 1;
    } catch (err) {
      console.warn(`GitHub activity of ${m[1]}/${m[2]} not available (${err.message})`);
    }
  }
  console.log(`GitHub activity: ${n} repositories`);
}

try {
  const data = parse(await readme());
  await addGithubActivity(data);
  const count = data.general.length + Object.values(data.properties).reduce((n, l) => n + l.length, 0);
  if (count === 0) throw new Error('no resources found');
  fs.writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n');
  console.log(`resources.json: ${count} resources from the awesome list`);
} catch (err) {
  console.warn(`Could not read the awesome list (${err.message}); keeping the committed resources.json.`);
}
