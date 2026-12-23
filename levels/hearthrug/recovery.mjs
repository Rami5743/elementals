// Recovery proofs for Hearthrug: `node levels/hearthrug/recovery.mjs` from the repo root.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody dead.
// Exits non-zero if any case fails.
//
// 1. Fire lets go of the rug before Water is through the gate. It shuts in front of her; he steps back on.
// 2. Water comes down off her shelf before Fire has crossed. The pool thaws under nobody; Fire waits at
//    the stair head, she climbs back onto the shelf and freezes it again.
// 3. Earth pushes the stone into the chute while Fire is still on the rug. It lies on the shut hatch and
//    falls by itself once the rug is empty and all three plates are held.
// 4. Fire steps off the rug while Earth is in mid-hop over the gate's ditch. Nobody dies: the ditch is
//    two tiles of rock, not sludge, so at worst Earth drops into it and Fire steps back on to let him out.
// 5. Fire walks off for good while Earth is still in the airlock. The gate stays shut in Earth's face;
//    Fire walks back into the pit, steps on the rug again, and only then leaves for good.
import fs from 'node:fs';
import { Director, TILE, IN_DOWN, IN_RIGHT, go, jump, until, wait } from '../../kit.mjs';
import { scripts as N, upTheStairs, hopSill, fireOnTheRug, fireOffTheRug } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;
const grounded = (c) => c.me.grounded === 1;
const isOpen = (c, id, px = 90) => c.ent(id).s.open >= px;
const rugOn = (c) => c.ent('rug').s.on === 1;
const frozen = (c) => c.ent('pool').s.on === 1;
const stoneDown = (c) => c.ent('stone').s.y >= 18 * T - 40;

/** Fire's long way home, from the hall floor west of the pit. */
function* fireHome(c) {
  c.flag('fire_off');
  yield* upTheStairs(c);
  yield* until(c, () => frozen(c) && isOpen(c, 'poolgate'), 0, 3000, 'ice and the pool door');
  yield* go(c, 12, { noHop: true });
  yield* hopSill(c, 13);
  yield* go(c, 16, { noHop: true });
  c.flag('fire_in_lock');
  yield* until(c, () => isOpen(c, 'gate'), 0, 3000, 'the gate');
  yield* hopSill(c, 17);
  c.flag('fire_home_side');
  yield* go(c, 21);
}
/** Water from the shelf into the airlock and home. */
function* waterHome(c) {
  yield* go(c, 10.5, { noHop: true });
  yield* wait(c, 2, IN_DOWN);
  yield* until(c, () => grounded(c) && c.bottom === 15 * T, IN_DOWN, 60, 'down off the shelf');
  yield* go(c, 12, { noHop: true });
  yield* hopSill(c, 13);
  yield* go(c, 14, { noHop: true });
  yield* until(c, () => c.has('fire_home_side'), 0, 3000, 'Fire through the gate');
  yield* go(c, 16, { noHop: true });
  yield* hopSill(c, 17);
  yield* go(c, 19);
}
/** Water from her start through the airlock onto the shelf (optionally waiting at the gate first). */
function* waterToShelf(c, waitAtGate = null) {
  if (waitAtGate) { yield* go(c, 18, { noHop: true }); c.flag('water_at_gate'); yield* until(c, waitAtGate, 0, 3000, 'leave to go'); }
  yield* until(c, () => isOpen(c, 'gate'), 0, 3000, 'the gate');
  yield* hopSill(c, 17, -1);
  yield* go(c, 15, { noHop: true });
  c.flag('water_in_lock');
  yield* until(c, () => isOpen(c, 'poolgate'), 0, 3000, 'the pool door');
  yield* hopSill(c, 13, -1);
  yield* go(c, 12, { noHop: true });
  yield* jump(c, -1, { steerUntil: 11 });
  yield* until(c, () => grounded(c) && c.bottom === 13 * T, 0, 90, 'landing on the shelf');
  yield* go(c, 11, { noHop: true });
  yield* until(c, () => frozen(c), 0, 60, 'the pool to freeze');
  c.flag('frozen');
}

const cases = {
  'Fire lets go of the rug before Water is through the gate': {
    earth: N.earth,
    fire: function* (c) {
      yield* fireOnTheRug(c);
      yield* until(c, () => c.has('water_at_gate'), 0, 3000, 'Water at the gate');
      yield* fireOffTheRug(c);                                       // the mistake
      yield* until(c, () => c.ent('gate').s.open === 0, 0, 120, 'the gate shut');
      yield* wait(c, 60);
      c.flag('fire_back');
      yield* fireOnTheRug(c);
      yield* until(c, () => c.has('water_in_lock'), 0, 3000, 'Water in the airlock');
      yield* fireOffTheRug(c);
      yield* until(c, () => c.has('earth_in_lock'), 0, 3000, 'Earth in the airlock');
      yield* fireOnTheRug(c);
      yield* until(c, () => c.has('earth_in_hall'), 0, 3000, 'Earth in the hall');
      yield* fireOffTheRug(c);
      yield* fireHome(c);
    },
    water: function* (c) {
      yield* waterToShelf(c, () => c.has('fire_back'));
      yield* until(c, () => c.has('fire_in_lock'), 0, 6000, 'Fire in the airlock');
      yield* waterHome(c);
    },
  },
  'Water comes down off her shelf before Fire has crossed': {
    earth: N.earth,
    fire: N.fire,
    water: function* (c) {
      yield* waterToShelf(c);
      yield* until(c, () => c.has('earth_in_hall'), 0, 6000, 'Earth in the hall');
      yield* go(c, 10.5, { noHop: true });                           // the mistake: down too soon
      yield* wait(c, 2, IN_DOWN);
      yield* until(c, () => grounded(c) && c.bottom === 15 * T, IN_DOWN, 60, 'down off the shelf');
      yield* go(c, 12, { noHop: true });
      yield* until(c, () => !frozen(c), 0, 600, 'the pool to thaw');
      yield* jump(c, -1, { steerUntil: 11 });                        // back up, freeze it again
      yield* until(c, () => grounded(c) && c.bottom === 13 * T, 0, 90, 'landing on the shelf');
      yield* go(c, 11, { noHop: true });
      yield* until(c, () => c.has('fire_in_lock'), 0, 6000, 'Fire in the airlock');
      yield* waterHome(c);
    },
  },
  'Earth pushes the stone into the chute while Fire is still on the rug': {
    fire: N.fire,
    water: N.water,
    earth: function* (c) {
      yield* upTheStairs(c);
      yield* go(c, 2, { noHop: true });
      yield* jump(c, 0);
      yield* until(c, () => grounded(c), 0, 90, 'landing');
      yield* until(c, () => c.has('frozen'), 0, 3000, 'the pool to freeze');
      yield* go(c, 12, { noHop: true });
      yield* until(c, () => isOpen(c, 'poolgate'), 0, 1200, 'the pool door');
      yield* hopSill(c, 13);
      yield* go(c, 15, { noHop: true });
      c.flag('earth_in_lock');
      yield* until(c, () => isOpen(c, 'gate'), 0, 1200, 'the gate');
      yield* hopSill(c, 17);
      yield* go(c, 23, { noHop: true });
      yield* until(c, () => c.tx >= 25.6, IN_RIGHT, 300, 'pushing the stone in early');   // the mistake
      if (!rugOn(c) || stoneDown(c)) throw new Error('the mistake went wrong');
      c.flag('earth_in_hall');
      yield* go(c, 24, { noHop: true });
      yield* until(c, () => stoneDown(c) && rugOn(c), 0, 4000, 'the stone on the rug');
      yield* go(c, 23, { noHop: true });
    },
  },
  'Fire steps off the rug while Earth is hopping the gate\'s ditch': {
    water: N.water,
    earth: N.earth,
    fire: function* (c) {
      yield* go(c, 28, { noHop: true });
      yield* fireOnTheRug(c);
      yield* until(c, () => c.has('water_in_lock'), 0, 3000, 'Water in the airlock');
      yield* fireOffTheRug(c);
      yield* until(c, () => c.has('earth_in_lock'), 0, 3000, 'Earth in the airlock');
      yield* fireOnTheRug(c);
      yield* until(c, () => c.player('earth').grounded === 0, 0, 600, 'Earth jumping');
      yield* fireOffTheRug(c);                                       // the mistake: mid-hop
      yield* wait(c, 90);
      if (!c.has('earth_in_hall')) yield* fireOnTheRug(c);           // if he fell in, let him out
      yield* until(c, () => c.has('earth_in_hall'), 0, 3000, 'Earth in the hall');
      yield* fireOffTheRug(c);
      yield* fireHome(c);
    },
  },
  'Fire walks off for good while Earth is still in the airlock': {
    water: N.water,
    earth: N.earth,
    fire: function* (c) {
      yield* go(c, 28, { noHop: true });
      yield* fireOnTheRug(c);
      yield* until(c, () => c.has('water_in_lock'), 0, 3000, 'Water in the airlock');
      yield* fireOffTheRug(c);
      yield* until(c, () => c.has('earth_in_lock'), 0, 3000, 'Earth in the airlock');
      yield* go(c, 10, { noHop: true });                             // the mistake: off home already
      if (c.has('earth_in_hall')) throw new Error('the mistake went wrong: Earth got through');
      yield* go(c, 26, { noHop: true });                             // back to the pit, on the rug
      yield* until(c, () => c.has('earth_in_hall'), 0, 3000, 'Earth in the hall');
      yield* fireOffTheRug(c);
      yield* fireHome(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
