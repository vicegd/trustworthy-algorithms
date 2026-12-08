// Finds in OpenAlex the works that cite the framework article and the papers of the
// Research section, and writes src/data/citations.json for the /cited-by page.
// Self-citations (works signed by the site's author) are left out.
// Runs before each build; if OpenAlex cannot be reached, the committed file is kept.
// Usage: node tools/fetch-citations.mjs
import fs from 'node:fs';
import {openalex, simplify, WORK_FIELDS} from './openalex.mjs';

const ORCID = 'https://orcid.org/0000-0003-2037-8548';
const SELF = /garc[ií]a[- ]d[ií]az,?\s*v|vicente garc[ií]a[- ]d[ií]az/i;
const OUT = new URL('../src/data/citations.json', import.meta.url);
const dir = new URL('../src/pages/research/', import.meta.url);

// The framework article and every paper summarized in /research (from its PaperCover).
const papers = [{title: 'What makes algorithms trustworthy?', doi: '10.5281/zenodo.21224094', page: '/framework'}];
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.mdx') && f !== 'index.mdx')) {
  const md = fs.readFileSync(new URL(f, dir), 'utf8');
  const doi = md.match(/<PaperCover[\s\S]*?doi="([^"]+)"/)?.[1];
  const title = md.match(/<PaperCover[\s\S]*?title=\{"([^"]+)"\}/)?.[1];
  if (doi) papers.push({title, doi, page: `/research/${f.replace(/\.mdx$/, '')}`});
}

try {
  const out = [];
  for (const p of papers) {
    let id;
    try {
      id = (await openalex(`/works/doi:${p.doi}?select=id`)).id.split('/').pop();
    } catch {
      out.push({...p, citedBy: []}); // not (yet) in OpenAlex
      continue;
    }
    const data = await openalex(`/works?filter=cites:${id}&per_page=200&sort=publication_date:desc&select=${WORK_FIELDS}`);
    const citedBy = data.results
      .filter((w) => !(w.authorships || []).some((a) => a.author?.orcid === ORCID || SELF.test(a.author?.display_name || '')))
      .map((w) => {
        const {orcids, ...s} = simplify(w);
        return s;
      });
    out.push({...p, citedBy});
    console.log(`${p.doi}: ${citedBy.length} citing works`);
  }
  fs.writeFileSync(OUT, JSON.stringify({updated: new Date().toISOString().slice(0, 10), papers: out}, null, 2) + '\n');
} catch (err) {
  console.warn(`Could not read OpenAlex (${err.message}); keeping the committed citations.json.`);
}
