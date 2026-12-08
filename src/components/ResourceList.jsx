import React from 'react';
import {PropChips} from './PropChip';
import styles from './ResourceList.module.css';

const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));
const monthYear = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', {month: 'short', year: 'numeric'});
const TWO_YEARS = 2 * 365 * 24 * 3600 * 1000;

/** Activity of a tool hosted on GitHub, read when the site is built. */
function Activity({github: g}) {
  const stale = Date.now() - new Date(g.pushed).getTime() > TWO_YEARS;
  return (
    <span className={styles.activity}>
      ★ {compact(g.stars)} · last commit {monthYear(g.pushed)}
      {g.archived && <span className={styles.warn}>Archived</span>}
      {!g.archived && stale && <span className={styles.warn}>Inactive</span>}
    </span>
  );
}

/**
 * A list of external resources (tools, standards, papers...) with what each is
 * useful for. Incidents carry a year and the properties that were missing.
 */
export default function ResourceList({items, showProperties = false}) {
  return (
    <ul className={styles.list}>
      {items.map((r) => (
        <li key={r.url + r.name} className={styles.item}>
          <a href={r.url} target="_blank" rel="noopener noreferrer" className={styles.name}>
            {r.name}
          </a>
          <span className={styles.kind}>{r.kind || r.year}</span>
          {r.github && <Activity github={r.github} />}
          <p className={styles.note}>{r.note}</p>
          {showProperties && r.properties?.length > 0 && (
            <div className={styles.props}>
              <PropChips slugs={r.properties} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
