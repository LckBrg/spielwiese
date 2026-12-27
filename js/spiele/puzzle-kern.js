export const TEILZAHLEN = [4, 9, 16, 25, 36, 49, 64, 100];
const ERLAUBTE_TEILE = new Set(TEILZAHLEN);

function hash(a, b, seed) {
  let value = Math.imul((a + 11) | 0, 0x45d9f3b) ^ Math.imul((b + 17) | 0, 0x119de1f3) ^ Math.imul((seed + 23) | 0, 0x3449);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return (value ^ (value >>> 16)) >>> 0;
}

function horizontal(col, row, seed) { return hash(col, row, seed) % 2 ? 1 : -1; }
function vertical(col, row, seed) { return hash(row, col, seed + 41) % 2 ? 1 : -1; }

export function edgeCodes(col, row, cols, rows, seed = 1) {
  return {
    top: row === 0 ? 0 : -vertical(col, row - 1, seed),
    right: col === cols - 1 ? 0 : horizontal(col, row, seed),
    bottom: row === rows - 1 ? 0 : vertical(col, row, seed),
    left: col === 0 ? 0 : -horizontal(col - 1, row, seed)
  };
}

export function edgesMatch(a, side, b) {
  const opposite = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' }[side];
  return Boolean(opposite) && a.edges[side] + b.edges[opposite] === 0;
}

export function createPuzzle(pieceCount = 9, seed = 27) {
  if (!ERLAUBTE_TEILE.has(pieceCount)) throw new RangeError('Diese Teilezahl gibt es nicht.');
  const cols = Math.sqrt(pieceCount);
  const rows = cols;
  const pieces = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      pieces.push({
        id: `teil-${row}-${col}`,
        row,
        col,
        targetRow: row,
        targetCol: col,
        edges: edgeCodes(col, row, cols, rows, seed),
        placed: false,
        position: null
      });
    }
  }
  return { pieceCount, cols, rows, seed, pieces };
}

function randomStep(seed, index) {
  let value = (seed ^ Math.imul(index + 1, 0x9e3779b9)) >>> 0;
  value = Math.imul(value ^ (value >>> 16), 0x7feb352d);
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b);
  return (value ^ (value >>> 16)) >>> 0;
}

export function scatterPieces(puzzle, tileSize = 58, gap = 7, tab = 12) {
  const count = puzzle.pieceCount;
  const slots = Array.from({ length: count }, (_, index) => ({
    x: tab + (index % puzzle.cols) * (tileSize + tab * 2 + gap),
    y: tab + Math.floor(index / puzzle.cols) * (tileSize + tab * 2 + gap)
  }));
  const order = Array.from({ length: count }, (_, index) => index).sort((a, b) => randomStep(puzzle.seed, a) - randomStep(puzzle.seed, b));
  if (order.every((slot, index) => slot === index)) order.reverse();
  return puzzle.pieces.map((piece, index) => ({
    ...piece,
    edges: { ...piece.edges },
    position: { ...slots[order[index]] },
    placed: false
  }));
}

export function pieceShape(edges, width = 100, height = 100, tab = 12) {
  const sides = [
    { name: 'top', start: [0, 0], end: [width, 0], tangent: [1, 0], normal: [0, -1], span: width },
    { name: 'right', start: [width, 0], end: [width, height], tangent: [0, 1], normal: [1, 0], span: height },
    { name: 'bottom', start: [width, height], end: [0, height], tangent: [-1, 0], normal: [0, 1], span: width },
    { name: 'left', start: [0, height], end: [0, 0], tangent: [0, -1], normal: [-1, 0], span: height }
  ];
  const commands = [`M ${sides[0].start[0]} ${sides[0].start[1]}`];
  for (const side of sides) {
    const code = edges[side.name] ?? 0;
    if (!code) {
      commands.push(`L ${side.end[0]} ${side.end[1]}`);
      continue;
    }
    const point = (along, out = 0) => [
      side.start[0] + side.tangent[0] * side.span * along + side.normal[0] * out,
      side.start[1] + side.tangent[1] * side.span * along + side.normal[1] * out
    ];
    const z = (along, out) => point(along, code * tab * out).map(v => Math.round(v * 1000) / 1000).join(' ');
    commands.push(`L ${z(0.37, 0)} C ${z(0.45, 0)} ${z(0.46, 0.2)} ${z(0.42, 0.45)} C ${z(0.27, 1.2)} ${z(0.73, 1.2)} ${z(0.58, 0.45)} C ${z(0.54, 0.2)} ${z(0.55, 0)} ${z(0.63, 0)} L ${side.end[0]} ${side.end[1]}`);
  }
  commands.push('Z');
  return commands.join(' ');
}

export function snapPosition(position, target, threshold) {
  const distance = Math.hypot(position.x - target.x, position.y - target.y);
  return { snapped: distance <= threshold, distance, position: distance <= threshold ? { ...target } : { ...position } };
}

export function puzzleSolved(pieces) {
  return pieces.every((piece) => piece.placed && piece.row === piece.targetRow && piece.col === piece.targetCol);
}

export function nonOverlapping(positions, width, height, gap = 0) {
  for (let i = 0; i < positions.length; i += 1) {
    for (let j = i + 1; j < positions.length; j += 1) {
      const a = positions[i];
      const b = positions[j];
      if (a.x < b.x + width + gap && a.x + width + gap > b.x && a.y < b.y + height + gap && a.y + height + gap > b.y) return false;
    }
  }
  return true;
}
