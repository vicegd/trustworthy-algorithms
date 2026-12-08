import React, {useEffect, useRef, useState} from 'react';
import {DIMENSIONS, properties} from './siteData';
import styles from './ResearchFilter.module.css';

/**
 * Filter for the list of publications on /research. The list stays as plain
 * Markdown (one h3 and its bullet list per paper); this component, placed just
 * before it, reads the property links of each entry and hides the entries that
 * do not match. Without JavaScript the whole list is shown.
 */
export default function ResearchFilter() {
  const ref = useRef(null);
  const [entries, setEntries] = useState([]);
  const [filter, setFilter] = useState('');

  // Group the elements of each entry: the h3 and everything up to the next heading.
  useEffect(() => {
    const found = [];
    let el = ref.current?.nextElementSibling;
    while (el && el.tagName !== 'H2') {
      if (el.tagName === 'H3') found.push({nodes: [el], props: []});
      else if (found.length) found[found.length - 1].nodes.push(el);
      el = el.nextElementSibling;
    }
    for (const e of found) {
      const links = e.nodes.flatMap((n) => [...n.querySelectorAll('a[href*="/properties/"]')]);
      e.props = links.map((a) => a.getAttribute('href').split('/properties/')[1].replace(/[#?/].*$/, ''));
    }
    setEntries(found);
  }, []);

  const matches = (e) => {
    if (!filter) return true;
    if (filter.startsWith('dim:')) return e.props.some((p) => properties[p]?.dimension === filter.slice(4));
    return e.props.includes(filter);
  };

  useEffect(() => {
    for (const e of entries) for (const n of e.nodes) n.hidden = !matches(e);
  }, [entries, filter]);

  const used = new Set(entries.flatMap((e) => e.props));
  const shown = entries.filter(matches).length;

  return (
    <div ref={ref} className={styles.bar}>
      <label className={styles.label}>
        Show
        <select className={styles.select} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All publications</option>
          {DIMENSIONS.map((d) => (
            <optgroup key={d.name} label={`${d.name} dimension`}>
              <option value={`dim:${d.name}`}>Any {d.name.toLowerCase()} property</option>
              {Object.entries(properties)
                .filter(([slug, p]) => p.dimension === d.name && used.has(slug))
                .map(([slug, p]) => (
                  <option key={slug} value={slug}>
                    {p.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      {entries.length > 0 && (
        <span className={styles.count} aria-live="polite">
          {shown} of {entries.length}
        </span>
      )}
    </div>
  );
}
