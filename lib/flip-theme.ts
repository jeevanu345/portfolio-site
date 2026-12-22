import { duration, waveEdge, waveGrid } from './wave';

type Transition = {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition(): void;
};
type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => Transition;
};
let switching = false;

export function flipTheme(update: () => void) {
  const doc = document as TransitionDocument;
  const root = doc.documentElement;
  if (switching) return;
  if (
    !doc.startViewTransition ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    update();
    return;
  }

  // The browser keeps the old page as a snapshot. Only the moving band
  // needs drawing, using one transparent canvas regardless of screen size.
  const canvas = doc.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return update();
  const width = innerWidth;
  const height = innerHeight;
  const { size, cols, rows, radius } = waveGrid(width, height);
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.scale(scale, scale);
  const colors = () => {
    const style = getComputedStyle(root);
    return ['--background', '--primary', '--foreground'].map(key =>
      style.getPropertyValue(key)
    );
  };
  const before = colors();
  canvas.className = 'flip-wave';
  canvas.setAttribute('aria-hidden', 'true');
  switching = true;
  root.classList.add('flipping');
  let id = 0;
  const interrupt = () => transition.skipTransition();
  function cleanup() {
    window.removeEventListener('resize', interrupt);
    cancelAnimationFrame(id);
    canvas.remove();
    root.classList.remove('flipping');
    root.style.removeProperty('--wave-clip');
    switching = false;
  }
  let transition: Transition;
  let applied = false;
  try {
    transition = doc.startViewTransition(() => {
      applied = true;
      update();
      doc.body.append(canvas);
    });
  } catch {
    cleanup();
    if (!applied) update();
    return;
  }
  window.addEventListener('resize', interrupt, { once: true });
  transition.finished.then(cleanup, cleanup);
  transition.ready
    .then(() => {
      const after = colors();
      const start = performance.now();
      function draw(now: number) {
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        const points = ['0 0'];
        ctx!.clearRect(0, 0, width, height);
        for (let row = 0; row < rows; row++) {
          const edge = waveEdge(t, row, cols);
          const x = Math.round(edge) * size;
          const y = row * size;
          points.push(x + 'px ' + y + 'px', x + 'px ' + (y + size) + 'px');
          for (
            let col = Math.floor(edge - radius);
            col <= edge + radius;
            col++
          ) {
            if (col < 0 || col >= cols) continue;
            const phase = (col + 0.5 - edge) / radius;
            if (Math.abs(phase) >= 1) continue;
            const face = phase < 0 ? before : after;
            const turn = Math.sin(Math.PI * 0.5 * Math.abs(phase));
            const w = Math.max(1, (size - 1) * turn);
            const left = col * size + (size - w) / 2;
            const depth = (1 - turn) * size * 0.11 * Math.sign(phase);
            ctx!.globalAlpha = 1 - phase ** 2;
            ctx!.fillStyle = face[1];
            ctx!.fillRect(col * size, y, size, size);
            ctx!.fillStyle = face[0];
            ctx!.beginPath();
            ctx!.moveTo(left, y + depth);
            ctx!.lineTo(left + w, y - depth);
            ctx!.lineTo(left + w, y + size + depth - 1);
            ctx!.lineTo(left, y + size - depth - 1);
            ctx!.fill();
            ctx!.globalAlpha = (1 - turn) * 0.32;
            ctx!.fillStyle = face[2];
            ctx!.fill();
          }
        }
        root.style.setProperty(
          '--wave-clip',
          'polygon(' + points.join(',') + ',0 ' + rows * size + 'px)'
        );
        if (t < 1) id = requestAnimationFrame(draw);
        else transition.skipTransition();
      }
      draw(start);
    })
    .catch(() => transition.skipTransition());
}
