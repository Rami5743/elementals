// Recovery proofs for Underfoot: `node levels/underfoot/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level can be lost: every room a player can climb into has a way back down
// (a grating over the owner's own pool, the loft's drop into the pit, or the bays' escape tunnel),
// and both pans come back up by themselves whenever Earth steps off. Exits non-zero if any fails.
//
// 1. Downstairs, Fire lifts Water first. Earth is then left with nobody in the water to climb, so
//    Water drops back down the loft's drop, is Earth's ladder after all, and climbs Fire again.
// 2. Downstairs, Earth is the ladder: Water climbs him out of his mud into the west loft. Nobody is
//    left in the water for Earth, so she drops back down her own hole into her pool.
// 3. Earth stands on the first pan before Fire is in the cage: it goes up empty. He climbs out of
//    the well and the empty cage sinks back, and Fire, who has walked under it meanwhile, is pushed
//    down under its grating with the cage parked on his head. Earth rides the pan again to lift it
//    off him, Fire hops out and stands aside, and the ride is done properly.
// 4. Upstairs, Earth climbs Fire first, as he did downstairs, and Water is stuck with nobody in
//    the mud. Earth comes back down the long way (through the second cage's grating, the bay's
//    escape and the tunnel), Fire drops back through the first cage's grating and is Earth's ladder
//    out of the downstairs lava once more, rides the first cage again, and the upstairs order is
//    done the right way round.
import fs from 'node:fs';
import { Director, FOREVER, TILE, drop, go, jump, until, wait } from '../../kit.mjs';
import {
  beLadder, center, climbOn, earthDownstairs, earthUpstairs, fireDownstairs, fireUpstairs, upThrough,
  waterDownstairs, waterUpstairs,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const GROUP = ['fire', 'water', 'earth'];
const ROW = (r) => r * TILE;
const all = (down, up) => function* (c) { yield* down(c); yield* up(c); };
const earth = all(earthDownstairs, earthUpstairs);
const water = all(waterDownstairs, waterUpstairs);
const fire = all(fireDownstairs, fireUpstairs);

const cageDown = (c) => c.ent('rope').s.y >= ROW(16);

/** Onto the first pan from the floor beside its well, wait for done(), then out of the well. */
function* rideAndClimbOut(c, done) {
  yield* jump(c, -1, { steerUntil: 3 });
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on the pan');
  yield* until(c, () => done() && c.bottom >= ROW(16), 0, FOREVER, 'his moment to get off');
  yield* jump(c, 1, { steerUntil: 4 });
  yield* jump(c, 1, { steerUntil: 5 });
  yield* go(c, 5);
}

/** Through the first cage's grating and the bay, back to the downstairs lava's bank. */
function* fireBackDown(c) {
  yield* go(c, 28);
  yield* center(c, 28);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= ROW(16), 0, 200, 'landing in the bay');
  yield* go(c, 20); // back through his lava crawl
}

const cases = {
  'Fire lifts Water first': {
    water: function* (c) {
      yield* go(c, 16, { noHop: true });
      yield* jump(c, 1, { steerUntil: 17 });
      yield* go(c, 19, { noHop: true });
      yield* until(c, () => c.has('xFireOnBank'), 0, FOREVER, 'Fire on the bank');
      yield* climbOn(c, 1, 20);
      c.flag('xWaterAboard');
      yield* until(c, () => c.has('xFireUnderHole'), 0, FOREVER, 'Fire under the hole');
      yield* upThrough(c, 21, 13);
      c.flag('xWaterUp');
      // the mistake: Earth is still downstairs with nobody in the water. Back down the drop.
      yield* go(c, 16, { noHop: true });
      yield* center(c, 16);
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= ROW(17), 0, 200, 'landing in the pit');
      yield* jump(c, -1, { steerUntil: 15 });
      yield* water(c);
    },
    fire: function* (c) {
      yield* go(c, 20);
      c.flag('xFireOnBank');
      yield* until(c, () => c.has('xWaterAboard'), 0, FOREVER, 'Water on his head');
      yield* beLadder(c, 21);
      c.flag('xFireUnderHole');
      yield* until(c, () => c.has('xWaterUp'), 0, FOREVER, 'Water up');
      yield* fire(c);
    },
    earth,
  },

  'Earth lifts Water out of his mud': {
    earth: function* (c) {
      yield* go(c, 6);
      yield* center(c, 6);
      c.flag('xEarthInMud');
      yield* until(c, () => c.has('xWaterUp'), 0, FOREVER, 'Water up');
      yield* go(c, 8);
      yield* earth(c);
    },
    water: function* (c) {
      yield* until(c, () => c.has('xEarthInMud'), 0, FOREVER, 'Earth in his mud');
      yield* go(c, 7);
      yield* climbOn(c, -1, 6);
      yield* upThrough(c, 6, 13);
      c.flag('xWaterUp');
      // the mistake: nobody is left in her pool for Earth. Down her own hole, into her own water.
      yield* go(c, 11);
      yield* center(c, 11);
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= ROW(16), 0, 200, 'landing in her pool');
      yield* water(c);
    },
    fire,
  },

  'Earth stands on the pan before Fire is in the cage': {
    earth: function* (c) {
      yield* until(c, () => c.has('waterOnBank'), 0, FOREVER, 'Water on the bank');
      yield* climbOn(c, 1, 10);
      c.flag('earthAboard');
      yield* until(c, () => c.has('waterUnderHole'), 0, FOREVER, 'Water under the hole');
      yield* upThrough(c, 11, 13);
      c.flag('earthUp');
      yield* go(c, 5);
      yield* rideAndClimbOut(c, () => true); // too soon: the cage goes up empty
      // the empty cage sinks back, and if Fire has walked under it meanwhile it parks on his head
      yield* until(c, () => cageDown(c) || c.has('firePinned'), 0, 900, 'the cage back down');
      if (c.has('firePinned')) yield* rideAndClimbOut(c, () => c.has('fireAside')); // lift it off him
      yield* until(c, () => c.has('fireOnCage'), 0, FOREVER, 'Fire on the first cage');
      yield* rideAndClimbOut(c, () => c.has('fireOff'));
      yield* earthUpstairs(c);
    },
    fire: function* (c) {
      yield* go(c, 20);
      c.flag('fireOnBank');
      yield* until(c, () => c.has('waterAboard'), 0, FOREVER, 'Water on his head');
      yield* beLadder(c, 21);
      c.flag('fireUnderHole');
      yield* until(c, () => c.has('waterUp'), 0, FOREVER, 'Water up');
      yield* go(c, 28);
      yield* wait(c, 30);
      if (c.bottom > ROW(16)) { // pushed down under the grating with the cage on his head
        c.flag('firePinned');
        yield* until(c, () => c.ent('rope').s.y <= ROW(14), 0, 900, 'Earth lifting the cage off');
        yield* jump(c, -1, { steerUntil: 27 });
        yield* go(c, 27);
        c.flag('fireAside');
        yield* until(c, () => cageDown(c), 0, 900, 'the cage back in the bay');
        yield* go(c, 28);
      }
      yield* until(c, () => c.me.grounded === 1 && cageDown(c), 0, 600, 'standing on the cage');
      c.flag('fireOnCage');
      yield* until(c, () => c.ent('rope').s.y <= ROW(13), 0, FOREVER, 'the first cage at the top');
      yield* go(c, 30);
      c.flag('fireOff');
      yield* fireUpstairs(c);
    },
    water,
  },

  'Upstairs, Earth climbs Fire first': {
    earth: function* (c) {
      yield* earthDownstairs(c);
      yield* go(c, 29); // the mistake: straight through his mud to the lava, past Water
      yield* until(c, () => c.has('xFireOnBank2'), 0, FOREVER, 'Fire on the bank');
      yield* climbOn(c, 1, 30);
      c.flag('xEarthAboard2');
      yield* until(c, () => c.has('xFireUnderHole2'), 0, FOREVER, 'Fire under the hole');
      yield* upThrough(c, 31, 10);
      c.flag('xEarthUp2');
      // back down: through the second cage's grating onto the cage, out through the bay's escape
      yield* go(c, 35);
      yield* center(c, 35);
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= ROW(13), 0, 200, 'landing in the second bay');
      yield* go(c, 34);
      yield* center(c, 34);
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= ROW(20), 0, 200, 'landing in the tunnel');
      yield* go(c, 20); // along the tunnel, up the steps and through the grating into the middle ground
      yield* jump(c, -1, { steerUntil: 19 });
      yield* center(c, 19); // clear of the tunnel's roof before jumping again
      yield* jump(c, -1, { steerUntil: 18 });
      yield* center(c, 18);
      yield* jump(c, 0);
      yield* until(c, () => c.me.grounded === 1 && c.bottom <= ROW(16), 0, 200, 'landing on the middle ground');
      yield* go(c, 19);
      // Fire's head out of the downstairs lava again, then the first pan under him again
      yield* until(c, () => c.has('xFireOnBank3'), 0, FOREVER, 'Fire on the bank');
      yield* climbOn(c, 1, 20);
      c.flag('xEarthAboard3');
      yield* until(c, () => c.has('xFireUnderHole3'), 0, FOREVER, 'Fire under the hole');
      yield* upThrough(c, 21, 13);
      c.flag('xEarthUp3');
      yield* go(c, 5);
      yield* until(c, () => c.has('xFireOnCage3'), 0, FOREVER, 'Fire on the first cage');
      yield* jump(c, -1, { steerUntil: 3 });
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on the pan');
      yield* until(c, () => c.has('xFireOff3'), 0, FOREVER, 'Fire off the first cage');
      yield* jump(c, 1, { steerUntil: 4 });
      yield* jump(c, 1, { steerUntil: 5 });
      yield* earthUpstairs(c);
    },
    fire: function* (c) {
      yield* fireDownstairs(c);
      c.flag('xFireOnBank2');
      yield* until(c, () => c.has('xEarthAboard2'), 0, FOREVER, 'Earth on his head');
      yield* beLadder(c, 31);
      c.flag('xFireUnderHole2');
      yield* until(c, () => c.has('xEarthUp2'), 0, FOREVER, 'Earth up');
      yield* go(c, 30);
      yield* fireBackDown(c);
      c.flag('xFireOnBank3');
      yield* until(c, () => c.has('xEarthAboard3'), 0, FOREVER, 'Earth on his head');
      yield* beLadder(c, 21);
      c.flag('xFireUnderHole3');
      yield* until(c, () => c.has('xEarthUp3'), 0, FOREVER, 'Earth up');
      yield* go(c, 28);
      yield* until(c, () => c.me.grounded === 1, 0, 60, 'standing on the cage');
      c.flag('xFireOnCage3');
      yield* until(c, () => c.ent('rope').s.y <= ROW(13), 0, FOREVER, 'the first cage at the top');
      yield* go(c, 30);
      c.flag('xFireOff3');
      yield* fireUpstairs(c);
    },
    water,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, GROUP);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % (process.env.EVERY ? +process.env.EVERY : 10)) return;
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '));
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
