// Cold Convoy: Earth + Air. See NOTES.md for the design.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, interact, wait, waitFlag } from '../../kit.mjs';

const stoneX = (c) => c.ent('stone').s.x / TILE; // left edge of the stone, in tiles
const built = (c, id) => c.ent(id).s.open === 0; // a bridge (inverted wide door) fully there
const opened = (c, id) => c.ent(id).s.open >= 90; // a 3-tall door fully up

/** Push the stone right until its left edge reaches x (guarding on Earth, like building.md says). */
function* pushRight(c, x, max = 1200) {
  for (let t = 0; t < max; t++) {
    if (stoneX(c) >= x) return;
    yield IN_RIGHT;
  }
  throw new Error(`earth could not push the stone to x=${x} (stone at ${stoneX(c).toFixed(2)})`);
}

// ---- the intended solution --------------------------------------------------------------------

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 0. Air's gem lies at the bottom of pit 1, reachable only while bridge 1 is down: before the stone goes on.
  yield* go(c, 13);
  yield* go(c, 10.2);
  yield* leap(c, 9.4);
  yield* leap(c, 8.4);
  // 1. Ahead of the stone, onto the near end of plate 1 (the mouth), and wait for the bridge.
  yield* go(c, 8.5);
  c.flag('air-at-mouth');
  yield* until(c, () => built(c, 'b1'), 0, 900, 'the stone to hold up bridge 1');
  // 2. Across, to the shut door at the far end: standing on the bridge, which only the stone holds.
  yield* until(c, () => c.tx >= 16.3, IN_RIGHT, 400, 'Air to reach door 1');
  c.flag('air-at-d1');
  yield* until(c, () => opened(c, 'd1'), 0, 1500, 'Earth to open door 1');
  // 3. Into the hall and up the two steps to the lever: door 1 opens for good, the far door (dm) shuts.
  yield* go(c, 21.4);
  yield* leap(c, 24);
  yield* leap(c, 20.5);
  yield* go(c, 20);
  yield* interact(c);
  if (!c.ent('lever').s.on) throw new Error(`air missed the lever (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
  c.flag('lever');
  // 4. Down again, and be Earth's ladder to his gem on the hanging ledge; then out of his way.
  yield* until(c, () => c.tx < 18.6, IN_LEFT, 200, 'Air off the lever step');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 14 * TILE - 2, 0, 120, 'Air to land');
  yield* until(c, () => c.tx >= 22.25, IN_RIGHT, 300, 'Air to the ladder spot');
  yield* wait(c, 10);
  c.flag('ladder');
  yield* until(c, () => c.has('earth-gem'), 0, 3000, 'Earth to take his gem');
  yield* go(c, 20.4);
  yield* until(c, () => c.has('earth-down'), 0, 600, 'Earth to climb down');
  // 5. Home is back west, over bridge 1, and the stone is busy holding door 2: Earth is the bridge now.
  yield* go(c, 19.6);
  c.flag('air-at-d1-east');
  yield* until(c, () => built(c, 'b1'), 0, 900, 'Earth to hold up bridge 1');
  yield* go(c, 5);
  yield* until(c, () => c.tx < 4.4, IN_LEFT, 600, 'Air back at the stone'); // the stone, home on P2
  yield* jump(c, -1, { hold: 20, steerUntil: 1.8 });
  if (c.bottom > 12 * TILE + 2) throw new Error(`air missed the first step (at ${c.tx.toFixed(2)})`);
  yield* go(c, 2.45);
  yield* jump(c, 1, { hold: 20, steerUntil: 5.6 });
  if (c.bottom > 10 * TILE + 2) throw new Error(`air missed the second step (at ${c.tx.toFixed(2)})`);
  yield* go(c, 7.4);
  yield* jump(c, 1, { hold: 12, steerUntil: 9.8 }); // over the drop
  yield* go(c, 14);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'air-at-mouth');
  // 1. The stone onto the near end of plate 1: from now on bridge 1 is there, held by the stone.
  yield* pushRight(c, 6.75);
  yield* waitFlag(c, 'air-at-d1');
  // 2. Up onto the ledge: P1 opens door 1 in front of Air. The stone cannot be pushed up here.
  yield* go(c, 3.6);
  yield* wait(c, 4);
  yield* jump(c, -1, { hold: 20, steerUntil: 1.8 });
  if (c.bottom > 12 * TILE + 2) throw new Error(`earth missed the first step (at ${c.tx.toFixed(2)})`);
  yield* go(c, 2.45);
  yield* jump(c, 1, { hold: 20, steerUntil: 5.6 });
  if (c.bottom > 10 * TILE + 2) throw new Error(`earth missed the second step (at ${c.tx.toFixed(2)})`);
  yield* go(c, 7.4);
  yield* jump(c, 1, { hold: 12, steerUntil: 9.6 }); // over the drop
  yield* go(c, 12);
  yield* waitFlag(c, 'lever');
  // 3. Down again, round to the far side of the stone, and push it BACK home onto P2 (door 2's key,
  //    in the start room). Bridge 1 is Earth's own weight from now on.
  yield* until(c, () => c.tx < 8.55 || c.bottom > 10 * TILE + 4, IN_LEFT, 300, 'Earth over the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 14 * TILE - 2, 0, 90, 'Earth to drop to the mouth');
  for (let t = 0; t < 900 && stoneX(c) > 3.05; t++) yield IN_LEFT;
  if (stoneX(c) > 3.1) throw new Error(`earth could not push the stone home (stone at ${stoneX(c).toFixed(2)})`);
  c.flag('stone-on-p2');
  // 4. His gem: from Air's head onto the hanging ledge, and down again off its west end.
  yield* go(c, 21.2);
  yield* waitFlag(c, 'ladder');
  yield* leap(c, 22.1);
  yield* jump(c, 1);
  if (c.bottom > 11 * TILE + 2) throw new Error(`earth missed the ledge (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
  yield* go(c, 24.2);
  c.flag('earth-gem');
  yield* until(c, () => c.player('air').x / TILE < 21, 0, 300, 'Air to step aside');
  yield* until(c, () => c.tx < 22.6, IN_LEFT, 300, 'Earth off the ledge');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 14 * TILE - 2, 0, 120, 'Earth to land');
  c.flag('earth-down');
  // 5. Earth is bridge 1 for Air's way home, from its far end, then walks out through door 2.
  yield* waitFlag(c, 'air-at-d1-east');
  yield* go(c, 17.5, { tol: 0.15 });
  yield* until(c, () => c.player('air').x / TILE < 7.5, 0, 900, 'Air to get off bridge 1');
  yield* go(c, 37);
};

export const solutions = {
  sets: [
    {
      elements: ['earth', 'air'],
      scripts: { earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'earth,air': {
      earth: 'Holds door 1 from his ledge while the stone holds bridge 1; then fetches the stone to door 2 and is bridge 2 himself.',
      air: 'Crosses on the stone, pulls the lever that frees the stone, and crosses bridge 2 ahead of Earth.',
    },
  },
};
