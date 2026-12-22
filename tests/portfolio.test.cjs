const assert = require('node:assert/strict');
const { test } = require('node:test');
const projects = require('../data/projects.json');

test('selected work has stable case-study URLs and real repository links', () => {
  const featured = projects.filter(project => project.caseStudy);
  assert.deepEqual(featured.map(project => project.slug), [
    'code-repair-agent', 'tapcart',
  ]);
  for (const project of featured) {
    assert.match(project.github_url, /^https:\/\/github\.com\/jeevanu345\//);
    assert.ok(project.caseStudy.problem);
    assert.ok(project.caseStudy.architecture.length);
    assert.ok(project.caseStudy.evidence);
  }
  assert.equal(featured[1].github_url, 'https://github.com/jeevanu345/TapCart');
  assert.ok(!projects.some(project => /aislewing/i.test(project.title)));
});

test('featured projects match their public products and résumé context', () => {
  const resume = require('node:fs').readFileSync(require.resolve('../data/resume.txt'), 'utf8');
  const raft = projects.find(p => p.slug === 'raftkv');
  const cart = projects.find(p => p.slug === 'tapcart');
  assert.equal(raft.title, 'RaftKV');
  assert.equal(raft.github_url, 'https://github.com/jeevanu345/raftkv');
  assert.equal(raft.caseStudy, undefined);
  assert.doesNotMatch(raft.tagline, /write|node|replica|consensus|server/i);
  assert.equal(raft.demo_url, 'https://raftkv.app');
  assert.match(resume, /https:\/\/raftkv\.app/);
  assert.doesNotMatch(resume, /RaftKV.*(?:replica|protocol|consensus)/i);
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

test('each project has a distinct illustration at the pixel desk scale', () => {
  const fs = require('node:fs');
  const images = projects.map(({art}) => {
    assert.match(art, /^[a-z]+$/);
    const png = fs.readFileSync(require.resolve('../public/images/' + art + '.png'));
    assert.equal(png.readUInt32BE(16),96);
    assert.equal(png.readUInt32BE(20),76);
    return png.toString('base64');
  });
  assert.equal(new Set(images).size,projects.length);
});

test('tile wave sweeps across every row from right to left, including partial tiles',()=>{
  const {waveEdge}=require('../lib/wave');
  for (const cols of [9, 64, 103]) {
    const edges=new Set();
    for(let row=0;row<50;row++){
      assert.ok(waveEdge(0,row,cols)>=cols);
      assert.ok(waveEdge(1,row,cols)<=0);
      edges.add(Math.floor(waveEdge(.5,row,cols)));
      assert.ok(waveEdge(.25,row,cols)>waveEdge(.75,row,cols));
    }
    assert.ok(edges.size>2);
  }
});

test('education keeps the original dates, school boards, coursework and research',()=>{
  const html=require('node:fs').readFileSync(require.resolve('../components/Education.tsx'),'utf8');
  for(const item of ["Aug '22 - Jun '26","July 2026",'Relevant Coursework','Karnataka State Board','CBSE Board','Apr 2021 – Jun 2022','2019 – 2020',"Apr '25",'TapCart','View Resume']) assert.ok(html.includes(item),item);
});

test('project and palette controls use the site menu, including compact variants', () => {
  const { readFileSync } = require('node:fs');
  for (const file of ['pages/projects/index', 'components/ThemeSelectorLazy', 'components/AppearancePicker', 'components/ThemeSelector']) {
    const view = readFileSync(require.resolve('../' + file + '.tsx'), 'utf8');
    assert.equal(/<select\b|<option\b/.test(view), false, file);
  }
});

test('the sitemap advertises only published case studies', () => {
  const sitemap = require('node:fs').readFileSync(require.resolve('../public/sitemap.xml'), 'utf8');
  const advertised = Array.from(sitemap.matchAll(/\/projects\/([^<]+)</g), match => match[1]);
  assert.deepEqual(advertised.sort(), projects.filter(p => p.caseStudy).map(p => p.slug).sort());
});

test('the cursor replaces the arrow with a centered ring and dot on fine pointers', () => {
  const fs = require('node:fs');
  const cursor = fs.readFileSync(require.resolve('../components/Cursor.tsx'), 'utf8');
  const styles = fs.readFileSync(require.resolve('../styles/studio.css'), 'utf8');
  assert.doesNotMatch(cursor, /pointermove|getBoundingClientRect/);
  assert.match(cursor, /<circle cx="14" cy="14" r="13.5"/);
  assert.match(cursor, /<circle cx="14" cy="14" r="2.5"/);
  assert.match(cursor, /14 14, auto/);
  assert.match(styles, /\(pointer: fine\).*\(forced-colors: none\)/);
});

test('pixel sky has moving birds, changing wing poses and independent starlight', () => {
  const { drawSky } = require('../lib/pixel-sky');
  function frame(t) {
    const birds = [], stars = [];
    drawSky({
      fillRect(x, y, w, h) {
        assert.ok([x, y, w, h].every(Number.isInteger));
        (this.fillStyle === '#13152f' ? birds : stars).push([x, y, w, h, this.globalAlpha]);
      },
      clearRect() {},
    }, t);
    return { birds, stars };
  }
  const first = frame(0), next = frame(0.15), later = frame(2);
  assert.deepEqual(first, frame(0));
  assert.ok(first.birds.length && first.stars.length);
  assert.notDeepEqual(first.stars, later.stars);
  const heights = frame => frame.birds.map(([,y]) => y - frame.birds[0][1]);
  assert.notDeepEqual(heights(first), heights(next));
  assert.ok(later.birds[0][0] > first.birds[0][0] + 20);
  for (let t = 0; t < 32; t += 0.25) {
    const { birds } = frame(t);
    assert.ok(birds.length);
    assert.ok(birds.every(([,y]) => y > 55 && y < 180));
  }
});

test('downscaling the animated sky preserves the thin wings and star rays', () => {
  const css = require('node:fs').readFileSync(require.resolve('../styles/studio.css'), 'utf8');
  assert.match(css, /\.crt canvas\s*\{[^}]*image-rendering: auto/);
});
