import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import ResourceList from '@site/src/components/ResourceList';
import {DIMENSIONS, properties} from '@site/src/components/siteData';
import resources from '@site/src/data/resources.json';
import styles from '@site/src/components/Pages.module.css';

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
          where suggestions are welcome.
        </p>

        <nav className={styles.resIndex} aria-label="Contents">
          <a href="#general">Frameworks, standards and regulation</a>
          {DIMENSIONS.map((d) => (
            <p key={d.name}>
              <a href={`#${d.slug}-dimension`} className={styles.resIndexDim}>
                {d.name}
              </a>
              {Object.entries(properties)
                .filter(([slug, p]) => p.dimension === d.name && resources.properties[slug]?.length)
                .map(([slug, p], i) => (
                  <React.Fragment key={slug}>
                    {i > 0 && ' · '}
                    <a href={`#${slug}`}>{p.name}</a>
                  </React.Fragment>
                ))}
            </p>
          ))}
          {(resources.incidents?.length > 0 || resources.venues?.length > 0) && (
            <p>
              {resources.incidents?.length > 0 && <a href="#incidents">Incidents</a>}
              {resources.incidents?.length > 0 && resources.venues?.length > 0 && ' · '}
              {resources.venues?.length > 0 && <a href="#venues">Venues</a>}
            </p>
          )}
        </nav>

        <h2 className={styles.h2} id="general">
          Frameworks, standards and regulation
        </h2>
        <ResourceList items={resources.general} />

        {DIMENSIONS.map((d) => (
          <section key={d.name}>
            <h2 className={styles.h2} id={`${d.slug}-dimension`}>
              {d.name} dimension
            </h2>
            {Object.entries(properties)
              .filter(([slug, p]) => p.dimension === d.name && resources.properties[slug]?.length)
              .map(([slug, p]) => (
                <div key={slug}>
                  <h3 id={slug}>
                    <Link to={`/properties/${slug}`}>{p.name}</Link>
                  </h3>
                  {p.question && <p className={styles.question}>{p.question}</p>}
                  <ResourceList items={resources.properties[slug]} />
                </div>
              ))}
          </section>
        ))}

        {resources.incidents?.length > 0 && (
          <section>
            <h2 className={styles.h2} id="incidents">
              Incidents
            </h2>
            <p className={styles.lead}>
              Real cases in which an algorithm failed people, with the properties that were missing.
            </p>
            <ResourceList items={[...resources.incidents].sort((a, b) => b.year.localeCompare(a.year))} showProperties />
          </section>
        )}

        {resources.venues?.length > 0 && (
          <section>
            <h2 className={styles.h2} id="venues">
              Venues
            </h2>
            <p className={styles.lead}>Conferences and journals where research on trustworthy algorithms is published.</p>
            <ResourceList items={resources.venues} />
          </section>
        )}
      </main>
    </Layout>
  );
}
