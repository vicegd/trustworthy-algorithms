import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {DIMENSIONS, propertiesOf} from '@site/src/components/siteData';
import pages from '@site/src/components/Pages.module.css';
import styles from './checklist.module.css';

const ANSWERS = ['Yes', 'Partly', 'No', 'N/A'];
const COLORS = {Technical: 'var(--ta-dim-technical)', 'Socio-technical': 'var(--ta-dim-socio)', Social: 'var(--ta-dim-social)'};

/**
 * Self-assessment checklist: the question of each property, generated from
 * src/data/properties.json. Answers and notes live only in the page (nothing is
 * stored or sent); the person prints the page, saves it as PDF, or downloads a
 * Markdown report to keep it.
 */
export default function Checklist() {
  const [system, setSystem] = useState('');
  const [assessor, setAssessor] = useState('');
  const [date, setDate] = useState('');
  const [answers, setAnswers] = useState({});
  const [notes, setNotes] = useState({});

  const all = DIMENSIONS.flatMap((d) => propertiesOf(d.name));
  const counts = Object.fromEntries(ANSWERS.map((a) => [a, all.filter((p) => answers[p.slug] === a).length]));
  const answered = ANSWERS.reduce((n, a) => n + counts[a], 0);

  function clearAll() {
    setSystem('');
    setAssessor('');
    setDate('');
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
      `- **Progress:** ${answered} of ${all.length} answered` +
        (answered > 0 ? ` (${ANSWERS.filter((a) => counts[a]).map((a) => `${a}: ${counts[a]}`).join(', ')})` : ''),
      '',
    ];
    for (const d of DIMENSIONS) {
      lines.push(`## ${d.name} dimension`, '');
      for (const p of propertiesOf(d.name)) {
        const ans = answers[p.slug] || 'Unanswered';
        const note = (notes[p.slug] || '').trim();
        lines.push(`- **${p.name}** (${ans}): ${p.question}`);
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
      description="Assess an algorithmic system against the 23 properties of trustworthy algorithms, one question per property. Print it, save as PDF, or export Markdown.">
      <main className={pages.narrow}>
        <p className={pages.eyebrow}>The framework</p>
        <h1 className={pages.title}>Self-assessment checklist</h1>
        <p className={pages.lead}>
          One question for each of the 23 properties of <Link to="/framework">What makes algorithms trustworthy?</Link>{' '}
          Answer them for a specific system, add notes with the evidence, and print the page, save it as PDF, or
          download a Markdown summary. Your answers stay in this page: nothing is stored or sent.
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

        {DIMENSIONS.map((d) => (
          <section key={d.name} className={styles.dimension} style={{'--dim-color': COLORS[d.name]}}>
            <h2 className={styles.dimTitle}>{d.name} dimension</h2>
            <p className={styles.dimText}>{d.text}</p>
            <ol className={styles.items}>
              {propertiesOf(d.name).map((p) => (
                <li key={p.slug} className={styles.item}>
                  <fieldset className={styles.fieldset}>
                    <legend className={styles.question}>
                      <Link className={styles.prop} to={`/properties/${p.slug}`}>
                        {p.name}
                      </Link>
                      {p.question}
                    </legend>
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
                    <textarea
                      className={styles.notes}
                      rows={2}
                      placeholder="Evidence and notes"
                      aria-label={`Notes on ${p.name}`}
                      value={notes[p.slug] || ''}
                      onChange={(e) => setNotes({...notes, [p.slug]: e.target.value})}
                    />
                  </fieldset>
                </li>
              ))}
            </ol>
          </section>
        ))}

        <p className={styles.footnote}>
          The questions come from Appendix A of the framework article; open a property to read its full definition. The checklist
          helps to structure a review, but it does not certify that a system is trustworthy. If you use it in your work, please{' '}
          <Link to="/framework#how-to-cite">cite the article</Link>.
        </p>
      </main>
    </Layout>
  );
}
