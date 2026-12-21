// Recovery proofs for First Frost: `node levels/first_frost/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then the way back from it, and must still win with nobody dead.
// Exits non-zero if any fails.
//
// 1. Water steps onto the key first. The sump stays water and Air, at the crawl, waits. Water
//    steps back onto the pad, Air crosses, Water returns to the key, and the rest is as usual.
// 2. Water jumps back down the breeze as soon as Air is over, before the turbine. The turbine room
//    never opens; Air comes back west by the draught and the roof road, lifts Water up again, and
//    they do it in the right order.
// 3. Air goes home first, straight after the turbine (her hatch is open). Water is stuck west of
//    the mist. Air jumps out of her bay, takes the roof road west, ferries Water, and goes home.
// 4. Water follows Air through the crawl and drops into the east hall, where nothing can lift her
//    back. Air carries her up the draught on her head; the pair walk the roof road and drop back
//    to the start hall, and start again.
import fs from 'node:fs';
import { Director, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';
import {
  at, gateOpen, gems, onHead, ride, sumpFrozen,
  waterUp, waterGem, toPad, toKey, waterDown, waterFerried,
  airLift, airStepOff, airCrawlEast, airTurbine, roofRoad, airFerry,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;
const airInEast = (c) => at(c, 'air', 21, 39, 20);
const airOutOfNook = (c) => gateOpen(c) && c.player('air').x + 10 < 29 * T;

function* waterFinish(c, flag) {
  yield* until(c, () => airInEast(c), 0, 3000, 'Air in the east hall');
  yield* toKey(c);
  yield* until(c, () => airOutOfNook(c), 0, 3000, 'Air out of the turbine room');
  yield* waterDown(c);
  yield* waterFerried(c, flag);
}
function* airFinish(c, flag) {
  yield* airTurbine(c);
  yield* roofRoad(c, -1);
  yield* airFerry(c, flag);
  yield* airCrawlEast(c);
  yield* roofRoad(c, 1);
}

const cases = {
  'water takes the key before the pad': {
    water: function* (c) {
      yield* waterUp(c); yield* waterGem(c);
      yield* toKey(c);
      yield* until(c, () => c.has('no_ice'), 0, 1500, 'Air finding water in the sump');
      yield* toPad(c);
      yield* waterFinish(c, 'aboard2');
    },
    air: function* (c) {
      yield* airLift(c);
      yield* until(c, () => c.player('water').y + 30 === 4 * T && c.player('water').grounded === 1, 0, 900, 'Water on the shelf');
      yield* airStepOff(c);
      yield* go(c, 12.4);
      yield* wait(c, 90);
      if (sumpFrozen(c)) throw new Error('the sump should still be water');
      c.flag('no_ice');
      yield* until(c, () => sumpFrozen(c), 0, 900, 'the sump to freeze');
      yield* airCrawlEast(c);
      yield* airFinish(c, 'aboard2');
    },
  },
  'water leaves the shelf before the turbine': {
    water: function* (c) {
      yield* waterUp(c); yield* waterGem(c); yield* toPad(c);
      yield* until(c, () => airInEast(c), 0, 1500, 'Air in the east hall');
      yield* waterDown(c);                                  // the mistake
      yield* until(c, () => at(c, 'air', 7.5, 9.6, 15), 0, 3000, 'Air back the long way');
      yield* waterUp(c, 'again');
      yield* toPad(c);
      yield* waterFinish(c, 'aboard2');
    },
    air: function* (c) {
      yield* airLift(c);
      yield* until(c, () => sumpFrozen(c), 0, 900, 'the sump to freeze');
      yield* airStepOff(c); yield* airCrawlEast(c);
      yield* go(c, 28);
      yield* until(c, () => c.player('water').y + 30 > 14.5 * T, 0, 900, 'Water to come down');
      yield* roofRoad(c, -1);                               // no ice, no key: the long way back
      yield* airLift(c, 'again');
      yield* until(c, () => sumpFrozen(c), 0, 900, 'the sump to freeze again');
      yield* airStepOff(c); yield* airCrawlEast(c);
      yield* airFinish(c, 'aboard2');
    },
  },
  'air goes home first': {
    water: function* (c) {
      yield* waterUp(c); yield* waterGem(c); yield* toPad(c);
      yield* waterFinish(c, 'aboard2');
    },
    air: function* (c) {
      yield* airLift(c);
      yield* until(c, () => sumpFrozen(c), 0, 900, 'the sump to freeze');
      yield* airStepOff(c); yield* airCrawlEast(c);
      yield* airTurbine(c);
      yield* roofRoad(c, 1);                                // the mistake: into her door
      yield* wait(c, 120);
      // Out of the bay: straight up through the hatch, then onto the roof road to the west.
      for (let i = 0; i < 70; i++) yield (i < 20 ? IN_JUMP : 0) | (c.bottom < 7.95 * T ? IN_LEFT : 0);
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 8 * T, IN_LEFT, 200, 'back on the roof road');
      if (gems(c) < 2) {
        yield* go(c, 18, { noHop: true });
        for (let i = 0; i < 50; i++) yield i < 20 ? IN_JUMP : 0;
        yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing after the gem');
      }
      yield* until(c, () => c.tx < 12.6, IN_LEFT, 600, 'the shaft down');
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 14.5 * T, 0, 300, 'the start hall');
      yield* go(c, 9);
      yield* airFerry(c, 'aboard2');
      yield* airCrawlEast(c);
      yield* roofRoad(c, 1);
    },
  },
  'water strays into the east hall': {
    water: function* (c) {
      yield* waterUp(c); yield* waterGem(c); yield* toPad(c);
      yield* until(c, () => airInEast(c), 0, 1500, 'Air in the east hall');
      yield* waterDown(c);                                  // the mistake: down, and after Air
      yield* go(c, 21.5, { noHop: true });
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * T, IN_RIGHT, 300, 'the drop');
      // Onto Air's head under the draught; she carries Water up to the roof road and back west.
      yield* until(c, () => c.has('under_draught'), 0, 900, 'Air under the draught');
      yield* climb(c);
      c.flag('stray_aboard');
      yield* ride(c, 'air', () => c.bottom < 14.5 * T && c.player('air').y + 28 > 14.5 * T, 2000, 'back in the start hall');
      // Still on Air's head in the start hall: straight up the breeze again.
      c.flag('again');
      yield* ride(c, 'air', () => c.bottom < 5.2 * T, 600, 'the top of the breeze');
      yield* wait(c, 20);
      for (let i = 0; i < 40; i++) yield IN_RIGHT | (i < 12 ? IN_JUMP : 0);
      yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'landing on the shelf');
      yield* toPad(c);
      yield* waterFinish(c, 'aboard2');
    },
    air: function* (c) {
      yield* airLift(c);
      yield* until(c, () => sumpFrozen(c), 0, 900, 'the sump to freeze');
      yield* airStepOff(c); yield* airCrawlEast(c);
      yield* until(c, () => c.player('water').y + 30 === 20 * T, 0, 900, 'Water in the east hall');
      yield* go(c, 24);
      c.flag('under_draught');
      yield* until(c, () => c.has('stray_aboard') && onHead(c, 'water'), 0, 900, 'Water aboard');
      for (let i = 0; i < 30; i++) yield IN_JUMP;
      yield* until(c, () => c.bottom < 8 * T, 0, 600, 'the top of the draught, laden');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 8 * T && c.tx < 23.5, IN_LEFT, 300, 'the roof road, laden');
      yield* until(c, () => c.tx < 12.6, IN_LEFT, 600, 'the shaft down');
      yield* until(c, () => c.me.grounded === 1 && c.bottom > 14.5 * T, 0, 300, 'the start hall');
      yield* go(c, 10, { noHop: true });                    // into the breeze with Water still aboard
      yield* until(c, () => sumpFrozen(c), 0, 900, 'the sump to freeze again');
      yield* airStepOff(c); yield* airCrawlEast(c);
      yield* airFinish(c, 'aboard2');
    },
  },
};

/** Water climbs straight up onto Air standing still beside her (from the left). */
function* climb(c) {
  const a = () => c.player('air');
  yield* go(c, (a().x + 10) / T - 1.1);
  for (let i = 0; i < 60; i++) {
    const d = (a().x + 10) - c.cx;
    yield (i < 14 ? IN_JUMP : 0) | (c.bottom < a().y - 2 && Math.abs(d) > 3 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
    if (i > 4 && c.me.grounded === 1) break;
  }
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on air');
}

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['water', 'air']);
  try {
    d.run(scripts, { maxTicks: 9000 });
    const dead = d.state.players.some((p) => p.dead);
    if (dead) throw new Error('somebody died');
    console.log(`✓ ${name}: won at tick ${d.state.tick}`);
  } catch (e) {
    failed++;
    console.log(`✗ ${name}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
