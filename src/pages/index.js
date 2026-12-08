import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import PostCard from '@site/src/components/PostCard';
import {DIMENSIONS, posts, propertiesOf, postsWith} from '@site/src/components/siteData';
import styles from './index.module.css';

const ACCENTS = {Technical: styles.accentTechnical, 'Socio-technical': styles.accentSocio, Social: styles.accentSocial};

function DimensionCard({dimension}) {
  const props = propertiesOf(dimension.name);
  return (
    <article className={clsx(styles.card, ACCENTS[dimension.name])}>
      <p className={styles.cardEyebrow}>Dimension</p>
      <h2 className={styles.cardTitle}>
        <Link className={styles.cardTitleLink} to={dimension.anchor}>
          {dimension.name}
        </Link>
      </h2>
      <p className={styles.cardDescription}>{dimension.text}</p>
      <ul className={styles.cardTopics}>
        {props.map((p) => (
          <li key={p.slug}>
            <Link
              className={clsx(styles.cardTopic, postsWith(p.slug).length > 0 && styles.cardTopicUsed)}
              to={`/properties/${p.slug}`}
              title={p.question}>
              {p.name}
            </Link>
          </li>
        ))}
      </ul>
      <div className={styles.cardFooter}>
        <Link className={styles.cardLink} to={dimension.anchor}>
          {props.length} properties <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

export default function Home() {
  const research = posts.filter((p) => p.category === 'research').slice(0, 3);
  const popular = posts.filter((p) => p.category === 'popular-science').slice(0, 3);
  return (
    <Layout
      title="What makes an algorithm worthy of trust?"
      description="A framework of 23 properties of trustworthy algorithms, and plain-language summaries of the research behind it.">
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.heroEyebrow}>trustworthy-algorithms.com</p>
          <h1 className={styles.introTitle}>What makes an algorithm worthy of trust?</h1>
          <p className={styles.introText}>
            Algorithms take part in decisions that matter, and trusting them requires more than accuracy on a benchmark.
            This site proposes 23 properties, in three dimensions, that turn that question into something that can be
            designed, measured and audited, and summarizes in plain language the research that illustrates them.
          </p>
          <div className={styles.heroButtons}>
            <Link className={clsx('button button--lg', styles.btnPrimary)} to="/framework">
              Read the framework →
            </Link>
          </div>
        </header>

        <div className={styles.grid}>
          {DIMENSIONS.map((d) => (
            <DimensionCard key={d.name} dimension={d} />
          ))}
        </div>
        <p className={styles.legend}>
          Highlighted properties are illustrated by at least one article on this site.
        </p>

        <section className={styles.part}>
          <div className={styles.partHead}>
            <h2 className={styles.partTitle}>Latest research</h2>
            <Link to="/research">All publications →</Link>
          </div>
          <div className={styles.posts}>
            {research.map((p) => (
              <PostCard key={p.url} post={p} />
            ))}
          </div>
        </section>

        {popular.length > 0 && (
          <section className={styles.part}>
            <div className={styles.partHead}>
              <h2 className={styles.partTitle}>Popular science</h2>
              <Link to="/popular-science">All articles →</Link>
            </div>
            <div className={styles.posts}>
              {popular.map((p) => (
                <PostCard key={p.url} post={p} />
              ))}
            </div>
          </section>
        )}
      </main>
    </Layout>
  );
}
