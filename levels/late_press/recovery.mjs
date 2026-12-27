// Recovery proofs for Late Press: `node levels/late_press/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. There is no lethal tile on any path: the only liquids are the two button pockets (each
// its owner's own liquid, at a dead end), and the pit under the ferry has a floor and a stair back
// up to the start hall. A missed press costs one ride: the ferry always comes home by itself.
// Exits non-zero if any case fails.
//
// 1. Water presses only once and then waits too long: the ferry turns back and brings Fire and
//    Earth home. She presses again, this time the second press comes promptly, and on it goes.
// 2. Earth boards first and takes the front seat: at the far stop the gate opens but Fire, behind
//    him in a tunnel one tile high, cannot get off. The ferry comes home, Earth steps off, Fire
//    takes the front, Earth the back, and Water winds them over again.
// 3. Earth tries to get off at the far stop behind Fire: the gate shuts in front of him the moment
//    he leaves the plate. The ferry goes home without him; he walks back off the end of the
//    passage into the pit, climbs the stair to the start hall, and rides the second trip.
// 4. Fire walks off the end of the parked ferry into the pit before anyone has done anything. He
//    climbs the stair back to the hall and boards; the level carries on as normal.
import fs from 'node:fs';
import { Director, go, interact, jump, leap, until, wait, TILE, IN_LEFT, IN_RIGHT, IN_JUMP } from '../../kit.mjs';
import {
  solutions, wind, atFar, atHome, on, gateOpen, waterToPocket, waterRides, fireAcross, fireToPocket,
  fireWindsWater, earthSecondTrip,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const PIT = 21 * TILE;
const inPit = (c) => c.me.grounded === 1 && c.bottom === PIT;

/** From the pit floor, up the stair (one tile a step, rising to the left) and out into the hall. */
function* climbOut(c) {
  yield* go(c, 13.5);
  for (let i = 0; i < 20 && c.bottom > 13 * TILE; i++) {
    const goal = Math.floor(c.tx) - 0.5; // centre of the next step up
    for (let t = 0; t < 14; t++) yield IN_LEFT | IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, c.tx > goal ? IN_LEFT : 0, 120, 'landing on the stair');
    yield* wait(c, 2);
  }
  if (c.bottom > 13 * TILE) throw new Error(`${c.me.element} is stuck on the stair at ${c.tx.toFixed(1)}`);
  yield* jump(c, -1, { steerUntil: 4 }); // out onto the hall floor by the pocket
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 12 * TILE, 0, 120, 'to land in the hall (or on Water, waiting there)');
  yield* leap(c, 7); // back over the hole
}

/** Earth's first trip as in the solution, from the gem on. */
function* earthFirstTrip(c, wait = 600) {
  yield* go(c, 9);
  yield* jump(c, 0);
  yield* until(c, () => c.has('fireAboard'), 0, wait, 'Fire aboard');
  yield* go(c, 11);
  c.flag('boardedT1');
  yield* until(c, () => atFar(c), 0, 1500, 'the far stop');
  yield* until(c, () => atHome(c), 0, 1500, 'home again');
}

const cases = {
  'Water lets the clock run out and does not press again in time': {
    water: function* (c) {
      yield* waterToPocket(c);
      yield* interact(c); // one press...
      yield* until(c, () => !atHome(c), 0, 60, 'the ferry to leave');
      yield* until(c, () => atHome(c), 0, 900, 'the ferry to give up and bring Fire and Earth home');
      yield* wind(c, 'nl', 'w1', 3, 4.5, function* (c) { yield* jump(c, 0); }); // ...and now properly
      yield* waterRides(c);
    },
    fire: N.fire, earth: N.earth,
  },

  'Earth boards first and blocks Fire at the far stop': {
    earth: function* (c) {
      yield* go(c, 9);
      yield* jump(c, 0);
      yield* go(c, 12); // the mistake: the front seat
      c.flag('earthFront');
      yield* until(c, () => c.has('fireBehind'), 0, 600, 'Fire behind me');
      c.flag('boardedT1');
      yield* until(c, () => atFar(c), 0, 1500, 'the far stop');
      yield* until(c, () => atHome(c), 0, 1500, 'home again');
      yield* until(c, () => c.has('fireOff'), 0, 300, 'Fire off');
      yield* go(c, 7); // swap: Fire off, Earth back past him into the hall, Fire to the front
      c.flag('swapOff');
      yield* until(c, () => c.has('fireAboard'), 0, 600, 'Fire in the front seat');
      yield* go(c, 11);
      c.flag('boardedAgain');
      yield* until(c, () => atFar(c), 0, 1500, 'the far stop');
      yield* until(c, () => atHome(c), 0, 1500, 'home again');
      yield* earthSecondTrip(c);
    },
    fire: function* (c) {
      yield* until(c, () => c.has('earthFront'), 0, 600, 'Earth aboard');
      yield* go(c, 11);
      c.flag('fireBehind');
      yield* until(c, () => atFar(c) && gateOpen(c), 0, 1500, 'the far stop');
      for (let t = 0; t < 60; t++) yield IN_RIGHT; // tries to get off: Earth is in the way
      yield* until(c, () => atHome(c), 0, 1500, 'home again');
      yield* go(c, 8);
      c.flag('fireOff');
      yield* until(c, () => c.has('swapOff'), 0, 300, 'Earth off');
      yield* go(c, 12);
      c.flag('fireAboard');
      yield* fireAcross(c);
    },
    water: function* (c) {
      yield* waterToPocket(c);
      yield* wind(c, 'nl', 'w1', 3, 4.5, function* (c) { yield* jump(c, 0); });
      yield* until(c, () => c.has('boardedAgain'), 0, 1500, 'Fire and Earth aboard again');
      yield* wind(c, 'nl', 'w1', 3, 4.5);
      yield* waterRides(c);
    },
  },

  'Earth tries to get off at the far stop behind Fire': {
    earth: function* (c) {
      yield* go(c, 9);
      yield* jump(c, 0);
      yield* until(c, () => c.has('fireAboard'), 0, 600, 'Fire aboard');
      yield* go(c, 11);
      c.flag('boardedT1');
      yield* until(c, () => atFar(c) && gateOpen(c), 0, 1500, 'the far stop');
      yield* until(c, () => c.player('fire').x > 28 * TILE, 0, 200, 'Fire to go through');
      for (let t = 0; t < 90; t++) yield IN_RIGHT; // the mistake: the gate shuts in his face
      if (c.player('earth').x > 29 * TILE) throw new Error('Earth got through the gate');
      yield* until(c, () => !atFar(c), 0, 600, 'the ferry to leave without me');
      yield* until(c, () => inPit(c), IN_LEFT, 200, 'to drop into the pit');
      yield* climbOut(c);
      yield* earthSecondTrip(c);
    },
    fire: N.fire, water: N.water,
  },

  'Fire walks off the parked ferry into the pit': {
    fire: function* (c) {
      yield* until(c, () => inPit(c), IN_RIGHT, 300, 'to fall into the pit');
      yield* climbOut(c);
      yield* go(c, 12);
      c.flag('fireAboard');
      yield* fireAcross(c);
    },
    earth: function* (c) {
      yield* earthFirstTrip(c, 2000);
      yield* earthSecondTrip(c);
    },
    water: function* (c) {
      yield* leap(c, 4);
      yield* go(c, 3, { tol: 6 });
      yield* until(c, () => c.has('boardedT1'), 0, 2500, 'Fire and Earth aboard');
      yield* wind(c, 'nl', 'w1', 3, 4.5, function* (c) { yield* jump(c, 0); });
      yield* waterRides(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 20) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      'ferry', (e('ferry').x / TILE).toFixed(1), 'gate', e('gate').open, 'nl', e('nl').on, 'nr', e('nr').on);
  } : undefined;
  try { d.run(scripts, { maxTicks: 9000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
