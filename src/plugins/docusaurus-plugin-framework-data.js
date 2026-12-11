/**
 * docusaurus-plugin-framework-data.js
 *
 * Publishes the framework as data, so that other people can use it in their own
 * tools: build/data/framework.json and build/data/framework.csv. Everything is
 * read at build time from the same sources as the site:
 *   - src/data/properties.json: name, dimension and question of each property
 *   - src/data/property-details.json: definition, other frameworks, distinct from
 *   - src/pages/framework.mdx: version (version history), the EU requirements of
 *     the matrix (Section 8.1) and the AI Act provisions (Section 8.2)
 * so the files always match the published article.
 */
import fs from 'fs';
import path from 'path';

const DOI = '10.5281/zenodo.25085641';
const V1_DOI = '10.5281/zenodo.21224095';
const CONCEPT_DOI = '10.5281/zenodo.21224094';
const LICENSE = 'CC BY 4.0';

const ENTITIES = {amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' '};
const text = (html) =>
  String(html || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#?\w+);/g, (m, e) => ENTITIES[e] ?? m)
    .trim();

/** Names written in italics in a table cell: "*Safety*, *Containment*" → ['safety', 'containment']. */
const italics = (cell) => [...cell.matchAll(/\*([^*]+)\*/g)].map((m) => m[1].trim().toLowerCase());

function tableRows(md, heading) {
  const start = md.indexOf(heading);
  if (start < 0) return [];
  const rows = [];
  let inTable = false;
  for (const line of md.slice(start).split('\n').slice(1)) {
    if (line.startsWith('#')) break;
    if (line.startsWith('|')) {
      inTable = true;
      const cells = line.split('|').slice(1, -1).map((c) => c.trim());
      if (!cells[0].startsWith('**')) continue; // header separator
      rows.push(cells);
    } else if (inTable) break;
  }
  return rows.slice(1); // first bold row is the header
}

function csvCell(v) {
  const s = Array.isArray(v) ? v.join('; ') : String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function pluginFrameworkData(context) {
  return {
    name: 'docusaurus-plugin-framework-data',
    async postBuild({outDir}) {
      const {siteDir, siteConfig} = context;
      const site = siteConfig.url.replace(/\/$/, '') + siteConfig.baseUrl;
      const read = (f) => fs.readFileSync(path.join(siteDir, f), 'utf8');
      const properties = JSON.parse(read('src/data/properties.json'));
      const details = JSON.parse(read('src/data/property-details.json'));
      const md = read('src/pages/framework.mdx');

      const versions = [...md.matchAll(/^- \*\*Version ([\d.]+) \((\w+ \d{4})\):\*\*/gm)];
      const version = versions.length ? versions[versions.length - 1][1] : '';

      const eu = {};
      for (const [req, ...cells] of tableRows(md, '### 8.1')) {
        const name = req.replace(/\*\*/g, '').replace(/^\d+\.\s*/, '');
        for (const p of cells.flatMap(italics)) (eu[p] ||= []).push(name);
      }
      const aiAct = {};
      for (const [prov, cell] of tableRows(md, '### 8.2')) {
        const name = prov.replace(/\*\*/g, '');
        for (const p of italics(cell)) (aiAct[p] ||= []).push(name);
      }

      const rows = Object.entries(properties).map(([slug, p]) => {
        const d = details[slug] || {};
        const key = p.name.toLowerCase();
        return {
          id: slug,
          name: p.name,
          dimension: p.dimension,
          question: p.question,
          definition: text(d.definition),
          assuranceMaturity: d.assuranceMaturity || '',
          lifecyclePhases: d.lifecyclePhases || [],
          engineeringMeans: text(d.engineeringMeans),
          verificationMethods: text(d.verificationMethods),
          euRequirements: eu[key] || [],
          aiActProvisions: aiAct[key] || [],
          otherFrameworks: text(d.frameworks),
          distinctFrom: text(d.distinctFrom),
          url: `${site}properties/${slug}`,
        };
      });

      const data = {
        title: 'What makes algorithms trustworthy?',
        author: 'Vicente García-Díaz',
        version,
        doi: DOI,
        conceptDoi: CONCEPT_DOI,
        archivedV1Doi: V1_DOI,
        source: `${site}framework`,
        license: LICENSE,
        generated: new Date().toISOString().slice(0, 10),
        dimensions: ['Technical', 'Socio-technical', 'Social'],
        properties: rows,
      };

      const dir = path.join(outDir, 'data');
      fs.mkdirSync(dir, {recursive: true});
      fs.writeFileSync(path.join(dir, 'framework.json'), JSON.stringify(data, null, 2) + '\n');
      const cols = Object.keys(rows[0]);
      const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n';
      fs.writeFileSync(path.join(dir, 'framework.csv'), '﻿' + csv); // BOM, so Excel reads the accents
      console.log(`[framework-data] ${rows.length} properties, version ${version}`);
    },
  };
}
