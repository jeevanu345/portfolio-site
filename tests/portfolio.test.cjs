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
