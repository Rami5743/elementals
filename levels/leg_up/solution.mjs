// Leg Up — Water + Air. Plain scripts, sequenced with flags.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_INTERACT, TILE, go, jump, drop, until, waitFlag } from '../../kit.mjs';

const FLOOR = 17 * TILE; // the hall's floor (feet of anyone standing in it)
const LEDGE = 14 * TILE; // the top of both lofts' wooden ledges
const open = (c, id) => c.ent(id).s.open;
const boxX = (c) => c.ent('box').s.x / TILE; // left edge of the crate, in tiles
const boxY = (c) => c.ent('box').s.y / TILE;
const airX = (c) => (c.player('air').x + 10) / TILE;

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

/** Air hops onto the crate standing in a doorway and settles on it over the door column. */
function* mount(c, doorX) {
  yield* hop(c, doorX + 0.5, 14);
  if (c.bottom > FLOOR - 12) throw new Error(`air did not get onto the crate (at ${c.tx.toFixed(2)})`);
}

/** Water climbs into a loft (ledge at x=l) from a step under the ledge, and holds its button. */
function* holdButton(c, l, stepX, flagDone) {
  yield* until(c, () => c.has('step' + l), 0, 3000, 'a step under the ledge');
  const sx = stepX();
  yield* go(c, sx - 1.3);
  yield* hop(c, sx, 18);
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'stand on the step');
  if (c.bottom > FLOOR - 12) throw new Error(`water missed the step at ${sx.toFixed(2)} (at ${c.tx.toFixed(2)})`);
  yield* jump(c, 0, { hold: 30 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= LEDGE, 0, 120, 'land on the ledge');
  c.flag('up' + l);
  yield* go(c, l + 3.5); // onto the rim
  yield* go(c, l + 5.5); // onto the water, under the low roof, at the button
  yield* until(c, () => c.has(flagDone), IN_INTERACT, 3000, flagDone);
}

/** Water climbs back down from the loft at ledge x=l. */
function* climbDown(c, l) {
  yield* go(c, l + 3.3);
  yield* go(c, l + 1.5); // off the rim onto the ledge
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'land on ledge');
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= FLOOR, 0, 120, 'reach the floor');
}

function* water(c) {
  // Gate 1: climb Air into the first loft and hold the button while Air props the gate up on the crate.
  yield* holdButton(c, 2, () => airX(c), 'mounted1');
  yield* climbDown(c, 2);
  // push the crate, with Air riding on it, under the gate and on to the second gate
  yield* until(c, () => c.tx >= 19.6, IN_RIGHT, 900, 'push the crate to gate 2');
  c.flag('atgate2');
  // Air takes the plate; push the crate alone through gate 2, under the second loft's ledge
  yield* waitFlag(c, 'p2');
  yield* until(c, () => open(c, 'g2') >= 90, 0, 300, 'gate 2 to open');
  yield* until(c, () => c.tx >= 23.4, IN_RIGHT, 900, 'push the crate through gate 2');
  // come back and stand under gate 2 so Air can follow under me
  yield* go(c, 21.4, { tol: 4 });
  c.flag('understop2');
  yield* waitFlag(c, 'airunder2');
  yield* go(c, 22.6, { tol: 4 });
  yield* until(c, () => airX(c) > 22.0, 0, 600, 'Air through gate 2');
  // Gate 3: climb into the second loft from the crate and hold its button
  c.flag('step22');
  yield* holdButton(c, 22, () => boxX(c) + 0.45, 'hatted');
  yield* climbDown(c, 22);
  // over the grating, up the step, and under the gate Air's hat holds up
  yield* go(c, 31.0);
  yield* hop(c, 34.0, 14);
  yield* until(c, () => c.tx >= 36.4, IN_RIGHT, 600, 'pass under gate 3');
  c.flag('through3');
  yield* go(c, 37.0);
  yield* until(c, () => c.me.inDoor === 1 && c.player('air').inDoor === 1, 0, 600, 'both home');
}

function* air(c) {
  // be Water's leg up into the first loft
  yield* go(c, 3.0);
  c.flag('step2');
  yield* until(c, () => c.has('up2'), 0, 1200, 'Water up in the loft');
  // Gate 1: push the crate into the doorway once Water holds it open, and stand on it.
  yield* until(c, () => open(c, 'g1') >= 90, 0, 1200, 'gate 1 to open');
  yield* go(c, 10.4);
  yield* until(c, () => c.tx >= 11.9, IN_RIGHT, 600, 'push the crate under gate 1');
  yield* mount(c, 13);
  c.flag('mounted1');
  // ride the crate through; at gate 2 hop back over Water and take the plate
  yield* waitFlag(c, 'atgate2');
  yield* hop(c, 17.6, 24);
  yield* go(c, 16.5);
  c.flag('p2');
  yield* waitFlag(c, 'understop2');
  yield* go(c, 20.75, { tol: 3 });
  c.flag('airunder2');
  yield* until(c, () => c.tx >= 22.1, IN_RIGHT, 600, 'follow under gate 2');
  yield* until(c, () => c.has('up22'), 0, 1200, 'Water up in the second loft');
  // push the crate under the loft to the foot of the step, where it stands on the grating
  yield* go(c, boxX(c) - 0.5);
  yield* until(c, () => boxX(c) >= 31.9 && c.tx >= 31.3, IN_RIGHT, 900, 'push the crate to the step');
  // drop into the pocket under the grating and come up under the crate: it goes on as a hat
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 120, 'land in the pocket');
  yield* until(c, () => Math.abs(c.tx - (boxX(c) + 0.45)) < 0.1, IN_RIGHT, 120, 'get under the crate');
  yield* until(c, () => c.me.vx === 0, 0, 30, 'stop');
  yield* hop(c, boxX(c) + 0.45, 30);
  if (boxY(c) > 16) throw new Error(`the crate did not go on as a hat (crate y ${boxY(c).toFixed(2)})`);
  // up the step and under gate 3 once Water holds it open
  yield* until(c, () => open(c, 'g3') >= 90, 0, 1200, 'gate 3 to open');
  yield* hop(c, 34.2, 14);
  yield* go(c, 35.5);
  c.flag('hatted');
  yield* until(c, () => c.player('water').x / TILE > 34.3, 0, 1200, 'Water under the hat');
  yield* go(c, 38.0);
  yield* until(c, () => c.me.inDoor === 1, 0, 60, 'home');
  yield* until(c, () => c.player('water').inDoor === 1, 0, 600, 'Water home');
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
      water: 'Holds the two buttons in her own water, and pushes the crate (with Air on it) under the first gate.',
      air: 'Props Water\'s gates up: standing on the crate at the first, wearing it at the last. Holds the middle plate.',
    },
  },
};
