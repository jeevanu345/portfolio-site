// The monitor shows a 448 x 360 crop of the original pixel landscape.
// Only the upper half needs redrawing. Coordinates are in landscape pixels.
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
