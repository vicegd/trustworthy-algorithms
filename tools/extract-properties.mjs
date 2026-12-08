// Copies, for each property, its definition (sections 4 to 6) and its row of the
// reference table (Appendix A) from the framework article into
// src/data/property-details.json, which the property pages show. The article stays
// the only place where that text is written: run this script after editing it
// (the deploy workflow also runs it before each build).
// Usage: node tools/extract-properties.mjs
import fs from 'node:fs';

const md = fs.readFileSync(new URL('../src/pages/framework.mdx', import.meta.url), 'utf8');
const properties = JSON.parse(fs.readFileSync(new URL('../src/data/properties.json', import.meta.url)));
const slugByName = Object.fromEntries(Object.entries(properties).map(([slug, p]) => [p.name.toLowerCase(), slug]));

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** The little Markdown the article uses inside a paragraph: links, bold and italics. */
function inline(text) {
  return escape(text)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, (m, label, url) =>
      url.startsWith('/') ? `<a href="${url}">${label}</a>` : `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

const out = {};
let section = '';
for (const line of md.split('\n')) {
  const h = line.match(/^## (\d+)\. /);
  if (h) section = h[1];
  // - **Name:** This property refers to ...
  const def = line.match(/^- \*\*([^*:]+):\*\*\s+(.+)$/);
  if (def && ['4', '5', '6'].includes(section)) {
    const slug = slugByName[def[1].trim().toLowerCase()];
    if (slug) out[slug] = {...out[slug], definition: inline(def[2]), section: Number(section)};
  }
  // | **Name** | Dimension | Question | Frameworks | Distinct from |
  const row = line.match(/^\|\s*\*\*([^*]+)\*\*\s*\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|\s*$/);
  if (row) {
    const slug = slugByName[row[1].trim().toLowerCase()];
    if (slug) out[slug] = {...out[slug], frameworks: inline(row[4].trim()), distinctFrom: inline(row[5].trim())};
  }
}

const missing = Object.keys(properties).filter((s) => !out[s]?.definition || !out[s]?.frameworks);
if (missing.length) {
  console.error(`Not found in the article: ${missing.join(', ')}`);
  process.exit(1);
}
fs.writeFileSync(new URL('../src/data/property-details.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(`property-details.json: ${Object.keys(out).length} properties`);
