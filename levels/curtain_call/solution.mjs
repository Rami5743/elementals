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

/** Walk off the lip with a jump held `hold` ticks, steering right until landed past `past`. */
function* hopOff(c, lip, past, hold = 10, max = 400) {
  yield* go(c, lip);
  let t = 0, airborne = false;
  for (; t < max; t++) {
    if (!ground(c)) airborne = true;
    if (airborne && ground(c) && c.tx > past) return;
    yield IN_RIGHT | (t < hold ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} never landed past x=${past} (at ${c.tx.toFixed(1)},${(c.me.y / TILE).toFixed(1)})`);
}

/** Air: ride the chimney (it blows only while wind A does AND the torch burns) up to the corridor. */
function* chimneyUp(c) {
  yield* go(c, 37); // hops over Fire standing in his door on the last trip
  yield* until(c, () => c.tx > 37.4, IN_RIGHT, 300, 'Air to reach the chimney');
  yield* until(c, () => c.me.y < 1.3 * TILE, 0, 600, 'the chimney to lift Air to the corridor');
  yield* until(c, () => c.tx < 36.4, IN_LEFT, 300, 'Air to steer out of the chimney');
}

/** Air: chimney, then left along the corridor and down the hole into L. */
function* chimneyHome(c) {
  yield* chimneyUp(c);
  yield* go(c, 2); // through the gem in the corridor
  yield* until(c, () => ground(c) && c.me.y > 5 * TILE, 0, 300, 'Air to drop into the start hall');
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. Every wind is off: glide L -> M1 -> M2 -> R under all three curtains.
  yield* walkOff(c, 1, 12.5, true);
  yield* go(c, 15);
  yield* walkOff(c, 1, 23.5, true);
  yield* go(c, 26);
  yield* walkOff(c, 1, 34.5, true);
  // 2. Call wind A for Fire from the far end. The same call drives the chimney, but only once Fire
  //    has lit the torch on M1: wait for him at the foot of it, and go up before wind A dies.
  yield* go(c, 34);
  yield* interact(c);
  c.flag('windA');
  yield* go(c, 37);
  yield* waitFlag(c, 'torchLit');
  yield* chimneyHome(c);
  // 3. Fire is on M1 and needs wind B, whose button is here at the start.
  yield* waitFlag(c, 'fireOnM1');
  yield* go(c, 4);
  yield* interact(c);
  c.flag('windB');
  // 4. Once Fire is on M2, glide down to M1 (span A is calm again) and call wind C for him.
  yield* waitFlag(c, 'fireOnM2');
  yield* until(c, () => !on(c, 'windA1'), 0, 600, 'wind A to stop');
  yield* walkOff(c, 1, 12.5, true);
  yield* go(c, 14);
  yield* interact(c);
  c.flag('windC');
  // 5. Wait for each span to fall calm and glide home.
  yield* waitFlag(c, 'fireOnR');
  yield* until(c, () => !on(c, 'windB1'), 0, 600, 'wind B to stop');
  yield* go(c, 15);
  yield* walkOff(c, 1, 23.5, true);
  yield* until(c, () => !on(c, 'windC1'), 0, 600, 'wind C to stop');
  yield* go(c, 26);
  yield* walkOff(c, 1, 34.5, true);
  // 6. Air's own door is up in the corridor: call wind A once more, for the chimney this time.
  yield* go(c, 34);
  yield* interact(c);
  yield* chimneyUp(c);
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'windA');
  yield* go(c, 5);
  yield* walkOff(c, 1, 12.5);
  c.flag('fireOnM1');
  yield* until(c, () => c.ent('torch').s.on === 1, IN_LEFT, 300, 'Fire to light the torch');
  c.flag('torchLit');
  yield* go(c, 16);
  yield* waitFlag(c, 'windB');
  yield* walkOff(c, 1, 23.5); // under curtain B through the gem; a hop would cost the height he needs
  c.flag('fireOnM2');
  yield* go(c, 27);
  yield* waitFlag(c, 'windC');
  yield* walkOff(c, 1, 34.5);
  c.flag('fireOnR');
  yield* go(c, 36);
};

// ---- shortcuts that must fail ----

/** Fire rides Air's head across span A while it is calm: the pair is too tall for the slot. */
const fireRidesAir = function* (c) {
  yield* climbAboard(c, 'air');
  c.flag('aboard');
  yield* until(c, () => c.me.dead === 1 || c.tx > 12.5, IN_RIGHT, 600, 'Fire to reach M1 on Air');
  yield* go(c, 36);
};
const airCarriesFire = function* (c) {
  yield* waitFlag(c, 'aboard');
  yield* wait(c, 10);
  yield* walkOff(c, 1, 12.5, true);
  yield* go(c, 35);
};

/** Air glides ahead and calls wind A; Fire, standing on button B, calls wind B himself the moment
 *  wind A starts, and runs A, M1 and B in one go. Wind B dies before he is across. */
const fireSelfCallsB = function* (c) {
  yield* go(c, 4);
  yield* waitFlag(c, 'windA');
  yield* interact(c);
  yield* walkOff(c, 1, 12.5);
  yield* go(c, 16);
  yield* walkOff(c, 1, 23.5);
  yield* go(c, 36);
};
const airCallsAOnly = function* (c) {
  yield* walkOff(c, 1, 12.5, true);
  yield* go(c, 15);
  yield* walkOff(c, 1, 23.5, true);
  yield* go(c, 26);
  yield* walkOff(c, 1, 34.5, true);
  yield* go(c, 34);
  yield* interact(c);
  c.flag('windA');
  yield* until(c, () => c.player('fire').dead === 1, 0, 1500, 'Fire');
};

/** The same trick one span later: Fire calls wind C from M1 as Air calls wind B from the start. */
const fireSelfCallsC = function* (c) {
  yield* waitFlag(c, 'windA');
  yield* go(c, 5);
  yield* walkOff(c, 1, 12.5);
  yield* go(c, 14);
  c.flag('fireOnM1');
  yield* waitFlag(c, 'windB');
  yield* interact(c);
  yield* go(c, 16);
  yield* walkOff(c, 1, 23.5);
  yield* go(c, 27);
  yield* walkOff(c, 1, 34.5);
  yield* go(c, 36);
};
const airCallsAandB = function* (c) {
  yield* walkOff(c, 1, 12.5, true);
  yield* go(c, 15);
  yield* walkOff(c, 1, 23.5, true);
  yield* go(c, 26);
  yield* walkOff(c, 1, 34.5, true);
  yield* go(c, 34);
  yield* interact(c);
  c.flag('windA');
  yield* chimneyHome(c);
  yield* waitFlag(c, 'fireOnM1');
  yield* go(c, 4);
  yield* interact(c);
  c.flag('windB');
  yield* until(c, () => c.player('fire').dead === 1, 0, 1500, 'Fire');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [
        { name: "Fire rides on Air's head across a calm span", scripts: { fire: fireRidesAir, air: airCarriesFire }, maxTicks: 1500 },
        { name: 'Fire calls wind B himself as wind A starts', scripts: { fire: fireSelfCallsB, air: airCallsAOnly }, maxTicks: 3000 },
        { name: 'Fire calls wind C himself as wind B starts', scripts: { fire: fireSelfCallsC, air: airCallsAandB }, maxTicks: 4000 },
      ],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Floats down all three spans in the thermals, under the curtains; can never call the wind he needs.',
      air: 'Glides the calm spans, calls wind A from the far end, catches the chimney that call starts, and calls B and C from behind him.',
    },
  },
};
