// Recovery proofs for Wrong Floor: `node levels/wrong_floor/recovery.mjs` from the kit folder. Each
// case plays a plausible mistake, recovers from it, and must still win with nobody dead. Exits
// non-zero if any case fails.
//
// Why nothing can be lost:
// - The stone is only ever on the cage, on the brake or on the plate. Downstairs a bump beside the
//   cage means nobody can push it off; upstairs the corridor is one tile high, so Earth can only be
//   west of it, and a stone that drops off the brake falls straight back onto the cage.
// - Everybody can always get down (the pan, or the grating under the plate) and back up (Fire flies
//   alone, and carries one rider at a time), so whoever is on the wrong floor can be fetched.
// - The brake's clock can be restarted: Air jumps at the turbine again.
//
// 1. Fire, Water and Air try the rope without Earth: nothing moves. They step off, and the intended
//    order follows.
// 2. Earth steps off the moment the stone is up, before the brake has shut: the stone rides back
//    down and the pan carries Fire and Water back upstairs. That is the opening again: Fire comes
//    down through the plate, flies Earth up, and they ride again.
// 3. Air jumps at the turbine before anybody is on the pan: the brake has shut again by the time the
//    stone gets there, and it stalls under it. She jumps again.
// 4. Everybody rides, Air included (on Earth's head): the stone stalls under the brake with nobody
//    upstairs. Fire and Air step off, the pan carries Earth and Water back up, Fire flies Air up,
//    and they ride again without her.
// 5. Earth stands on the plate himself and Fire holds the gate with his head: the gate posts Fire
//    down its manhole. Fire flies back up, and the intended order follows.
import fs from 'node:fs';
import { Director, IN_DOWN, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';
import {
  air as airIntended, earth as earthIntended, fire as fireIntended, water as waterIntended,
  ride, fireFlies, rideFire, downThroughThePlate, unloadAndHome, cageUp, brakeShut,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;
const UP = 6 * T, LOW = 20 * T, BLOCK = 4 * T;
const caught = (c, f) => cageUp(c) && brakeShut(c) && c.has(f);
const stalled = (c) => c.ent('rope').s.y < 8 * T && c.ent('rope').s.y > 6 * T;

/** Onto the pan at x without waiting for it to move. */
function* onPan(c, x, flag) {
  yield* go(c, x, { noHop: true });
  c.flag(flag);
}
/** Air, from the turbine's side, over the corridor block to the pan's side. */
function* airOverTheBlockWest(c) {
  yield* go(c, 18, { noHop: true });
  yield* jump(c, -1, { steerUntil: 12 });
}
/** Back east over the block. */
function* overTheBlockEast(c, x) {
  yield* go(c, 12);
  yield* jump(c, 1, { steerUntil: 18 });
  yield* go(c, x);
}
/** Air jumps at the turbine and waits for the stone to be up, then steps aside. */
function* airSpins(c, flag) {
  yield* go(c, 19);
  yield* jump(c, 0);
  yield* until(c, () => cageUp(c), 0, 600, 'the stone up');
  c.flag(flag);
  yield* go(c, 21);
  yield* until(c, () => brakeShut(c), 0, 300, 'the brake shut');
}
/** Fire alone, from anywhere in the lower hall, up the flue. */
function* fireFliesAlone(c) {
  if (c.tx > 16) { yield* go(c, 17); yield* jump(c, -1, { steerUntil: 15 }); }
  yield* go(c, 4);
  yield* until(c, () => c.cx < 1.6 * T, IN_LEFT, 200, 'the flue');
  yield* until(c, () => c.me.y < 2.2 * T, 0, 400, 'the top of the flue');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === UP, IN_RIGHT, 500, 'the upper hall');
}
/** Fire, after the last flight, home over the block once Earth is on it. */
function* fireHome(c) {
  yield* until(c, () => c.has('eBlock'), 0, 900, 'earth on the block');
  yield* overTheBlockEast(c, 19);
}

const cases = {
  'The rope without Earth first': {
    fire: function* (c) {
      yield* onPan(c, 6, 'f0');
      yield* until(c, () => c.has('giveUp'), 0, 900, 'giving up');
      yield* wait(c, 40);
      yield* fireIntended(c);
    },
    water: function* (c) {
      yield* onPan(c, 5, 'w0');
      yield* until(c, () => c.has('giveUp'), 0, 900, 'giving up');
      yield* wait(c, 80);
      yield* waterIntended(c);
    },
    earth: earthIntended,
    air: function* (c) {
      yield* until(c, () => c.has('f0') && c.has('w0'), 0, 600, 'the others on the pan');
      yield* airOverTheBlockWest(c);
      yield* onPan(c, 7, 'a0');
      yield* wait(c, 90);                                      // nothing moves: 2 1/2 against 3 1/2
      if (c.ent('rope').s.d !== 0) throw new Error('the rope moved without Earth');
      c.flag('giveUp');
      yield* overTheBlockEast(c, 20);
      yield* airIntended(c);
    },
  },

  'Off the pan before the brake shuts': {
    // Earth steps off the moment the stone is up, while the brake is still open: the stone rides
    // back down, and the pan (now only Fire and Water, 2) carries them back upstairs. That is the
    // opening position again, so the opening is played again.
    earth: function* (c) {
      yield* rideFire(c, 'earthOnFire1');
      yield* until(c, () => c.has('fOn') && c.has('wOn'), 0, 600, 'fire and water');
      yield* ride(c, 7, 'eOn');
      yield* until(c, () => cageUp(c), 0, 600, 'the stone up');
      c.flag('early');
      yield* go(c, 9);
      yield* until(c, () => c.ent('rope').s.y >= 20 * T, 0, 600, 'the stone back down');
      yield* rideFire(c, 'earthOnFire2');
      yield* until(c, () => c.has('fOn2') && c.has('wOn2'), 0, 1500, 'fire and water again');
      yield* ride(c, 7, 'eOn2');
      yield* until(c, () => caught(c, 'aLet2'), 0, 900, 'the brake under the stone');
      yield* wait(c, 20);
      yield* rideFire(c, 'earthOnFire3');
      yield* unloadAndHome(c);
    },
    fire: function* (c) {
      yield* downThroughThePlate(c);
      yield* fireFlies(c, 'earthOnFire1');
      yield* until(c, () => c.has('wOn'), 0, 600, 'water');
      yield* ride(c, 6, 'fOn');
      yield* until(c, () => c.has('early'), 0, 900, 'the early step');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === UP, 0, 900, 'carried back up');
      yield* downThroughThePlate(c);
      yield* fireFlies(c, 'earthOnFire2');
      yield* ride(c, 6, 'fOn2');
      yield* until(c, () => caught(c, 'aLet2'), 0, 900, 'the brake under the stone');
      yield* fireFlies(c, 'earthOnFire3');
      yield* fireHome(c);
    },
    water: function* (c) {
      yield* until(c, () => c.has('earthOnFire1Off'), 0, 2400, 'earth up');
      yield* ride(c, 5, 'wOn');
      yield* until(c, () => c.has('early'), 0, 900, 'the early step');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === UP, 0, 900, 'carried back up');
      yield* until(c, () => c.has('earthOnFire2Off'), 0, 2400, 'earth up again');
      c.flag('wOn2');                                          // still on the pan
      yield* until(c, () => c.me.grounded === 1 && c.bottom === LOW, 0, 900, 'the pan at the bottom');
      yield* until(c, () => caught(c, 'aLet2'), 0, 900, 'the brake under the stone');
      yield* go(c, 10);
    },
    air: function* (c) {
      yield* until(c, () => c.has('eOn') && c.ent('rope').s.y < 8 * T, 0, 2400, 'the stone under the brake');
      yield* go(c, 19);
      yield* jump(c, 0);
      yield* until(c, () => c.has('early'), 0, 600, 'the stone up, and Earth off at once');
      yield* go(c, 20);
      yield* until(c, () => c.has('eOn2') && c.ent('rope').s.y < 8 * T, 0, 3000, 'the stone under the brake again');
      yield* airSpins(c, 'aLet2');
    },
  },

  'Air jumps too early': {
    fire: fireIntended,
    water: waterIntended,
    earth: earthIntended,
    air: function* (c) {
      yield* go(c, 19);
      yield* jump(c, 0);                                       // nobody is on the pan yet
      yield* until(c, () => brakeShut(c), 0, 300, 'the brake shut again');
      yield* go(c, 20);
      yield* airIntended(c);                                   // the stone stalls; she jumps again
    },
  },

  'Everybody rides, Air included': {
    earth: function* (c) {
      yield* rideFire(c, 'earthOnFire1');
      yield* until(c, () => c.has('fOn') && c.has('wOn'), 0, 600, 'fire and water');
      yield* onPan(c, 7, 'eOn');
      yield* until(c, () => c.has('aOn'), 0, 600, 'air aboard');
      yield* until(c, () => stalled(c), 0, 600, 'the stone stalled under the brake');
      // Fire and Air step off: the pan (Earth and Water, 3) rises back up with us.
      yield* until(c, () => c.me.grounded === 1 && c.bottom === UP, 0, 900, 'back upstairs on the pan');
      yield* go(c, 6, { noHop: true });                        // make room for Fire at the east end
      yield* until(c, () => c.has('fOn2'), 0, 2400, 'fire back on the pan');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === LOW, 0, 900, 'the pan at the bottom');
      yield* until(c, () => caught(c, 'airLetGo'), 0, 900, 'the brake under the stone');
      yield* wait(c, 20);
      yield* rideFire(c, 'earthOnFire2');
      yield* unloadAndHome(c);
    },
    fire: function* (c) {
      yield* downThroughThePlate(c);
      yield* fireFlies(c, 'earthOnFire1');
      yield* until(c, () => c.has('wOn'), 0, 600, 'water');
      yield* onPan(c, 6, 'fOn');
      yield* until(c, () => c.has('aOn') && stalled(c), 0, 900, 'the stone stalled');
      yield* wait(c, 30);
      yield* fireFlies(c, 'airOnFire');                        // off the pan, and Air comes along
      yield* go(c, 7, { noHop: true });                        // the pan is back up: on again
      c.flag('fOn2');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === LOW, 0, 900, 'the pan at the bottom');
      yield* until(c, () => caught(c, 'airLetGo'), 0, 900, 'the brake under the stone');
      yield* fireFlies(c, 'earthOnFire2');
      yield* fireHome(c);
    },
    water: function* (c) {
      yield* until(c, () => c.has('earthOnFire1Off'), 0, 2400, 'earth up');
      yield* onPan(c, 5, 'wOn');
      yield* until(c, () => c.has('fOn2'), 0, 3000, 'fire back on the pan');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === LOW, 0, 900, 'the pan at the bottom');
      yield* until(c, () => caught(c, 'airLetGo'), 0, 900, 'the brake under the stone');
      yield* go(c, 10);
    },
    air: function* (c) {
      yield* until(c, () => c.has('eOn'), 0, 2400, 'earth on the pan');
      yield* airOverTheBlockWest(c);
      yield* go(c, 8, { noHop: true });
      yield* climbAboard(c, 'earth');
      c.flag('aOn');
      yield* rideAlong(c, 'earth', () => stalled(c) && c.me.grounded === 1, 900);
      yield* wait(c, 20);
      // Down off Earth's head and off the pan, to the bank, and up on Fire.
      yield* until(c, () => c.me.grounded === 1 && c.bottom === LOW && c.tx > 8.5, IN_RIGHT, 200, 'the lower hall');
      yield* rideFire(c, 'airOnFire');
      yield* overTheBlockEast(c, 20);
      yield* airIntended(c);
    },
  },

  'Earth holds the plate and Fire holds the gate': {
    earth: function* (c) {
      yield* rideFire(c, 'earthOnFire1');
      yield* go(c, 12);
      yield* jump(c, 1, { steerUntil: 14 });
      yield* go(c, 14, { noHop: true });
      yield* until(c, () => c.me.grounded === 1 && c.bottom === UP, IN_DOWN, 200, 'the corridor');
      yield* go(c, 16, { noHop: true });                       // on the plate: the gate opens
      yield* until(c, () => c.has('fireUnderGate'), 0, 1200, 'fire under the gate');
      yield* go(c, 14, { noHop: true });                       // off it: the gate posts Fire down
      yield* jump(c, 0, { hold: 30 });
      yield* until(c, () => c.me.grounded === 1 && c.bottom === BLOCK, 0, 200, 'out of the corridor');
      c.flag('eOut');
      yield* until(c, () => c.has('wOn'), 0, 1500, 'water');   // the intended order from here
      yield* ride(c, 6, 'eOn');
      yield* until(c, () => caught(c, 'airLetGo'), 0, 900, 'the brake under the stone');
      yield* wait(c, 20);
      yield* rideFire(c, 'earthOnFire2');
      yield* unloadAndHome(c);
    },
    fire: function* (c) {
      yield* downThroughThePlate(c);
      yield* fireFlies(c, 'earthOnFire1');
      yield* until(c, () => c.ent('gate').s.open >= 150, 0, 900, 'the gate open');
      yield* overTheBlockEast(c, 23);
      c.flag('fireUnderGate');
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * T, 0, 600, 'posted down the manhole');
      yield* fireFliesAlone(c);
      yield* until(c, () => c.has('eOn'), 0, 1500, 'earth');
      yield* ride(c, 7, 'fOn');
      yield* until(c, () => caught(c, 'airLetGo'), 0, 900, 'the brake under the stone');
      yield* fireFlies(c, 'earthOnFire2');
      yield* fireHome(c);
    },
    water: function* (c) {
      yield* until(c, () => c.has('eOut'), 0, 2400, 'earth out of the corridor');
      yield* ride(c, 5, 'wOn');
      yield* until(c, () => caught(c, 'airLetGo'), 0, 900, 'the brake under the stone');
      yield* go(c, 10);
    },
    air: airIntended,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const dir = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.includes(process.env.TRACE);
  const onTick = trace ? () => {
    const st = dir.state;
    if (st.tick % (+process.env.EVERY || 30) === 0) console.log(st.tick, st.players.map((p) => `${p.element[0]}(${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}${p.grounded ? 'g' : ''})`).join(' '));
  } : undefined;
  try { dir.run(scripts, { maxTicks: 20000, onTick }); } catch (e) { err = e.message; }
  if (!err && dir.state.phase !== 'won') err = `not won (phase ${dir.state.phase})`;
  if (!err && dir.state.players.some((p) => p.dead)) err = 'won, but somebody died';
  if (!err && dir.state.deaths) err = `won, but with ${dir.state.deaths} death(s)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${dir.state.tick} (${(dir.state.tick / 60).toFixed(1)} s), nobody died`}`);
}
process.exit(failed ? 1 : 0);
