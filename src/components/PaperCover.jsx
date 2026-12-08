import React from 'react';
import styles from './PaperCover.module.css';

/**
 * A drawn "first page" of a published paper (venue, title, authors, year and
 * DOI), linking to it. It is not the publisher's page: it only gives the
 * summary a visual anchor next to the link.
 */
export default function PaperCover({title, authors, venue, year, doi, linkText}) {
  const href = `https://doi.org/${doi}`;
  return (
    <div className={styles.wrap}>
      <a className={styles.page} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${title} (${venue}, ${year})`}>
        <span className={styles.band}>
          <span className={styles.venue}>{venue}</span>
          <span className={styles.year}>{year}</span>
        </span>
        <span className={styles.title}>{title}</span>
        <span className={styles.authors}>{authors}</span>
        <span className={styles.rule} aria-hidden="true" />
        <span className={styles.lines} aria-hidden="true">
          {[96, 88, 92, 70, 94, 84, 90, 60, 95, 86, 91, 78, 93, 55].map((w, i) => (
            <span key={i} style={{width: `${w}%`}} />
          ))}
        </span>
        <span className={styles.doi}>doi.org/{doi}</span>
      </a>
      <div className={styles.side}>
        <a className={styles.cta} href={href} target="_blank" rel="noopener noreferrer">
          {linkText} →
        </a>
        <span className={styles.ref}>
          {venue} ({year})
        </span>
      </div>
    </div>
  );
}
