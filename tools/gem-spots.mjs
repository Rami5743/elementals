#!/usr/bin/env node
// Where can a gem go so that it is worth a small detour?
//
//   node tools/gem-spots.mjs <id> [--top 3] [--every 30]
//
// The kit's own rule is that a gem should reward a small detour or a clever move. A gem on the
// path the solution already walks is no reward, and a gem placed by eye may be out of reach. This
// searches the real simulation instead: it replays the level's recorded solution, and at regular
// moments when a player is standing still enough to leave, tries short excursions — walk out left
// or right for a while, with or without a jump, and walk back — while everyone else stands still.
// An excursion counts only if the player comes back to where they left, and the rest of the
// recorded solution, resumed from there, still wins with no deaths. For each player it then
// prints the tiles such an excursion reaches that the solution never passes through, with the
// cheapest detour found for each.
//
// It proposes; it does not edit. Put the gem at a proposed tile (as {type: "gem", element, x, y}),
// then teach that player's script the detour (the moment and the move are printed), and run
// `node kit.mjs check <id>` — the solution must take every gem within par.
import fs from 'node:fs';
import path from 'node:path';
import { buildWorld, createState, stepGame, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, PHYSIQUE } from '../kit.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 ? Number(args[i + 1]) : dflt; };
const TOP = opt('top', 3), EVERY = opt('every', 30);
if (!id) { console.error('usage: node tools/gem-spots.mjs <id> [--top 3] [--every 30]'); process.exit(1); }

const dir = path.join(ROOT, 'levels', id);
const level = JSON.parse(fs.readFileSync(path.join(dir, 'level.json'), 'utf8'));
const replayFile = fs.readdirSync(path.join(dir, 'replays')).find((f) => f.endsWith('.json'));
if (!replayFile) { console.error(`${id}: no recorded replay — run node kit.mjs check ${id} first`); process.exit(1); }
const replay = JSON.parse(fs.readFileSync(path.join(dir, 'replays', replayFile), 'utf8'));
const els = replay.elements;
const world = buildWorld(level, els);
const frames = replay.inputs.map((runs) => { const out = []; for (const [n, b] of runs) for (let i = 0; i < n; i++) out.push(b); return out; });
const LEN = Math.max(...frames.map((f) => f.length));
const step = (s, inputs) => stepGame(world, s, inputs);

/** The tile under a player's centre: where a gem's 20 px pickup box is sure to be crossed. */
const centreTile = (p, el) => `${Math.floor((p.x + PHYSIQUE[el].w / 2) / TILE)},${Math.floor((p.y + PHYSIQUE[el].h / 2) / TILE)}`;

// Tiles a gem may not sit on: anything but air, and anything an entity already occupies.
const taken = new Set();
for (const e of level.entities) for (let x = e.x ?? 0; x < (e.x ?? 0) + (e.w ?? 1); x++) for (let y = e.y ?? 0; y < (e.y ?? 0) + (e.h ?? 1); y++) taken.add(`${x},${y}`);
const free = (k) => { const [x, y] = k.split(',').map(Number); return level.tiles[y]?.[x] === '.' && !taken.has(k); };

// 1. Replay once: every tile each player's centre passes, and a snapshot at each moment worth leaving from.
const onPath = els.map(() => new Set());
const snaps = [];
let s = createState(world, { seed: replay.seed });
for (let t = 0; t < LEN && s.phase !== 'won'; t++) {
  if (t % EVERY === 0 && t > 0) snaps.push({ t, s: structuredClone(s) });
  s = step(s, frames.map((f) => f[t] ?? 0));
  els.forEach((el, i) => onPath[i].add(centreTile(s.players[i], el)));
}
const baseDeaths = s.deaths;
if (s.phase !== 'won') { console.error(`${id}: the recorded replay does not win as it stands`); process.exit(1); }

/** Resume the recorded solution from tick t of the replay; true if it still wins with no new death. */
function stillWins(state, t) {
  let st = state;
  const deaths = st.deaths;
  for (let k = t; k < LEN + 600 && st.phase !== 'won'; k++) {
    st = step(st, frames.map((f) => f[k] ?? 0));
    if (st.deaths > deaths) return false;
  }
  return st.phase === 'won';
}

// 2. Excursions: out for `ticks` in one direction (optionally jumping as it sets off), back the same, then settle.
const MOVES = [];
for (const d of [IN_LEFT, IN_RIGHT]) for (const ticks of [15, 30, 45, 60, 90]) for (const jump of [false, true]) MOVES.push({ d, ticks, jump });
const name = (m) => `${m.d === IN_LEFT ? 'left' : 'right'} ${m.ticks} ticks${m.jump ? ' with a jump' : ''}, then back`;

const found = els.map(() => new Map()); // tile -> best { cost, t, move }
for (const { t, s: snap } of snaps) {
  els.forEach((el, i) => {
    const p0 = snap.players[i];
    if (p0.dead || !p0.grounded) return;
    for (const m of MOVES) {
      let st = structuredClone(snap);
      const reached = new Set();
      const input = (bits) => els.map((_, j) => (j === i ? bits : 0));
      for (let k = 0; k < m.ticks; k++) {
        st = step(st, input(m.d | (m.jump && k < 12 ? IN_JUMP : 0)));
        reached.add(centreTile(st.players[i], el));
      }
      const back = m.d === IN_LEFT ? IN_RIGHT : IN_LEFT;
      for (let k = 0; k < m.ticks; k++) {
        st = step(st, input(back | (m.jump && k < 12 ? IN_JUMP : 0)));
        reached.add(centreTile(st.players[i], el));
      }
      for (let k = 0; k < 30; k++) st = step(st, input(0));
      const p = st.players[i];
      if (st.deaths > snap.deaths || p.dead || !p.grounded || Math.abs(p.x - p0.x) > 4 || Math.abs(p.y - p0.y) > 2) continue;
      const fresh = [...reached].filter((k) => !onPath[i].has(k) && free(k));
      if (!fresh.length) continue;
      const cost = m.ticks * 2 + 30;
      const better = fresh.filter((k) => !found[i].has(k) || found[i].get(k).cost > cost);
      if (!better.length) continue;
      if (!stillWins(st, t)) continue;
      for (const k of better) found[i].set(k, { cost, t, move: m });
    }
  });
}

/** Manhattan distance from a tile to the nearest tile this player's solution passes through. */
const offPath = (i, k) => {
  const [x, y] = k.split(',').map(Number);
  let best = Infinity;
  for (const q of onPath[i]) { const [qx, qy] = q.split(',').map(Number); best = Math.min(best, Math.abs(qx - x) + Math.abs(qy - y)); }
  return best;
};

/** The proof: a level with this gem added, the detour taken, the gem taken, and the level still won. */
function proves(i, k, v) {
  const [gx, gy] = k.split(',').map(Number);
  const w2 = buildWorld({ ...level, entities: [...level.entities, { type: 'gem', element: els[i], x: gx, y: gy }] }, els);
  let st = createState(w2, { seed: replay.seed });
  for (let t = 0; t < v.t; t++) st = stepGame(w2, st, frames.map((f) => f[t] ?? 0));
  const before = st.gems[els[i]] ?? 0;
  const input = (bits) => els.map((_, j) => (j === i ? bits : 0));
  const m = v.move, back = m.d === IN_LEFT ? IN_RIGHT : IN_LEFT;
  for (let n = 0; n < m.ticks; n++) st = stepGame(w2, st, input(m.d | (m.jump && n < 12 ? IN_JUMP : 0)));
  for (let n = 0; n < m.ticks; n++) st = stepGame(w2, st, input(back | (m.jump && n < 12 ? IN_JUMP : 0)));
  for (let n = 0; n < 30; n++) st = stepGame(w2, st, input(0));
  if ((st.gems[els[i]] ?? 0) <= before) return false;
  const deaths = st.deaths;
  for (let t = v.t; t < LEN + 600 && st.phase !== 'won'; t++) {
    st = stepGame(w2, st, frames.map((f) => f[t] ?? 0));
    if (st.deaths > deaths) return false;
  }
  return st.phase === 'won';
}

// 3. Report: per player, the reachable new tiles at least two tiles off the path, cheapest detour
//    first, spread out so the list is useful, each one proven by placing the gem and taking it.
const PAR = level.parTicks ?? 3600;
console.log(`${level.name} (${id}) — ${els.join('+')}, solution ${(replay.ticks / 60).toFixed(1)} s, par ${(PAR / 60).toFixed(0)} s`);
els.forEach((el, i) => {
  const has = level.entities.filter((e) => e.type === 'gem' && (e.element === el || e.element === 'neutral')).map((e) => `${e.x},${e.y}`);
  const list = [...found[i]].map(([k, v]) => [k, { ...v, off: offPath(i, k) }])
    .filter(([, v]) => v.off >= 2)
    .sort((a, b) => a[1].cost - b[1].cost || b[1].off - a[1].off);
  const picked = [];
  for (const [k, v] of list) {
    const [x, y] = k.split(',').map(Number);
    if (picked.some(([q]) => { const [qx, qy] = q.split(',').map(Number); return Math.abs(qx - x) + Math.abs(qy - y) < 3; })) continue;
    if (!proves(i, k, v)) continue;
    picked.push([k, v]);
    if (picked.length >= TOP) break;
  }
  console.log(`\n${el}${has.length ? ` (gems now at ${has.join(' ')})` : ' (no gem yet)'}`);
  if (!picked.length) { console.log('  nothing found: no short excursion reaches a tile two or more off the path and keeps the solution winning'); return; }
  for (const [k, v] of picked) {
    const extra = (v.cost / 60).toFixed(1);
    console.log(`  gem at (${k}), ${v.off} tiles off the path — at ${(v.t / 60).toFixed(1)} s into the solution, ${name(v.move)} (+${extra} s)`);
  }
});
console.log('\nEach line was proven with the gem in place: the player went there, took it, came back, and the rest of the recorded solution still won.');
