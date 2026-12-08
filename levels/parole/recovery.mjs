// Recovery proof for Parole: `node levels/parole/recovery.mjs` from the kit folder.
// It plays the three mistakes players make first, recovers from each and wins. Exits non-zero if it fails.
//
// 1. Water swims straight through the tunnel at the start (it is her own water) and stands on the
//    yard plate beside the cell door, waiting for the turbine. Air cannot follow: nobody is freezing
//    the tunnel. Water swims back, goes down the crawl into the cell and freezes it after all.
// 0. When Water goes down through the ledge, Air follows her down. The trapdoor under the ledge
//    sinks only under Water (a snatch block makes its counterweight pull 3/4: Water 1 sinks it, Air
//    1/2 does not), so once Water has walked off into the crawl it carries Air back up, and Air jumps
//    out through the ledge. She never reaches the water.
// 2. Air stands on the key and lets Water out, but then walks home WEST, the way she came, and the
//    ice thaws behind her: Air is stranded at home, Water in the east room. Water swims back, goes down
//    the crawl again and freezes the tunnel; Air crosses to the key again, lets her out a second time
//    and this time runs EAST. From there the level is played as usual: yard plate and turbine
//    together, Water back down a third time, Air on the key on her way home.
import fs from 'node:fs';
import { Director, FOREVER, IN_DOWN, TILE, go, jump, until } from '../../kit.mjs';
import { airOnKey, frozen, gateOpen, intoCell, outOfCell, releaseMe, upToHall, waterOnPad, yardHeld } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const T = TILE;

const water = function* (c) {
  // mistake 1: swim east first
  yield* go(c, 30);
  c.flag('water-swam-east');
  yield* go(c, 9); // recovery: back through her own water, then down the crawl
  yield* intoCell(c);
  yield* releaseMe(c); // released by Air, who then walks west (mistake 2)
  yield* go(c, 27);
  yield* until(c, () => c.has('air-stranded-west'), 0, FOREVER, 'Air stranded at home');
  // recovery: home again through the thawed tunnel, down the crawl, freeze it
  yield* upToHall(c);
  yield* go(c, 9);
  yield* intoCell(c);
  yield* releaseMe(c);
  // the level as usual from here
  yield* go(c, 27);
  yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate home');
  yield* upToHall(c);
  yield* go(c, 9);
  yield* intoCell(c);
  yield* until(c, () => gateOpen(c) && airOnKey(c), 0, FOREVER, 'Air on the key');
  yield* until(c, () => outOfCell(c.me), 2, 600, 'out of the cell');
  yield* upToHall(c);
  yield* go(c, 2);
  yield* until(c, () => false, 0, FOREVER, 'home');
};

const air = function* (c) {
  yield* until(c, () => c.has('water-swam-east'), 0, FOREVER, 'Water to swim off east');
  if (frozen(c)) throw new Error('the tunnel froze with Water out of the cell');
  // mistake 0: when Water comes back and goes down through the ledge, Air follows her down
  yield* until(c, () => c.player('water').y > 12.3 * T && c.player('water').x < 9 * T, 0, FOREVER, 'Water going down');
  yield* go(c, 8, { tol: 3 });
  yield* until(c, () => c.me.y > 12 * T, IN_DOWN, 60, 'down through the ledge after Water');
  // the trapdoor does not sink under Air alone: once Water has walked off into the crawl it carries Air back up
  yield* until(c, () => c.me.grounded === 1 && c.me.y < 12.5 * T && c.player('water').y > 15 * T, 0, 600, 'the trapdoor back up');
  if (c.me.dead) throw new Error('air died following Water down');
  yield* jump(c, 0); // up through the ledge again
  yield* until(c, () => c.me.grounded === 1 && c.me.y < 12 * T, 0, 120, 'back on the hall floor');
  c.flag('air-followed-and-climbed-out');
  yield* go(c, 6);
  yield* until(c, () => frozen(c), 0, FOREVER, 'the ice');
  yield* go(c, 17.5);
  yield* until(c, () => outOfCell(c.player('water')), 0, FOREVER, 'Water out of the cell');
  // mistake 2: back home, west, the way she came
  yield* go(c, 5);
  yield* until(c, () => !frozen(c), 0, 600, 'the thaw');
  c.flag('air-stranded-west');
  // recovery: wait for Water to freeze it again, then out to the key and EAST after the release
  yield* until(c, () => frozen(c) && waterOnPad(c), 0, FOREVER, 'the ice again');
  yield* go(c, 17.5);
  yield* until(c, () => outOfCell(c.player('water')), 0, FOREVER, 'Water out of the cell');
  yield* go(c, 38, { tol: 6 });
  yield* until(c, () => yardHeld(c), 0, FOREVER, 'Water on the yard plate');
  yield* jump(c, 0);
  yield* until(c, () => gateOpen(c), 0, 120, 'the gate');
  yield* until(c, () => frozen(c) && waterOnPad(c), 0, FOREVER, 'the ice for the way home');
  yield* go(c, 17.5);
  yield* until(c, () => outOfCell(c.player('water')), 0, FOREVER, 'Water out of the cell');
  yield* go(c, 1);
  yield* until(c, () => false, 0, FOREVER, 'home');
};

const d = new Director(level, ['water', 'air']);
try {
  d.run({ water, air }, { maxTicks: 20000 });
  if (d.state.deaths) throw new Error(`${d.state.deaths} death(s)`);
  console.log(`recovery ok: Water swimming east too early, Air following Water down the trapdoor, and Air running home west after the first release (won at tick ${d.state.tick})`);
} catch (e) {
  console.error(`recovery FAILED: ${e.message}`);
  process.exit(1);
}
