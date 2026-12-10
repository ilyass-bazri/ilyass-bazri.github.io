// npm run sync — reads ONLY the `site:` data block at the top of each fact file
// and writes src/data/*.json. The text under the block (private notes) is never read.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { join, basename } from 'node:path';
import { parse } from 'yaml';

const FACTS = process.env.FACTS_DIR || 'C:/Users/bazri/Desktop/Gatherring Informations/project-facts';
const OUT = new URL('../src/data/', import.meta.url);
const EMPLOYERS = /HCP|Haut-Commissariat|ITE-Consulting|Papa John/i; // never on project pages (rule A-b)

function block(file) {
  const text = readFileSync(join(FACTS, file), 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  return m ? parse(m[1]).site : null;
}

const files = readdirSync(FACTS).filter((f) => f.endsWith('.md'));
const profile = block('profile-core.md');
const parcours = block('parcours.md');
const projects = files
  .map((f) => ({ f, s: block(f) }))
  .filter(({ s }) => s?.slug)
  .map(({ f, s }) => {
    if (EMPLOYERS.test(JSON.stringify(s))) throw new Error(`${f}: employer name in a project block`);
    const ids = new Set(s.diagram.nodes.map((n) => n.id));
    for (const e of s.diagram.edges)
      if (!ids.has(e.from) || !ids.has(e.to)) throw new Error(`${f}: arrow ${e.from} → ${e.to} points to a missing box`);
    return s;
  })
  .sort((a, b) => a.order - b.order);

// Screenshots listed in a block are copied into src/assets (Astro shrinks them to WebP at build time).
const ASSETS = new URL('../src/assets/projects/', import.meta.url);
rmSync(ASSETS, { recursive: true, force: true });
for (const p of projects) {
  for (const img of p.images || []) {
    const dir = new URL(`${p.slug}/`, ASSETS);
    mkdirSync(dir, { recursive: true });
    copyFileSync(img.src, new URL(basename(img.src), dir)); // throws if the file is missing
    img.src = `${p.slug}/${basename(img.src)}`;              // never publish the PC path
  }
}

if (!profile || !parcours) throw new Error('profile-core.md or parcours.md has no site: block');
mkdirSync(OUT, { recursive: true });
const write = (name, data) => writeFileSync(new URL(name, OUT), JSON.stringify(data, null, 2) + '\n');
write('profile.json', profile);
write('parcours.json', parcours);
write('projects.json', projects);
console.log(`sync ok: profile, parcours, ${projects.length} projects (${projects.map((p) => p.slug).join(', ')})`);
