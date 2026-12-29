type Transition = {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition(): void;
};
type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => Transition;
};

type Reveal = {
  transition?: Transition;
  applied: boolean;
  undo?: () => void;
};
let active: Reveal | undefined;

function applySnapshot(update: () => void) {
  update();
  // Settle the palette immediately while leaving icon and layout motion intact.
  for (const animation of document.getAnimations?.() ?? []) {
    if (
      'transitionProperty' in animation &&
      /(?:^|-)(color|shadow|fill|stroke)$/.test(
        (animation as CSSTransition).transitionProperty
      )
    ) {
      animation.finish();
    }
  }
}

function clearReveal() {
  active = undefined;
  const root = document.documentElement;
  delete root.dataset.themeReveal;
  root.style.removeProperty('--theme-origin');
  root.style.removeProperty('--theme-radius');
}

export function flipTheme(button: HTMLElement, update: () => void) {
  const doc = document as TransitionDocument;
  const root = doc.documentElement;
  if (active) {
    const animation = doc
      .getAnimations?.()
      .find(
        item =>
          'animationName' in item &&
          (item as CSSAnimation).animationName === 'theme-reveal' &&
          item.playState === 'running'
      );
    if (animation) {
      // The live page already shows the new mode underneath the old snapshot.
      active.undo = active.undo ? undefined : update;
      animation.reverse();
      return;
    }
    // A second press before capture cancels the first, even if its callback runs later.
    const cancelled = !active.applied || Boolean(active.undo);
    active.transition?.skipTransition();
    clearReveal();
    if (cancelled) return;
  }

  if (
    !doc.startViewTransition ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    update();
    return;
  }
  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y)
  );
  const reveal: Reveal = { applied: false };
  active = reveal;
  try {
    reveal.transition = doc.startViewTransition(() => {
      if (active !== reveal) return;
      root.style.setProperty('--theme-origin', `${x}px ${y}px`);
      root.style.setProperty('--theme-radius', `${radius}px`);
      root.dataset.themeReveal = '';
      reveal.applied = true;
      applySnapshot(update);
    });
  } catch {
    clearReveal();
    if (!reveal.applied) update();
    return;
  }
  const finish = () => {
    if (active !== reveal) return;
    try {
      if (reveal.undo) applySnapshot(reveal.undo);
    } finally {
      clearReveal();
    }
  };
  // A skipped capture rejects ready but still runs the update callback.
  reveal.transition.ready.catch(() => {});
  reveal.transition.finished.then(finish, finish);
}
