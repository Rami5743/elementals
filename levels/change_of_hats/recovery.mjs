// Recovery proofs for Change of Hats: `node levels/change_of_hats/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing can be used up: the crate can always be pushed back into the crawl, falls down the
// chute onto the stand, and can be flown up again; the trapdoor in the crawl always takes a bare
// player back down to the lower hall; the updraft always blows. Exits non-zero if a case fails.
//
// 1. Air rides up first, bare, before the crate is on the stand. Fire sends the crate down, both
//    come back down through the trapdoor, and they do it the right way round.
// 2. Air walks off with the crate on her head instead of leaving it on the shelf, into the crawl:
//    its low roof knocks the crate off onto the hall floor. She goes down the trapdoor; Fire, up in
//    the hall, pushes the crate back down the chute, comes down, and the ride is made again.
// 3. Air tries to take the crate down the downwell herself: the wind holds her up, crate and all.
//    She jumps back out onto the walkway and leaves the crate on the shelf after all.
import fs from 'node:fs';
import { Director, TILE, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, climbOnto, drop, go, jump, until, wait } from '../../kit.mjs';
import {
  crateTx, crateTy, feet, onStand, onShelf, stilled, rideUp, offBalcony,
  fireSendsTheCrateDown, fireIsTheLadder, fireWearsItDown, airTakesTheCrateOffTheStand, airFliesItUpAndFollows,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));

function* pushCrateDownTheChute(c) {
  yield* until(c, () => crateTy(c) > 11.4 || c.tx >= 22.9, IN_RIGHT, 900, 'the crate to the chute');
  yield* until(c, () => onStand(c), 0, 200, 'the crate on the stand');
}
function* trapdoor(c, flag) {
  yield* go(c, 21, { tol: 0.08 });
  yield* until(c, () => feet(c) > 16.5 && c.me.grounded === 1, IN_DOWN, 200, 'the lower hall');
  if (flag) c.flag(flag);
}
// Air on the shelf, still wearing the crate, from the balcony.
function* airOntoTheShelf(c) {
  yield* rideUp(c);
  yield* offBalcony(c, 14, true);
  yield* go(c, 12, { tol: 0.05 });
  yield* jump(c, 0);
  yield* until(c, () => Math.abs(feet(c) - 10) < 0.02 && c.me.grounded === 1, 0, 120, 'standing on the shelf');
}
function* airLeavesItAndFollows(c) {
  yield* drop(c);
  yield* go(c, 18);
  yield* until(c, () => stilled(c), 0, 4000, 'the downwell stilled');
  yield* go(c, 13);
  yield* jump(c, -1, { steerUntil: 10.5 });
  yield* until(c, () => c.tx < 7.6, IN_LEFT, 200, 'over the downwell');
  yield* until(c, () => feet(c) > 16.5 && c.me.grounded === 1, 0, 300, 'the crate at the bottom');
  yield* jump(c, -1, { steerUntil: 5.5 });
  yield* go(c, 5);
}

const cases = [
  {
    name: 'Air rides up bare before the crate is on the stand',
    fire: function* (c) {
      yield* go(c, 21);
      yield* until(c, () => c.has('airOn0'), 0, 1200, 'Air on my head');
      yield* until(c, () => c.tx >= 23.45, IN_RIGHT, 200, 'under the stand');
      yield* until(c, () => c.has('airUp0'), 0, 600, 'Air on the empty stand');
      yield* wait(c, 30);
      yield* rideUp(c);
      yield* offBalcony(c, 16.5);
      yield* pushCrateDownTheChute(c);
      yield* trapdoor(c, 'fireDown');
      yield* fireIsTheLadder(c);
      yield* fireWearsItDown(c);
    },
    air: function* (c) {
      yield* go(c, 16);
      yield* until(c, () => c.player('fire').grounded === 1 && Math.abs(c.player('fire').x / TILE - 21.16) < 0.3, 0, 600, 'Fire at the bank');
      yield* climbOnto(c, 'fire');
      c.flag('airOn0');
      yield* until(c, () => c.player('fire').x / TILE >= 23.1, 0, 300, 'under the stand');
      yield* jump(c, 0);
      yield* until(c, () => c.me.grounded === 1 && feet(c) < 15.2, 0, 100, 'the empty stand');
      c.flag('airUp0');
      yield* rideUp(c);
      yield* offBalcony(c, 14, true);                       // nothing to fly up: the crate is still up here
      yield* until(c, () => onStand(c) && c.player('fire').y / TILE > 16.5, 0, 3000, 'Fire to send the crate down and go down');
      yield* go(c, 18);
      yield* trapdoor(c);
      yield* airTakesTheCrateOffTheStand(c);
      yield* airFliesItUpAndFollows(c);
    },
  },
  {
    name: 'Air walks off with the crate into the crawl, and it goes round again',
    fire: function* (c) {
      yield* fireSendsTheCrateDown(c);
      yield* fireIsTheLadder(c);
      yield* wait(c, 30);
      yield* rideUp(c);
      yield* offBalcony(c, 12.5);
      yield* until(c, () => c.has('airDown2'), 0, 3000, 'Air to lose the crate and go down');
      yield* go(c, Math.floor(crateTx(c)) - 2);
      yield* pushCrateDownTheChute(c);
      yield* trapdoor(c, 'fireDown2');
      yield* fireIsTheLadder(c, '2');
      yield* fireWearsItDown(c);
    },
    air: function* (c) {
      yield* airTakesTheCrateOffTheStand(c);
      yield* rideUp(c);
      yield* offBalcony(c, 14, true);
      yield* until(c, () => crateTy(c) > 10.5, IN_RIGHT, 300, 'the crawl roof to knock the crate off');
      yield* trapdoor(c, 'airDown2');
      yield* airTakesTheCrateOffTheStand(c, '2');
      yield* airFliesItUpAndFollows(c);
    },
  },
  {
    name: 'Air tries to take the crate down the downwell herself',
    fire: function* (c) {
      yield* fireSendsTheCrateDown(c);
      yield* fireIsTheLadder(c);
      yield* fireWearsItDown(c);
    },
    air: function* (c) {
      yield* airTakesTheCrateOffTheStand(c);
      yield* airOntoTheShelf(c);
      yield* until(c, () => c.tx < 7.6, IN_LEFT, 200, 'over the downwell');
      yield* wait(c, 120);                                  // the wind holds her up at the mouth
      if (feet(c) > 11) throw new Error('Air sank in the hat');  // she hovers level with the walkway
      yield* until(c, () => c.tx > 8.4, IN_RIGHT, 100, 'back onto the walkway');
      yield* go(c, 12, { tol: 0.05 });
      yield* until(c, () => Math.abs(feet(c) - 10) < 0.02 && c.me.grounded === 1, 0, 120, 'standing on the shelf');
      yield* airLeavesItAndFollows(c);
    },
  },
];

let failed = 0;
const only = process.env.CASE ? [cases[+process.env.CASE]] : cases;
for (const k of only) {
  const d = new Director(level, ['fire', 'air']);
  let dead = false;
  try {
    d.run({ fire: k.fire, air: k.air }, { maxTicks: 15000, onTick: () => {
      if (d.state.players.some((p) => p.dead)) dead = true;
      if (process.env.TRACE && d.state.tick % +process.env.TRACE === 0) console.log(d.state.tick, d.state.players.map((p) => `${p.element}(${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)})`).join(' '), 'crate', (d.state.ents[3].x / TILE).toFixed(1), (d.state.ents[3].y / TILE).toFixed(1), [...d.flags].join(','));
    } });
    if (dead) throw new Error('somebody died');
    if (!d.state.players.every((p) => p.inDoor)) throw new Error('not everyone got home');
    console.log(`ok    ${k.name} (${(d.state.tick / 60).toFixed(1)} s)`);
  } catch (e) {
    failed++;
    console.log(`FAIL  ${k.name}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
