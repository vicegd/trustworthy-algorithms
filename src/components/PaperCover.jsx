import React from 'react';
import Head from '@docusaurus/Head';
import styles from './PaperCover.module.css';

/**
 * A drawn "first page" of a published paper (venue, title, authors, year and
 * DOI), linking to it. It is not the publisher's page: it only gives the
 * summary a visual anchor next to the link.
 *
 * It also describes the paper in schema.org terms. The summary page is marked
 * as being about the paper, not as the paper itself, so that search engines and
 * Google Scholar keep pointing to the published version.
 */
export default function PaperCover({title, authors, venue, year, doi, linkText}) {
  const href = `https://doi.org/${doi}`;
  const paper = {
    '@type': 'ScholarlyArticle',
    headline: title,
    author: authors.split(/,\s*|\s+and\s+/).filter(Boolean).map((name) => ({'@type': 'Person', name})),
    datePublished: String(year),
    isPartOf: {'@type': 'Periodical', name: venue},
    identifier: {'@type': 'PropertyValue', propertyID: 'DOI', value: doi},
    url: href,
  };
  const page = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    about: paper,
    author: {'@type': 'Person', name: 'Vicente García-Díaz', url: 'https://www.vicentegarciadiaz.com', sameAs: 'https://orcid.org/0000-0003-2037-8548'},
  };
  return (
    <div className={styles.wrap}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(page)}</script>
      </Head>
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
