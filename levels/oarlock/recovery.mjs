// Recovery proofs for Oarlock: `node levels/oarlock/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place and must still win with nobody
// dead. Nothing in the level can be lost: the stone only ever moves east, and only by a shutter,
// and every shutter draws back whenever its seat is left and shoots out again whenever it is
// taken, so a stone left short of a shutter's tip is always pushed on by sitting again; the
// wicket opens again whenever either seat is taken; the stairs and the bays are always there.
// Exits non-zero if any case fails.
//
// 1. Water stands up while the stone is still crossing the water (it stops where it is), and Air,
//    already through the wicket, sits at once. Air's shutter shoots out empty, so when Water sits
//    again her shutter can only bring the stone to a tile short of the mist, against Air's.
//    Air stands up (her shutter draws back, Water's pushes the stone on to the mist), then sits
//    again.
// 2. (see 1: Water's early standing-up alone is recovered by sitting again.)
// 3. Water stands up before Air is through the wicket. It shuts in Air's face; Water sits again.
// 4. Air stands up as soon as the stone is on the scale, before Water is through. The wicket
//    shuts in Water's face; Air goes back down to her seat and sits until Water is through.
// 5. Water walks west along the tunnel to the stone and leans on it, as if to push it: a float
//    in a one-tile tunnel is a wall nobody pushes. She goes back to her bay and rows as usual.
import fs from 'node:fs';
import { Director, IN_LEFT, TILE, go, until, wait } from '../../kit.mjs';
import {
  B, L, BAY_W, BAY_A, STAIR_W, STAIR_A, stoneAt, stoneX, wicketOpen, grounded,
  downStair, upStair, sit, standUp,
  waterOverTheMist, waterOverTheWater, waterHome, airOverTheMist, airOverTheWater, airHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));

// ---- pieces
function* waterRowsAndHandsOver(c) {
  yield* sit(c, BAY_W);
  yield* until(c, () => stoneAt(c, B) && c.ent('seat2').s.on === 1, 0, 3000, 'the stone across and Air on her seat');
  yield* standUp(c);
  yield* upStair(c, STAIR_W);
  yield* go(c, 19, { noHop: true });
  c.flag('waterThrough');
}
function* airSitsAndHolds(c) {
  yield* sit(c, BAY_A);
  yield* until(c, () => stoneAt(c, L) && c.has('waterThrough'), 0, 3000, 'the stone across and Water through');
  yield* standUp(c);
  yield* upStair(c, STAIR_A);
  c.flag('airUp');
}
function* waterEnd(c) {
  yield* waterOverTheWater(c);
  yield* waterHome(c);
}
function* airEnd(c) {
  yield* airOverTheWater(c);
  yield* airHome(c);
}
const waterNormal = function* (c) {
  yield* waterOverTheMist(c);
  yield* downStair(c, STAIR_W);
  yield* waterRowsAndHandsOver(c);
  yield* waterEnd(c);
};
const airNormal = function* (c) {
  yield* airOverTheMist(c);
  yield* until(c, () => wicketOpen(c), 0, 3000, 'the wicket');
  yield* downStair(c, STAIR_A);
  yield* until(c, () => stoneAt(c, B), 0, 3000, 'the stone at the mist');
  yield* airSitsAndHolds(c);
  yield* airEnd(c);
};

// wait until the stone has not moved for n ticks
function* stoneSettles(c, n = 20, max = 1500) {
  let last = -1, still = 0;
  for (let t = 0; t < max; t++) {
    const x = c.ent('stone').s.x;
    still = x === last ? still + 1 : 0;
    last = x;
    if (still >= n) return;
    yield 0;
  }
  throw new Error('the stone never settled');
}

const cases = {
  'Water stands up mid-crossing and Air sits too soon': {
    water: function* (c) {
      yield* waterOverTheMist(c);
      yield* downStair(c, STAIR_W);
      yield* sit(c, BAY_W);
      yield* until(c, () => c.has('airInTunnel') && stoneX(c) >= 9, 0, 3000, 'Air past the wicket');
      yield* standUp(c);                                   // the stone stops in the middle of the water
      yield* until(c, () => c.ent('seat2').s.on === 1, 0, 3000, 'Air to sit');
      yield* until(c, () => c.ent('oar1').s.open >= (B - 2) * TILE - 1, 0, 600, 'the oar drawn right back');
      yield* waterRowsAndHandsOver(c);                     // sits again: the stone jams a tile short
      yield* waterEnd(c);
    },
    air: function* (c) {
      yield* airOverTheMist(c);
      yield* until(c, () => wicketOpen(c), 0, 3000, 'the wicket');
      yield* downStair(c, STAIR_A);
      c.flag('airInTunnel');
      yield* until(c, () => c.ent('seat1').s.on === 0, 0, 3000, 'Water to stand up');
      yield* sit(c, BAY_A);                                // too soon: her shutter shoots out empty
      yield* until(c, () => c.ent('seat1').s.on === 1, 0, 3000, 'Water to sit again');
      yield* wait(c, 30);
      yield* stoneSettles(c);
      if (stoneAt(c, B)) throw new Error('the stone reached the mist past a shut shutter');
      yield* standUp(c);                                   // her shutter draws back, Water's pushes on
      yield* until(c, () => stoneAt(c, B), 0, 600, 'the stone on to the mist');
      yield* airSitsAndHolds(c);
      yield* airEnd(c);
    },
  },
  'Water stands up before Air is through the wicket': {
    water: function* (c) {
      yield* waterOverTheMist(c);
      yield* downStair(c, STAIR_W);
      yield* sit(c, BAY_W);
      yield* until(c, () => stoneAt(c, B), 0, 3000, 'the stone across');
      yield* standUp(c);                                   // the wicket shuts on Air
      yield* wait(c, 60);
      if (c.ent('wicket').s.open > 0) throw new Error('the wicket stayed open with nobody seated');
      c.flag('waterUp');
      yield* waterRowsAndHandsOver(c);                     // sits again
      yield* waterEnd(c);
    },
    air: function* (c) {
      yield* airOverTheMist(c);
      yield* until(c, () => c.has('waterUp'), 0, 3000, 'Water to stand up');
      yield* until(c, () => wicketOpen(c), 0, 3000, 'the wicket, again');
      yield* downStair(c, STAIR_A);
      yield* airSitsAndHolds(c);
      yield* airEnd(c);
    },
  },
  'Air stands up before Water is through the wicket': {
    water: waterNormal,
    air: function* (c) {
      yield* airOverTheMist(c);
      yield* until(c, () => wicketOpen(c), 0, 3000, 'the wicket');
      yield* downStair(c, STAIR_A);
      yield* until(c, () => stoneAt(c, B), 0, 3000, 'the stone at the mist');
      yield* sit(c, BAY_A);
      yield* until(c, () => stoneAt(c, L), 0, 1200, 'the stone on the scale');
      yield* until(c, () => c.player('water').y < 9 * TILE && c.player('water').x < 16.9 * TILE, 0, 3000, 'Water up her stair');
      yield* standUp(c);                                   // too soon: the wicket shuts on Water
      yield* wait(c, 60);
      if (c.has('waterThrough')) throw new Error('Water got through a shut wicket');
      yield* airSitsAndHolds(c);                           // back to her seat until Water is through
      yield* airEnd(c);
    },
  },
  'Water walks to the stone before she rows': {
    water: function* (c) {
      yield* waterOverTheMist(c);
      yield* downStair(c, STAIR_W);
      yield* until(c, () => c.tx <= 5.4, IN_LEFT, 400, 'the stone');   // it blocks the tunnel
      yield* wait(c, 40, IN_LEFT);                         // she leans on it: a float does not move
      if (stoneX(c) > 4.1) throw new Error('Water pushed the floating stone');
      yield* waterRowsAndHandsOver(c);
      yield* waterEnd(c);
    },
    air: airNormal,
  },
  'the intended run, from these pieces': { water: waterNormal, air: airNormal },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['water', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
