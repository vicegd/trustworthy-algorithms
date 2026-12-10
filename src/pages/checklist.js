import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import details from '@site/src/data/property-details.json';
import {DIMENSIONS, propertiesOf} from '@site/src/components/siteData';
import pages from '@site/src/components/Pages.module.css';
import styles from './checklist.module.css';

const ANSWERS = ['Yes', 'Partly', 'No', 'N/A'];
const COLORS = {Technical: 'var(--ta-dim-technical)', 'Socio-technical': 'var(--ta-dim-socio)', Social: 'var(--ta-dim-social)'};

const ARCHETYPES = [
  {id: 'custom', label: 'Custom / All properties (no preset)'},
  {id: 'cyberPhysical', label: 'Archetype 1 — Cyber-physical control & optimization'},
  {id: 'predictiveMl', label: 'Archetype 2 — High-stakes predictive ML decision support'},
  {id: 'generativeAgent', label: 'Archetype 3 — Autonomous tool-using generative agent'},
];

const TIER_CLASS = {
  Critical: styles.tierCritical,
  Supporting: styles.tierSupporting,
  'N/A': styles.tierNA,
};

/**
 * Self-assessment checklist: the question of each property, generated from
 * src/data/properties.json and enriched with Section 7.3 verification guidance
 * and Section 8.5 archetype proportionality from src/data/property-details.json.
 * Answers and notes live only in the page (nothing is stored or sent).
 */
export default function Checklist() {
  const [system, setSystem] = useState('');
  const [assessor, setAssessor] = useState('');
  const [date, setDate] = useState('');
  const [archetype, setArchetype] = useState('custom');
  const [answers, setAnswers] = useState({});
  const [notes, setNotes] = useState({});

  const all = DIMENSIONS.flatMap((d) => propertiesOf(d.name));
  const counts = Object.fromEntries(ANSWERS.map((a) => [a, all.filter((p) => answers[p.slug] === a).length]));
  const answered = ANSWERS.reduce((n, a) => n + counts[a], 0);

  const selectedArchetype = ARCHETYPES.find((a) => a.id === archetype);
  const naSlugs =
    archetype === 'custom'
      ? []
      : all.filter((p) => details[p.slug]?.archetypes?.[archetype]?.tier === 'N/A').map((p) => p.slug);

  function applyArchetypeNA() {
    if (!naSlugs.length) return;
    const next = {...answers};
    for (const slug of naSlugs) {
      if (!next[slug]) next[slug] = 'N/A';
    }
    setAnswers(next);
  }

  function clearAll() {
    setSystem('');
    setAssessor('');
    setDate('');
    setArchetype('custom');
    setAnswers({});
    setNotes({});
  }

  function downloadMarkdown() {
    const lines = [
      '# Trustworthy Algorithms — Self-assessment',
      '',
      `- **System assessed:** ${system || '—'}`,
      `- **Assessed by:** ${assessor || '—'}`,
      `- **Date:** ${date || new Date().toISOString().slice(0, 10)}`,
      ...(archetype !== 'custom' ? [`- **Reference archetype:** ${selectedArchetype.label}`] : []),
      `- **Progress:** ${answered} of ${all.length} answered` +
        (answered > 0 ? ` (${ANSWERS.filter((a) => counts[a]).map((a) => `${a}: ${counts[a]}`).join(', ')})` : ''),
      '',
    ];
    for (const d of DIMENSIONS) {
      lines.push(`## ${d.name} dimension`, '');
      for (const p of propertiesOf(d.name)) {
        const ans = answers[p.slug] || 'Unanswered';
        const tier = archetype !== 'custom' ? details[p.slug]?.archetypes?.[archetype]?.tier : null;
        const tierTag = tier ? ` · Priority: ${tier}` : '';
        const note = (notes[p.slug] || '').trim();
        lines.push(`- **${p.name}** (${ans}${tierTag}): ${p.question}`);
        if (note) lines.push(`  - *Evidence / notes:* ${note.replace(/\n+/g, ' ')}`);
      }
      lines.push('');
    }
    lines.push('---', 'Based on *What makes algorithms trustworthy?* (https://trustworthy-algorithms.com/framework).', '');
    const blob = new Blob([lines.join('\n')], {type: 'text/markdown;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (system || 'assessment').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'assessment';
    a.href = url;
    a.download = `trustworthy-algorithms-${slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Layout
      title="Self-assessment checklist"
      description="Assess an algorithmic system against the 23 properties of trustworthy algorithms, with archetype proportionality presets and verification evidence guidance.">
      <main className={pages.narrow}>
        <p className={pages.eyebrow}>The framework</p>
        <h1 className={pages.title}>Self-assessment checklist</h1>
        <p className={pages.lead}>
          One question for each of the 23 properties of <Link to="/framework">What makes algorithms trustworthy?</Link>{' '}
          Optionally pick a reference archetype from Section 8.5 to highlight binding priorities, inspect the suggested
          verification methods from Section 7.3, add your evidence notes, and print, save as PDF, or export Markdown.
          Your answers stay in this page: nothing is stored or sent.
        </p>

        <div className={styles.fields}>
          <label>
            System assessed
            <input type="text" value={system} onChange={(e) => setSystem(e.target.value)} />
          </label>
          <label>
            Assessed by
            <input type="text" value={assessor} onChange={(e) => setAssessor(e.target.value)} />
          </label>
          <label>
            Date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
        </div>

        <div className={styles.scoringGuide} aria-label="How to score each property">
          <p>
            <strong>How to answer (including multi-clause questions):</strong> Several questions combine two or three
            tightly linked clauses (for instance, <em>Correctness</em> asks about specification conformance and
            reproducibility). Score each item conservatively:
          </p>
          <ul>
            <li>
              <strong>Yes:</strong> Every clause of the question is substantiated by verifiable evidence (tests, proofs,
              audits, or documented operational controls).
            </li>
            <li>
              <strong>Partly:</strong> Only some clauses are met, controls are partial or informal, or verification has
              not yet been repeated in production—record what is missing in the notes box.
            </li>
            <li>
              <strong>No:</strong> The guarantee is not addressed or has known unmitigated gaps.
            </li>
            <li>
              <strong>N/A:</strong> The property is genuinely not triggered by the system&apos;s algorithmic delegation
              loop (e.g., personal privacy in non-personal physical telemetry); briefly justify the exclusion in the
              notes box.
            </li>
          </ul>
        </div>

        <div className={styles.archetypeBar}>
          <label className={styles.archetypeSelectWrap}>
            <span>System archetype preset:</span>
            <select
              className={styles.archetypeSelect}
              value={archetype}
              onChange={(e) => setArchetype(e.target.value)}>
              {ARCHETYPES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>
          {naSlugs.length > 0 && (
            <button type="button" className="button button--secondary button--sm" onClick={applyArchetypeNA}>
              Pre-mark {naSlugs.length} N/A items
            </button>
          )}
        </div>

        <div className={styles.toolbar}>
          <span className={styles.summary} aria-live="polite">
            {answered} of {all.length} answered
            {answered > 0 && ` · ${ANSWERS.filter((a) => counts[a]).map((a) => `${a}: ${counts[a]}`).join(' · ')}`}
          </span>
          <span className={styles.actions}>
            <button type="button" className="button button--secondary button--sm" onClick={clearAll}>
              Clear answers
            </button>
            <button type="button" className="button button--secondary button--sm" onClick={downloadMarkdown}>
              Download Markdown
            </button>
            <button type="button" className="button button--primary button--sm" onClick={() => window.print()}>
              Print or save as PDF
            </button>
          </span>
        </div>

        {(() => {
          let offset = 1;
          return DIMENSIONS.map((d) => {
            const dimProps = propertiesOf(d.name);
            const startNum = offset;
            offset += dimProps.length;
            return (
              <section key={d.name} className={styles.dimension} style={{'--dim-color': COLORS[d.name]}}>
                <h2 className={styles.dimTitle}>
                  {d.name} dimension ({startNum}–{startNum + dimProps.length - 1})
                </h2>
                <p className={styles.dimText}>{d.text}</p>
                <ol className={styles.items} start={startNum}>
                  {dimProps.map((p) => {
                    const det = details[p.slug] || {};
                    const archInfo = archetype !== 'custom' ? det.archetypes?.[archetype] : null;
                    return (
                      <li key={p.slug} className={styles.item}>
                        <fieldset className={styles.fieldset}>
                          <legend className={styles.question}>
                            {archInfo && (
                              <span className={`${styles.tierPill} ${TIER_CLASS[archInfo.tier] || ''}`}>
                                {archInfo.tier}
                              </span>
                            )}
                            <Link className={styles.prop} to={`/properties/${p.slug}`}>
                              {p.name}
                            </Link>
                            {p.question}
                          </legend>
                          {archInfo?.note && (
                            <p className={styles.archetypeHint}>
                              <strong>Archetype focus:</strong> {archInfo.note}
                            </p>
                          )}
                          <div className={styles.options}>
                            {ANSWERS.map((a) => (
                              <label key={a} className={styles.option}>
                                <input
                                  type="radio"
                                  name={p.slug}
                                  value={a}
                                  checked={answers[p.slug] === a}
                                  onChange={() => setAnswers({...answers, [p.slug]: a})}
                                />
                                {a}
                              </label>
                            ))}
                          </div>
                          {(det.verificationMethods || det.engineeringMeans) && (
                            <details className={styles.evidenceDetails}>
                              <summary>
                                Verification methods &amp; engineering means
                                {det.assuranceMaturity ? ` (maturity: ${det.assuranceMaturity})` : ''}
                              </summary>
                              <div className={styles.evidenceBody}>
                                {det.engineeringMeans && (
                                  <p>
                                    <strong>Engineering means:</strong>{' '}
                                    <span dangerouslySetInnerHTML={{__html: det.engineeringMeans}} />
                                  </p>
                                )}
                                {det.verificationMethods && (
                                  <p>
                                    <strong>Verification &amp; metrics:</strong>{' '}
                                    <span dangerouslySetInnerHTML={{__html: det.verificationMethods}} />
                                  </p>
                                )}
                              </div>
                            </details>
                          )}
                          <label className={styles.notesLabel}>
                            Evidence, justification, or gaps
                            <textarea
                              className={styles.notes}
                              rows={2}
                              placeholder="Cite tests, audits, safeguards, or why this item is Partly / N/A"
                              value={notes[p.slug] || ''}
                              onChange={(e) => setNotes({...notes, [p.slug]: e.target.value})}
                            />
                          </label>
                        </fieldset>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          });
        })()}

        <p className={styles.footnote}>
          The questions come from Appendix A of the framework article, verification guidance from Section 7.3, and
          archetype priorities from Section 8.5; open any property to read its full specification. The checklist helps
          to structure a review, but it does not certify that a system is trustworthy. If you use it in your work,
          please <Link to="/framework#how-to-cite">cite the article</Link>.
        </p>
      </main>
    </Layout>
  );
}
