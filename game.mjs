// Every occupied point stores P(black) as an integer percentage.
export const BLACK = 1, WHITE = 2;
export const defaults = Object.freeze({ size: 15, first: BLACK, budget: 5, strong: 90, weak: 70, ai: false });
export const other = side => 3 - side;
export const coord = (i, n) => String.fromCharCode(65 + i % n) + (1 + Math.floor(i / n));
export const stones = (rules, side) => [rules.strong, rules.weak].map(p => side === BLACK ? p : 100 - p);

const geometry = new Map();
function windows(n) {
  if (!geometry.has(n)) {
    const list = [];
    const byPoint = Array.from({ length: n * n }, () => []);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) {
        if (x + dx * 4 < 0 || x + dx * 4 >= n || y + dy * 4 >= n) continue;
        const line = Array.from({ length: 5 }, (_, k) => x + dx * k + n * (y + dy * k));
        list.push(line);
        for (const i of line) byPoint[i].push(line);
      }
    }
    geometry.set(n, {list, byPoint});
  }
  return geometry.get(n);
}

export function winningLines(colors, n) {
  const lines = [[], [], []];
  for (const line of windows(n).list) {
    const side = colors[line[0]];
    if (side && line.every(i => colors[i] === side)) lines[side].push(line);
  }
  return lines;
}

export function collapse(board, n, observer, rng = Math.random) {
  const colors = board.map(p => p ? (rng() * 100 < p ? BLACK : WHITE) : 0);
  const lines = winningLines(colors, n);
  const winner = lines[observer].length ? observer : lines[other(observer)].length ? other(observer) : 0;
  return { colors, lines, winner };
}

export class Game {
  constructor(rules = {}) {
    this.rules = { ...defaults, ...rules };
    const {size, first, budget} = this.rules;
    this.history = [{
      board: Array(size * size).fill(0), side: first, left: [0, budget, budget],
      blocked: [false, false, false], phase: 'place', move: 0, last: -1, event: 'start'
    }];
  }
  get state() { return this.history.at(-1); }
  push(changes) { this.history.push({ ...this.state, ...changes }); }
  place(i, p) {
    const s = this.state, options = stones(this.rules, s.side);
    if (s.phase !== 'place' || s.board[i] !== 0 || !options.includes(p) ||
        (s.blocked[s.side] && p === options[0])) return false;
    const board = s.board.slice(), blocked = s.blocked.slice();
    board[i] = p;
    blocked[s.side] = p === options[0];
    this.push({phase: 'decide', last: i, move: s.move + 1, board, blocked, event: 'put'});
    if (this.state.move === board.length) this.observe(Math.random, true);
    else if (!s.left[s.side]) this.pass();
    return true;
  }
  pass() {
    const s = this.state;
    if (s.phase !== 'decide') return false;
    this.push({phase: 'place', side: other(s.side), event: 'pass'});
    return true;
  }
  observe(rng = Math.random, full = false) {
    const s = this.state, left = s.left.slice();
    if (s.phase !== 'decide' || (!left[s.side] && !full)) return false;
    if (!full) left[s.side]--;
    const result = collapse(s.board, this.rules.size, s.side, rng);
    const done = result.winner || full || !(left[BLACK] + left[WHITE]);
    this.push({phase: done ? 'done' : 'reveal', left, result, event: full ? 'full' : 'observe'});
    return true;
  }
  resume() {
    const s = this.state;
    if (s.phase !== 'reveal') return false;
    this.push({phase: 'place', result: null, side: other(s.side), event: 'restore'});
    return true;
  }
  undoIndex() {
    // In solo mode roll back the computer reply along with the human move.
    return this.history.findLastIndex(s => s.event === 'put' && (!this.rules.ai || s.side === BLACK));
  }
  undo() {
    const i = this.undoIndex();
    if (i < 1) return false;
    this.history.length = i;
    return true;
  }
}

export function hasFivePoints(board, n) {
  return windows(n).list.some(line => line.every(i => board[i] > 0));
}

// A shared trial samples each participating point once, including intersections
// shared by multiple possible lines. The observer wins simultaneous fives.
export function forecast(board, n, observer, samples = 5000, rng = Math.random) {
  const lines = windows(n).list.filter(line => line.every(i => board[i] > 0));
  if (!lines.length) return [1, 0, 0];
  const points = [...new Set(lines.flat())];
  const draws = new Uint8Array(board.length), counts = [0, 0, 0];
  for (let t = 0; t < samples; t++) {
    for (const i of points) draws[i] = rng() * 100 < board[i] ? BLACK : WHITE;
    let winner = 0;
    for (const [a,b,c,d,e] of lines) {
      const side = draws[a];
      if (draws[b] !== side || draws[c] !== side || draws[d] !== side || draws[e] !== side) continue;
      winner = side;
      if (winner === observer) break;
    }
    counts[winner]++;
  }
  return counts.map(count => count / samples);
}

// Rank open lines on both sides before sampling the most promising positions.
export function chooseMove(game, rng = Math.random) {
  const {board, side, blocked, move, left} = game.state, {size: n} = game.rules;
  const p = stones(game.rules, side)[Number(blocked[side])];
  if (!move) return { i: Math.floor(n*n/2), p, observe: false };
  const {byPoint} = windows(n), candidates = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i]) continue;
    const dist = Math.hypot(i % n - (n-1)/2, Math.floor(i/n) - (n-1)/2);
    let value = -dist * .12 + rng() * .85;
    for (const line of byPoint[i]) {
      let own = 1, rival = 1, count = 0;
      for (const k of line) if (board[k]) {
        const q = side === BLACK ? board[k]/100 : 1 - board[k]/100;
        own *= q;
        rival *= 1 - q;
        count++;
      }
      if (!count) continue;
      const scale = [0, 1, 5, 27, 110][count];
      value += scale * (own + (count >= 3 ? 1.23 : .85) * rival);
    }
    candidates.push({i, p, value, observe: false});
  }
  const best = candidates.sort((a,b) => b.value - a.value).slice(0, 8);
  for (const candidate of best) {
    const trial = board.slice();
    trial[candidate.i] = p;
    const odds = forecast(trial, n, side, 400, rng);
    const win = odds[side], loss = odds[other(side)];
    candidate.value += 130 * win - 95 * loss;
    const threshold = left[side] === 1 ? .25 : left[side] === 2 ? .15 : .075;
    candidate.observe = left[side] > 0 && win >= threshold && win >= loss * .9;
  }
  return best.sort((a,b) => b.value - a.value)[0];
}
