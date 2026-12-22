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
  assert.doesNotMatch(cursor, /pointermove|requestAnimationFrame/);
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

test('the ring snaps around compact controls while the browser keeps the dot', () => {
  const fs = require('node:fs');
  const cursor = fs.readFileSync(require.resolve('../components/Cursor.tsx'), 'utf8');
  const css = fs.readFileSync(require.resolve('../styles/studio.css'), 'utf8');
  assert.match(cursor, /pointerover/);
  assert.match(cursor, /pointerout/);
  assert.match(css, /cursor: var\(--dot-pointer/);
  assert.match(css, /\[data-snap\]::before/);
});

test('lake ripples move, preserve foreground silhouettes and concentrate sunlight below the sun', () => {
  const { animateLake } = require('../lib/pixel-sky');
  const width = 448, height = 96;
  const lake = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < lake.length; i += 4) {
    lake.set([170 + (i / 4) % 17, 93, 98, 255], i);
  }
  for (const pixel of [390, 35 * width + 305, 74 * width + 285]) {
    lake.set([19, 21, 47, 255], 4 * pixel);
  }
  const windowPixel = 4 * (8 * width + 390);
  lake.set([255, 149, 108, 255], windowPixel);
  const render = t => {
    const pixels = new Uint8ClampedArray(lake.length);
    animateLake(lake, pixels, t);
    return pixels;
  };
  const first = render(0), later = render(0.7);
  assert.deepEqual(first, render(0));
  for (const pixel of [390, 35 * width + 305, 74 * width + 285]) {
    assert.equal(later[4 * pixel + 3], 0);
  }
  assert.equal(later[windowPixel + 3], 0);
  let glitter = 0, waves = 0;
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < 60; y++) {
      const i = 4 * (x + y * width);
      if (later[i] !== first[i] && x < 140) waves++;
      if (later[i + 1] > 145 && later[i + 1] !== first[i + 1]) {
        assert.ok(Math.abs(x - 299) < 85);
        glitter++;
      }
    }
  }
  assert.ok(waves > 100 && glitter > 20);
});

test('the RaftKV listing describes the product and live console without a case study', () => {
  const project = projects.find(p => p.slug === 'raftkv');
  assert.match(project.tagline, /distributed key-value store/i);
  assert.match(project.tagline, /web console/i);
  assert.ok(project.badges.includes('Rust') && project.badges.includes('React'));
  assert.equal(project.caseStudy, undefined);
});

test('sleeping cat keeps a still face, a breathing back and three connected tail joints', () => {
  const fs = require('node:fs');
  const desk = fs.readFileSync(require.resolve('../components/Desk.tsx'), 'utf8');
  const css = fs.readFileSync(require.resolve('../styles/studio.css'), 'utf8');
  for (const part of ['back', 'rest', 'tail', 'curl', 'tip']) {
    assert.ok(desk.includes('className="cat-' + part + '"'));
  }
  const sprites = fs.readFileSync(require.resolve('../public/images/sleeping-cat.png'));
  assert.equal(sprites.readUInt32BE(16), 112);
  assert.equal(sprites.readUInt32BE(20), 5 * 64);
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*\.cat-back/);
  assert.doesNotMatch(css, /\.cat-rest\s*\{[^}]*animation:/);
});

test('desktop illustration grows by 15 percent without scaling the mobile layout', () => {
  const css = require('node:fs').readFileSync(require.resolve('../styles/studio.css'), 'utf8');
  assert.match(css, /@media \(min-width: 821px\)\s*\{[^@]*?\.desk\s*\{[^}]*width: 115%/);
  assert.match(css, /\.desk\s*\{\s*width: min\(100%, 575px\)/);
});

test('contact has a full-width single column and the requested placeholders', () => {
  const fs = require('node:fs');
  const css = fs.readFileSync(require.resolve('../styles/studio.css'), 'utf8');
  const form = fs.readFileSync(require.resolve('../components/EmailBox.tsx'), 'utf8');
  assert.match(css, /\.spread\.contact\s*\{[^}]*grid-template-columns: minmax\(0, 1fr\)/);
  for (const text of ['Email Address', 'you@example.com', 'Social Media (Optional)',
    '@yourhandle or linkedin.com/in/yourprofile', 'Message',
    'Hey Jeevan, This is an awesome website!', 'Send me an email!']) {
    assert.ok(form.includes(text), text);
  }
});

test('footer credits Jeevan U with a heart and retains the utility links', () => {
  const footer = require('node:fs').readFileSync(require.resolve('../components/Footer.tsx'), 'utf8');
  assert.match(footer, /Made with[\s\S]*❤️[\s\S]*by[\s\S]*>Jeevan U<\/a>/);
  for (const text of ['Source in VS Code', 'Ask Sequoia', 'Back to top']) assert.ok(footer.includes(text));
});

test('fresh visits and reset always use Default regardless of saved palette', () => {
  const source = require('node:fs').readFileSync('hooks/useThemeManager.ts', 'utf8');
  assert.doesNotMatch(source, /midnight|loadThemePreference/);
  assert.match(source, /getThemeByName\('default'\)/);
});

test('original tile size and a slower sweep clear the screen fully without reversing', () => {
  const { waveEdge, waveGrid, duration } = require('../lib/wave');
  assert.equal(duration, 1350);
  for (const [w,h] of [[375,812],[1280,800],[1920,1080],[3840,2160]]) {
    const {size, cols, rows, radius} = waveGrid(w,h);
    assert.equal(size, Math.max(19, Math.ceil(Math.max(w,h)/54)));
    assert.equal(radius, 3);
    assert.ok(size >= 10 && cols * size >= w && rows * size >= h);
    for (let row = 0; row < rows; row++) {
      let x = waveEdge(0,row,cols);
      assert.ok(x >= cols + radius);
      for (let frame = 1; frame <= 100; frame++) {
        const next = waveEdge(frame/100,row,cols);
        assert.ok(next < x);
        x = next;
      }
      assert.ok(x <= -radius);
    }
  }
});
