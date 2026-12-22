// Bound the active ribbon even on tall phones and high-resolution displays.
function waveGrid(width, height) {
  const size = Math.max(10, Math.ceil(Math.max(width, height) / 108));
  const cols = Math.ceil(width / size);
  const rows = Math.ceil(height / size);
  return { size, cols, rows, radius: Math.max(4, Math.ceil(cols / 15)) };
}

// Both ripples move with the eased clock so the crest never folds back.
function waveEdge(progress, row, columns) {
  const t =
    progress - (0.38 * Math.sin(2 * Math.PI * progress)) / (2 * Math.PI);
  const amplitude = Math.min(1, columns / 55);
  const ripple =
    4.4 * Math.sin(row * 0.17 - t * 4.2) +
    1.4 * Math.sin(row * 0.39 + t * 5.1) +
    0.45 * Math.cos(row * 0.87 - t * 2);
  const margin = Math.max(4, Math.ceil(columns / 15)) + 6.3 * amplitude;
  return columns + margin - t * (columns + 2 * margin) + amplitude * ripple;
}

module.exports = { waveGrid, waveEdge };
