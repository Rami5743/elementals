// Recovery proofs for Hillside Hoist: `node levels/hillside_hoist/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Exits non-zero if any case fails.
//
// 1. Earth shoves the stone off pan A too far west, right across the hall. The hall's west end rises
//    into a wall, so the stone rolls back down against him; he hops over it and hauls it from there.
// 2. Fire pulls his lever as soon as he is home, long before the stone is at hill B. Door B opens for
//    a moment while the stone still sits on pan A, shuts as soon as Earth shoves it off, and opens
//    again when Earth stands on the emptied pan: the second fall comes exactly when it should.
// 3. Earth gets up from the hoist's seat before Water is through the sluice. It shuts; he sits down
//    again and she goes in.
// (The stone cannot get away from Earth on the ramp: a rolling stone rests against whoever stands
//  below it, and the ramp's two-tile headroom leaves no room to hop over it, so there is no case for
//  letting it roll back.)
import fs from 'node:fs';
import { Director, go, jump, until, wait, TILE, IN_LEFT, IN_RIGHT, IN_INTERACT } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const T = TILE;
const stoneTx = (c) => (c.ent('stone').s.x + 15) / T;
const onA = (c) => c.ent('onA').s.on === 1;
const frozen = (c) => c.ent('pool').s.on === 1;
const still = (c) => Math.abs(c.ent('stone').s.vx) < 0.01 && Math.abs(c.ent('stone').s.vy) < 0.01;

/** Earth up to the moment the stone is down on pan A (as in the solution). */
function* earthToFirstFall(c, sitTwice = false) {
  yield* go(c, 13);
  if (sitTwice) {
    yield* until(c, () => c.ent('sluice').s.open >= 24, 0, 200, 'the sluice to start opening');
    yield* go(c, 11);                                          // the mistake: up before Water is in
    yield* until(c, () => c.ent('sluice').s.open === 0, 0, 200, 'the sluice to shut');
    if (frozen(c)) throw new Error('the mistake did not happen: the pool froze anyway');
    yield* wait(c, 60);
    yield* go(c, 13);                                          // sits down again
  }
  yield* until(c, () => frozen(c), 0, 1500, 'Water to freeze the pool');
  yield* go(c, 17);
  yield* until(c, () => c.ent('onB').s.on === 1, 0, 1200, 'Fire on pan B');
  yield* until(c, () => onA(c), 0, 900, 'the stone down on pan A');
}

/** From behind the stone in the hall: haul it to door B, ride the emptied pan home. */
function* earthHaulAndRide(c) {
  yield* until(c, () => stoneTx(c) >= 26.5, IN_RIGHT, 2400, 'the stone up the ramp and over the shelf');
  yield* until(c, () => stoneTx(c) >= 26.5 && still(c), 0, 300, 'the stone to rest against door B');
  yield* go(c, 13);
  yield* until(c, () => onA(c), 0, 300, 'standing on pan A');
  c.flag('earth_aboard');
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 9 * T, 0, 1200, 'pan A to reach the top');
  yield* jump(c, -1, { steerUntil: 11 });
  yield* go(c, 11);
  yield* jump(c, 0);
  yield* go(c, 9);
}

/** Shove the stone west until Earth is at x, then hop over it and stand behind it. */
function* shoveWestAndGetBehind(c, x) {
  yield* until(c, () => c.tx <= x, IN_LEFT, 900, 'shoving the stone west');
  yield* until(c, () => still(c), 0, 300, 'the stone to settle');
  const behind = Math.floor(stoneTx(c)) - 1.5;
  yield* jump(c, -1, { steerUntil: behind });
  yield* go(c, behind);
}

const traps = {
  'Earth shoves the stone right across the hall': {
    fire: N.fire, water: N.water,
    earth: function* (c) {
      yield* earthToFirstFall(c);
      yield* until(c, () => stoneTx(c) <= 6.3, IN_LEFT, 900, 'the stone onto the slope at the west wall');
      yield* go(c, 10);                                        // he backs off, and it rolls down after him
      yield* wait(c, 5);
      yield* until(c, () => still(c), 0, 300, 'the stone to roll back down');
      if (stoneTx(c) < 6.3) throw new Error('the mistake did not happen: the stone stayed on the slope');
      const behind = Math.max(5, Math.floor(stoneTx(c)) - 2);  // on the foot of the slope if need be
      yield* jump(c, -1, { steerUntil: behind + 0.5 });
      yield* go(c, behind);
      yield* earthHaulAndRide(c);
    },
  },
  'Fire pulls his lever as soon as he is home': {
    water: N.water, earth: N.earth,
    fire: function* (c) {
      yield* go(c, 31);
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * T, IN_RIGHT, 120, 'down the drop onto pan B');
      yield* until(c, () => c.me.grounded === 1 && c.bottom <= 13 * T, 0, 2400, 'pan B to reach the top');
      yield* jump(c, 1, { steerUntil: 35 });
      yield* go(c, 34);
      yield* go(c, 36);
      yield* interact(c);                                      // the mistake: door B, far too early
      yield* go(c, 38);
    },
  },
  'Earth gets up from the seat before Water is through': {
    fire: N.fire,
    water: function* (c) {                                     // she tries, the sluice shuts on her, she tries again
      for (let i = 0; i < 4; i++) {
        yield* until(c, () => c.ent('sluice').s.open >= 60, 0, 1500, 'the sluice to open');
        yield* go(c, 6);
        yield* jump(c, -1, { steerUntil: 3.5 });
        if (c.tx < 4) break;
      }
      yield* go(c, 2);
      yield* until(c, () => frozen(c), 0, 60, 'the pool to freeze');
      yield* wait(c, 10);
      yield* go(c, 1);
      yield* jump(c, 0);
    },
    earth: function* (c) {
      yield* earthToFirstFall(c, true);
      yield* go(c, 14);
      yield* shoveWestAndGetBehind(c, 12.6);
      yield* earthHaulAndRide(c);
    },
  },
};

function interact(c) { return (function* () { yield IN_INTERACT; yield 0; })(); }

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
