import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {DIMENSIONS, propertiesOf, postsWith} from '@site/src/components/siteData';
import FrameworkMap from '@site/src/components/FrameworkMap';
import styles from '@site/src/components/Pages.module.css';

const COLORS = {Technical: 'var(--ta-dim-technical)', 'Socio-technical': 'var(--ta-dim-socio)', Social: 'var(--ta-dim-social)'};

export default function Properties() {
  return (
    <Layout title="Properties" description="The 23 properties of trustworthy algorithms, in three dimensions.">
      <main className={styles.wide}>
        <p className={styles.eyebrow}>The framework</p>
        <h1 className={styles.title}>23 properties of trustworthy algorithms</h1>
        <p className={styles.lead}>
          Each property answers one question about an algorithm. They are organized in three dimensions and defined in{' '}
          <Link to="/framework">What makes algorithms trustworthy?</Link> Open a property to see the articles that
          illustrate it.
        </p>
        <p className={styles.lead}>
          To apply the framework, use the <Link to="/checklist">self-assessment checklist</Link> or download{' '}
          <Link to="/framework-data">the framework as data</Link> (JSON and CSV).
        </p>
        <FrameworkMap />
        <div className={styles.dimGrid}>
          {DIMENSIONS.map((d) => {
            const props = propertiesOf(d.name);
            return (
              <section key={d.name} className={styles.dimCard} style={{'--dim-color': COLORS[d.name]}}>
                <h2 className={styles.dimTitle}>
                  <Link to={d.anchor}>{d.name}</Link>
                </h2>
                <p className={styles.dimText}>
                  {d.text} {props.length} properties.
                </p>
                <ul className={styles.propList}>
                  {props.map((p) => {
                    const n = postsWith(p.slug).length;
                    return (
                      <li key={p.slug} className={styles.propItem}>
                        <Link className={styles.propName} to={`/properties/${p.slug}`}>
                          {p.name}
                        </Link>
                        {n > 0 && <span className={styles.propCount}>{n === 1 ? '1 article' : `${n} articles`}</span>}
                        <span className={styles.propQuestion}>{p.question}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </main>
    </Layout>
  );
}
