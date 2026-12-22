// The monitor shows a 448 x 360 crop of the original pixel landscape.
// The sky and water share a clock and use landscape pixel coordinates.
const stars = [
  [21, 4],
  [51, 65],
  [77, 24],
  [97, 37],
  [176, 45],
  [205, 18],
  [272, 68],
  [309, 13],
  [330, 16],
  [380, 46],
  [413, 25],
  [139, 14],
];

// Horizontal offset, vertical offset and half wingspan in a loose formation.
const flock = [
  [0, 0, 7],
  [-17, -10, 6],
  [-21, 10, 6],
  [-37, -18, 5],
  [-44, 16, 5],
  [-59, -7, 6],
  [-73, 8, 5],
];
const turn = Math.PI * 2;

function shine(ctx, t) {
  stars.forEach(([x, y], i) => {
    const phase = (t * turn) / (2.3 + (i % 5) * 0.46) + i * 2.4;
    const light = (1 + Math.cos(phase)) / 2;
    const glint = light ** 5;
    const ray = Math.round(1 + glint * 3);

    // A faint diamond of light under the warm cross and white core.
    ctx.fillStyle = '#ffd391';
    ctx.globalAlpha = 0.18 * glint;
    ctx.fillRect(x - 3, y - 2, 7, 5);
    ctx.fillRect(x - 2, y - 3, 5, 7);
    ctx.globalAlpha = 0.18 + light * 0.82;
    ctx.fillRect(x - ray, y, 2 * ray + 1, 1);
    ctx.fillRect(x, y - ray - 1, 1, 2 * ray + 3);
    ctx.fillStyle = '#fffce2';
    ctx.globalAlpha = 0.45 + light * 0.55;
    ctx.fillRect(x - 1, y - 1, 2, 2);
  });
  ctx.globalAlpha = 1;
}

function fly(ctx, t) {
  ctx.fillStyle = '#13152f';
  flock.forEach(([dx, dy, span], i) => {
    // Wrap beyond the bezel. Dip into the valley, then climb over the ridge.
    const phase = i * 2.3;
    const x = Math.round(
      ((t * 28 + 286 + dx) % 496) - 24 + 3 * Math.sin(t + phase)
    );
    const valley = Math.sin((Math.PI * (x - 24)) / 448);
    const drift = Math.sin(1.5 * t + phase);
    const y = Math.round(91 + 54 * valley + dy + 4 * drift);

    // Short runs of flaps alternate with gliding. The tips trail the elbows.
    const beat = t * turn * (2.1 + i * 0.06) + phase;
    const effort = Math.min(1, Math.max(0, 0.65 + Math.sin(2 * t + phase)));
    const elbow = -1.5 - effort * Math.sin(beat) * 1.6;
    const tip = -2 + effort * (1 - 4 * Math.sin(beat - 0.7));
    ctx.fillRect(x - 1, y, 3, 2);
    for (let wing = -1; wing <= 1; wing += 2) {
      let previous = 0;
      for (let pixel = 1; pixel <= span; pixel++) {
        const u = pixel / span;
        const height = 2 * u * (1 - u) * elbow + u * u * tip;
        const offset = Math.round(height + wing * u * drift);
        ctx.fillRect(
          x + wing * pixel,
          y + Math.min(previous, offset),
          1,
          Math.abs(offset - previous) + 1
        );
        previous = offset;
      }
    }
  });
}

exports.drawSky = function drawSky(ctx, seconds) {
  ctx.clearRect(0, 0, 448, 180);
  shine(ctx, seconds);
  fly(ctx, seconds);
};

// Rows 232–327 of the same 448px crop. The sun is at x=418 in the
// landscape, 119px in from the left of the cropped monitor.
const lakeWidth = 448;
const lakeHeight = 96;
const horizon = 232;
const sunX = 418 - 119;

// Read the landscape once. Subsequent frames never read back the canvas.
exports.createLake = function createLake(image) {
  const strip = document.createElement('canvas');
  strip.width = lakeWidth;
  strip.height = lakeHeight;
  const ctx = strip.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(image, -119, -horizon);
  const source = ctx.getImageData(0, 0, lakeWidth, lakeHeight).data;
  const frame = ctx.createImageData(lakeWidth, lakeHeight);
  return (screen, seconds) => {
    animateLake(source, frame.data, seconds);
    screen.putImageData(frame, 0, horizon);
  };
};

// Exclude indigo shoreline and pine silhouettes, plus the tower's lit windows.
function water(source, i) {
  return (
    source[i] > 0x24 &&
    !(source[i] === 255 && source[i + 1] === 149 && source[i + 2] === 108)
  );
}

function animateLake(source, out, t) {
  for (let y = 0; y < lakeHeight; y++) {
    const row = y * lakeWidth;
    const depth = y / lakeHeight;
    const phase = y * 1.71 + Math.sin(y * 9.2);
    const drift = Math.sin(phase + t * 1.65) * (1.8 + depth * 5);
    const width = 18 + y * 0.57;
    const center = sunX + 4 * Math.sin(y * 0.34 - t * 1.7);
    const swell = 0.5 + 0.5 * Math.sin(y * 0.9 - t * 3.2);
    for (let x = 0; x < lakeWidth; x++) {
      const i = 4 * (row + x);
      if (!water(source, i)) {
        out[i + 3] = 0;
        continue;
      }

      // Slide short wave crests along each row, never sampling a silhouette.
      const crest = Math.sin(x / (6 + 7 * depth) + phase - 2.5 * t);
      const offset = Math.round(drift + crest * (1.2 + depth));
      const sample = i + offset * 4;
      const j =
        x + offset >= 0 && x + offset < lakeWidth && water(source, sample)
          ? sample
          : i;
      const shade = 0.96 + 0.045 * crest;
      let r = source[j] * shade;
      let g = source[j + 1] * shade;
      let b = source[j + 2] * shade;

      const distance = Math.abs(x - center) / width;
      if (distance < 1.3) {
        // Break the reflected sun into glints, wider and dimmer in the foreground.
        const intensity = (1 - depth) * Math.min(1, 1.3 - distance);
        const shine = Math.max(0, crest + 0.6 * swell - 0.72) * intensity;
        const gold = source[j + 1] > 200 ? 0.35 * (1 - swell) : 0;
        r += (255 - r) * shine;
        g += (250 - g) * shine - gold * 162;
        b += (196 - b) * shine - gold * 110;
      }
      out[i] = r;
      out[i + 1] = g;
      out[i + 2] = b;
      out[i + 3] = 255;
    }
  }
}
exports.animateLake = animateLake;
