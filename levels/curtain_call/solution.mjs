// Curtain Call: one thermal per span, one rock curtain per thermal.
// Wind on: Fire floats under the curtain and Air is blown up behind it. Wind off: Air glides under
// it and Fire drops into the sludge. Each span's wind is called from the far side of the OTHER span.
import { IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const ground = (c) => c.me.grounded === 1;

/** Walk off the lip in the given direction and keep holding until landed past tile `past`. */
function* walkOff(c, dir, past, glide = false, max = 400) {
  const bits = (dir > 0 ? IN_RIGHT : IN_LEFT) | (glide ? IN_JUMP : 0);
  let airborne = false;
  for (let t = 0; t < max; t++) {
    if (!ground(c)) airborne = true;
    if (airborne && ground(c) && (dir > 0 ? c.tx > past : c.tx < past)) return;
    yield bits;
  }
  throw new Error(`${c.me.element} never landed past x=${past} (at ${c.tx.toFixed(1)},${(c.me.y / TILE).toFixed(1)})`);
}

/** Air: ride the chimney up, steer left along the top corridor and drop down the hole into L. */
function* chimneyHome(c) {
  yield* go(c, 37.5, { tol: 6 });
  yield* until(c, () => c.me.y < 1.6 * TILE, 0, 600, 'the chimney to lift Air to the corridor');
  yield* until(c, () => c.tx < 36, IN_LEFT, 300, 'Air to steer out of the chimney');
  yield* until(c, () => ground(c), 0, 300, 'Air to land in the corridor');
  yield* go(c, 2);
  yield* until(c, () => ground(c) && c.me.y > 7 * TILE, 0, 300, 'Air to drop into the start hall');
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. Both winds are off: glide L -> M -> R under both curtains.
  yield* walkOff(c, 1, 14, true);
  yield* go(c, 20);
  yield* walkOff(c, 1, 28, true);
  // 2. Call wind A for Fire from the far side.
  yield* go(c, 33);
  yield* interact(c);
  c.flag('windA');
  // 3. Fire now needs wind B, whose button is back at the start: the long way round.
  yield* chimneyHome(c);
  yield* waitFlag(c, 'fireOnM');
  yield* go(c, 5);
  yield* interact(c);
  c.flag('windB');
  // 4. Wait for Fire to land, then for the wind to die, and glide home across both spans.
  yield* waitFlag(c, 'fireOnR');
  yield* until(c, () => !on(c, 'windA1'), 0, 600, 'wind A to stop');
  yield* walkOff(c, 1, 14, true);
  yield* until(c, () => !on(c, 'windB1'), 0, 600, 'wind B to stop');
  yield* go(c, 20);
  yield* walkOff(c, 1, 28, true);
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'windA');
  yield* walkOff(c, 1, 14);
  c.flag('fireOnM');
  yield* go(c, 20);
  yield* waitFlag(c, 'windB');
  yield* walkOff(c, 1, 28); // through the gem under curtain B
  c.flag('fireOnR');
  yield* go(c, 29);
};

// ---- shortcuts that must fail ----

/** Fire rides Air's head across span A while it is calm: the pair is too tall for the slot. */
const fireRidesAir = function* (c) {
  yield* go(c, 6);
  yield* climbAboard(c, 'air');
  c.flag('aboard');
  yield* until(c, () => c.me.dead === 1 || c.tx > 14.5, IN_RIGHT, 600, 'Fire to reach M on Air');
  yield* go(c, 29);
};
const airCarriesFire = function* (c) {
  yield* go(c, 6);
  yield* waitFlag(c, 'aboard');
  yield* wait(c, 10);
  yield* walkOff(c, 1, 14, true);
  yield* go(c, 30);
};

/** Fire calls wind B himself at the start, then has Air call wind A and runs both spans in one go. */
const fireSelfCallsB = function* (c) {
  yield* go(c, 5);
  yield* waitFlag(c, 'airAtA');
  yield* interact(c);
  c.flag('pressA');
  yield* walkOff(c, 1, 14);
  yield* go(c, 21);
  yield* walkOff(c, 1, 28);
  yield* go(c, 29);
};
const airCallsAOnCue = function* (c) {
  yield* walkOff(c, 1, 14, true);
  yield* go(c, 20);
  yield* walkOff(c, 1, 28, true);
  yield* go(c, 33);
  c.flag('airAtA');
  yield* waitFlag(c, 'pressA');
  yield* interact(c);
  yield* until(c, () => c.player('fire').dead === 1 || c.player('fire').inDoor === 1, 0, 1200, 'Fire');
  yield* go(c, 30);
};

/** Air dives into span A with the wind on: blown up behind the curtain, never across. */
const airInTheWind = function* (c) {
  yield* waitFlag(c, 'windA');
  yield* walkOff(c, 1, 14, true, 600);
  yield* go(c, 30);
};
const fireCallsAforAir = function* (c) {
  // Fire is nowhere near button A at the start; the cheat is Air braving the wind, so give it wind
  // from Air's own side by having Air wait at the lip until Fire's script hands it the flag after
  // Air has pressed... there is no such button on L, so instead: Air presses B at L and tries B.
  c.flag('windA');
  yield* wait(c, 1);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [
        { name: 'Fire rides on Air\'s head across a calm span', scripts: { fire: fireRidesAir, air: airCarriesFire }, maxTicks: 1500 },
        { name: 'Fire calls wind B himself before crossing A', scripts: { fire: fireSelfCallsB, air: airCallsAOnCue }, maxTicks: 2500 },
      ],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Floats across both spans in the thermals, under the curtains; can never call the wind he needs.',
      air: 'Glides the calm spans, calls wind A from the far bank, then rides the chimney home to call wind B.',
    },
  },
};
