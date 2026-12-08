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
          Algorithms take part in decisions that matter, and trusting them takes more than good accuracy on a
          benchmark. The framework breaks trust down into 23 properties, grouped in three dimensions: what can be
          verified on the system itself, what depends on the people who operate or interact with it, and what is
          judged against rights, legal norms and collective values. Each property answers one concrete question, so that trustworthiness can be designed, measured
          and audited instead of simply assumed.
        </p>
        <p className={styles.bandText}>Every research summary on this site is tagged with the properties it illustrates.</p>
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
  const research = posts.filter((p) => p.category === 'research').slice(0, 6);
  return (
    <Layout
      title="What makes an algorithm worthy of trust?"
      description="A framework of 23 properties of trustworthy algorithms, and plain-language summaries of the research behind it.">
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.heroEyebrow}>trustworthy-algorithms.com</p>
          <h1 className={styles.introTitle}>What makes an algorithm worthy of trust?</h1>
          <p className={styles.introText}>
            Research on trustworthy algorithms by{' '}
            <a href="https://www.vicentegarciadiaz.com" target="_blank" rel="noopener noreferrer">
              Vicente García Díaz
            </a>
            , University of Oviedo
          </p>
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
      </main>
    </Layout>
  );
}
