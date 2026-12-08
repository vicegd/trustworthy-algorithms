// Small helpers for the OpenAlex API (https://openalex.org), free and without a key.
const BASE = 'https://api.openalex.org';
const MAILTO = 'vicegd@gmail.com'; // "polite pool" of OpenAlex

export async function openalex(pathAndQuery) {
  const url = `${BASE}${pathAndQuery}${pathAndQuery.includes('?') ? '&' : '?'}mailto=${MAILTO}`;
  for (let attempt = 1; ; attempt += 1) {
    const res = await fetch(url);
    if (res.ok) return res.json();
    if (attempt >= 3 || res.status === 404) throw new Error(`OpenAlex HTTP ${res.status} for ${pathAndQuery}`);
    await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
}

export const WORK_FIELDS = 'id,doi,display_name,publication_year,publication_date,authorships,primary_location,type';

/** A work of OpenAlex reduced to what the site shows. */
export function simplify(w) {
  const names = (w.authorships || []).map((a) => a.author?.display_name).filter(Boolean);
  return {
    title: w.display_name,
    doi: w.doi ? w.doi.replace('https://doi.org/', '') : null,
    year: w.publication_year,
    date: w.publication_date,
    authors: names.length > 3 ? `${names.slice(0, 3).join(', ')} et al.` : names.join(', '),
    venue: w.primary_location?.source?.display_name || null,
    orcids: (w.authorships || []).map((a) => a.author?.orcid).filter(Boolean),
  };
}
