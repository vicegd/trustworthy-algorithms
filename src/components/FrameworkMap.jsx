import React from 'react';
import useBaseUrl, {useBaseUrlUtils} from '@docusaurus/useBaseUrl';
import {DIMENSIONS, propertiesOf, postsWith} from './siteData';
import styles from './FrameworkMap.module.css';

const COLORS = {Technical: 'var(--ta-dim-technical)', 'Socio-technical': 'var(--ta-dim-socio)', Social: 'var(--ta-dim-social)'};

const W = 800;
const H = 800;
const CX = W / 2;
const CY = H / 2;
const R_DOT = 225; // circle of the properties
const R_LABEL = 240; // where the names start
const R_ARC = 185; // band of each dimension
const GAP = 1; // empty slots between two dimensions

const point = (r, a) => [CX + r * Math.cos(a), CY + r * Math.sin(a)];

function arc(r, a0, a1) {
  const [x0, y0] = point(r, a0);
  const [x1, y1] = point(r, a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}

/**
 * The framework at a glance: the 23 properties around a circle, grouped by
 * dimension. Each name links to the page of the property; a filled dot means
 * that at least one research summary illustrates it.
 */
export default function FrameworkMap() {
  const {withBaseUrl} = useBaseUrlUtils();
  const frameworkUrl = useBaseUrl('/framework');
  const groups = DIMENSIONS.map((d) => ({...d, props: propertiesOf(d.name)}));
  const total = groups.reduce((n, g) => n + g.props.length, 0);
  const slot = (2 * Math.PI) / (total + GAP * groups.length);

  let i = 0;
  const layout = groups.map((g) => {
    const first = i;
    const items = g.props.map((p) => {
      const a = -Math.PI / 2 + slot * (i + 0.5);
      i += 1;
      return {...p, a, articles: postsWith(p.slug).length};
    });
    const a0 = -Math.PI / 2 + slot * first + slot * 0.15;
    const a1 = -Math.PI / 2 + slot * i - slot * 0.15;
    i += GAP;
    return {...g, items, a0, a1};
  });

  return (
    <figure className={styles.figure}>
      <svg
        className={styles.svg}
        viewBox={`0 0 ${W} ${H}`}
        role="group"
        aria-label={`Map of the framework: ${total} properties in ${groups.length} dimensions`}>
        {layout.map((g) => {
          const mid = (g.a0 + g.a1) / 2;
          const [lx, ly] = point(R_ARC - 65, mid);
          return (
            <g key={g.slug} style={{'--dim-color': COLORS[g.name]}}>
              <path className={styles.band} d={arc(R_ARC, g.a0, g.a1)} />
              <a href={withBaseUrl(g.anchor)}>
                <text className={styles.dimLabel} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle">
                  {g.name}
                </text>
                <text className={styles.dimCount} x={lx} y={ly + 18} textAnchor="middle" dominantBaseline="middle">
                  {g.items.length} properties
                </text>
              </a>
              {g.items.map((p) => {
                const [x, y] = point(R_DOT, p.a);
                const [tx, ty] = point(R_LABEL, p.a);
                const [bx, by] = point(R_ARC, p.a);
                // Names run along their spoke; on the left half they are turned round to stay readable.
                const right = Math.cos(p.a) >= 0;
                const deg = (p.a * 180) / Math.PI + (right ? 0 : 180);
                const label = `${p.name}: ${p.question}${p.articles ? ` (${p.articles === 1 ? '1 article' : `${p.articles} articles`})` : ''}`;
                return (
                  <a key={p.slug} className={styles.prop} href={withBaseUrl(`/properties/${p.slug}`)} aria-label={label}>
                    <title>{label}</title>
                    <line className={styles.spoke} x1={bx} y1={by} x2={x} y2={y} />
                    <circle className={p.articles ? styles.dotFilled : styles.dot} cx={x} cy={y} r={7} />
                    <text
                      className={styles.propLabel}
                      x={tx}
                      y={ty}
                      transform={`rotate(${deg.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})`}
                      textAnchor={right ? 'start' : 'end'}
                      dominantBaseline="middle">
                      {p.name}
                    </text>
                  </a>
                );
              })}
            </g>
          );
        })}
        <a href={frameworkUrl}>
          <circle className={styles.core} cx={CX} cy={CY} r={70} />
          <text className={styles.coreTitle} x={CX} y={CY - 8} textAnchor="middle" dominantBaseline="middle">
            Trustworthy
          </text>
          <text className={styles.coreTitle} x={CX} y={CY + 16} textAnchor="middle" dominantBaseline="middle">
            algorithm
          </text>
        </a>
      </svg>
      <figcaption className={styles.caption}>
        <span className={styles.legend}>
          <svg width="14" height="14" aria-hidden="true">
            <circle className={styles.dotFilled} cx="7" cy="7" r="5" style={{'--dim-color': 'var(--ifm-color-emphasis-700)'}} />
          </svg>
          Illustrated by at least one research summary
        </span>
        <span className={styles.legend}>
          <svg width="14" height="14" aria-hidden="true">
            <circle className={styles.dot} cx="7" cy="7" r="5" style={{'--dim-color': 'var(--ifm-color-emphasis-700)'}} />
          </svg>
          Not yet
        </span>
      </figcaption>
    </figure>
  );
}
