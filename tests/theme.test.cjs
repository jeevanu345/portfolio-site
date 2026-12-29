const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  module._compile(
    ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS },
    }).outputText,
    filename
  );
};
const { flipTheme } = require('../lib/flip-theme.ts');

function setup(width = 1280, height = 800) {
  const props = new Map();
  const root = {
    dataset: {},
    style: {
      setProperty: (key, value) => props.set(key, value),
      removeProperty: key => props.delete(key),
    },
  };
  const animations = [];
  const transitions = [];
  global.innerWidth = width;
  global.innerHeight = height;
  global.matchMedia = () => ({ matches: false });
  global.document = {
    documentElement: root,
    getAnimations: () => animations,
    startViewTransition(update) {
      let finish;
      const finished = new Promise(resolve => {
        finish = resolve;
      });
      const transition = {
        update,
        ready: Promise.resolve(),
        finished,
        finish,
        skipTransition: finish,
      };
      transitions.push(transition);
      return transition;
    },
  };
  const button = {
    getBoundingClientRect: () => ({
      left: width - 71,
      top: 11,
      width: 42,
      height: 42,
    }),
  };
  const calls = [];
  const press = () => flipTheme(button, () => calls.push('toggle'));
  return { press, calls, transitions, props, root, animations };
}

test('the reveal starts at the button, covers the far corner and cleans up', async () => {
  for (const [w, h] of [
    [375, 812],
    [1280, 800],
  ]) {
    const { press, calls, props, root, transitions } = setup(w, h);
    press();
    const [transition] = transitions;
    transition.update();
    assert.equal(calls.length, 1);
    assert.equal(root.dataset.themeReveal, '');
    assert.equal(props.get('--theme-origin'), w - 50 + 'px 32px');
    assert.equal(
      props.get('--theme-radius'),
      Math.hypot(w - 50, h - 32) + 'px'
    );
    transition.finish();
    await transition.finished;
    assert.equal(props.size, 0);
    assert.equal(root.dataset.themeReveal, undefined);
  }
});

test('additional presses reverse the same animation and settle on the latest choice', async () => {
  for (const count of [2, 3, 4]) {
    const { press, calls, transitions, animations } = setup();
    press();
    const [transition] = transitions;
    transition.update();
    let reversals = 0;
    animations.push({
      animationName: 'theme-reveal',
      playState: 'running',
      reverse: () => reversals++,
    });
    for (let i = 1; i < count; i++) press();
    assert.equal(reversals, count - 1);
    assert.equal(transitions.length, 1);
    assert.equal(calls.length, 1);
    transition.finish();
    await transition.finished;
    assert.equal(calls.length, count % 2 ? 1 : 2);
  }
});

test('a second press before capture cancels even a late callback', async () => {
  const { press, calls, transitions, props } = setup();
  press();
  press();
  transitions[0].update();
  await transitions[0].finished;
  assert.equal(calls.length, 0);
  assert.equal(props.size, 0);
});

test('reduced motion, missing API or failed capture still switch immediately', () => {
  const { press, calls, transitions } = setup();
  global.matchMedia = () => ({ matches: true });
  press();
  global.matchMedia = () => ({ matches: false });
  document.startViewTransition = () => {
    throw Error('unavailable');
  };
  press();
  delete document.startViewTransition;
  press();
  assert.equal(calls.length, 3);
  assert.equal(transitions.length, 0);
});

test('the reveal has a wider, translucent gradient', () => {
  const css = fs.readFileSync('styles/studio.css', 'utf8');
  assert.ok(css.includes('clamp(64px, 11vmax, 176px)'));
  assert.ok(css.includes('rgb(0 0 0 / 18%)'));
  assert.ok(css.includes('rgb(0 0 0 / 82%)'));
});
