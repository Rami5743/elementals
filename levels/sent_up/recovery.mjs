// Recovery proof for Sent Up: `node levels/sent_up/recovery.mjs` from the kit folder.
// It plays the one mistake that strands the party, recovers from it and wins.
// Exits non-zero if it fails.
//
// The mistake: with the crate on the seat (so the lift is held at the bottom for good), Water
// follows Fire down the shaft. Both are in the hall, and Water's door is in the loft. Fire walks
// from the lift through the lava tunnel at the foot of the well to the foot of the updraft (lava:
// his alone), rides it up through the one-way cap beside the seat, pushes the crate off the seat,
// sits to call the lift for Water, gets up to send her up, and she puts the crate back.
import fs from 'node:fs';
import { Director, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, leap, until, wait, waitFlag } from '../../kit.mjs';
import { climbOut, dropDown, ferry, intoTheBay } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const TOP = 7 * TILE;
const BOTTOM = 19 * TILE;
const liftY = (c) => c.ent('lift').s.y;
const seatOn = (c) => c.ent('seat').s.on === 1;
const crateX = (c) => c.ent('crate').s.x / TILE;
const grounded = (c) => c.me.grounded === 1;

const fire = function* (c) {
  yield* go(c, 16);
  yield* waitFlag(c, 'aboard');
  yield* go(c, 19);
  yield* until(c, () => seatOn(c), 0, 3000, 'the crate to land on the seat');
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 600, 'the lift to reach the bottom');
  yield* dropDown(c);
  yield* climbOut(c);
  yield* go(c, 30);
  yield* waitFlag(c, 'water-fell');
  // the recovery
  yield* go(c, 21); // back down the step onto the lift
  yield* until(c, () => c.tx <= 17.6, IN_LEFT, 300, 'through the lava tunnel to the foot of the updraft');
  for (let t = 0; !(grounded(c) && c.bottom <= TOP); t++) { // jump up into it and ride it to the cap
    if (t > 600) throw new Error(`fire did not get back up (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
    yield t < 20 ? IN_JUMP : 0;
  }
  yield* until(c, () => crateX(c) <= 14.05, IN_LEFT, 600, 'pushing the crate off the seat');
  yield* go(c, 16); // sit: the lift stays down for Water
  c.flag('called');
  yield* waitFlag(c, 'aboard2');
  yield* go(c, 19); // get up: she goes up
  yield* until(c, () => seatOn(c), 0, 3000, 'the crate on the seat again');
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 600, 'the lift to reach the bottom');
  yield* dropDown(c);
  yield* climbOut(c);
  yield* go(c, 30);
  yield* until(c, () => false, 0, 2000, 'home');
};

const water = function* (c) {
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 1500, 'the lift to come down');
  yield* go(c, 21);
  c.flag('aboard');
  yield* until(c, () => liftY(c) <= TOP && grounded(c), 0, 900, 'riding up');
  yield* ferry(c);
  yield* until(c, () => c.player('fire').y > 16 * TILE, 0, 600, 'Fire to go down');
  yield* leap(c, 18); // the mistake: after him
  yield* dropDown(c);
  yield* wait(c, 30);
  yield* climbOut(c);
  yield* go(c, 25);
  c.flag('water-fell');
  yield* waitFlag(c, 'called');
  yield* go(c, 21);
  c.flag('aboard2');
  yield* until(c, () => liftY(c) <= TOP && grounded(c), 0, 900, 'riding up');
  yield* go(c, 17.6);
  yield* leap(c, 15.3); // over the seat
  yield* leap(c, 12.5); // over the crate onto her pool
  yield* until(c, () => seatOn(c), IN_RIGHT, 1500, 'the crate back onto the seat');
  yield* go(c, 6.6);
  yield* intoTheBay(c);
  yield* go(c, 2);
  yield* until(c, () => false, 0, 2000, 'home');
};

const d = new Director(level, ['fire', 'water']);
try {
  d.run({ fire, water }, { maxTicks: 12000 });
  console.log(`recovery ok: Water jumps down after Fire (won at tick ${d.state.tick})`);
} catch (e) {
  console.error(`recovery FAILED: Water jumps down after Fire: ${e.message}`);
  process.exit(1);
}
