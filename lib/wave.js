const duration = 1350;
const radius = 3;

function waveGrid(width, height) {
  const size = Math.max(19, Math.ceil(Math.max(width, height) / 54));
  const cols = Math.ceil(width / size);
  const rows = Math.ceil(height / size);
  return { size, cols, rows, radius };
}

// Ease into and out of the original wave without a rush through the middle.
function waveEdge(progress, row, columns) {
  const t =
    progress - (0.14 * Math.sin(2 * Math.PI * progress)) / (2 * Math.PI);
  const margin = radius + 3;
  return (
    columns +
    margin -
    t * (columns + 2 * margin) +
    2.3 * Math.sin(row * 0.38 - t * 4) +
    0.7 * Math.sin(row * 0.91 + t * 6)
  );
}

module.exports = { duration, waveGrid, waveEdge };
