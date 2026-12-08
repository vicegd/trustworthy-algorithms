import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import citations from '@site/src/data/citations.json';
import {formatDate} from '@site/src/components/siteData';
import styles from '@site/src/components/Pages.module.css';
import own from './cited-by.module.css';

function Work({w}) {
  return (
    <li className={own.work}>
      {w.doi ? (
        <a href={`https://doi.org/${w.doi}`} target="_blank" rel="noopener noreferrer">
          {w.title}
        </a>
      ) : (
        w.title
      )}
      <span className={own.meta}>
        {[w.authors, w.venue, w.year].filter(Boolean).join(' · ')}
      </span>
    </li>
  );
}

/**
 * Works that cite the framework and the papers summarized in /research, from
 * OpenAlex (src/data/citations.json, refreshed at every build by
 * tools/fetch-citations.mjs). Self-citations are left out.
 */
export default function CitedBy() {
  const papers = [...citations.papers].sort((a, b) => b.citedBy.length - a.citedBy.length);
  const total = papers.reduce((n, p) => n + p.citedBy.length, 0);
  return (
    <Layout title="Cited by" description="Works by other authors that cite the framework and the research summarized on this site.">
      <main className={styles.narrow}>
        <Link className={styles.back} to="/research">
          ← Research
        </Link>
        <h1 className={styles.title}>Cited by</h1>
        <p className={styles.lead}>
          Works by other authors that cite the <Link to="/framework">framework</Link> and the papers summarized in{' '}
          <Link to="/research">Research</Link>, as indexed by <a href="https://openalex.org">OpenAlex</a>. Self-citations are
          left out.
          {citations.updated && ` ${total} citing works, updated ${formatDate(citations.updated)}.`}
        </p>
        {papers.length === 0 && <p>The list will appear after the next update.</p>}
        {papers.map((p) => (
          <section key={p.doi}>
            <h2 className={styles.h2}>
              <Link to={p.page}>{p.title}</Link>
              <span className={own.count}>{p.citedBy.length === 1 ? '1 citation' : `${p.citedBy.length} citations`}</span>
            </h2>
            {p.citedBy.length > 0 ? (
              <ol className={own.list}>
                {p.citedBy.map((w) => (
                  <Work key={w.doi || w.title} w={w} />
                ))}
              </ol>
            ) : (
              <p className={own.none}>No citations by other authors indexed yet.</p>
            )}
          </section>
        ))}
      </main>
    </Layout>
  );
}
