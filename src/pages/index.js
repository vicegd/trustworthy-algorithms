import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import PostCard from '@site/src/components/PostCard';
import {DIMENSIONS, posts, propertiesOf} from '@site/src/components/siteData';
import styles from './index.module.css';

const ACCENTS = {Technical: styles.accentTechnical, 'Socio-technical': styles.accentSocio, Social: styles.accentSocial};

/** Compact band: the three dimensions of the framework, with their number of properties. */
function FrameworkBand() {
  return (
    <section className={styles.band} aria-labelledby="framework-band">
      <div className={styles.bandIntro}>
        <h2 id="framework-band" className={styles.bandTitle}>
          The framework: 23 properties in three dimensions
        </h2>
        <p className={styles.bandText}>
          Each property answers one question about an algorithm. Every summary on this site is tagged with the
          properties it illustrates.
        </p>
      </div>
      <div className={styles.dims}>
        {DIMENSIONS.map((d) => {
          const n = propertiesOf(d.name).length;
          return (
            <Link key={d.name} className={clsx(styles.dim, ACCENTS[d.name])} to="/properties">
              <span className={styles.dimName}>{d.name}</span>
              <span className={styles.dimCount}>{n} properties</span>
              <span className={styles.dimText}>{d.text}</span>
            </Link>
          );
        })}
      </div>
      <p className={styles.bandLinks}>
        <Link to="/properties">See all the properties →</Link>
        <Link to="/framework">Read the article →</Link>
      </p>
    </section>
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
            <Link className={clsx('button button--lg', styles.btnPrimary)} to="/research">
              Latest research →
            </Link>
            <Link className={clsx('button button--lg', styles.btnSecondary)} to="/framework">
              The framework
            </Link>
          </div>
        </header>

        <section className={clsx(styles.part, styles.partFirst)}>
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

        <FrameworkBand />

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
