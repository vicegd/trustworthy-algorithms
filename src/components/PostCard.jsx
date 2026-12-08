import React from 'react';
import Link from '@docusaurus/Link';
import {PropChips} from './PropChip';
import {SECTIONS, formatDate} from './siteData';
import styles from './PostCard.module.css';

/** Summary of a research or popular science article, for lists. */
export default function PostCard({post, showKind = false}) {
  return (
    <article className={styles.card}>
      <p className={styles.meta}>
        {showKind && <span>{SECTIONS[post.category]?.kind} · </span>}
        <time dateTime={post.date}>{formatDate(post.date)}</time>
      </p>
      <h3 className={styles.title}>
        <Link to={post.url}>{post.title}</Link>
      </h3>
      <p className={styles.excerpt}>{post.excerpt}</p>
      <PropChips slugs={post.properties} />
    </article>
  );
}
