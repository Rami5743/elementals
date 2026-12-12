// Recovery proofs for Sounding: `node levels/sounding/recovery.mjs` from the kit folder. Each case
// plays a plausible mistake, then finishes the level with the solution's own phases; it must win
// with nobody dying. Exits non-zero if any case fails.
//
// Why nothing can be lost:
// - Nobody can die. Fire's side and Air's side never meet (only the rope joins them), the only
//   liquid in the level is Fire's own lava, and Air never comes near it.
// - A crate can never be stranded. Both cage stops are pits (a crate on the cage cannot be pushed
//   off at the top or the bottom), the second crate drops straight onto the cage from its shelf, so
//   a crate is always either on the cage or in a slot. A crate in a slot is always in the right
//   one: the lower lid needs the upper slot full, and the shelf only lets crate 2 go once a slot is
//   full, so crate 1 can only ever go high and crate 2 low.
// - The rope can always be moved again. Fire can always get back to the hall (ladder A from the
//   shallow step, ladder B from the deep one) and from there onto the dial, which is either at the
//   top (walk on) or down the well (drop onto a step); his weight lifts anything Air and a crate
//   weigh together. Air can always reach the cage: from the landing it is always below her, and if
//   she ever falls past it (out of a slot when it has gone up) the way out of the shaft bottom and
//   her ladder bring her back to the landing.
//
// 1. Fire stops on the shallow step first. Crate 1 comes up only to the lower slot, whose lid stays
//    shut; Fire steps across to the deep column and the cage rises to the upper slot.
// 2. Air drops onto crate 1 at the bottom of the shaft before Fire has done anything: Fire rides
//    the deep column and lifts them both.
// 3. Fire walks off the deep step before Air has tipped crate 1: the cage drops back to the bottom
//    with Air and the crate. Fire goes round and rides the dial again.
// 4. Air calls crate 2 down before Fire is on the shallow step: the cage stops at the full upper
//    slot, then sinks to the bottom when Fire leaves; Fire goes round and rides the dial's left
//    column from the top instead.
// 5. On his way round Fire steps into the right-hand column instead of jumping the mouth: he lands
//    on the deep step again, and goes round again.
// 6. Air steps into the empty lower slot herself while crate 2 sits on the cage at the halt (she
//    holds both doors home open for a moment): she steps back out and tips the crate after all.
import fs from 'node:fs';
import { Director, go, until, wait, TILE, IN_RIGHT, IN_LEFT, FOREVER } from '../../kit.mjs';
import {
  d, on, cx, fireOn, settle, LOW, HIGH, TOP, SHALLOW, DEEP,
  fireRideDeep, fireRideShallow, fireDeepToHall, fireHallToShallow, fireHome,
  airDropIn, airTip, airRideUp, airCallCrate2, airHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const airOnCage = (c) => { const a = c.player('air'); return a.grounded === 1 && a.x > 26.5 * TILE && a.x < 29 * TILE && a.y > 4 * TILE; };
function* landOn(c, row, what) { yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - row * TILE) < 3, 0, 900, what); }

// the second half, from "crate 1 is in the upper slot", as in the solution
function* fireSecondHalf(c) {
  yield* until(c, () => on(c, 'slot2'), 0, FOREVER, 'crate 1 in the upper slot');
  if (fireOn(c, DEEP)) yield* fireDeepToHall(c);
  yield* fireHallToShallow(c);
  yield* fireHome(c);
}
function* airSecondHalf(c) {
  yield* airRideUp(c);
  yield* airCallCrate2(c, (x) => fireOn(x, SHALLOW));
  yield* airTip(c, 'crate2', 'slot1', LOW);
  yield* airRideUp(c);
  yield* airHome(c);
}

const cases = {
  'Fire stops on the shallow step first': {
    fire: function* (c) {
      yield* fireRideShallow(c);
      yield* until(c, () => airOnCage(c), 0, 1500, 'Air on the cage');
      yield* wait(c, 120);                               // nothing happens: the lower lid stays shut
      yield* until(c, () => c.tx >= 13.5, IN_RIGHT, 120, 'across to the deep column');
      yield* landOn(c, DEEP, 'the deep step');
      yield* fireSecondHalf(c);
    },
    air: function* (c) {
      yield* settle(c, LOW, 'crate 1 at the lower slot');
      yield* airDropIn(c);
      yield* wait(c, 100, IN_RIGHT);                     // pushing at a shut lid
      yield* airTip(c, 'crate1', 'slot2', HIGH);
      yield* airSecondHalf(c);
    },
  },
  'Air drops onto crate 1 at the bottom before Fire moves': {
    fire: function* (c) {
      yield* until(c, () => airOnCage(c) && c.player('air').y > 17 * TILE, 0, 1500, 'Air at the bottom');
      yield* fireRideDeep(c);
      yield* fireSecondHalf(c);
    },
    air: function* (c) {
      yield* airDropIn(c);
      yield* airTip(c, 'crate1', 'slot2', HIGH);
      yield* airSecondHalf(c);
    },
  },
  'Fire walks off the deep step before Air has tipped crate 1': {
    fire: function* (c) {
      yield* fireRideDeep(c);
      yield* until(c, () => airOnCage(c) && Math.abs(d(c) - HIGH) < 6, 0, 1500, 'Air at the upper slot');
      yield* fireDeepToHall(c);                           // the cage drops back to the bottom behind him
      yield* until(c, () => d(c) < 1, 0, 1200, 'the dial back at the top');
      yield* fireRideDeep(c);
      yield* fireSecondHalf(c);
    },
    air: function* (c) {
      yield* settle(c, HIGH, 'crate 1 lifted to the upper slot');
      yield* airDropIn(c);
      yield* until(c, () => d(c) < TILE, 0, 1200, 'the cage sinking back to the bottom');
      yield* airTip(c, 'crate1', 'slot2', HIGH);
      yield* airSecondHalf(c);
    },
  },
  'Air calls crate 2 down before Fire is on the shallow step': {
    fire: function* (c) {
      yield* fireRideDeep(c);
      yield* until(c, () => on(c, 'slot2'), 0, FOREVER, 'crate 1 in the upper slot');
      yield* until(c, () => c.ent('crate2').s.y > 3.5 * TILE && Math.abs(d(c) - HIGH) < 6, 0, 1500, 'crate 2 down at the full slot');
      yield* wait(c, 60);
      yield* fireDeepToHall(c);                           // the cage sinks to the bottom: the dial comes up
      yield* until(c, () => d(c) < 1, 0, 1200, 'the dial back at the top');
      yield* fireHallToShallow(c);                        // walks onto the dial's left column
      yield* fireHome(c);
    },
    air: function* (c) {
      yield* settle(c, HIGH, 'crate 1 lifted to the upper slot');
      yield* airDropIn(c);
      yield* airTip(c, 'crate1', 'slot2', HIGH);
      yield* airRideUp(c);
      yield* airCallCrate2(c, () => true);               // too early
      yield* until(c, () => d(c) < 1, 0, 2400, 'the cage at the bottom');
      yield* airTip(c, 'crate2', 'slot1', LOW);
      yield* airRideUp(c);
      yield* airHome(c);
    },
  },
  'Fire drops into the wrong column on his way round': {
    fire: function* (c) {
      yield* fireRideDeep(c);
      yield* until(c, () => on(c, 'slot2'), 0, FOREVER, 'crate 1 in the upper slot');
      yield* fireDeepToHall(c);
      yield* go(c, 14.3, { tol: 3 });
      for (let t = 0; t < 200 && c.me.grounded === 1; t++) yield t % 3 === 0 ? IN_LEFT : 0;   // shuffles off the lip
      yield* landOn(c, DEEP, 'the deep step again');
      yield* fireDeepToHall(c);
      yield* fireHallToShallow(c);
      yield* fireHome(c);
    },
    air: function* (c) {
      yield* settle(c, HIGH, 'crate 1 lifted to the upper slot');
      yield* airDropIn(c);
      yield* airTip(c, 'crate1', 'slot2', HIGH);
      yield* airSecondHalf(c);
    },
  },
  'Air steps into the lower slot herself': {
    fire: function* (c) {
      yield* fireRideDeep(c);
      yield* fireSecondHalf(c);
    },
    air: function* (c) {
      yield* settle(c, HIGH, 'crate 1 lifted to the upper slot');
      yield* airDropIn(c);
      yield* airTip(c, 'crate1', 'slot2', HIGH);
      yield* airRideUp(c);
      yield* airCallCrate2(c, (x) => fireOn(x, SHALLOW));
      yield* settle(c, LOW, 'the lower slot');
      // she hops over the crate into the open slot, stands there, and hops back
      yield* until(c, () => c.me.grounded === 0, IN_RIGHT | 16, 20, 'hopping over crate 2');
      yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'landing');
      yield* wait(c, 60);
      yield* until(c, () => c.tx <= 27.6, IN_LEFT, 200, 'back behind the crate');
      yield* airTip(c, 'crate2', 'slot1', LOW);
      yield* airRideUp(c);
      yield* airHome(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const dir = new Director(level, ['fire', 'air']);
  let err = null;
  try { dir.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && dir.state.phase !== 'won') err = `not won (phase ${dir.state.phase})`;
  if (!err && dir.state.players.some((p) => p.dead)) err = 'won, but somebody died';
  if (!err && dir.state.deaths) err = `won, but with ${dir.state.deaths} death(s)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${dir.state.tick} (${(dir.state.tick / 60).toFixed(1)} s), nobody died`}`);
}
process.exit(failed ? 1 : 0);
