// Leg Up — Water + Air. Plain scripts, sequenced with flags.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_INTERACT, TILE, go, jump, leap, drop, until, wait, waitFlag } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open;
const boxX = (c) => c.ent('box').s.x / TILE; // left edge of the crate, in tiles

/** Hop onto the crate standing in a doorway and settle on it over the door column. */
function* mount(c, doorX) {
  const target = doorX + 0.5;
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'ground');
  let h = 14;
  for (let t = 0; t < 120; t++) {
    const d = target - c.tx;
    const dir = d > 0.1 ? IN_RIGHT : d < -0.1 ? IN_LEFT : 0;
    yield dir | (h-- > 0 ? IN_JUMP : 0);
    if (t > 10 && c.me.grounded === 1) break;
  }
  if (c.bottom > 19 * TILE - 12) throw new Error(`${c.me.element} did not get onto the crate (at ${c.tx.toFixed(2)})`);
}

/** A short jump steered to land centred on tile x. */
function* hop(c, x, hold = 16) {
  yield 0;
  let h = hold;
  for (let t = 0; t < 120; t++) {
    const d = x - c.tx;
    const dir = d > 0.08 ? IN_RIGHT : d < -0.08 ? IN_LEFT : 0;
    yield dir | (h-- > 0 ? IN_JUMP : 0);
    if (t > 6 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} could not hop to ${x} (at ${c.tx.toFixed(2)})`);
}

/** Water climbs into a loft basin whose ledge starts at x=l and holds its button. */
function* holdButton(c, l, flagDone) {
  yield* go(c, l - 0.6);
  yield* hop(c, l + 1.2, 30); // up onto the wooden ledge from beside it
  yield* hop(c, l + 3.5); // onto the rim
  yield* go(c, l + 5.5); // onto the water, under the low roof, at the button
  yield* until(c, () => c.has(flagDone), IN_INTERACT, 3000, flagDone);
}

/** Water climbs back down from the loft at ledge x=l. */
function* climbDown(c, l) {
  yield* go(c, l + 3.3);
  yield* go(c, l + 1.5); // off the rim onto the ledge
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'land on ledge');
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, 0, 120, 'reach the floor');
}

function* water(c) {
  // Gate 1: hold the button in the first loft while Air props the gate up on the crate.
  yield* holdButton(c, 2, 'mounted1');
  yield* climbDown(c, 2);
  // push the crate, with Air riding on it, under the gate and on to the second gate
  yield* until(c, () => c.tx >= 19.6 || (c.me.vx === 0 && c.tx > 19 && false), IN_RIGHT, 900, 'push the crate to gate 2');
  c.flag('atgate2');
  // wait for Air to hop off and take the plate, then push the crate alone through gate 2
  yield* waitFlag(c, 'p2');
  yield* until(c, () => open(c, 'g2') >= 90, 0, 300, 'gate 2 to open');
  yield* until(c, () => c.tx >= 24.0, IN_RIGHT, 900, 'push the crate through gate 2');
  // come back and stand under gate 2 so Air can follow under me
  yield* go(c, 21.4, { tol: 4 });
  c.flag('understop2');
  yield* waitFlag(c, 'airunder2');
  yield* go(c, 23.0);
  yield* until(c, () => c.player('air').x / TILE > 22.2, 0, 600, 'Air through gate 2');
  // Gate 3: climb the second loft and hold its button
  yield* holdButton(c, 24, 'mounted3');
  yield* climbDown(c, 24);
  yield* until(c, () => c.tx >= 37.0, IN_RIGHT, 1200, 'push the crate through gate 3');
  c.flag('pushed3');
  yield* until(c, () => c.player('air').inDoor === 1, 0, 600, 'Air home');
  yield* until(c, () => c.me.inDoor === 1, 0, 1, 'home');
}

function* air(c) {
  // Gate 1: push the crate into the doorway once Water holds it open, and stand on it.
  yield* until(c, () => open(c, 'g1') >= 90, 0, 1200, 'gate 1 to open');
  yield* go(c, 10.4);
  yield* until(c, () => c.tx >= 11.9, IN_RIGHT, 600, 'push the crate under gate 1');
  yield* mount(c, 13);
  c.flag('mounted1');
  // ride the crate through; at gate 2 hop back over Water and take the plate
  yield* waitFlag(c, 'atgate2');
  yield* hop(c, 18, 24);
  yield* go(c, 16.5);
  c.flag('p2');
  yield* waitFlag(c, 'understop2');
  yield* go(c, 20.75, { tol: 3 });
  c.flag('airunder2');
  yield* until(c, () => c.tx >= 22.3, IN_RIGHT, 600, 'follow under gate 2');
  // Gate 3: once Water holds it, push the crate into the doorway and stand on it.
  yield* until(c, () => open(c, 'g3') >= 90, 0, 2400, 'gate 3 to open');
  yield* until(c, () => c.tx >= 32.9, IN_RIGHT, 900, 'push the crate under gate 3');
  yield* mount(c, 34);
  c.flag('mounted3');
  yield* waitFlag(c, 'pushed3');
  yield* hop(c, 36, 14);
  yield* until(c, () => c.me.inDoor === 1, 0, 60, 'home');
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'air'],
      scripts: { water, air },
      shortcuts: [],
    },
  ],
  roles: {
    'water,air': {
      water: 'Holds the two buttons in her own water, and pushes the crate (with Air on it) under the gates.',
      air: 'Props each of Water\'s gates up by standing on the crate in the doorway, and holds the middle plate.',
    },
  },
};
