import React from 'react';
import Link from '@docusaurus/Link';
import {properties} from './siteData';

/** A property as a small pill, coloured by its dimension, linking to its page. */
export default function PropChip({slug}) {
  const p = properties[slug] || {name: slug, dimension: ''};
  return (
    <Link className="prop-chip" data-dimension={p.dimension} to={`/properties/${slug}`} title={p.question || undefined}>
      {p.name}
    </Link>
  );
}

export function PropChips({slugs}) {
  return (
    <ul className="prop-chips">
      {slugs.map((s) => (
        <li key={s}>
          <PropChip slug={s} />
        </li>
      ))}
    </ul>
  );
}
