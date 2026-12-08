// Builds the README of the "awesome" list from src/data/resources.json, so that
// the list on GitHub and the Resources page of the site never drift apart.
// Usage: node tools/make-awesome-readme.mjs > awesome/README.md
import fs from 'node:fs';

const read = (p) => JSON.parse(fs.readFileSync(new URL(`../${p}`, import.meta.url)));
const resources = read('src/data/resources.json');
const properties = read('src/data/properties.json');
const SITE = 'https://trustworthy-algorithms.com';
const DIMENSIONS = ['Technical', 'Socio-technical', 'Social'];
const anchor = (s) => s.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-');
const item = (r) => `- [${r.name}](${r.url}) *(${r.kind})*: ${r.note}`;

const out = [];
out.push('# Awesome Trustworthy Algorithms');
out.push('');
out.push('A curated list of tools, standards, papers and books for building algorithms that deserve the trust we place in them.');
out.push('');
out.push(`The list is organized by the 23 properties, in three dimensions, of the framework [What makes algorithms trustworthy?](${SITE}/framework). Each property answers one question about an algorithm. The list covers algorithms in general, not only machine learning.`);
out.push('');
out.push('## Contents');
out.push('');
out.push('- [Frameworks, standards and regulation](#frameworks-standards-and-regulation)');
for (const d of DIMENSIONS) {
  out.push(`- [${d} dimension](#${anchor(d)}-dimension)`);
  for (const [slug, p] of Object.entries(properties)) {
    if (p.dimension === d && resources.properties[slug]?.length) out.push(`  - [${p.name}](#${anchor(p.name)})`);
  }
}
out.push('');
out.push('## Frameworks, standards and regulation');
out.push('');
out.push(...resources.general.map(item));
for (const d of DIMENSIONS) {
  out.push('');
  out.push(`## ${d} dimension`);
  for (const [slug, p] of Object.entries(properties)) {
    const list = resources.properties[slug];
    if (p.dimension !== d || !list?.length) continue;
    out.push('');
    out.push(`### ${p.name}`);
    out.push('');
    out.push(`*${p.question}* ([About this property](${SITE}/properties/${slug}))`);
    out.push('');
    out.push(...list.map(item));
  }
}
out.push('');
out.push('## Contributing');
out.push('');
out.push('Suggestions are welcome through an issue or a pull request. Each entry should be freely accessible or a recognized standard, actively maintained if it is a tool, and come with one sentence saying what it is useful for.');
out.push('');
out.push('## License');
out.push('');
out.push(`[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Maintained by [Vicente García Díaz](https://www.vicentegarciadiaz.com) as part of [trustworthy-algorithms.com](${SITE}).`);
process.stdout.write(out.join('\n') + '\n');
