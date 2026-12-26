// Recovery proofs for Tare: `node levels/tare/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Exits non-zero if any case fails.
//
// 1. Water carries Earth through the gate at the very start, before anyone has thought about the
//    store. Earth is now across and nobody heavy is left for the scale, so the store can never open.
//    Fire steps onto the scale (light: the gate opens), Earth hops back west and lands on the scale,
//    and the level carries on as intended with Water already across.
// 2. Fire carries Earth through the gate while Water is shut in the store on her pad, and crosses the
//    ice. Water is now shut in with nobody on the scale. Fire lights the torch, which holds the gate for
//    anyone light, so Earth can hop back west onto the scale: the store opens, and Water comes out.
// 3. Fire crosses the ice and goes home without lighting the torch. Water comes out of the store and
//    cannot get back through the gate. Earth stands on the scale again, Water goes back onto her pad,
//    Fire walks back over the ice, lights the torch, and crosses again.
import fs from 'node:fs';
import { Director, go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';
import { gateOpen, hopSill, hopStore, waterToPad, earthKeeps } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = (n) => n * TILE;
const open = (c, id, px) => c.ent(id).s.open >= px;
const torch = (c) => c.ent('torch').s.on === 1;

/** Fire: through the gate on his own feet, the gem, the torch (unless told not to), over the ice. */
function* fireOver(c, { light = true } = {}) {
  yield* go(c, 11);
  yield* until(c, () => gateOpen(c), 0, 300, 'the gate for Fire');
  yield* hopSill(c, 1);
  if (!c.ent('gemFire').s.gone) { yield* go(c, 13); yield* jump(c, 0, { hold: 30 }); }
  if (light) { yield* go(c, 16); yield* jump(c, 0, { hold: 12 }); yield* until(c, () => torch(c), 0, 60, 'the torch'); }
  yield* go(c, 16);
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 3000, 'the ice');
  yield* go(c, 23);
}
/** Water: in the store, wait for `ready`, take her gem, come out when the store opens. */
function* waterHoldsPad(c, ready) {
  yield* until(c, ready, 0, 4000, 'her cue to leave the pad');
  if (!c.ent('gemWater').s.gone) { yield* go(c, 38); yield* jump(c, 0, { hold: 20 }); yield* go(c, 37); }
  yield* until(c, () => open(c, 'store', 160), 0, 4000, 'the store door');
  yield* hopStore(c, -1);
}
/** Water: back through the torch-held gate, carry Earth out, home. */
function* waterFetchesEarth(c) {
  yield* go(c, 13);
  yield* until(c, () => gateOpen(c), 0, 4000, 'the gate from the far side');
  yield* hopSill(c, -1);
  yield* go(c, 8);
  c.flag('wBack');
  yield* until(c, () => c.has('eAboard'), 0, 900, 'Earth to climb on');
  yield* go(c, 11);
  yield* until(c, () => gateOpen(c), 0, 300, 'the gate with Earth aboard');
  yield* hopSill(c, 1, 6);
  yield* until(c, () => c.has('eOff'), 0, 900, 'Earth to step off');
  yield* go(c, 26);
}
/** Earth: climb on Water, ride out, the gem, home. */
function* earthRidesOut(c) {
  yield* waitFlag(c, 'wBack');
  yield* until(c, () => c.player('water').x - c.me.x < T(1.1), IN_RIGHT, 400, 'Earth beside Water');
  yield* climbAboard(c, 'water');
  c.flag('eAboard');
  yield* rideAlong(c, 'water', () => c.player('water').x > T(13.4) && c.player('water').grounded === 1, 1200);
  yield* until(c, () => c.tx >= 14.1, IN_RIGHT, 30, 'Earth over his gem');
  if (!c.ent('gemEarth').s.gone) yield* jump(c, 0, { hold: 30 });
  yield* until(c, () => c.tx >= 14.9 && c.me.grounded === 1 && c.bottom === 17 * TILE, IN_RIGHT, 120, 'Earth down');
  yield* go(c, 15);
  c.flag('eOff');
}

const cases = {
  'Water carries Earth through at the start': {
    water: function* (c) {
      yield* go(c, 8);
      yield* until(c, () => c.has('eAboard0'), 0, 600, 'Earth aboard');
      yield* go(c, 11);
      yield* until(c, () => gateOpen(c), 0, 300, 'the gate');
      yield* hopSill(c, 1, 6);                                 // the mistake: Earth is across, the scale is empty
      yield* go(c, 16);
      yield* until(c, () => c.has('eBack'), 0, 1200, 'Earth back on the scale');
      yield* go(c, 32);
      yield* until(c, () => open(c, 'store', 160), 0, 1200, 'the store');
      yield* hopStore(c, 1);
      yield* go(c, 37);
      c.flag('wOnPad');
      yield* waterHoldsPad(c, () => c.has('fAcross'));
      c.flag('wOut');
      yield* waterFetchesEarth(c);
    },
    earth: function* (c) {
      yield* go(c, 4);
      yield* until(c, () => c.player('water').x - c.me.x < T(1.1), IN_RIGHT, 400, 'Earth beside Water');
      yield* climbAboard(c, 'water');
      c.flag('eAboard0');
      yield* rideAlong(c, 'water', () => c.player('water').x > T(15.4) && c.player('water').grounded === 1, 1200);
      yield* go(c, 14);                                        // off her head, back toward the gate
      c.flag('eAcross');
      yield* until(c, () => gateOpen(c), 0, 1200, 'Fire to open the gate from the scale');
      yield* go(c, 13);
      yield* hopSill(c, -1);                                   // back west: he lands on the scale after the sill
      yield* go(c, 10);
      c.flag('eBack');
      yield* waitFlag(c, 'wOnPad');
      yield* go(c, 6);
      c.flag('eOff1');
      yield* waitFlag(c, 'fAcross');
      yield* go(c, 9);
      yield* waitFlag(c, 'wOut');
      yield* go(c, 5);
      yield* earthRidesOut(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'eAcross');
      yield* go(c, 8);                                         // the recovery: light feet on the scale
      yield* until(c, () => c.has('eBack'), 0, 1200, 'Earth back');
      yield* go(c, 3);
      yield* waitFlag(c, 'eOff1');
      yield* fireOver(c);
      c.flag('fAcross');
      yield* go(c, 24);
    },
  },
  'Fire carries Earth through while Water is shut in': {
    water: function* (c) {
      yield* waterToPad(c);
      yield* waterHoldsPad(c, () => c.has('fAcross'));
      c.flag('wOut');
      yield* waterFetchesEarth(c);
    },
    earth: function* (c) {
      yield* waitFlag(c, 'wThrough');
      yield* go(c, 9);
      yield* waitFlag(c, 'wOnPad');
      yield* go(c, 5);                                         // off the scale: the store shuts on Water
      c.flag('eOff1');
      yield* until(c, () => c.player('fire').x - c.me.x < T(1.1), IN_RIGHT, 400, 'Earth beside Fire');
      yield* climbAboard(c, 'fire');
      c.flag('eOnFire');
      yield* rideAlong(c, 'fire', () => c.player('fire').x > T(13.4) && c.player('fire').grounded === 1, 1200);
      yield* until(c, () => c.tx >= 15 && c.me.grounded === 1 && c.bottom === 17 * TILE, IN_RIGHT, 120, 'Earth down');
      yield* go(c, 15);                                        // the mistake: nobody heavy on the scale now
      c.flag('eAcross');
      yield* until(c, () => torch(c) && gateOpen(c), 0, 1200, 'the torch to hold the gate');
      yield* go(c, 13);
      yield* hopSill(c, -1);                                   // back onto the scale: the store opens
      yield* go(c, 9);
      yield* waitFlag(c, 'wOut');
      yield* go(c, 5);
      yield* earthRidesOut(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'eOff1');
      yield* go(c, 6);
      yield* until(c, () => c.has('eOnFire'), 0, 600, 'Earth aboard');
      yield* go(c, 11);
      yield* until(c, () => gateOpen(c), 0, 300, 'the gate');
      yield* hopSill(c, 1, 6);
      yield* until(c, () => c.has('eAcross'), 0, 600, 'Earth off');
      yield* go(c, 13);
      yield* jump(c, 0, { hold: 30 });
      yield* go(c, 16);                                        // the recovery: the torch
      yield* jump(c, 0, { hold: 12 });
      yield* until(c, () => torch(c), 0, 60, 'the torch');
      yield* go(c, 23);
      c.flag('fAcross');
      yield* go(c, 24);
    },
  },
  'Fire goes home without lighting the torch': {
    water: function* (c) {
      yield* waterToPad(c);
      yield* waterHoldsPad(c, () => c.has('fAcross'));
      c.flag('wOut');
      yield* go(c, 13);
      yield* wait(c, 120);                                     // the gate stays shut: nobody light can open it
      if (gateOpen(c)) throw new Error('the gate opened without the torch');
      c.flag('wStuck');
      yield* go(c, 32);                                        // the recovery: back to the pad
      yield* until(c, () => open(c, 'store', 160), 0, 1200, 'the store again');
      yield* hopStore(c, 1);
      yield* go(c, 37);
      c.flag('wOnPad2');
      yield* waterHoldsPad(c, () => c.has('fAcross2'));
      c.flag('wOut2');
      yield* waterFetchesEarth(c);
    },
    earth: function* (c) {
      yield* earthKeeps(c);
      yield* waitFlag(c, 'wStuck');
      yield* go(c, 9);                                         // the store again
      yield* waitFlag(c, 'wOnPad2');
      yield* go(c, 6);
      yield* waitFlag(c, 'fAcross2');
      yield* go(c, 9);
      yield* waitFlag(c, 'wOut2');
      yield* go(c, 5);
      yield* earthRidesOut(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'eOff1');
      yield* fireOver(c, { light: false });                    // the mistake: no torch
      c.flag('fAcross');
      yield* go(c, 24);
      yield* waitFlag(c, 'wOnPad2');
      yield* until(c, () => c.ent('pool').s.on === 1, 0, 600, 'the ice');
      yield* go(c, 16);                                        // back over the ice to the torch
      yield* jump(c, 0, { hold: 12 });
      yield* until(c, () => torch(c), 0, 60, 'the torch');
      yield* go(c, 23);
      c.flag('fAcross2');
      yield* go(c, 24);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 10) return;
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      'gL', e('gateLight').open, 'gH', e('gateHeavy').open, 'store', e('store').open, 'pool', e('pool').on, 'torch', e('torch').on);
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (x) { err = x.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
