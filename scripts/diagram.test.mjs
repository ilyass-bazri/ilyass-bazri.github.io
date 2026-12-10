// npm test — checks the box placement for every real project, on desktop and phone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { layout } from '../src/components/diagram.js';

const projects = JSON.parse(readFileSync(new URL('../src/data/projects.json', import.meta.url)));
const overlap = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;

for (const vertical of [false, true]) {
  test(`${vertical ? 'phone' : 'desktop'}: boxes stay inside the drawing and never overlap`, () => {
    for (const p of projects) {
      const { pos, w, h } = layout(p.diagram.nodes, vertical);
      const boxes = Object.entries(pos);
      for (const [id, b] of boxes) {
        assert.ok(b.x - b.w / 2 >= 0 && b.x + b.w / 2 <= w && b.y - b.h / 2 >= 0 && b.y + b.h / 2 <= h, `${p.slug}/${id} outside`);
        for (const [id2, b2] of boxes) if (id < id2) assert.ok(!overlap(b, b2), `${p.slug}: ${id} overlaps ${id2}`);
      }
    }
  });
}

test('repo link: built from githubUser + repo, hidden before publicFrom, repo name never sent to the browser', async () => {
  const { repoUrl, forBrowser } = await import('../src/i18n.js');
  const big = projects.find((p) => p.slug === 'big-data');
  assert.equal(repoUrl(big, 'x'), `https://github.com/x/${big.repo}`);
  assert.equal(repoUrl({ repo: 'r', publicFrom: '2999-01-01' }, 'x'), null);
  assert.equal(repoUrl({ repo: null }, 'x'), null);
  const sent = JSON.stringify(forBrowser(big, 'x', '/'));
  assert.ok(!sent.includes('publicFrom') && !sent.includes('"repo"'));
});

test('layer order is kept: layer 1 is left (desktop) and top (phone)', () => {
  const nodes = [{ id: 'b', layer: 2 }, { id: 'a', layer: 1 }];
  assert.ok(layout(nodes, false).pos.a.x < layout(nodes, false).pos.b.x);
  assert.ok(layout(nodes, true).pos.a.y < layout(nodes, true).pos.b.y);
});
