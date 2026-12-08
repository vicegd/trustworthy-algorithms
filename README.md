# Trustworthy Algorithms

Source of [trustworthy-algorithms.com](https://trustworthy-algorithms.com): what makes an algorithm worthy of the trust we place in it? A framework of 23 properties in three dimensions, plain-language summaries of the research that illustrates them, and popular science articles.

Built with [Docusaurus](https://docusaurus.io), with the same look as [learnalgorithms.dev](https://learnalgorithms.dev) (violet instead of green). Part of a family of sites: [algorithmscourse.com](https://algorithmscourse.com), [learnalgorithms.dev](https://learnalgorithms.dev), [vicegd.github.io/algorithms](https://vicegd.github.io/algorithms/) and this one.

## Where things are

| What | Where |
| :--- | :--- |
| The reference article | `src/pages/framework.mdx` (`/framework`) |
| Research summaries | `src/pages/research/<name>.mdx` (`/research/<name>`) and the index `src/pages/research/index.mdx` |
| Popular science | `src/pages/popular-science/` |
| About | `src/pages/about.mdx` |
| The 23 properties (name, dimension, question) | `src/data/properties.json`, one page each in `src/pages/properties/` |
| List of articles (home page and property pages) | `src/data/posts.json` |
| Look and feel | `src/css/custom.css`, `src/pages/index.js` |

## Adding a research summary

1. Copy one of `src/pages/research/*.mdx` and change its front matter and text.
2. Add it to `src/data/posts.json` (url, title, date, category, properties, excerpt): this is what the home page and the property pages list.
3. Add the paper to `src/pages/research/index.mdx`.

## Running it

```bash
npm ci
npm start        # local preview
npm run build    # what the deploy workflow publishes
```

Every push to `main` builds the site and publishes it on GitHub Pages (`gh-pages` branch). Until the domain points to GitHub Pages (a `static/CNAME` file exists), it is published as a preview at https://vicegd.github.io/trustworthy-algorithms/.

## Origin

The content was migrated from the previous WordPress site in December 2026. The export and the conversion script are kept in the `wp-import` branch.

© Vicente García Díaz. All rights reserved unless stated otherwise.
