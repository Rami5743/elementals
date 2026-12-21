// Recovery proofs for Both Ends: `node levels/both_ends/recovery.mjs` from the kit folder.
// Each case plays a plausible wrong plan to the point where it is plainly stuck, recovers in
// place, and must still win with nobody dead. Nothing in the level is ever spent: the stone only
// ever goes down (and once it is down the lift runs for good, so anyone can ride either way), Earth
// can always step back onto the lift key from the pocket, and the pool can be frozen again.
//
// 1. Fire rides up with Water and Air while Earth holds the lift. Air sends the stone down, and
//    Earth is left in the pocket beyond the lava with nobody to carry her. Fire rides the lift
//    (running for good now) back down, wades over, and fetches her: it costs a lift round trip.
// 2. Earth steps off the lift key while Water and Air are halfway up: the lift stops dead in the
//    shaft with them aboard. She steps back on and it carries on.
// 3. Air rides up alone and finds the pool between her and the turbine: she cannot cross it. Water
//    rides up on a later trip (Earth is still holding the lift) and freezes it.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { parts } from './solution.mjs';

const { F, rideUp, overSludge, liftAt, keyLowOn, stoneDown, gateOpen, frozen, scripts } = parts;
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
level.entities = level.entities.filter((e) => e.type !== 'gem'); // gems are not the point here

/** Ride the lift down from the loft (it runs for good once the stone is down) and step off into the hall. */
function* rideDown(c) {
  yield* go(c, 6);
  yield* until(c, () => liftAt(c, 6), 0, F, 'the lift at the top');
  yield* until(c, () => Math.abs(c.cx - (3.5 * TILE + 16)) < 6, IN_LEFT, 120, 'onto the lift');
  yield* until(c, () => liftAt(c, 18) && c.me.grounded === 1, 0, F, 'the lift at the bottom');
  yield* go(c, 9);
}

/** The intended Fire from "the stone is down, Earth is waiting in the pocket" to the end. */
function* fireFetchesEarth(c) {
  yield* go(c, 17);
  c.flag('fireBack');
  yield* waitFlag(c, 'earthAboard2');
  yield* go(c, 9);
  c.flag('ferried2');
  yield* wait(c, 30);
  yield* rideUp(c, 3, 6, 'pair2');
  yield* until(c, () => c.has('earthHigh') && gateOpen(c) && frozen(c), 0, F, 'the gate');
  yield* go(c, 17);
  yield* overSludge(c);
  yield* go(c, 30);
  c.flag('fireHome');
}

/** The intended Earth from "on the lift key" to the end. */
function* earthFromTheKey(c) {
  yield* until(c, () => stoneDown(c), 0, F, 'the stone to come down');
  yield* waitFlag(c, 'fireBack');
  yield* jump(c, -1, { steerUntil: 17 });
  c.flag('earthAboard2');
  yield* until(c, () => c.has('ferried2'), 0, F, 'the ferry home');
  yield* jump(c, -1, { steerUntil: 8 });
  yield* rideUp(c, 4, 9, 'pair2');
  yield* until(c, () => frozen(c), 0, F, 'the pool to freeze');
  yield* go(c, 18);
  c.flag('earthHigh');
  yield* until(c, () => c.has('fireHome') && c.has('waterHome'), 0, F, 'the others home');
  yield* go(c, 19);
}

/** Earth over the lava on Fire's head and onto the lift key. */
function* earthToTheKey(c) {
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 8.6);
  yield* jump(c, 1, { steerUntil: 10 });
  c.flag('earthAboard');
  yield* until(c, () => c.has('ferried'), 0, F, 'the ferry');
  yield* jump(c, 1, { steerUntil: 18 });
  yield* go(c, 18);
  c.flag('earthOn');
}
/** Fire carries Earth over the lava. */
function* fireFerries(c) {
  yield* go(c, 10);
  c.flag('fireReady');
  yield* waitFlag(c, 'earthAboard');
  yield* go(c, 17);
  c.flag('ferried');
  yield* until(c, () => c.has('earthOn'), 0, F, 'earth on the key');
}

const cases = {
  'Fire rides up with the others and has to come back for Earth': {
    earth: function* (c) { yield* earthToTheKey(c); yield* earthFromTheKey(c); },
    fire: function* (c) {
      yield* fireFerries(c);
      yield* go(c, 9); // back over the lava to the lift: the wrong plan
      yield* until(c, () => c.player('water').y < 7 * TILE && c.player('air').y < 7 * TILE, 0, F, 'the others up');
      yield* rideUp(c, 3, 6, 'pairF');
      // upstairs: the stone goes down, and Earth is stuck beyond the lava
      yield* until(c, () => stoneDown(c), 0, F, 'the stone down');
      yield* wait(c, 120);
      yield* rideDown(c);
      yield* fireFetchesEarth(c);
    },
    water: scripts.water,
    air: scripts.air,
  },
  'Earth steps off the lift key while the others are halfway up': {
    earth: function* (c) {
      yield* earthToTheKey(c);
      yield* until(c, () => { const y = c.ent('lift').s.y; return y > 9 * TILE && y < 13 * TILE; }, 0, F, 'the lift halfway');
      yield* go(c, 17);
      const stuckAt = c.ent('lift').s.y;
      yield* wait(c, 240);
      if (Math.abs(c.ent('lift').s.y - stuckAt) > 2) throw new Error('the lift should have stopped');
      yield* go(c, 18);
      yield* earthFromTheKey(c);
    },
    fire: scripts.fire,
    water: scripts.water,
    air: scripts.air,
  },
  'Air rides up alone and has to wait for Water at the pool': {
    earth: function* (c) { yield* earthToTheKey(c); yield* earthFromTheKey(c); },
    fire: scripts.fire,
    air: function* (c) {
      yield* until(c, () => keyLowOn(c), 0, F, 'the lift to run');
      yield* rideUp(c, 3, 9, 'pairA');
      // Air cannot cross the pool without Water, so she waits; Water comes up on a later ride
      yield* until(c, () => frozen(c), 0, F, 'the pool to freeze');
      yield* overSludge(c);
      yield* go(c, 28);
      yield* until(c, () => stoneDown(c), 0, F, 'the stone to go down');
      yield* go(c, 34);
    },
    water: function* (c) {
      // Water lets Air go up alone, then follows on a later trip
      yield* until(c, () => c.player('air').y < 7 * TILE, 0, F, 'air up');
      yield* until(c, () => keyLowOn(c), 0, F, 'the lift to run');
      yield* wait(c, 200);
      yield* rideUp(c, 3, 16, 'pairW');
      c.flag('waterPad');
      yield* until(c, () => c.player('earth').y < 7 * TILE && c.player('earth').x > 9 * TILE, 0, F, 'earth upstairs');
      yield* go(c, 20);
      yield* until(c, () => gateOpen(c), 0, F, 'the gate');
      yield* overSludge(c);
      yield* go(c, 32);
      c.flag('waterHome');
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  try {
    const trace = process.env.TRACE ? +process.env.TRACE : 0;
    d.run(scripts, { maxTicks: 9000, onTick: (t) => {
      if (trace && t % trace === 0) console.log(t, d.state.players.map((p) => `${p.element[0]}(${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)})`).join(' '));
    } });
    const dead = d.state.players.filter((p) => p.dead).length;
    if (dead) throw new Error(`${dead} dead`);
    console.log(`ok   ${name}: won at tick ${d.state.tick}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${name}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
