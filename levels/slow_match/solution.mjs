// Slow Match: one freeze pad, hung in a drop shaft, freezes two lakes of short pools whose thaw
// times step along the lake, so the ice goes out like a fuse and each lake can be crossed only in
// the direction it burns. Water walks the lakes as they are; Fire only crosses them on the fuse.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, run, leap, until, wait, interact, drop } from '../../kit.mjs';

const frozen = (c, id) => c.ent(id).s.on === 1;

/** Climb onto a one-way ledge: jump from where you stand and steer to tile x, then wait to land on it. */
function* hopTo(c, x, row) {
  yield* leap(c, x);
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - row * TILE) < 2, 0, 120, `land on row ${row} at ${x}`);
}
function* climbStack(c, x, rows) { for (const row of rows) yield* hopTo(c, x, row); }
const pitFloor = (c) => c.me.grounded === 1 && c.bottom >= 15 * TILE - 1;

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // the long way round, on foot through both lakes: they are only water to her
  yield* go(c, 35);
  yield* climbStack(c, 35, [17, 15, 13, 11, 9]);
  // first drop: stand on the hatch over the shaft until Fire opens it
  yield* go(c, 11, { tol: 4 });
  c.flag('water-on-hatch');
  yield* until(c, () => pitFloor(c), 0, 3000, 'the pit floor');
  yield* go(c, 14); // the gem
  yield* go(c, 17);
  yield* climbStack(c, 17, [13, 11, 9]);
  // second drop: back on the hatch, until Fire opens it from the landing
  yield* go(c, 11, { tol: 4 });
  c.flag('water-on-hatch-2');
  yield* until(c, () => pitFloor(c), 0, 4000, 'the pit floor');
  yield* go(c, 17);
  yield* climbStack(c, 17, [13, 11, 9]);
  // home is the west shore: back through both lakes, once Fire is out of the upper tunnel
  yield* until(c, () => c.player('fire').x < 15 * TILE, 0, 1200, 'Fire out of the upper tunnel');
  yield* go(c, 35);
  for (const row of [11, 13, 15, 17, 19]) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - row * TILE) < 2, 0, 120, `land on row ${row}`);
  }
  yield* until(c, () => c.ent('porch').s.open >= 90, 0, 600, 'the porch door');
  yield* go(c, 1);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => c.player('water').x > 9 * TILE, 0, 600, 'Water into the tunnel');
  yield* go(c, 3);
  yield* until(c, () => c.has('water-on-hatch'), 0, 4000, 'Water on the hatch');
  yield* interact(c); // the hatch opens, and the lake's mouth shuts
  yield* until(c, () => frozen(c, 'ice0'), 0, 300, 'the lower lake to freeze');
  yield* interact(c); // switch it back off: the mouth opens
  yield* run(c, 28.5); // across the lake, ahead of the thaw
  yield* go(c, 35);
  yield* climbStack(c, 35, [17, 15, 13, 11, 9]);
  yield* go(c, 38);
  // the upper lake froze on the first drop too, and has long since thawed: ask for a second
  yield* until(c, () => !frozen(c, 'rime5') && c.has('water-on-hatch-2'), 0, 4000, 'the upper lake thawed and Water on the hatch');
  yield* interact(c);
  yield* until(c, () => frozen(c, 'rime0'), 0, 300, 'the upper lake to freeze');
  yield* interact(c);
  yield* go(c, 4);
};


// ---- Shortcuts that must fail -------------------------------------------------------------------

/** Fire climbs onto Water's head on the west shore and is carried through the lake as she wades it. */
const fireRides = function* (c) {
  yield* go(c, 4);
  yield* leap(c, 6);
  yield* until(c, () => c.tx > 27, 0, 1500, 'Fire carried through the lower tunnel on Water\'s head');
  yield* go(c, 35);
};
const waterCarries = function* (c) {
  yield* until(c, () => c.player('fire').y + 30 <= c.me.y + 2 && c.player('fire').vy === 0, 0, 300, 'Fire on her head');
  yield* go(c, 35);
};

/** One drop for both lakes: Fire runs the lower lake and goes straight on into the upper one. */
const fireOnOneDrop = function* (c) {
  yield* until(c, () => c.player('water').x > 9 * TILE, 0, 600, 'Water into the tunnel');
  yield* go(c, 3);
  yield* until(c, () => c.has('water-on-hatch'), 0, 4000, 'Water on the hatch');
  yield* interact(c);
  yield* until(c, () => frozen(c, 'ice0'), 0, 300, 'the lower lake to freeze');
  yield* interact(c);
  yield* run(c, 28.5);
  yield* go(c, 35);
  yield* climbStack(c, 35, [17, 15, 13, 11, 9]);
  yield* go(c, 4); // straight on west, over whatever is left of the first drop's ice
};
const waterDropsOnce = function* (c) {
  yield* go(c, 35);
  yield* climbStack(c, 35, [17, 15, 13, 11, 9]);
  yield* go(c, 11, { tol: 4 });
  c.flag('water-on-hatch');
  yield* until(c, () => pitFloor(c), 0, 3000, 'the pit floor');
  yield* go(c, 14);
  yield* go(c, 17);
  yield* climbStack(c, 17, [13, 11, 9]);
};

/** Water keeps the ice alive from the pit floor by jumping at the pad, so Fire can stroll. */
const waterHopsAtThePad = function* (c) {
  yield* go(c, 35);
  yield* climbStack(c, 35, [17, 15, 13, 11, 9]);
  yield* go(c, 11, { tol: 4 });
  c.flag('water-on-hatch');
  yield* until(c, () => pitFloor(c), 0, 3000, 'the pit floor');
  for (let i = 0; i < 40; i++) { yield* wait(c, 2); yield* wait(c, 20, IN_JUMP); yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing'); }
};
const fireStrolls = function* (c) {
  yield* until(c, () => c.player('water').x > 9 * TILE, 0, 600, 'Water into the tunnel');
  yield* go(c, 3);
  yield* until(c, () => c.has('water-on-hatch'), 0, 4000, 'Water on the hatch');
  yield* interact(c);
  yield* until(c, () => frozen(c, 'ice0'), 0, 300, 'the lower lake to freeze');
  yield* interact(c);
  yield* wait(c, 200); // no hurry, if the pad is being kept pressed
  yield* go(c, 28.5);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Fire rides on Water\'s head through the lower lake', scripts: { fire: fireRides, water: waterCarries }, maxTicks: 2500 },
        { name: 'one drop for both lakes', scripts: { fire: fireOnOneDrop, water: waterDropsOnce }, maxTicks: 4000 },
        { name: 'Water re-presses the pad by jumping from the pit floor', scripts: { fire: fireStrolls, water: waterHopsAtThePad }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Runs both lakes on the ice, ahead of the thaw, each in the one direction it burns.',
      water: 'Walks both lakes as water to reach the shaft, and drops through the freeze pad twice, on Fire\'s word.',
    },
  },
};
