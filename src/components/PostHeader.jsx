import React from 'react';
import Link from '@docusaurus/Link';
import {PropChips} from './PropChip';
import {posts, SECTIONS, formatDate} from './siteData';
import styles from './PostHeader.module.css';

/** Title, section, date and properties at the top of every article. */
export default function PostHeader({url}) {
  const post = posts.find((p) => p.url === url);
  if (!post) return null;
  const section = SECTIONS[post.category];
  return (
    <header className={styles.header}>
      <Link className={styles.back} to={section.to}>
        ← {section.label}
      </Link>
      <h1 className={styles.title}>{post.title}</h1>
      <p className={styles.meta}>
        {section.kind} · Summary posted <time dateTime={post.date}>{formatDate(post.date)}</time>
      </p>
      {post.properties.length > 0 && (
        <div className={styles.props}>
          <span className={styles.propsLabel}>Properties</span>
          <PropChips slugs={post.properties} />
        </div>
      )}
    </header>
  );
}
