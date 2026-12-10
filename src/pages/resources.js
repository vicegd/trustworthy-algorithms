import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import ResourceList from '@site/src/components/ResourceList';
import {DIMENSIONS, properties} from '@site/src/components/siteData';
import resources from '@site/src/data/resources.json';
import styles from '@site/src/components/Pages.module.css';

const DIM_COLORS = {
  Technical: 'var(--ta-dim-technical)',
  'Socio-technical': 'var(--ta-dim-socio)',
  Social: 'var(--ta-dim-social)',
};

export default function Resources() {
  return (
    <Layout
      title="Resources"
      description="Tools, standards, papers and books on trustworthy algorithms, organized by the 23 properties of the framework.">
      <main className={styles.narrow}>
        <h1 className={styles.title}>Resources</h1>
        <p className={styles.lead}>
          A curated selection of tools, standards, papers and books for building algorithms that deserve trust,
          organized by the properties of the <Link to="/framework">framework</Link>. The same list is published on
          GitHub as <a href="https://github.com/vicegd/awesome-trustworthy-algorithms">Awesome Trustworthy Algorithms</a>,
          where suggestions are welcome. For open-source tools hosted on GitHub, stars and last-commit dates are
          refreshed automatically whenever the site is rebuilt; a tool is marked <em>Inactive</em> when its
          repository has had no commit in the last two years.
        </p>

        <nav className={styles.resIndex} aria-label="Contents">
          <div className={styles.resIndexRow}>
            <span className={styles.resIndexGroup}>General</span>
            <div className={styles.resIndexItems}>
              <a href="#general" className={styles.resIndexChip}>
                Frameworks, standards and regulation
              </a>
            </div>
          </div>

          <div className={styles.resIndexDims}>
            {DIMENSIONS.map((d) => {
              const dimProps = Object.entries(properties).filter(
                ([slug, p]) => p.dimension === d.name && resources.properties[slug]?.length,
              );
              return (
                <div key={d.name} className={styles.resIndexRow} style={{'--dim-color': DIM_COLORS[d.name]}}>
                  <a href={`#${d.slug}-dimension`} className={styles.resIndexDim}>
                    <span className={styles.resIndexDot} aria-hidden="true" />
                    <span>
                      {d.name}
                      <span className={styles.resIndexDimSub}>dimension</span>
                    </span>
                  </a>
                  <div className={styles.resIndexItems}>
                    {dimProps.map(([slug, p]) => (
                      <a key={slug} href={`#${slug}`} className={styles.resIndexChip}>
                        {p.name}
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {(resources.incidents?.length > 0 || resources.venues?.length > 0) && (
            <div className={styles.resIndexRow}>
              <span className={styles.resIndexGroup}>Reference</span>
              <div className={styles.resIndexItems}>
                {resources.incidents?.length > 0 && (
                  <a href="#incidents" className={styles.resIndexChip}>
                    Incidents
                  </a>
                )}
                {resources.venues?.length > 0 && (
                  <a href="#venues" className={styles.resIndexChip}>
                    Venues
                  </a>
                )}
              </div>
            </div>
          )}
        </nav>

        <Heading as="h2" className={styles.h2} id="general">
          Frameworks, standards and regulation
        </Heading>
        <ResourceList items={resources.general} />

        {DIMENSIONS.map((d) => (
          <section key={d.name}>
            <Heading as="h2" className={styles.h2} id={`${d.slug}-dimension`}>
              {d.name} dimension
            </Heading>
            {Object.entries(properties)
              .filter(([slug, p]) => p.dimension === d.name && resources.properties[slug]?.length)
              .map(([slug, p]) => (
                <div key={slug}>
                  <Heading as="h3" id={slug}>
                    <Link to={`/properties/${slug}`}>{p.name}</Link>
                  </Heading>
                  {p.question && <p className={styles.question}>{p.question}</p>}
                  <ResourceList items={resources.properties[slug]} />
                </div>
              ))}
          </section>
        ))}

        {resources.incidents?.length > 0 && (
          <section>
            <Heading as="h2" className={styles.h2} id="incidents">
              Incidents
            </Heading>
            <p className={styles.lead}>
              Real cases in which an algorithm failed people, with the properties that were missing.
            </p>
            <ResourceList items={[...resources.incidents].sort((a, b) => b.year.localeCompare(a.year))} showProperties />
          </section>
        )}

        {resources.venues?.length > 0 && (
          <section>
            <Heading as="h2" className={styles.h2} id="venues">
              Venues
            </Heading>
            <p className={styles.lead}>Conferences and journals where research on trustworthy algorithms is published.</p>
            <ResourceList items={resources.venues} />
          </section>
        )}
      </main>
    </Layout>
  );
}
