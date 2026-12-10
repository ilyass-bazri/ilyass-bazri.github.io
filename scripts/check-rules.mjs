// npm run check — reads the finished site (dist/) and fails if a profile rule is broken.
// Runs after every build, so a broken rule never goes online.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const profile = JSON.parse(readFileSync(new URL('../src/data/profile.json', import.meta.url)));
const projects = JSON.parse(readFileSync(new URL('../src/data/projects.json', import.meta.url)));
const today = process.env.CHECK_DATE ? new Date(process.env.CHECK_DATE) : new Date();

const pages = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) pages.push(p);
  }
})(DIST);

// Visible text + attribute values (alt, aria-label, content, href, island props), entities decoded.
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const textOf = (html) => decode(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]*?((?:content|alt|aria-label|title|href|props)="[^"]*")[^>]*>/g, ' $1 ').replace(/<[^>]+>/g, ' '));

const errors = [];
const fail = (page, msg) => errors.push(`${page.replace(DIST, '')}: ${msg}`);

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const text = textOf(html);
  if (/716@|bazriilyass716/.test(html)) fail(page, 'email 716 found (must be 717)');
  if (/indisponible|liée à un autre compte/i.test(text)) fail(page, 'private 716 note found');
  if (/\+212|(?<![\d-])0[5-7](?:[ .]?\d{2}){4}(?!\d)/.test(text)) fail(page, 'phone number found');
  if (/Papa John/i.test(html)) fail(page, 'employer "Papa John\'s" found');
  if (/\bIngénieur\b|\bEngineer\b/.test(text)) fail(page, '"Ingénieur"/"Engineer" used as a title');
  for (const m of text.matchAll(/Angular.{0,25}/gs))
    if (!/en cours|in progress/.test(m[0])) fail(page, `Angular without "en cours": "${m[0].trim()}"`);
  if (/\/projets\/|\/projects\//.test(page.replace(/\\/g, '/')) && /HCP|Haut-Commissariat|ITE-Consulting/.test(text))
    fail(page, 'employer name on a project page');
  for (const p of projects)
    if (p.publicFrom && today < new Date(p.publicFrom) && html.includes(p.repo))
      fail(page, `${p.slug} repo link before ${p.publicFrom}`);
}

// Home pages must show the LinkedIn headline and top 5 exactly.
for (const [lang, file] of [['fr', 'index.html'], ['en', 'en/index.html']]) {
  const page = join(DIST, file);
  if (!existsSync(page)) { errors.push(`${file}: missing`); continue; }
  const text = textOf(readFileSync(page, 'utf8')).replace(/\s+/g, ' ');
  if (!text.includes(profile.headline[lang])) fail(page, `headline (${lang}) differs from profile-core.md`);
  const order = profile.top5.map((s) => text.indexOf(s));
  if (order.some((i) => i < 0)) fail(page, 'a top-5 skill is missing');
}

// Locally only: profile-core headline must still equal the LinkedIn file.
const li = 'C:/Users/bazri/Desktop/Gatherring Informations/output/LINKEDIN_FINAL.md';
if (existsSync(li)) {
  const title = readFileSync(li, 'utf8').replace(/\r\n/g, '\n').match(/## 1\. Titre\n```\n(.*)\n/)?.[1];
  if (title !== profile.headline.fr) errors.push('profile-core.md headline differs from LINKEDIN_FINAL.md');
}

if (errors.length) {
  console.error(`check FAILED (${errors.length}):\n- ` + errors.join('\n- '));
  process.exit(1);
}
console.log(`check ok: ${pages.length} pages, all rules respected`);
