import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import {useBaseUrlUtils} from '@docusaurus/useBaseUrl';
import styles from './FrameworkDiagrams.module.css';

const DIM_COLORS = {
  Technical: 'var(--ta-dim-technical)',
  'Socio-technical': 'var(--ta-dim-socio)',
  Social: 'var(--ta-dim-social)',
};

const TECH_PROPS = [
  {slug: 'correctness', name: 'Correctness', precond: true},
  {slug: 'efficiency', name: 'Efficiency', precond: true},
  {slug: 'observability', name: 'Observability', precond: true},
  {slug: 'containment', name: 'Containment'},
  {slug: 'integrity', name: 'Integrity'},
  {slug: 'privacy', name: 'Privacy'},
  {slug: 'provenance', name: 'Provenance'},
  {slug: 'resilience', name: 'Resilience'},
  {slug: 'reversibility', name: 'Reversibility'},
  {slug: 'robustness', name: 'Robustness'},
  {slug: 'safety', name: 'Safety'},
  {slug: 'security', name: 'Security'},
];

const SOCIO_PROPS = [
  {slug: 'communication', name: 'Communication'},
  {slug: 'explainability', name: 'Explainability'},
  {slug: 'interpretability', name: 'Interpretability'},
  {slug: 'reliance', name: 'Reliance'},
  {slug: 'supervision', name: 'Supervision'},
];

const SOCIAL_PROPS = [
  {slug: 'accessibility', name: 'Accessibility'},
  {slug: 'accountability', name: 'Accountability'},
  {slug: 'autonomy', name: 'Autonomy'},
  {slug: 'beneficence', name: 'Beneficence'},
  {slug: 'contestability', name: 'Contestability'},
  {slug: 'fairness', name: 'Fairness'},
];

/**
 * Figure 1: Three-dimensional taxonomy architecture, verifiability allocation
 * criterion, operational preconditions, and the algorithmic delegation boundary.
 */
export function ArchitectureBoundaryDiagram() {
  return (
    <figure className={styles.figure} aria-label="Architecture of the 23-property taxonomy and algorithmic delegation boundary">
      <div className={styles.outerZone}>
        <div className={styles.zoneHeader}>
          <span className={styles.zoneTitle}>Outside Scope — General-Purpose IT &amp; Software Engineering</span>
          <span className={styles.zoneSub}>Operational prerequisites &amp; organizational means</span>
        </div>
        <p className={styles.outsideList}>
          OS patching · office network firewalls · non-algorithmic web UX/ADA · developer maintainability &amp; portability ·
          corporate management processes (ISO/IEC 42001) · raw mechanisms (logs, unit tests, dashboards)
        </p>

        {/* Social dimension */}
        <div className={styles.layer} style={{'--dim-color': DIM_COLORS.Social}}>
          <div className={styles.layerLabel}>
            <span className={styles.layerName}>Social Dimension (6 properties)</span>
            <span className={styles.layerCriterion}>Verifiability: rights, legal norms &amp; collective values (affected people, groups, auditors, society)</span>
          </div>
          <div className={styles.chipRow}>
            {SOCIAL_PROPS.map((p) => (
              <Link key={p.slug} to={`/properties/${p.slug}`} className={styles.chip}>
                {p.name}
              </Link>
            ))}
          </div>

          {/* Socio-technical dimension */}
          <div className={`${styles.layer} ${styles.layerInner}`} style={{'--dim-color': DIM_COLORS['Socio-technical']}}>
            <div className={styles.layerLabel}>
              <span className={styles.layerName}>Socio-technical Dimension (5 properties)</span>
              <span className={styles.layerCriterion}>Verifiability: human comprehension, calibrated reliance &amp; timely control (operators, experts, users)</span>
            </div>
            <div className={styles.chipRow}>
              {SOCIO_PROPS.map((p) => (
                <Link key={p.slug} to={`/properties/${p.slug}`} className={styles.chip}>
                  {p.name}
                </Link>
              ))}
            </div>

            {/* Technical dimension */}
            <div className={`${styles.layer} ${styles.layerInner}`} style={{'--dim-color': DIM_COLORS.Technical}}>
              <div className={styles.layerLabel}>
                <span className={styles.layerName}>Technical Dimension (12 properties) — Algorithmic Delegation Boundary</span>
                <span className={styles.layerCriterion}>Verifiability: directly on the system artifact (proofs, tests, bounds, telemetry, fault injection)</span>
              </div>
              <div className={styles.chipRow}>
                {TECH_PROPS.map((p) => (
                  <Link
                    key={p.slug}
                    to={`/properties/${p.slug}`}
                    className={`${styles.chip} ${p.precond ? styles.chipPrecond : ''}`}>
                    {p.precond ? '★ ' : ''}
                    {p.name}
                  </Link>
                ))}
              </div>

              <div className={styles.loopBox} role="presentation">
                <span className={styles.loopNode}>Data &amp; Sensor Pipelines</span>
                <span className={styles.loopArrow}>→</span>
                <span className={styles.loopNode}>Algorithmic Core (Rules / Model / Optimizer / Agent)</span>
                <span className={styles.loopArrow}>→</span>
                <span className={styles.loopNode}>Decisions, Actions &amp; Runtime Monitors</span>
              </div>
              <div className={styles.precondLegend}>
                <strong>★ Operational preconditions:</strong> <em>Correctness</em>, <em>Efficiency</em>, and <em>Observability</em> sustain downstream guarantees in production. Every property chip links to its full specification page.
              </div>
            </div>
          </div>
        </div>
      </div>

      <figcaption className={styles.caption}>
        <strong>Figure 1.</strong> Layered architecture of the 23-property taxonomy and the <em>algorithmic delegation boundary</em> (Sections 1.1 and 3.2). Each property is assigned to exactly one layer according to the evidence required to verify it, cleanly separating the governed algorithmic delegation loop from general-purpose IT infrastructure and organizational processes.
      </figcaption>
    </figure>
  );
}

const TREES = [
  {
    root: '1. Why did an algorithmic output fail?',
    branches: [
      {cond: 'Wrong on valid nominal input, unreproducible, or miscalibrated', name: 'Correctness', slug: 'correctness', dim: 'Technical'},
      {cond: 'Degrades under non-adversarial noise, edge cases, or shift', name: 'Robustness', slug: 'robustness', dim: 'Technical'},
      {cond: 'Corrupted, truncated, or desynchronized pipeline/artifact state', name: 'Integrity', slug: 'integrity', dim: 'Technical'},
      {cond: 'Internal sensor, component, or upstream dependency failed', name: 'Resilience', slug: 'resilience', dim: 'Technical'},
      {cond: 'Deliberate adversary manipulated or exploited the loop', name: 'Security', slug: 'security', dim: 'Technical'},
    ],
  },
  {
    root: '2. How is operational harm managed?',
    branches: [
      {cond: 'Keep execution inside hazard envelopes (prevent acute direct harm)', name: 'Safety', slug: 'safety', dim: 'Technical'},
      {cond: 'Bound spatial, rate, or permission blast radius during a fault', name: 'Containment', slug: 'containment', dim: 'Technical'},
      {cond: 'Sustain essential decision continuity & recover via fallback', name: 'Resilience', slug: 'resilience', dim: 'Technical'},
      {cond: 'Undo committed actions, state updates, or training influence', name: 'Reversibility', slug: 'reversibility', dim: 'Technical'},
      {cond: 'Enable qualified human operators to override or halt in time', name: 'Supervision', slug: 'supervision', dim: 'Socio-technical'},
    ],
  },
  {
    root: '3. Who needs visibility, and into what?',
    branches: [
      {cond: 'Static origin, transformation lineage & declared usage terms', name: 'Provenance', slug: 'provenance', dim: 'Technical'},
      {cond: 'External runtime reconstruction of live internal state', name: 'Observability', slug: 'observability', dim: 'Technical'},
      {cond: 'Direct global legibility of logic for experts (no proxy)', name: 'Interpretability', slug: 'interpretability', dim: 'Socio-technical'},
      {cond: 'Faithful, audience-tailored reasons for one specific output', name: 'Explainability', slug: 'explainability', dim: 'Socio-technical'},
      {cond: 'System-level disclosure of identity, scope & error limits', name: 'Communication', slug: 'communication', dim: 'Socio-technical'},
      {cond: 'Institutional answerability & independent third-party audit', name: 'Accountability', slug: 'accountability', dim: 'Social'},
    ],
  },
];

/**
 * Figure 2: Diagnostic decision trees for the three literature-grounded
 * orthogonal partitions (failure source, harm management, and visibility).
 */
export function DisambiguationTreeDiagram() {
  return (
    <figure className={styles.figure} aria-label="Diagnostic decision trees separating commonly conflated property clusters">
      <div className={styles.treeGrid}>
        {TREES.map((tree) => (
          <div key={tree.root} className={styles.treeCard}>
            <div className={styles.treeRoot}>{tree.root}</div>
            <ul className={styles.branchList}>
              {tree.branches.map((b) => (
                <li key={`${tree.root}-${b.slug}`} className={styles.branchItem}>
                  <span className={styles.branchCond}>{b.cond}</span>
                  <Link
                    to={`/properties/${b.slug}`}
                    className={styles.branchLeaf}
                    style={{'--dim-color': DIM_COLORS[b.dim]}}>
                    → {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <figcaption className={styles.caption}>
        <strong>Figure 2.</strong> Diagnostic decision trees for the three literature-grounded orthogonal partitions (Section 3.4). Each branch isolates a single governing guarantee—preventing conflation across failure sources, harm-control timescales, and visibility scopes.
      </figcaption>
    </figure>
  );
}

// Nodes positioned across 3 dimensional columns (viewBox 0 0 880 540)
const NODE_W = 148;
const NODE_H = 32;
const GRAPH_NODES = {
  // Technical column (x = 24)
  correctness: {x: 24, y: 48, label: 'Correctness', dim: 'Technical'},
  robustness: {x: 24, y: 94, label: 'Robustness', dim: 'Technical'},
  efficiency: {x: 24, y: 140, label: 'Efficiency', dim: 'Technical'},
  security: {x: 24, y: 186, label: 'Security', dim: 'Technical'},
  privacy: {x: 24, y: 232, label: 'Privacy', dim: 'Technical'},
  observability: {x: 24, y: 278, label: 'Observability', dim: 'Technical'},
  provenance: {x: 24, y: 324, label: 'Provenance', dim: 'Technical'},
  safety: {x: 24, y: 370, label: 'Safety', dim: 'Technical'},
  containment: {x: 24, y: 416, label: 'Containment', dim: 'Technical'},
  resilience: {x: 24, y: 462, label: 'Resilience', dim: 'Technical'},
  reversibility: {x: 24, y: 508, label: 'Reversibility', dim: 'Technical'},
  // Socio-technical column (x = 366)
  communication: {x: 366, y: 94, label: 'Communication', dim: 'Socio-technical'},
  interpretability: {x: 366, y: 174, label: 'Interpretability', dim: 'Socio-technical'},
  explainability: {x: 366, y: 254, label: 'Explainability', dim: 'Socio-technical'},
  supervision: {x: 366, y: 364, label: 'Supervision', dim: 'Socio-technical'},
  // Social column (x = 708)
  fairness: {x: 708, y: 112, label: 'Fairness', dim: 'Social'},
  accountability: {x: 708, y: 218, label: 'Accountability', dim: 'Social'},
  contestability: {x: 708, y: 324, label: 'Contestability', dim: 'Social'},
  accessibility: {x: 708, y: 430, label: 'Accessibility', dim: 'Social'},
};

// Directed enabling pathways (§7.1) and structural trade-off edges (§7.2)
const GRAPH_EDGES = [
  // Enabling pathways (type: 'enable')
  {from: 'observability', to: 'supervision', type: 'enable', title: 'Observability enables timely human supervision'},
  {from: 'provenance', to: 'accountability', type: 'enable', title: 'Provenance supplies lineage evidence for accountability'},
  {from: 'supervision', to: 'accountability', type: 'enable', title: 'Supervision records support institutional accountability'},
  {from: 'containment', to: 'supervision', type: 'enable', title: 'Containment buys time for human supervision'},
  {from: 'resilience', to: 'supervision', type: 'enable', title: 'Resilience keeps controls alive for supervision'},
  {from: 'containment', to: 'reversibility', type: 'enable', side: 'left', title: 'Containment bounds state to keep reversibility feasible'},
  {from: 'correctness', to: 'robustness', type: 'enable', side: 'left', title: 'Correctness defines the nominal baseline for robustness'},
  {from: 'correctness', to: 'communication', type: 'enable', title: 'Nominal validation underpins error-rate communication'},
  {from: 'correctness', to: 'contestability', type: 'enable', curve: -45, title: 'Specification correctness anchors dispute adjudication'},
  {from: 'accessibility', to: 'explainability', type: 'enable', title: 'Accessibility ensures explanations are perceivable'},
  {from: 'accessibility', to: 'contestability', type: 'enable', side: 'right', title: 'Accessibility enables affected people to contest decisions'},
  {from: 'accessibility', to: 'fairness', type: 'enable', side: 'right', title: 'Accessibility prevents exclusion across diverse abilities'},
  // Structural trade-offs (type: 'tradeoff')
  {from: 'privacy', to: 'accountability', type: 'tradeoff', title: 'Privacy vs. Accountability & audit trail granularity'},
  {from: 'privacy', to: 'observability', type: 'tradeoff', side: 'left', title: 'Privacy vs. high-cardinality Observability'},
  {from: 'privacy', to: 'fairness', type: 'tradeoff', curve: -25, title: 'Privacy (data minimization) vs. Fairness (demographic auditing)'},
  {from: 'efficiency', to: 'security', type: 'tradeoff', side: 'left', title: 'Efficiency vs. adversarial Security & verification overhead'},
  {from: 'efficiency', to: 'robustness', type: 'tradeoff', side: 'left', title: 'Efficiency vs. Robustness & ensemble/shift defenses'},
  {from: 'security', to: 'explainability', type: 'tradeoff', title: 'Security (anti-extraction) vs. rich Explainability'},
  {from: 'security', to: 'interpretability', type: 'tradeoff', title: 'Security (anti-gaming) vs. full Interpretability'},
  {from: 'safety', to: 'supervision', type: 'tradeoff', title: 'Real-time Safety deadlines vs. human-in-the-loop Supervision'},
  {from: 'correctness', to: 'fairness', type: 'tradeoff', curve: -32, title: 'Calibration (Correctness) vs. group error parity (Fairness)'},
];

function edgePath(e) {
  const a = GRAPH_NODES[e.from];
  const b = GRAPH_NODES[e.to];
  const ay = a.y + NODE_H / 2;
  const by = b.y + NODE_H / 2;

  if (e.side === 'left') {
    const x = a.x;
    const bulge = x - 20 - Math.min(24, Math.abs(by - ay) * 0.12);
    return `M ${x} ${ay} C ${bulge} ${ay}, ${bulge} ${by}, ${x} ${by}`;
  }
  if (e.side === 'right') {
    const x = a.x + NODE_W;
    const bulge = x + 22 + Math.min(26, Math.abs(by - ay) * 0.12);
    return `M ${x} ${ay} C ${bulge} ${ay}, ${bulge} ${by}, ${x} ${by}`;
  }

  const leftToRight = a.x < b.x;
  const x1 = leftToRight ? a.x + NODE_W : a.x;
  const x2 = leftToRight ? b.x : b.x + NODE_W;
  const mx = (x1 + x2) / 2;
  const cy = (ay + by) / 2 + (e.curve || 0);
  if (e.curve) {
    return `M ${x1} ${ay} Q ${mx} ${cy}, ${x2} ${by}`;
  }
  return `M ${x1} ${ay} C ${mx} ${ay}, ${mx} ${by}, ${x2} ${by}`;
}

/**
 * Figure 3: Directed interaction graph synthesizing cross-dimensional enabling
 * pathways (§7.1) and structural trade-offs (§7.2).
 */
export function SystemDynamicsDiagram() {
  const [filter, setFilter] = useState('all');
  const {withBaseUrl} = useBaseUrlUtils();
  const visibleEdges = GRAPH_EDGES.filter((e) => filter === 'all' || e.type === filter);

  return (
    <figure className={styles.figure} aria-label="Directed interaction graph of enabling pathways and structural trade-offs">
      <div className={styles.controls}>
        <div className={styles.filterGroup} role="group" aria-label="Filter relationship types">
          {[
            {id: 'all', label: 'All interactions (21)'},
            {id: 'enable', label: 'Enabling pathways (12)'},
            {id: 'tradeoff', label: 'Structural trade-offs (9)'},
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`${styles.filterBtn} ${filter === btn.id ? styles.filterBtnActive : ''}`}>
              {btn.label}
            </button>
          ))}
        </div>
        <div className={styles.legendRow}>
          <span className={styles.legendItem}>
            <svg width="26" height="10" aria-hidden="true">
              <line x1="0" y1="5" x2="24" y2="5" className={styles.edgeEnable} />
            </svg>
            Enabling dependency (→)
          </span>
          <span className={styles.legendItem}>
            <svg width="26" height="10" aria-hidden="true">
              <line x1="0" y1="5" x2="24" y2="5" className={styles.edgeTradeoff} />
            </svg>
            Structural trade-off (↔)
          </span>
        </div>
      </div>

      <div className={styles.svgWrap}>
        <svg className={styles.graphSvg} viewBox="0 0 880 556" role="img" aria-label="Cross-dimensional system dynamics graph">
          <defs>
            <marker id="arrow-enable" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d9488" />
            </marker>
            <marker id="arrow-tradeoff" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626" />
            </marker>
          </defs>

          {/* Column Headers */}
          <text x={24 + NODE_W / 2} y="24" textAnchor="middle" className={styles.colHeader} fill={DIM_COLORS.Technical}>
            Technical Dimension
          </text>
          <text x={366 + NODE_W / 2} y="24" textAnchor="middle" className={styles.colHeader} fill={DIM_COLORS['Socio-technical']}>
            Socio-technical
          </text>
          <text x={708 + NODE_W / 2} y="24" textAnchor="middle" className={styles.colHeader} fill={DIM_COLORS.Social}>
            Social Dimension
          </text>

          {/* Edges */}
          {visibleEdges.map((e, idx) => (
            <path
              key={`${e.from}-${e.to}-${idx}`}
              d={edgePath(e)}
              className={e.type === 'enable' ? styles.edgeEnable : styles.edgeTradeoff}
              markerEnd={e.type === 'enable' ? 'url(#arrow-enable)' : 'url(#arrow-tradeoff)'}
              markerStart={e.type === 'tradeoff' ? 'url(#arrow-tradeoff)' : undefined}>
              <title>{e.title}</title>
            </path>
          ))}

          {/* Nodes */}
          {Object.entries(GRAPH_NODES).map(([slug, n]) => (
            <a key={slug} href={withBaseUrl(`/properties/${slug}`)} className={styles.nodeLink}>
              <title>{`${n.label} (${n.dim} dimension)`}</title>
              <rect
                x={n.x}
                y={n.y}
                width={NODE_W}
                height={NODE_H}
                className={styles.nodeRect}
                stroke={DIM_COLORS[n.dim]}
              />
              <text
                x={n.x + NODE_W / 2}
                y={n.y + NODE_H / 2 + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                className={styles.nodeText}>
                {n.label}
              </text>
            </a>
          ))}
        </svg>
      </div>

      <figcaption className={styles.caption}>
        <strong>Figure 3.</strong> Directed cross-dimensional system dynamics graph summarizing the enabling pathways (solid teal arrows, Section 7.1) and recurring structural trade-offs (dashed red bidirectional edges, Section 7.2) across participating properties. Hover any edge for its rationale or click any property node to open its full specification.
      </figcaption>
    </figure>
  );
}
