// Extracts structured per-property metadata from src/pages/framework.mdx into
// src/data/property-details.json so the article remains the single source of truth:
//   - Sections 4–6: definition & section number
//   - Section 7.2: structural trade-offs involving each property
//   - Section 7.3: engineering means, verification methods, assurance maturity, lifecycle phases
//   - Section 8.5: prospective proportionality across the three contrasting archetypes
//   - Appendix A: external framework mappings & distinct-from neighbours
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

function parseArchetypeCell(raw) {
  const clean = raw.replace(/\*\*/g, '').trim();
  const m = clean.match(/^(Critical|Supporting|N\/A)\s*[—–-]\s*(.+)$/);
  if (m) return {tier: m[1], note: m[2].trim()};
  return {tier: clean, note: ''};
}

const out = {};
for (const slug of Object.keys(properties)) out[slug] = {tradeoffs: []};

let h2 = '';
let h3 = '';
for (const line of md.split('\n')) {
  const m2 = line.match(/^## (\d+|Appendix A)\./);
  if (m2) {
    h2 = m2[1];
    h3 = '';
  }
  const m3 = line.match(/^### (\d+\.\d+)\b/);
  if (m3) h3 = m3[1];

  // Sections 4–6: - **Name:** definition
  if (['4', '5', '6'].includes(h2)) {
    const def = line.match(/^- \*\*([^*:]+):\*\*\s+(.+)$/);
    if (def) {
      const slug = slugByName[def[1].trim().toLowerCase()];
      if (slug) out[slug] = {...out[slug], definition: inline(def[2]), section: Number(h2)};
    }
  }

  // Section 7.2: | **Tension** | Nature | Engineering implications |
  if (h3 === '7.2' && line.startsWith('| **') && !line.startsWith('| **Tension')) {
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length === 3) {
      const title = cells[0].replace(/\*\*/g, '').trim();
      const entry = {title, nature: inline(cells[1]), implications: inline(cells[2])};
      const titleLower = title.toLowerCase();
      for (const [nameLower, slug] of Object.entries(slugByName)) {
        if (new RegExp(`\\b${nameLower}\\b`).test(titleLower)) {
          out[slug].tradeoffs.push(entry);
        }
      }
    }
  }

  // Section 7.3: | **Property** | Dimension | Means | Verification | Maturity | Lifecycle |
  if (h3 === '7.3' && line.startsWith('| **') && !line.startsWith('| **Property')) {
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length === 6) {
      const slug = slugByName[cells[0].replace(/\*\*/g, '').trim().toLowerCase()];
      if (slug) {
        out[slug] = {
          ...out[slug],
          engineeringMeans: inline(cells[2]),
          verificationMethods: inline(cells[3]),
          assuranceMaturity: cells[4],
          lifecyclePhases: cells[5].split(',').map((s) => s.trim()).filter(Boolean),
        };
      }
    }
  }

  // Section 8.5: | **Property** (Dim) | Archetype 1 | Archetype 2 | Archetype 3 |
  if (h3 === '8.5' && line.startsWith('| **') && !line.startsWith('| **Property')) {
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length === 4) {
      const nameMatch = cells[0].match(/\*\*([^*]+)\*\*/);
      const slug = nameMatch ? slugByName[nameMatch[1].trim().toLowerCase()] : null;
      if (slug) {
        out[slug] = {
          ...out[slug],
          archetypes: {
            cyberPhysical: parseArchetypeCell(cells[1]),
            predictiveMl: parseArchetypeCell(cells[2]),
            generativeAgent: parseArchetypeCell(cells[3]),
          },
        };
      }
    }
  }

  // Appendix A: | **Name** | Dimension | Question | Frameworks | Distinct from |
  if (h2 === 'Appendix A' && line.startsWith('| **') && !line.startsWith('| **Property')) {
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length === 5) {
      const slug = slugByName[cells[0].replace(/\*\*/g, '').trim().toLowerCase()];
      if (slug) {
        out[slug] = {
          ...out[slug],
          frameworks: inline(cells[3]),
          distinctFrom: inline(cells[4]),
        };
      }
    }
  }
}

const missing = Object.keys(properties).filter(
  (s) => !out[s]?.definition || !out[s]?.frameworks || !out[s]?.assuranceMaturity || !out[s]?.archetypes,
);
if (missing.length) {
  console.error(`Incomplete extraction for: ${missing.join(', ')}`);
  process.exit(1);
}
fs.writeFileSync(new URL('../src/data/property-details.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(`property-details.json: ${Object.keys(out).length} properties (with maturity, verification, trade-offs & archetypes)`);
