import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import PostCard from './PostCard';
import {DIMENSIONS, properties, postsWith} from './siteData';
import styles from './Pages.module.css';

/** Page of one property: its dimension, the question it answers and the articles about it. */
export default function PropertyPage({slug}) {
  const p = properties[slug];
  const dimension = DIMENSIONS.find((d) => d.name === p.dimension);
  const entries = postsWith(slug);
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
        <p className={styles.lead}>
          Its definition, an example and how it differs from related properties are in{' '}
          <Link to="/framework#property-reference">What makes algorithms trustworthy?</Link>
        </p>
        <h2 className={styles.h2}>
          {entries.length === 0 ? 'No articles yet' : entries.length === 1 ? '1 article' : `${entries.length} articles`}
        </h2>
        {entries.length === 0 ? (
          <p className={styles.empty}>No article on this site illustrates this property yet.</p>
        ) : (
          <div className={styles.list}>
            {entries.map((post) => (
              <PostCard key={post.url} post={post} showKind />
            ))}
          </div>
        )}
      </main>
    </Layout>
  );
}
