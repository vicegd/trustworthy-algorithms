import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import PostCard from './PostCard';
import ResourceList from './ResourceList';
import resources from '@site/src/data/resources.json';
import details from '@site/src/data/property-details.json';
import readings from '@site/src/data/readings.json';
import {DIMENSIONS, properties, postsWith} from './siteData';
import styles from './Pages.module.css';

/** Page of one property: its dimension, the question it answers and the articles about it. */
export default function PropertyPage({slug}) {
  const p = properties[slug];
  const dimension = DIMENSIONS.find((d) => d.name === p.dimension);
  const entries = postsWith(slug);
  const d = details[slug] || {};
  const incidents = (resources.incidents || [])
    .filter((i) => i.properties.includes(slug))
    .sort((a, b) => b.year.localeCompare(a.year));
  return (
    <Layout title={`${p.name} · Properties`} description={p.question || `Articles about ${p.name}.`}>
      <main className={styles.narrow}>
        <Link className={styles.back} to="/properties">
          ← All properties
        </Link>
        <p className={styles.eyebrow}>
          {dimension ? <Link to={dimension.anchor}>{dimension.name} dimension</Link> : 'Property'}
        </p>
        <h1 className={styles.title}>{p.name}</h1>
        {p.question && <p className={styles.question}>{p.question}</p>}
        {d.definition && (
          <>
            <h2 className={styles.h2}>Definition</h2>
            <p className={styles.definition} dangerouslySetInnerHTML={{__html: d.definition}} />
            <p className={styles.source}>
              From <Link to={dimension ? dimension.anchor : '/framework'}>What makes algorithms trustworthy?</Link>
              {d.section ? `, section ${d.section}` : ''}.
            </p>
          </>
        )}
        {(d.frameworks || d.distinctFrom) && (
          <dl className={styles.facts}>
            {d.frameworks && (
              <div>
                <dt>Where it appears in other frameworks</dt>
                <dd dangerouslySetInnerHTML={{__html: d.frameworks}} />
              </div>
            )}
            {d.distinctFrom && (
              <div>
                <dt>Not to be confused with</dt>
                <dd dangerouslySetInnerHTML={{__html: d.distinctFrom}} />
              </div>
            )}
          </dl>
        )}
        {entries.length > 0 && (
          <>
            <h2 className={styles.h2}>{entries.length === 1 ? '1 article' : `${entries.length} articles`}</h2>
            <div className={styles.list}>
              {entries.map((post) => (
                <PostCard key={post.url} post={post} showKind />
              ))}
            </div>
          </>
        )}
        {readings[slug]?.length > 0 && (
          <>
            <h2 className={styles.h2}>Recent reading</h2>
            <p className={styles.lead}>Recently published papers on {p.name.toLowerCase()}, selected from OpenAlex.</p>
            <ul className={styles.readings}>
              {readings[slug].map((r) => (
                <li key={r.doi}>
                  <a href={`https://doi.org/${r.doi}`} target="_blank" rel="noopener noreferrer">
                    {r.title}
                  </a>
                  <span className={styles.readingMeta}>{[r.authors, r.venue, r.year].filter(Boolean).join(' · ')}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {incidents.length > 0 && (
          <>
            <h2 className={styles.h2}>When it was missing</h2>
            <p className={styles.lead}>
              Real incidents in which this property failed. More in the <Link to="/resources#incidents">list of incidents</Link>.
            </p>
            <ResourceList items={incidents} showProperties />
          </>
        )}
        {resources.properties[slug]?.length > 0 && (
          <>
            <h2 className={styles.h2}>Tools, standards and reading</h2>
            <p className={styles.lead}>
              Selected external resources about {p.name.toLowerCase()}. They are also part of the{' '}
              <Link to="/resources">list of resources</Link>.
            </p>
            <ResourceList items={resources.properties[slug]} />
          </>
        )}
      </main>
    </Layout>
  );
}
