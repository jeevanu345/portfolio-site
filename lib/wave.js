// Leave room for a three-tile curl at both edges of the viewport.
exports.waveEdge = (progress, row, columns) =>
  columns +
  6 -
  progress * (columns + 12) +
  2.3 * Math.sin(row * 0.38 - progress * 4) +
  0.7 * Math.sin(row * 0.91 + progress * 6);
