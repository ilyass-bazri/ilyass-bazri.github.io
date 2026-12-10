// sitemap.xml written by hand (no package): both home pages + every project page in both languages.
import projects from '../data/projects.json';
import { ui } from '../i18n.js';

export function GET({ site }) {
  const paths = ['fr', 'en'].flatMap((l) => [ui[l].home, ...projects.map((p) => ui[l].projectPath(p.slug))]);
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } });
}
