const assert = require('node:assert/strict');
const { test } = require('node:test');
const projects = require('../data/projects.json');

test('selected work has stable case-study URLs and real repository links', () => {
  const featured = projects.filter(project => project.caseStudy);
  assert.deepEqual(featured.map(project => project.slug), [
    'raftkv', 'code-repair-agent', 'tapcart',
  ]);
  for (const project of featured) {
    assert.match(project.github_url, /^https:\/\/github\.com\/jeevanu345\//);
    assert.ok(project.caseStudy.problem);
    assert.ok(project.caseStudy.architecture.length);
    assert.ok(project.caseStudy.evidence);
  }
  assert.equal(featured[2].github_url, 'https://github.com/jeevanu345/TapCart');
  assert.ok(!projects.some(project => /aislewing/i.test(project.title)));
});

test('featured projects match their public products and résumé context', () => {
  const resume = require('node:fs').readFileSync(require.resolve('../data/resume.txt'), 'utf8');
  const raft = projects.find(p => p.slug === 'raftkv');
  const cart = projects.find(p => p.slug === 'tapcart');
  assert.equal(raft.demo_url, 'https://raftkv.app');
  assert.match(resume, /https:\/\/raftkv\.app/);
  assert.match(resume, /TapCart/);
  assert.doesNotMatch(resume, /aislewing/i);
  assert.ok(cart.badges.includes('PostgreSQL') && cart.badges.includes('React'));
});

test('technology or project search survives sorting and leaves source order intact', () => {
  const { selectProjects } = require('../lib/select-projects.js');
  const items = [{title: 'B', badges: ['Rust'], priority: 1, stars: 8, year: 2026},
    {title: 'C', badges: ['JS'], priority: 3, stars: 4, year: 2023},
    {title: 'Rust client', badges: ['C'], priority: 2, stars: 5, year: 2025}];
  assert.deepEqual(selectProjects(items, ' RUST ', 'priority'), [items[2], items[0]]);
  assert.deepEqual(selectProjects(items, 'rust', 'stars'), [items[0], items[2]]);
  assert.deepEqual(selectProjects(items, 'absent', 'year'), []);
  assert.equal(items[0].title, 'B');
});
