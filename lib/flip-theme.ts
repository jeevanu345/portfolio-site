import { waveEdge, waveGrid } from './wave';

type Transition = {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition(): void;
};
type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => Transition;
};
// Pre-render the turn once. Each square on the live canvas is one blit,
// including the receding edge, hinge shadow and highlight on the rim.
const frames = 64;
function makeTurns(size: number, before: string[], after: string[]) {
  const strip = document.createElement('canvas');
  strip.width = size * (frames + 1);
  strip.height = size;
  const pen = strip.getContext('2d');
  if (!pen) return null;
  for (let i = 0; i <= frames; i++) {
    const phase = (i / frames) * 2 - 1;
    const [paper, accent, ink] = phase < 0 ? before : after;
    const angle = ((1 - Math.abs(phase)) * Math.PI) / 2;
    const tilt = Math.sin(angle);
    const side = phase < 0 ? 1 : -1;
    const half = size / 2;
    const span = (half - 0.5) * Math.cos(angle);
    const near = half - 0.5;
    const far = near * (1 - 0.34 * tilt);
    pen.save();
    pen.translate(size * i + half, half);
    pen.scale(side, 1);
    pen.fillStyle = paper;
    pen.fillRect(-half, -half, size, size);
    pen.globalAlpha = 0.12 + 0.8 * tilt ** 3;
    pen.fillStyle = accent;
    pen.fillRect(-half, -half, size, size);
    pen.globalAlpha = tilt * 0.48;
    pen.fillStyle = '#100e19';
    pen.fillRect(-half, -half, half, size);
    pen.beginPath();
    pen.moveTo(-span, -far);
    pen.lineTo(span, -near);
    pen.lineTo(span, near);
    pen.lineTo(-span, far);
    pen.closePath();
    pen.globalAlpha = 1;
    pen.fillStyle = paper;
    pen.fill();
    pen.globalAlpha = tilt * 0.26;
    pen.fillStyle = ink;
    pen.fill();
    pen.fillStyle = '#fff';
    pen.globalAlpha = tilt * 0.9;
    pen.fillRect(Math.round(span), -near, 1, near * 2);
    pen.restore();
  }
  return strip;
}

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
  const scale = Math.min(2, Math.max(1, Math.ceil(devicePixelRatio)));
  const pixel = size * scale;
  canvas.width = width * scale;
  canvas.height = height * scale;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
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
      const strip = makeTurns(pixel, before, colors());
      if (!strip) return transition.skipTransition();
      const start = performance.now();
      function draw(now: number) {
        const t = Math.min(1, Math.max(0, (now - start) / 760));
        const points = ['0 0'];
        ctx!.clearRect(0, 0, canvas.width, canvas.height);
        for (let row = 0; row < rows; row++) {
          const edge = waveEdge(t, row, cols);
          const x = Math.round(edge) * size;
          const y = row * size;
          points.push(x + 'px ' + y + 'px', x + 'px ' + (y + size) + 'px');
          const first = Math.max(0, Math.floor(edge - radius - 1));
          const end = Math.min(cols, Math.ceil(edge + radius + 1));
          for (let col = first; col < end; col++) {
            // Stable sub-tile offsets break up the crest without random flicker.
            const lag =
              (((row * 37 + col * 17 + row * col * 7) % 23) - 11) / 24;
            const phase = (col + 0.5 - edge + lag) / radius;
            if (Math.abs(phase) >= 1) continue;
            const frame = Math.round(((phase + 1) * frames) / 2);
            ctx!.globalAlpha = 1 - phase ** 4;
            ctx!.drawImage(
              strip!,
              frame * pixel,
              0,
              pixel,
              pixel,
              col * pixel,
              row * pixel,
              pixel,
              pixel
            );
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
