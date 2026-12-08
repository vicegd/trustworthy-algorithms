import posts from '@site/src/data/posts.json';
import properties from '@site/src/data/properties.json';

export {posts, properties};

export const DIMENSIONS = [
  {
    name: 'Technical',
    slug: 'technical',
    anchor: '/framework#technical-dimension',
    text: 'Properties that can be verified on the system itself.',
  },
  {
    name: 'Socio-technical',
    slug: 'socio-technical',
    anchor: '/framework#socio-technical-dimension',
    text: 'Properties that depend on the people who operate or interact with the system.',
  },
  {
    name: 'Social',
    slug: 'social',
    anchor: '/framework#social-dimension',
    text: 'Properties whose standard comes from rights, legal norms and collective values.',
  },
];

export const SECTIONS = {
  research: {label: 'Research', to: '/research', kind: 'Research summary'},
  'popular-science': {label: 'Popular science', to: '/popular-science', kind: 'Popular science'},
};

/** Properties of one dimension, in the order of the framework's reference table. */
export function propertiesOf(dimension) {
  return Object.entries(properties)
    .filter(([, p]) => p.dimension === dimension)
    .map(([slug, p]) => ({slug, ...p}));
}

export function postsWith(property) {
  return posts.filter((p) => p.properties.includes(property));
}

export function formatDate(iso) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'});
}
