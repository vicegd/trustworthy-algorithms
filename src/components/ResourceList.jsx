import React from 'react';
import styles from './ResourceList.module.css';

/** A list of external resources (tools, standards, papers...) with what each is useful for. */
export default function ResourceList({items}) {
  return (
    <ul className={styles.list}>
      {items.map((r) => (
        <li key={r.url + r.name} className={styles.item}>
          <a href={r.url} target="_blank" rel="noopener noreferrer" className={styles.name}>
            {r.name}
          </a>
          <span className={styles.kind}>{r.kind}</span>
          <p className={styles.note}>{r.note}</p>
        </li>
      ))}
    </ul>
  );
}
