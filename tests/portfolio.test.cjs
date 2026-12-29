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

test('featured projects show real screenshots instead of drawings', () => {
  const fs = require('node:fs');
  const withShots = projects.filter(p => p.image);
  assert.deepEqual(withShots.map(p => p.slug), [
    'raftkv', 'code-repair-agent', 'tapcart',
  ]);
  for (const project of withShots) {
    assert.ok(project.imageAlt);
    assert.ok(fs.statSync(require.resolve('../public' + project.image)).size > 0);
  }
  const sources = ['ProjectCard', 'WorksSection', 'FieldNotes']
    .map(name => fs.readFileSync(require.resolve('../components/' + name + '.tsx'), 'utf8'))
    .join('') + fs.readFileSync(require.resolve('../styles/studio.css'), 'utf8');
  assert.doesNotMatch(sources, /project-art|images\/(raft|cart|repair|book|bowl|music|genome)/);
});

test('education keeps the original dates, school boards, coursework and research',()=>{
  const html=require('node:fs').readFileSync(require.resolve('../components/Education.tsx'),'utf8');
  for(const item of ["Aug '22 - Sep '26","September 2026",'Relevant Coursework','Karnataka State Board','CBSE Board','Apr 2021 – Jun 2022','2019 – 2020',"Apr '25",'TapCart','View Resume']) assert.ok(html.includes(item),item);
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

test('desk grows another 18 percent with a responsive mobile cap', () => {
  const css = require('node:fs').readFileSync(require.resolve('../styles/studio.css'), 'utf8');
  assert.match(css, /@media \(min-width: 821px\)\s*\{[^@]*?\.desk\s*\{[^}]*width: 135\.7%/);
  assert.match(css, /\.desk\s*\{\s*width: min\(108%, 678px\)/);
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

test('the @ home link and browser icons share one mark across themes', () => {
  const read = path => require('node:fs').readFileSync(path, 'utf8');
  const header = read('components/Header.tsx');
  const icon = read('public/meta/favicon.svg');
  const pinned = read('public/meta/safari-pinned-tab.svg');
  const mark = icon.match(/<path d="([^"]+)"/)[1];
  assert.match(header, /aria-label="Jeevan U home"/);
  assert.ok(header.includes(`d="${mark}"`));
  assert.ok(pinned.includes(`d="${mark}"`));
  for (const file of ['components/meta/MetaTags.tsx', 'public/meta/site.webmanifest', 'public/meta/browserconfig.xml']) {
    assert.doesNotMatch(read(file), /\?v=j1/);
  }
});

test('default colorway is cool, readable and the same before and after scripts load', () => {
  const read = name => require('node:fs').readFileSync(require.resolve('../' + name), 'utf8');
  const theme = read('themes/data/default.ts');
  const css = read('styles/studio.css');
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const light = hex => rgb(hex)
    .map(v => v / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => {
    const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  for (const [mode, selector] of [['light', ':root'], ['dark', '.dark']]) {
    const block = theme.match(new RegExp(mode + ': \\{([^}]*)\\}'))[1];
    const color = Object.fromEntries(
      [...block.matchAll(/(\w+): '(#[0-9a-f]{6})'/g)].map(m => [m[1], m[2]])
    );
    const [red, , blue] = rgb(color.primary);
    assert.ok(blue > red, mode + ' accent is blue, not coral');
    const [bgRed, , bgBlue] = rgb(color.background);
    assert.ok(bgBlue >= bgRed, mode + ' background is cool, not cream');
    for (const [text, surface] of [
      ['foreground', 'background'], ['mutedForeground', 'background'],
      ['primary', 'background'], ['primary', 'card'],
      ['primaryForeground', 'primary'], ['accentForeground', 'accent'],
    ]) {
      assert.ok(contrast(color[text], color[surface]) >= 4.5, `${mode} ${text} on ${surface}`);
    }
    const preload = css.match(new RegExp('\\n' + selector.replace('.', '\\.') + ' \\{([^}]*)\\}'))[1];
    for (const name of ['background', 'foreground', 'primary', 'border']) {
      assert.ok(preload.includes(`--${name}: ${color[name]};`), `${mode} preload ${name}`);
    }
  }
});

test('nothing left over from the starter template is published', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const { createHash } = require('node:crypto');
  const root = path.join(__dirname, '..');
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
  assert.deepEqual(walk(path.join(root, 'public')).filter(file => file.endsWith('.pdf')), []);
  for (const gone of ['images', 'public/undercons.gif', 'public/images/hubspot.svg', 'blogs/sample.mdx']) {
    assert.equal(fs.existsSync(path.join(root, gone)), false, gone);
  }
  const card = fs.readFileSync(path.join(root, 'public/meta/meta-social-image.png'));
  const blob = createHash('sha1').update(`blob ${card.length}\0`).update(card).digest('hex');
  assert.notEqual(blob, '861c244ac88c57d072943ee71b298bdfe68304d4', 'link preview is still the template one');
  assert.deepEqual([card.readUInt32BE(16), card.readUInt32BE(20)], [1200, 630]);
});

test('education shows the degree as completed in September 2026', () => {
  const fs = require('node:fs');
  const view = fs.readFileSync(require.resolve('../components/Education.tsx'), 'utf8');
  assert.match(view, /Graduated:/);
  assert.match(view, /September 2026/);
  assert.match(view, /Aug '22 - Sep '26/);
  assert.doesNotMatch(view, /Expected|July 2026|Jun '26/);
  assert.doesNotMatch(fs.readFileSync(require.resolve('../data/resume.txt'), 'utf8'), /Jul 2026/);
});

test('the warm palette is offered as Terracotta without replacing the default', () => {
  const fs = require('node:fs');
  const read = file => fs.readFileSync(require.resolve('../' + file), 'utf8');
  const theme = read('themes/data/terracotta.ts');
  for (const colour of ['#fbfaf6', '#c33d14', '#17171e', '#ff895f']) assert.ok(theme.includes(colour), colour);
  const loader = read('themes/loader.ts');
  assert.match(loader, /terracotta: \(\) => import\('\.\/data\/terracotta'\)/);
  assert.match(loader, /terracotta: 'Terracotta'/);
  assert.ok(loader.indexOf('default: ()') < loader.indexOf('terracotta: ()'));
  const picker = read('components/FloatingThemeSelector.tsx');
  assert.equal(picker.match(/const swatches = \[([^\]]*)\]/)[1].match(/#[0-9a-f]{6}/gi).length, 11);
  // the ring spaces buttons by how many themes there are, so none can sit on another
  assert.match(picker, /themeMetadata\.length/);
});

test('the toolkit lists data science and machine learning tools used in the projects', () => {
  const fs = require('node:fs');
  const read = file => fs.readFileSync(require.resolve('../' + file), 'utf8');
  const home = read('pages/index.tsx').replace(/\s+/g, ' ');
  const group = name => home.match(new RegExp(`<dt>${name}</dt> <dd>(.*?)</dd>`))[1];
  const science = ['NumPy', 'Pandas', 'SciPy', 'Matplotlib', 'Seaborn', 'Plotly', 'Jupyter', 'Streamlit'];
  const learning = ['Scikit-learn', 'PyTorch', 'Hugging Face Transformers', 'PEFT', 'TRL', 'OpenCV', 'scikit-image'];
  for (const tool of science) assert.ok(group('Data science').includes(tool), tool);
  for (const tool of learning) assert.ok(group('Machine learning').includes(tool), tool);
  const resume = read('pages/resume/index.tsx') + read('data/resume.txt');
  for (const tool of [...science, ...learning]) assert.ok(resume.includes(tool), 'resume: ' + tool);
});

test('About me carries the focus statement, profile links and areas of work', () => {
  const home = require('node:fs').readFileSync(require.resolve('../pages/index.tsx'), 'utf8').replace(/\s+/g, ' ');
  const about = home.slice(home.indexOf('id="about"'), home.indexOf('My toolkit'));
  for (const text of [
    'Jeevan U', 'Software Engineering · AI Systems · Distributed Systems',
    'Software engineer focused on artificial intelligence, distributed systems, developer infrastructure, and full-stack engineering.',
    'My work and interests span:', 'https://www.linkedin.com/in/jeevanu345/', 'https://github.com/jeevanu345',
    'I studied Information Science and Engineering',
  ]) assert.ok(about.includes(text), text);
  const areas = [
    'Artificial Intelligence and Machine Learning', 'Large Language Models and Agentic Systems',
    'Retrieval-Augmented Generation', 'Distributed Systems', 'Backend and Systems Engineering',
    'Developer Tools and Infrastructure', 'Cloud-Native Systems', 'Full-Stack Engineering',
    'Observability and Reliability', 'Efficient AI Inference',
  ];
  for (const area of areas) assert.ok(home.includes(`'${area}'`), area);
  assert.match(about, /interests\.map/);
});

const motionSheet = () =>
  require('node:fs').readFileSync(require.resolve('../styles/motion.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

// Splits out every block that starts with `opener`, matching braces.
function blocks(css, opener) {
  const found = [];
  let rest = '';
  let from = 0;
  for (let at = css.indexOf(opener); at !== -1; at = css.indexOf(opener, from)) {
    let depth = 0;
    let end = css.indexOf('{', at);
    do {
      if (css[end] === '{') depth++;
      if (css[end] === '}') depth--;
      end++;
    } while (depth && end < css.length);
    found.push(css.slice(at, end));
    rest += css.slice(from, at);
    from = end;
  }
  return { found, rest: rest + css.slice(from) };
}

test('new motion never runs for people who ask for less, or in print', () => {
  const css = motionSheet();
  assert.match(css, /@media screen and \(prefers-reduced-motion: no-preference\)/);
  const { rest } = blocks(css, '@media screen and (prefers-reduced-motion: no-preference)');
  assert.doesNotMatch(rest, /animation|transition|@keyframes/);
  const script = require('node:fs').readFileSync(require.resolve('../components/Motion.tsx'), 'utf8');
  assert.match(script, /prefers-reduced-motion: no-preference/);
});

test('new keyframes only move properties that stay smooth', () => {
  const frames = blocks(motionSheet(), '@keyframes').found;
  assert.ok(frames.length >= 5, 'expected a real set of animations, found ' + frames.length);
  const allowed = new Set(['transform', 'translate', 'rotate', 'scale', 'opacity', 'clip-path', 'background-position']);
  for (const block of frames) {
    for (const [, property] of block.matchAll(/(?:[{;]\s*)([a-z-]+)\s*:/g)) assert.ok(allowed.has(property), property + ' in ' + block.slice(0, 40));
  }
});

test('motion is wired into the app and headings', () => {
  const read = file => require('node:fs').readFileSync(require.resolve('../' + file), 'utf8');
  assert.match(read('pages/_app.tsx'), /styles\/motion\.css/);
  assert.match(read('pages/_app.tsx'), /<Motion \/>/);
  for (const file of ['pages/index.tsx', 'components/WorksSection.tsx', 'components/FieldNotes.tsx', 'components/Education.tsx']) {
    assert.match(read(file), /<Title[\s\n]/, file);
  }
});

test('there is no cursor glitter, click burst or scrolling ticker', () => {
  const fs = require('node:fs');
  const read = file => fs.readFileSync(require.resolve('../' + file), 'utf8');
  const motion = read('components/Motion.tsx') + read('styles/motion.css');
  assert.doesNotMatch(motion, /canvas|\.sparks\b|cursor-glow|celebrate|marquee|addEventListener\('click'/i);
  assert.doesNotMatch(read('pages/index.tsx') + read('components/EmailBox.tsx'), /Marquee|portfolio:celebrate/);
  assert.equal(fs.existsSync(__dirname + '/../components/Marquee.tsx'), false);
});

test('pages change with one quiet fade and headings carry no ornament', () => {
  const read = file => require('node:fs').readFileSync(require.resolve('../' + file), 'utf8');
  const motion = read('components/Motion.tsx');
  const css = read('styles/motion.css');
  assert.doesNotMatch(motion + css, /route-wipe|BLOCKS|m-block-out|\.title[^,{]*::after/);
  assert.doesNotMatch(css, /\.cv > |\.catalog \.project-row/);
  assert.match(motion, /getElementById\('main'\)[\s\S]*?animate/);
});

test('every visit starts in light mode', () => {
  const read = file => require('node:fs').readFileSync(require.resolve('../' + file), 'utf8');
  assert.match(read('pages/_app.tsx'), /defaultTheme="light"/);
  const page = read('pages/_document.tsx');
  assert.match(page, /localStorage\.removeItem\('theme'\)/);
  assert.ok(page.indexOf("removeItem('theme')") < page.indexOf('<Main />'), 'runs before the theme is read');
  // The server draws the light-mode controls, matching what the browser shows first.
  assert.match(read('hooks/useThemeManager.ts'), /resolvedTheme === 'dark' \? 'dark' : 'light'/);
  // The browser bar matches the light page too.
  for (const file of ['pages/_document.tsx', 'components/meta/MetaTags.tsx']) {
    assert.match(read(file), /name="theme-color" content="#f7f9fc"/, file);
  }
});

test('the chat does not name where messages are sent', () => {
  const panel = require('node:fs').readFileSync(require.resolve('../components/ChatPanel.tsx'), 'utf8');
  assert.doesNotMatch(panel, /NVIDIA/i);
});

test('the introduction stays still', () => {
  const read = file => require('node:fs').readFileSync(require.resolve('../' + file), 'utf8');
  const css = (read('styles/studio.css') + read('styles/motion.css')).replace(/\/\*[\s\S]*?\*\//g, '');
  const moving = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selector]) => /\.intro(?![\w-])|\.intro-copy|\.name-(piece|dot)/.test(selector))
    .filter(([, , body]) => /(animation(-name)?|transition)\s*:(?!\s*none)/.test(body))
    .map(([, selector]) => selector.trim());
  assert.deepEqual(moving, []);
  assert.doesNotMatch(read('components/Motion.tsx'), /\.intro/);
  assert.doesNotMatch(read('pages/index.tsx'), /Letters/);
  assert.match(read('styles/studio.css'), /\.intro-copy a:is\(:hover, :active\)/);
});

test('the HardRoute paper is listed without figures', () => {
  const read = file => require('node:fs').readFileSync(require.resolve('../' + file), 'utf8');
  for (const file of ['components/Education.tsx', 'pages/resume/index.tsx', 'data/resume.txt']) {
    const text = read(file).replace(/\s+/g, ' ');
    assert.ok(text.includes('HardRoute: Hardware-State-Aware Mixture-of-Experts Routing with Per-Token Energy Budgets'), file);
    assert.ok(text.includes('Being published via BMSCE Research and Development Centre'), file);
    const start = text.indexOf('Proposed HardRoute');
    const end = text.indexOf('total-efficiency proxy', start);
    assert.ok(start !== -1 && end !== -1, file);
    const entry = text.slice(start, end);
    assert.match(entry, /In simulation/, file);
    assert.doesNotMatch(entry, /\d|%/, file);
  }
  // The chatbot drops everything between Projects and About Me.
  const profile = read('data/resume.txt');
  assert.ok(profile.indexOf('## Research') !== -1 && profile.indexOf('## Research') < profile.indexOf('## Projects'));
});

test('nothing already on screen fades or jumps back in while scrolling', () => {
  const read = file => require('node:fs').readFileSync(require.resolve('../' + file), 'utf8');
  const code = ['pages/index.tsx', 'components/Motion.tsx', 'components/LeetcodeProfile.tsx'].map(read).join('');
  assert.doesNotMatch(code, /data-seen|'arrive'|CountUp/);
  for (const sheet of ['styles/motion.css', 'styles/studio.css'])
    assert.doesNotMatch(read(sheet), /\[data-seen\]|\.arrive\b/, sheet);
});

test('About me names concrete work', () => {
  const home = require('node:fs').readFileSync(require.resolve('../pages/index.tsx'), 'utf8').replace(/\s+/g, ' ');
  const about = home.slice(home.indexOf('id="about"'), home.indexOf('My toolkit'));
  for (const fact of ['September 2026', 'RaftKV', 'code-repair agent', 'HardRoute']) assert.ok(about.includes(fact), fact);
  assert.doesNotMatch(about, /projects range from/);
});

test('spoken languages are listed as English, Kannada, Hindi everywhere', () => {
  const read = file => require('node:fs').readFileSync(require.resolve('../' + file), 'utf8').replace(/\s+/g, ' ');
  assert.match(read('pages/index.tsx'), /I speak English, Kannada and Hindi\./);
  assert.match(read('pages/resume/index.tsx'), /English, Kannada and Hindi/);
  assert.match(read('data/resume.txt'), /English \(Fluent\), Kannada \(Native\), Hindi \(Fluent\)/);
});

test('the footer heart stays still', () => {
  const read = file => require('node:fs').readFileSync(require.resolve('../' + file), 'utf8');
  for (const sheet of ['styles/motion.css', 'styles/studio.css', 'styles/portfolio.css', 'styles/globals.css'])
    assert.doesNotMatch(read(sheet), /m-beat|\.colophon \[role='img'\][^}]*animation/, sheet);
});
