// @ts-check
import {themes as prismThemes} from 'prism-react-renderer';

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
          {to: '/framework', label: 'Framework', position: 'left'},
          {to: '/properties', label: 'Properties', position: 'left'},
          {to: '/research', label: 'Research', position: 'left'},
          {to: '/popular-science', label: 'Popular science', position: 'left'},
          {to: '/about', label: 'About', position: 'right'},
        ],
      },
      footer: {
        style: 'dark',
        copyright: [
          `<div class="la-footer-credit">© ${new Date().getFullYear()} trustworthy-algorithms.com · Created by <a href="https://www.vicentegarciadiaz.com" target="_blank" rel="noopener noreferrer">Vicente García Díaz</a></div>`,
          '<nav class="la-footer-tech" aria-label="About the site">',
          `<a href="${BASE_URL}about">About</a>`,
          `<a href="${BASE_URL}framework#how-to-cite">How to cite</a>`,
          '<a href="https://www.linkedin.com/in/vicegd" target="_blank" rel="noopener noreferrer">LinkedIn</a>',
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
        author: {'@type': 'Person', name: 'Vicente García Díaz', url: 'https://www.vicentegarciadiaz.com'},
      }),
    },
  ],
};

export default config;
