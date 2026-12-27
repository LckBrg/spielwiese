const RICHTUNGEN = Object.freeze([
  Object.freeze({ x: 0, y: -1, name: 'oben' }),
  Object.freeze({ x: 1, y: 0, name: 'rechts' }),
  Object.freeze({ x: 0, y: 1, name: 'unten' }),
  Object.freeze({ x: -1, y: 0, name: 'links' })
]);

const key = (punkt) => `${punkt.x},${punkt.y}`;
const gleich = (a, b) => a.x === b.x && a.y === b.y;
const richtungZu = (a, b) => RICHTUNGEN.findIndex((r) => a.x + r.x === b.x && a.y + r.y === b.y);
const gegenrichtung = (r) => (r + 2) % 4;

function tileForPath(path, index, bridge = false) {
  const vorher = richtungZu(path[index], path[index - 1]);
  const nachher = richtungZu(path[index], path[index + 1]);
  const connections = [vorher, nachher].sort((a, b) => a - b);
  return {
    id: `weg-${index}`,
    type: (connections[0] + 2) % 4 === connections[1] ? 'gerade' : 'kurve',
    connections,
    bridge,
    rotation: 0
  };
}

function freiePosition(cols, rows, route) {
  const benutzt = new Set(route.map(key));
  for (let y = rows - 1; y >= 0; y -= 1) {
    for (let x = cols - 1; x >= 0; x -= 1) {
      const pos = { x, y };
      if (!benutzt.has(key(pos))) return pos;
    }
  }
  return null;
}

const VORLAGEN = [
  { title: 'Zum Eisstand', cols: 3, rows: 3, route: [[0, 1], [1, 1], [2, 1], [2, 2]], target: 'Eisstand', figure: 'Kind im kleinen Eiswagen', obstacle: 'log' },
  { title: 'Zum Zoo', cols: 3, rows: 3, route: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]], target: 'Zoo', figure: 'Bär im Traktor', obstacle: 'sheep' },
  { title: 'Zum Spielplatz', cols: 3, rows: 3, route: [[0, 2], [0, 1], [1, 1], [2, 1], [2, 0]], target: 'Spielplatz', figure: 'Hase im Bus', obstacle: 'puddle' },
  { title: 'Zu Oma', cols: 4, rows: 3, route: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 0]], target: 'Oma', figure: 'Kind im kleinen Eiswagen', obstacle: 'river', bridgeAt: 3 },
  { title: 'Zum Teich', cols: 4, rows: 4, route: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [3, 2], [3, 3]], target: 'Teich', figure: 'Bär im Traktor', obstacle: 'rail' },
  { title: 'Zum Bauernhof', cols: 4, rows: 4, route: [[0, 3], [0, 2], [1, 2], [2, 2], [2, 1], [3, 1], [3, 0]], target: 'Bauernhof', figure: 'Hase im Bus', obstacle: 'sheep' },
  { title: 'Zum Leuchtturm', cols: 5, rows: 3, route: [[0, 1], [1, 1], [1, 0], [2, 0], [3, 0], [3, 1], [4, 1]], target: 'Leuchtturm', figure: 'Kind im kleinen Eiswagen', obstacle: 'river', bridgeAt: 3 },
  { title: 'Zum Markt', cols: 5, rows: 4, route: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 2], [4, 2], [4, 3]], target: 'Markt', figure: 'Bär im Traktor', obstacle: 'log' },
  { title: 'Zur Blumenwiese', cols: 5, rows: 4, route: [[0, 3], [1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [4, 2]], target: 'Blumenwiese', figure: 'Hase im Bus', obstacle: 'puddle' },
  { title: 'Zum Wolkenschloss', cols: 5, rows: 5, route: [[0, 4], [0, 3], [1, 3], [2, 3], [2, 2], [2, 1], [3, 1], [4, 1], [4, 0]], target: 'Wolkenschloss', figure: 'Kind im kleinen Eiswagen', obstacle: 'rail' },
  { title: 'Zum See', cols: 6, rows: 4, route: [[0, 2], [1, 2], [2, 2], [2, 1], [3, 1], [4, 1], [4, 2], [5, 2]], target: 'See', figure: 'Bär im Traktor', obstacle: 'river', bridgeAt: 4 },
  { title: 'Zum Picknick', cols: 6, rows: 5, route: [[0, 4], [1, 4], [2, 4], [2, 3], [2, 2], [3, 2], [4, 2], [4, 1], [5, 1]], target: 'Picknickplatz', figure: 'Hase im Bus', obstacle: 'sheep' },
  { title: 'Zum Waldhaus', cols: 6, rows: 5, route: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [3, 2], [3, 3], [4, 3], [5, 3], [5, 4]], target: 'Waldhaus', figure: 'Kind im kleinen Eiswagen', obstacle: 'river', bridgeAt: 7 },
  { title: 'Zur Musikbühne', cols: 6, rows: 5, route: [[0, 2], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [4, 2], [4, 3], [5, 3], [5, 4]], target: 'Musikbühne', figure: 'Bär im Traktor', obstacle: 'log' },
  { title: 'Zum Regenbogen', cols: 6, rows: 5, route: [[0, 4], [0, 3], [1, 3], [2, 3], [2, 2], [3, 2], [3, 1], [4, 1], [5, 1], [5, 0]], target: 'Regenbogen', figure: 'Hase im Bus', obstacle: 'puddle' },
  // Labyrinthe: Der Weg ist nicht vorgezeichnet, Steine versperren Felder. Der kürzeste Weg ist eindeutig.
  { title: 'Labyrinth 1', cols: 5, rows: 4, route: [[4, 3], [3, 3], [2, 3], [2, 2], [1, 2], [1, 1], [1, 0], [2, 0]], target: 'Eisstand', figure: 'Kind im kleinen Eiswagen', obstacle: 'log', steine: [[3, 0], [0, 1], [2, 1], [3, 2], [1, 3]] },
  { title: 'Labyrinth 2', cols: 5, rows: 5, route: [[0, 1], [0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [4, 1], [4, 2], [4, 3]], target: 'Zoo', figure: 'Bär im Traktor', obstacle: 'sheep', steine: [[4, 0], [1, 1], [2, 1], [2, 2], [3, 2], [3, 3], [4, 4]] },
  { title: 'Labyrinth 3', cols: 5, rows: 5, route: [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [4, 1], [4, 0]], target: 'Spielplatz', figure: 'Hase im Bus', obstacle: 'puddle', steine: [[0, 0], [3, 0], [2, 1], [1, 2], [2, 2], [4, 2], [2, 4], [3, 4]] },
  { title: 'Labyrinth 4', cols: 6, rows: 4, route: [[0, 3], [1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [4, 1], [4, 2], [5, 2], [5, 3]], target: 'Teich', figure: 'Kind im kleinen Eiswagen', obstacle: 'log', steine: [[0, 0], [0, 1], [5, 1], [0, 2], [2, 2], [3, 2], [3, 3], [4, 3]] },
  { title: 'Labyrinth 5', cols: 6, rows: 5, route: [[2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [3, 4], [4, 4], [4, 3], [5, 3], [5, 2]], target: 'Leuchtturm', figure: 'Bär im Traktor', obstacle: 'sheep', steine: [[3, 0], [0, 1], [1, 1], [3, 1], [4, 1], [0, 2], [3, 2], [4, 2], [3, 3], [5, 4]] },
  { title: 'Labyrinth 6', cols: 6, rows: 5, route: [[2, 4], [3, 4], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [1, 1], [0, 1], [0, 2]], target: 'Markt', figure: 'Hase im Bus', obstacle: 'puddle', steine: [[0, 0], [5, 0], [2, 1], [5, 1], [1, 2], [2, 2], [4, 2], [0, 3], [2, 3], [4, 3]] },
  { title: 'Labyrinth 7', cols: 6, rows: 5, route: [[3, 4], [2, 4], [1, 4], [1, 3], [1, 2], [2, 2], [2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [5, 3]], target: 'Bauernhof', figure: 'Kind im kleinen Eiswagen', obstacle: 'log', steine: [[2, 0], [1, 1], [5, 1], [3, 2], [5, 2], [2, 3], [3, 3], [0, 4], [4, 4], [5, 4]] },
  { title: 'Labyrinth 8', cols: 6, rows: 5, route: [[1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [0, 0]], target: 'Waldhaus', figure: 'Bär im Traktor', obstacle: 'sheep', steine: [[5, 0], [0, 1], [1, 1], [2, 1], [4, 1], [1, 2], [2, 2], [5, 2], [0, 3], [3, 3]] },
  { title: 'Labyrinth 9', cols: 6, rows: 5, route: [[2, 3], [3, 3], [3, 4], [4, 4], [5, 4], [5, 3], [5, 2], [5, 1], [4, 1], [3, 1], [2, 1], [1, 1], [1, 2]], target: 'Wolkenschloss', figure: 'Hase im Bus', obstacle: 'puddle', steine: [[0, 0], [1, 0], [2, 0], [2, 2], [3, 2], [4, 2], [1, 3], [4, 3], [2, 4]] },
  { title: 'Labyrinth 10', cols: 6, rows: 5, route: [[5, 0], [5, 1], [5, 2], [4, 2], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [1, 1], [1, 2], [0, 2], [0, 3], [0, 4]], target: 'Regenbogen', figure: 'Kind im kleinen Eiswagen', obstacle: 'log', steine: [[4, 0], [0, 1], [2, 1], [4, 1], [2, 2], [1, 3], [3, 3], [2, 4], [5, 4]] }
];

function makeLevel(source, index) {
  const route = source.route.map(([x, y]) => ({ x, y }));
  const bridgePos = source.bridgeAt === undefined ? null : route[source.bridgeAt];
  const solution = Object.create(null);
  for (let i = 1; i < route.length - 1; i += 1) {
    const tile = tileForPath(route, i, bridgePos !== null && equalPos(route[i], bridgePos));
    solution[key(route[i])] = tile;
  }
  const obstaclePos = source.obstacle === 'river' ? bridgePos : freiePosition(source.cols, source.rows, route);
  return {
    id: index + 1,
    title: source.title,
    cols: source.cols,
    rows: source.rows,
    route,
    start: route[0],
    goal: route.at(-1),
    offen: !!source.steine,
    steine: (source.steine || []).map(([x, y]) => key({ x, y })),
    target: source.target,
    figure: source.figure,
    solution,
    obstacle: { type: source.obstacle, pos: obstaclePos, routeIndex: source.bridgeAt ?? null }
  };
}

function equalPos(a, b) { return a.x === b.x && a.y === b.y; }

export const LEVELS = Object.freeze(VORLAGEN.map(makeLevel));
export const DIRECTIONS = RICHTUNGEN;

export function rotateConnections(connections, turns = 1) {
  const amount = ((turns % 4) + 4) % 4;
  return [...new Set(connections.map((dir) => (dir + amount) % 4))].sort((a, b) => a - b);
}

export function rotateTile(tile, turns = 1) {
  return { ...tile, connections: rotateConnections(tile.connections, turns), rotation: ((tile.rotation ?? 0) + turns + 4) % 4 };
}

export function sameConnections(a, b) {
  return a.length === b.length && [...a].sort((x, y) => x - y).every((value, index) => value === [...b].sort((x, y) => x - y)[index]);
}

export function validateLevel(level) {
  const errors = [];
  if (!Number.isInteger(level.cols) || !Number.isInteger(level.rows) || level.cols < 3 || level.rows < 3 || level.cols > 6 || level.rows > 5) errors.push('Rastergröße');
  if (!Array.isArray(level.route) || level.route.length < 3) return ['Weg fehlt'];
  const seen = new Set();
  level.route.forEach((point, index) => {
    if (point.x < 0 || point.x >= level.cols || point.y < 0 || point.y >= level.rows) errors.push('Weg außerhalb des Rasters');
    if (seen.has(key(point))) errors.push('Weg kreuzt sich');
    seen.add(key(point));
    if (index && Math.abs(point.x - level.route[index - 1].x) + Math.abs(point.y - level.route[index - 1].y) !== 1) errors.push('Weg ist nicht zusammenhängend');
  });
  if (!equalPos(level.start, level.route[0]) || !equalPos(level.goal, level.route.at(-1))) errors.push('Start oder Ziel passt nicht');
  for (let i = 1; i < level.route.length - 1; i += 1) {
    const pos = level.route[i];
    const tile = level.solution[key(pos)];
    const expected = tileForPath(level.route, i, level.obstacle.type === 'river' && i === level.obstacle.routeIndex);
    if (!tile || !sameConnections(tile.connections, expected.connections)) errors.push(`Straße fehlt bei ${key(pos)}`);
    if (level.obstacle.type === 'river' && i === level.obstacle.routeIndex && !tile?.bridge) errors.push('Flussbrücke fehlt');
  }
  if (!level.obstacle || !['river', 'log', 'sheep', 'puddle', 'rail'].includes(level.obstacle.type)) errors.push('Hindernis ungültig');
  if (level.obstacle.type !== 'river' && seen.has(key(level.obstacle.pos))) errors.push('Hindernis blockiert den Lösungsweg');
  if (level.obstacle.type === 'river' && !level.obstacle.pos) errors.push('Brückenposition fehlt');
  return errors;
}

function mapOfTiles(placed) {
  if (placed instanceof Map) return placed;
  if (Array.isArray(placed)) return new Map(placed.map((tile) => [key(tile.pos), tile]));
  return new Map(Object.entries(placed ?? {}));
}

export function findPath(level, placed) {
  const tiles = mapOfTiles(placed);
  const start = level.start;
  const goal = level.goal;
  const queue = [{ pos: start, path: [start], incoming: null }];
  const visited = new Set([key(start)]);
  while (queue.length) {
    const current = queue.shift();
    for (let dir = 0; dir < 4; dir += 1) {
      if (current.incoming !== null && dir === current.incoming) continue;
      const next = { x: current.pos.x + RICHTUNGEN[dir].x, y: current.pos.y + RICHTUNGEN[dir].y };
      if (next.x < 0 || next.y < 0 || next.x >= level.cols || next.y >= level.rows) continue;
      if (equalPos(next, goal)) {
        if (current.pos.x + RICHTUNGEN[dir].x === goal.x && current.pos.y + RICHTUNGEN[dir].y === goal.y) {
          const backFromGoal = directionTo(goal, current.pos);
          const previousRouteCell = level.route?.length > 2 ? level.route.at(-2) : null;
          const requiredGoalSide = previousRouteCell && !level.offen ? directionTo(goal, previousRouteCell) : null;
          const currentTile = tiles.get(key(current.pos));
          if (currentTile && currentTile.connections.includes(dir) && (requiredGoalSide === null || backFromGoal === requiredGoalSide)) return [...current.path, goal];
        }
        continue;
      }
      const tile = tiles.get(key(next));
      if (!tile || !tile.connections.includes(gegenrichtung(dir))) continue;
      const tileKey = key(next);
      if (visited.has(tileKey)) continue;
      visited.add(tileKey);
      queue.push({ pos: next, path: [...current.path, next], incoming: gegenrichtung(dir) });
    }
  }
  return null;
}

function directionTo(a, b) { return richtungZu(a, b); }

export function driveProgress(level, placed) {
  const tiles = mapOfTiles(placed);
  const reached = [level.start];
  for (let i = 1; i < level.route.length - 1; i += 1) {
    const pos = level.route[i];
    const tile = tiles.get(key(pos));
    const expected = level.solution[key(pos)];
    const previous = level.route[i - 1];
    const next = level.route[i + 1];
    const a = directionTo(pos, previous);
    const b = directionTo(pos, next);
    if (!tile || !tile.connections.includes(a) || !tile.connections.includes(b) || (expected.bridge && !tile.bridge)) {
      return { path: reached, haltedAt: pos, complete: false };
    }
    reached.push(pos);
  }
  reached.push(level.goal);
  return { path: reached, haltedAt: null, complete: true };
}

/** Wie viele Teile verdreht beginnen. Weg 4 führt nur die Brücke ein, Weg 5 nur das Drehen mit zwei Teilen. */
export function verdrehte(nr, anzahl) { return nr < 4 ? 0 : nr === 4 ? Math.min(2, anzahl) : anzahl; }

/** Dreht die ersten Teile zufällig. Bei „sicher“ liegt danach jedes davon wirklich verkehrt. */
export function verdrehe(teile, menge, sicher = false, zufall = Math.random) {
  return teile.map((t, i) => i >= menge ? t : rotateTile(t, !sicher ? Math.floor(zufall() * 4) : t.type === 'gerade' ? 1 : 1 + Math.floor(zufall() * 3)));
}

export function createInventory(level) {
  return Object.values(level.solution).map((tile) => ({ ...tile, connections: [...tile.connections] }));
}

export function challengeAction(type) {
  return ({ log: 'drag', sheep: 'tap', puddle: 'rub', rail: 'wait', river: 'bridge' })[type] ?? null;
}

export function resolveObstacle(obstacle, action) {
  return action === challengeAction(obstacle.type);
}

export function proveLevel(level) {
  const errors = validateLevel(level);
  const route = findPath(level, level.solution);
  if (!route || route.length !== level.route.length) errors.push('Suchlauf findet den Musterweg nicht');
  const progress = driveProgress(level, level.solution);
  if (!progress.complete) errors.push('Fahrt hält trotz Musterbelegung an');
  if (!resolveObstacle(level.obstacle, challengeAction(level.obstacle.type))) errors.push('Hindernis ist nicht lösbar');
  return { ok: errors.length === 0, errors, route };
}

export function positionKey(pos) { return key(pos); }
