// Recent papers for each property, found in OpenAlex with the queries of
// tools/readings-queries.json and approved by hand before they are published.
//
//   node tools/fetch-readings.mjs propose
//     Once a month (Actions, readings.yml). Looks for recent papers and writes
//     tools/readings-issue.md: an issue with one checkbox per paper. Every proposed
//     DOI is added to src/data/readings-seen.json, so it is never proposed again.
//
//   node tools/fetch-readings.mjs accept ISSUE_BODY_FILE
//     When that issue is closed (Actions, readings-accept.yml). Adds the ticked
//     papers to src/data/readings.json, which the property pages show.
import fs from 'node:fs';
import {openalex, simplify, WORK_FIELDS} from './openalex.mjs';

const PER_PROPERTY = 1; // papers proposed per property and month
const KEEP = 5; // papers shown per property (the newest)
const DAYS = 90; // only papers published in this window
const file = (f) => new URL(`../${f}`, import.meta.url);
const read = (f, fallback) => (fs.existsSync(file(f)) ? JSON.parse(fs.readFileSync(file(f), 'utf8')) : fallback);
const write = (f, data) => fs.writeFileSync(file(f), JSON.stringify(data, null, 2) + '\n');

const properties = read('src/data/properties.json');
const [mode, arg] = process.argv.slice(2);

async function propose() {
  const queries = read('tools/readings-queries.json');
  const readings = read('src/data/readings.json', {});
  const seen = new Set(read('src/data/readings-seen.json', []));
  for (const list of Object.values(readings)) for (const r of list) seen.add(r.doi.toLowerCase());
  const since = new Date(Date.now() - DAYS * 86400000).toISOString().slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  const lines = [];
  let failed = 0;

  for (const [slug, query] of Object.entries(queries)) {
    const filter = [
      `from_publication_date:${since}`,
      `to_publication_date:${today}`,
      'has_doi:true',
      'language:en',
      'is_retracted:false',
      'type:article',
      'primary_location.source.type:journal|conference',
      // Only "core" sources (CWTS selection of established journals and proceedings), to leave out low-quality venues
      'primary_location.source.is_core:true',
    ].join(',');
    let results;
    try {
      const data = await openalex(
        `/works?search=${encodeURIComponent(query)}&filter=${filter}&sort=relevance_score:desc&per_page=15&select=${WORK_FIELDS}`,
      );
      results = data.results;
    } catch (err) {
      console.warn(`${slug}: ${err.message}`);
      failed += 1;
      continue;
    }
    let n = 0;
    for (const w of results) {
      if (n >= PER_PROPERTY) break;
      const {orcids, ...s} = simplify(w);
      if (!s.doi || !s.venue || seen.has(s.doi.toLowerCase())) continue;
      seen.add(s.doi.toLowerCase());
      const entry = {slug, ...s};
      lines.push(
        `- [ ] **${properties[slug].name}:** [${s.title.replace(/[[\]]/g, '')}](https://doi.org/${s.doi}). ${s.authors.replace(/\.$/, '')}. *${s.venue}*, ${s.year}. <!-- reading ${JSON.stringify(entry)} -->`,
      );
      n += 1;
    }
    console.log(`${slug}: ${n} proposed (${results.length} results)`);
  }
  if (failed === Object.keys(queries).length) throw new Error('OpenAlex could not be read');

  write('src/data/readings-seen.json', [...seen].sort());
  fs.writeFileSync(
    file('tools/readings-issue.md'),
    lines.length
      ? `Recent papers found in OpenAlex for the property pages. **Tick the ones to publish and close this issue**: the ticked papers are added to the site; the others are discarded and will not be proposed again.\n\n${lines.join('\n')}\n`
      : '',
  );
  console.log(`${lines.length} papers proposed`);
}

function accept(bodyFile) {
  const body = fs.readFileSync(bodyFile, 'utf8');
  const readings = read('src/data/readings.json', {});
  const today = new Date().toISOString().slice(0, 10);
  let n = 0;
  for (const line of body.split('\n')) {
    const m = line.match(/^\s*- \[[xX]\] .*<!-- reading (\{.*\}) -->\s*$/);
    if (!m) continue;
    const {slug, ...entry} = JSON.parse(m[1]);
    if (!properties[slug]) continue;
    const list = (readings[slug] || []).filter((r) => r.doi.toLowerCase() !== entry.doi.toLowerCase());
    readings[slug] = [{...entry, added: today}, ...list].slice(0, KEEP);
    n += 1;
  }
  const ordered = Object.fromEntries(Object.keys(properties).filter((k) => readings[k]).map((k) => [k, readings[k]]));
  write('src/data/readings.json', ordered);
  console.log(`${n} papers published`);
}

if (mode === 'propose') await propose();
else if (mode === 'accept' && arg) accept(arg);
else {
  console.error('Usage: node tools/fetch-readings.mjs propose | accept ISSUE_BODY_FILE');
  process.exit(1);
}
