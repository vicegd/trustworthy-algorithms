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

const PHASE_SHORT = {
  F: 'F · Formulation',
  D: 'D · Design',
  V: 'V · Verification',
  O: 'O · Operation',
  A: 'A · Audit',
};

const PHASE_LABELS = {
  F: 'Formulation & data',
  D: 'Design & implementation',
  V: 'Pre-deployment verification',
  O: 'Operation & monitoring',
  A: 'Ex-post audit & redress',
};

const MATURITY_HINT = {
  High: 'Standardized metrics and automated verification tooling are widely deployed (Section 7.3).',
  Moderate: 'Established domain methods exist, with open standardization or paradigm gaps (Section 7.3).',
  Emerging: 'Active research area with contested metrics or predominantly procedural checks (Section 7.3).',
};

const MATURITY_CLASS = {
  High: styles.maturityHigh,
  Moderate: styles.maturityModerate,
  Emerging: styles.maturityEmerging,
};

const TIER_CLASS = {
  Critical: styles.tierCritical,
  Supporting: styles.tierSupporting,
  'N/A': styles.tierNA,
};

const ARCHETYPE_META = [
  {key: 'cyberPhysical', label: 'Cyber-physical control'},
  {key: 'predictiveMl', label: 'Predictive ML decision support'},
  {key: 'generativeAgent', label: 'Autonomous generative agent'},
];

/** Page of one property: definition, operationalization, trade-offs, archetypes, articles, incidents and resources. */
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

        {(d.assuranceMaturity || d.lifecyclePhases?.length > 0) && (
          <>
            <div className={styles.metaBar}>
              {d.assuranceMaturity && (
                <span
                  className={`${styles.maturityBadge} ${MATURITY_CLASS[d.assuranceMaturity] || ''}`}
                  title={MATURITY_HINT[d.assuranceMaturity] || ''}>
                  Assurance maturity: {d.assuranceMaturity}
                </span>
              )}
              {d.lifecyclePhases?.length > 0 && (
                <span className={styles.phaseGroup}>
                  <span>Lifecycle phases:</span>
                  {d.lifecyclePhases.map((ph) => (
                    <span key={ph} className={styles.phaseChip} title={PHASE_LABELS[ph] || ph}>
                      {PHASE_SHORT[ph] || ph}
                    </span>
                  ))}
                </span>
              )}
            </div>
            {d.assuranceMaturity && MATURITY_HINT[d.assuranceMaturity] && (
              <p className={styles.source}>{MATURITY_HINT[d.assuranceMaturity]}</p>
            )}
          </>
        )}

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

        {(d.engineeringMeans || d.verificationMethods) && (
          <>
            <h2 className={styles.h2}>Engineering &amp; verification</h2>
            <dl className={styles.facts}>
              {d.engineeringMeans && (
                <div>
                  <dt>Representative engineering means</dt>
                  <dd dangerouslySetInnerHTML={{__html: d.engineeringMeans}} />
                </div>
              )}
              {d.verificationMethods && (
                <div>
                  <dt>Primary verification methods &amp; metrics</dt>
                  <dd dangerouslySetInnerHTML={{__html: d.verificationMethods}} />
                </div>
              )}
            </dl>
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

        {d.archetypes && (
          <>
            <h2 className={styles.h2}>Proportionality across system archetypes</h2>
            <p className={styles.source}>
              Indicative assurance priority across the three contrasting paradigms in{' '}
              <Link to="/framework#validation">Section 8.5</Link>.
            </p>
            <div className={styles.archetypeGrid}>
              {ARCHETYPE_META.map(({key, label}) => {
                const info = d.archetypes[key];
                if (!info) return null;
                return (
                  <div key={key} className={styles.archetypeCard}>
                    <div className={styles.archetypeHead}>
                      <span className={styles.archetypeName}>{label}</span>
                      <span className={`${styles.tierBadge} ${TIER_CLASS[info.tier] || ''}`}>{info.tier}</span>
                    </div>
                    {info.note && <p className={styles.archetypeNote}>{info.note}</p>}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {d.tradeoffs?.length > 0 && (
          <>
            <h2 className={styles.h2}>Structural trade-offs</h2>
            <p className={styles.source}>
              Recurring engineering tensions involving {p.name.toLowerCase()} (
              <Link to="/framework#dynamics">Section 7.2</Link>).
            </p>
            <ul className={styles.tradeoffList}>
              {d.tradeoffs.map((t) => (
                <li key={t.title} className={styles.tradeoffItem}>
                  <div className={styles.tradeoffTitle}>{t.title}</div>
                  <p dangerouslySetInnerHTML={{__html: t.nature}} />
                  <p>
                    <strong>Engineering implications:</strong>{' '}
                    <span dangerouslySetInnerHTML={{__html: t.implications}} />
                  </p>
                </li>
              ))}
            </ul>
          </>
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
