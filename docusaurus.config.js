// @ts-check
import {themes as prismThemes} from 'prism-react-renderer';
import pluginLocalSearch from './src/plugins/docusaurus-plugin-local-search.js';
import pluginFeed from './src/plugins/docusaurus-plugin-feed.js';
import pluginFrameworkData from './src/plugins/docusaurus-plugin-framework-data.js';

// Production address. To preview the site on GitHub Pages before the domain points
// to it, the deploy workflow sets SITE_URL and BASE_URL (see .github/workflows/deploy.yml).
const SITE_URL = process.env.SITE_URL || 'https://trustworthy-algorithms.com';
const BASE_URL = process.env.BASE_URL || '/';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Trustworthy Algorithms',
  tagline: 'What makes an algorithm worthy of the trust we place in it?',
  favicon: 'img/brand/favicon.ico',
  url: SITE_URL,
  baseUrl: BASE_URL,
  organizationName: 'vicegd',
  projectName: 'trustworthy-algorithms',
  deploymentBranch: 'gh-pages',
  trailingSlash: false,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',
  markdown: {
    hooks: {onBrokenMarkdownLinks: 'throw'},
  },
  i18n: {defaultLocale: 'en', locales: ['en']},
  plugins: [pluginLocalSearch, pluginFeed, pluginFrameworkData],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: false,
        blog: false,
        pages: {showLastUpdateTime: true},
        theme: {customCss: './src/css/custom.css'},
        sitemap: {lastmod: 'date'},
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/brand/social-card.png',
      colorMode: {defaultMode: 'light', disableSwitch: false, respectPrefersColorScheme: true},
      tableOfContents: {minHeadingLevel: 2, maxHeadingLevel: 3},
      navbar: {
        title: 'trustworthy-algorithms.com',
        logo: {alt: 'Trustworthy Algorithms logo', src: 'img/brand/logo.svg'},
        items: [
          {to: '/research', label: 'Research', position: 'left'},
          {
            type: 'dropdown',
            to: '/framework',
            label: 'Framework',
            position: 'left',
            items: [
              {to: '/framework', label: 'The framework article'},
              {to: '/checklist', label: 'Self-assessment checklist'},
              {to: '/framework-data', label: 'Framework as data (JSON / CSV)'},
            ],
          },
          {to: '/properties', label: 'Properties', position: 'left'},
          {to: '/resources', label: 'Resources', position: 'left'},
          {
            type: 'html',
            position: 'right',
            value:
              '<a class="navbar-linkedin" href="https://www.linkedin.com/in/vicegd" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">' +
              '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg></a>',
          },
          {
            type: 'html',
            position: 'right',
            value:
              '<a class="navbar-linkedin" href="https://x.com/vicegd" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)" title="X">' +
              '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></a>',
          },
        ],
      },
      footer: {
        style: 'dark',
        copyright: [
          `<div class="la-footer-credit">© ${new Date().getFullYear()} trustworthy-algorithms.com · Created by <a href="https://www.vicentegarciadiaz.com" target="_blank" rel="noopener noreferrer">Vicente García-Díaz</a></div>`,
          '<nav class="la-footer-tech" aria-label="About the site">',
          `<a href="${BASE_URL}about">About</a>`,
          '<a href="https://github.com/vicegd/trustworthy-algorithms/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">MIT License</a>',
          `<a href="${BASE_URL}atom.xml">Atom feed</a>`,
          '</nav>',
          // The family of sites (same icon, one colour each), always in the same order
          `<nav class="fam-family" aria-label="Related sites"><a href="https://algorithmscourse.com/"><img src="${BASE_URL}img/family/algorithmscourse.svg" width="18" height="18" alt="">algorithmscourse.com</a><a href="https://learnalgorithms.dev/"><img src="${BASE_URL}img/family/learnalgorithms.svg" width="18" height="18" alt="">learnalgorithms.dev</a><a href="https://vicegd.github.io/algorithms/"><img src="${BASE_URL}img/family/algorithms.svg" width="18" height="18" alt="">vicegd.github.io/algorithms</a><a href="https://trustworthy-algorithms.com/" aria-current="page"><img src="${BASE_URL}img/family/trustworthy.svg" width="18" height="18" alt="">trustworthy-algorithms.com</a></nav>`,
        ].join(''),
      },
      prism: {theme: prismThemes.oneLight, darkTheme: prismThemes.oneDark},
    }),

  headTags: [
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Trustworthy Algorithms',
        url: 'https://trustworthy-algorithms.com/',
        author: {
          '@type': 'Person',
          name: 'Vicente García-Díaz',
          url: 'https://www.vicentegarciadiaz.com',
          affiliation: {'@type': 'CollegeOrUniversity', name: 'University of Oviedo', url: 'https://www.uniovi.es'},
          sameAs: ['https://orcid.org/0000-0003-2037-8548', 'https://www.linkedin.com/in/vicegd', 'https://x.com/vicegd', 'https://github.com/vicegd'],
        },
      }),
    },
    // Feed of research summaries and versions of the framework (src/plugins/docusaurus-plugin-feed.js)
    {
      tagName: 'link',
      attributes: {rel: 'alternate', type: 'application/atom+xml', title: 'Trustworthy Algorithms', href: `${BASE_URL}atom.xml`},
    },
    // Cookieless visit counter shared by all my websites (stats.garcia.at)
    {
      tagName: 'script',
      attributes: {src: 'https://stats.garcia.at/s.js', defer: 'defer'},
    },
  ],
};

export default config;
