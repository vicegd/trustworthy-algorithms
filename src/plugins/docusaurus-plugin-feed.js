/**
 * docusaurus-plugin-feed.js
 *
 * Writes build/atom.xml after the build, without any dependency. The feed has
 * one entry per research summary (src/data/posts.json) and one entry per
 * version of the framework article (its "Version history" section), so that
 * readers can follow the site in a feed reader. It is rebuilt on every deploy.
 */
import fs from 'fs';
import path from 'path';

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The little Markdown used in the version history, as plain text. */
const plain = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1');

/** "- **Version 2.0 (November 2026):** text" → {version, date, text} */
function frameworkVersions(siteDir) {
  const md = fs.readFileSync(path.join(siteDir, 'src/pages/framework.mdx'), 'utf8');
  const start = md.indexOf('{#version-history}');
  if (start < 0) return [];
  const out = [];
  for (const line of md.slice(start).split('\n')) {
    const m = line.match(/^- \*\*Version ([\d.]+) \((\w+) (\d{4})\):\*\*\s+(.+)$/);
    if (!m) continue;
    const month = MONTHS.indexOf(m[2].toLowerCase());
    if (month < 0) continue;
    out.push({version: m[1], date: `${m[3]}-${String(month + 1).padStart(2, '0')}-01`, text: plain(m[4])});
  }
  return out;
}

export default function pluginFeed(context) {
  return {
    name: 'docusaurus-plugin-feed',
    async postBuild({outDir}) {
      const {siteDir, siteConfig} = context;
      const site = siteConfig.url.replace(/\/$/, '') + siteConfig.baseUrl;
      const abs = (url) => site + url.replace(/^\//, '');
      const author = '<author><name>Vicente García-Díaz</name><uri>https://www.vicentegarciadiaz.com</uri></author>';

      const posts = JSON.parse(fs.readFileSync(path.join(siteDir, 'src/data/posts.json'), 'utf8'));
      const entries = posts.map((p) => ({
        id: abs(p.url),
        url: abs(p.url),
        title: p.title,
        published: p.date,
        updated: p.updated || p.date,
        summary: p.excerpt,
        category: 'Research',
      }));
      for (const v of frameworkVersions(siteDir)) {
        entries.push({
          id: `${abs('/framework')}#version-${v.version}`,
          url: `${abs('/framework')}#version-history`,
          title: `What makes algorithms trustworthy? Version ${v.version}`,
          published: v.date,
          updated: v.date,
          summary: v.text,
          category: 'Framework',
        });
      }
      entries.sort((a, b) => b.updated.localeCompare(a.updated) || b.published.localeCompare(a.published));
      const updated = entries.length ? entries[0].updated : new Date().toISOString().slice(0, 10);

      const body = entries
        .map(
          (e) => `  <entry>
    <id>${xml(e.id)}</id>
    <title>${xml(e.title)}</title>
    <link href="${xml(e.url)}"/>
    <published>${e.published}T12:00:00Z</published>
    <updated>${e.updated}T12:00:00Z</updated>
    <category term="${e.category}"/>
    <summary>${xml(e.summary)}</summary>
  </entry>`,
        )
        .join('\n');

      const feed = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>${xml(site)}</id>
  <title>Trustworthy Algorithms</title>
  <subtitle>${xml(siteConfig.tagline)}</subtitle>
  <link href="${xml(site)}"/>
  <link rel="self" href="${xml(abs('/atom.xml'))}"/>
  <updated>${updated}T12:00:00Z</updated>
  ${author}
${body}
</feed>
`;
      fs.writeFileSync(path.join(outDir, 'atom.xml'), feed);
    },
  };
}
