// Curtain Call: one thermal per span, one rock curtain per thermal.
// Wind on: Fire floats under the curtain and Air is blown up behind it. Wind off: Air glides under
// it and Fire drops into the sludge. Every wind is called from somewhere Fire is not: A from the
// far end, B from the top corridor, C from the start. The chimney up to the corridor blows only
// while wind A does AND the torch on M1 burns, and only Fire can light that.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const ground = (c) => c.me.grounded === 1;

/** Walk off the lip (gliding if asked) and keep going until landed past tile `past`. */
function* walkOff(c, past, glide = false, max = 400) {
  const bits = IN_RIGHT | (glide ? IN_JUMP : 0);
  let airborne = false;
  for (let t = 0; t < max; t++) {
    if (!ground(c)) airborne = true;
    if (airborne && ground(c) && c.tx > past) return;
    yield bits;
  }
  throw new Error(`${c.me.element} never landed past x=${past} (at ${c.tx.toFixed(1)},${(c.me.y / TILE).toFixed(1)})`);
}

/** Air: ride the chimney up into the top corridor. */
function* chimneyUp(c) {
  yield* go(c, 37); // hops over Fire standing in his door on the last trip
  yield* until(c, () => c.tx > 37.4, IN_RIGHT, 300, 'Air to reach the chimney');
  yield* until(c, () => c.me.y < 1.3 * TILE, 0, 600, 'the chimney to lift Air to the corridor');
  yield* until(c, () => c.tx < 36.4, IN_LEFT, 300, 'Air to steer out of the chimney');
}

/** Air: glide all three calm spans, from the start to the far end. */
function* glideDown(c) {
  yield* until(c, () => !on(c, 'windA1'), 0, 900, 'wind A to stop');
  yield* go(c, 5);
  yield* walkOff(c, 12.5, true);
  yield* until(c, () => !on(c, 'windB1'), 0, 900, 'wind B to stop');
  yield* go(c, 15);
  yield* walkOff(c, 23.5, true);
  yield* until(c, () => !on(c, 'windC1'), 0, 900, 'wind C to stop');
  yield* go(c, 26);
  yield* walkOff(c, 34.5, true);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. Every wind is off: glide L -> M1 -> M2 -> R under all three curtains.
  yield* glideDown(c);
  // 2. Call wind A for Fire from the far end, and wait at the foot of the chimney: it starts only
  //    when Fire has lit the torch on M1, and stops with wind A.
  yield* go(c, 34);
  yield* interact(c);
  c.flag('windA');
  yield* go(c, 37);
  yield* waitFlag(c, 'torchLit');
  yield* chimneyUp(c);
  // 3. Along the corridor (and its gem) to wind B's button, for Fire on M1.
  yield* go(c, 5);
  yield* interact(c);
  c.flag('windB');
  // 4. Down the hole to the start, and call wind C for Fire once he is on M2.
  yield* go(c, 2);
  yield* until(c, () => ground(c) && c.me.y > 5 * TILE, 0, 300, 'Air to drop into the start hall');
  yield* waitFlag(c, 'fireOnM2');
  yield* go(c, 4);
  yield* interact(c);
  c.flag('windC');
  // 5. Glide down again as each span falls calm, then call wind A once more, for the chimney:
  //    Air's own door is up in the corridor.
  yield* waitFlag(c, 'fireOnR');
  yield* glideDown(c);
  yield* go(c, 34);
  yield* interact(c);
  yield* chimneyUp(c);
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'windA');
  yield* go(c, 5);
  yield* walkOff(c, 12.5);
  yield* until(c, () => on(c, 'torch'), IN_LEFT, 300, 'Fire to light the torch');
  c.flag('torchLit');
  yield* go(c, 16);
  yield* waitFlag(c, 'windB');
  yield* walkOff(c, 23.5); // under curtain B through the gem; a hop would cost the height he needs
  c.flag('fireOnM2');
  yield* go(c, 27);
  yield* waitFlag(c, 'windC');
  yield* walkOff(c, 34.5);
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
  yield* walkOff(c, 12.5, true);
  yield* go(c, 30);
};

/** Fire calls wind C himself before he leaves the start, and Air does everything else at once. */
const fireCallsCAtStart = function* (c) {
  yield* go(c, 4);
  yield* waitFlag(c, 'windA');
  yield* interact(c);
  yield* go(c, 5);
  yield* walkOff(c, 12.5);
  yield* until(c, () => on(c, 'torch'), IN_LEFT, 300, 'Fire to light the torch');
  c.flag('torchLit');
  yield* go(c, 16);
  yield* waitFlag(c, 'windB');
  yield* walkOff(c, 23.5);
  yield* go(c, 27);
  yield* walkOff(c, 34.5);
  yield* go(c, 36);
};
const airSkipsC = function* (c) {
  yield* glideDown(c);
  yield* go(c, 34);
  yield* interact(c);
  c.flag('windA');
  yield* go(c, 37);
  yield* waitFlag(c, 'torchLit');
  yield* chimneyUp(c);
  yield* go(c, 5);
  yield* interact(c);
  c.flag('windB');
  yield* go(c, 30);
};

/** At the very end Air tries to jump from the start hall up the hole to its door, instead of
 *  gliding down and riding the chimney again. The hole is a tile too high for Air's jump. */
const airJumpsUpTheHole = function* (c) {
  yield* glideDown(c);
  yield* go(c, 34);
  yield* interact(c);
  c.flag('windA');
  yield* go(c, 37);
  yield* waitFlag(c, 'torchLit');
  yield* chimneyUp(c);
  yield* go(c, 5);
  yield* interact(c);
  c.flag('windB');
  yield* go(c, 2);
  yield* until(c, () => ground(c) && c.me.y > 5 * TILE, 0, 300, 'Air to drop into the start hall');
  yield* waitFlag(c, 'fireOnM2');
  yield* go(c, 4);
  yield* interact(c);
  c.flag('windC');
  yield* waitFlag(c, 'fireOnR');
  yield* go(c, 2);
  // jump straight up the hole, and from the top of each jump steer right onto the corridor floor
  for (let i = 0; i < 6 && c.bottom > 3 * TILE; i++) {
    yield* until(c, () => !ground(c), IN_JUMP, 20, 'a jump');
    yield* until(c, () => c.me.vy >= 0, IN_JUMP, 120, 'the top of the jump');
    for (let k = 0; k < 6; k++) yield IN_RIGHT;
    yield* until(c, () => ground(c), 0, 120, 'Air to land');
    yield 0;
  }
  if (c.bottom > 3 * TILE) throw new Error(`Air jumped six times and never got its feet up the hole (best: back on row ${(c.bottom / TILE).toFixed(1)})`);
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [
        { name: "Fire rides on Air's head across a calm span", scripts: { fire: fireRidesAir, air: airCarriesFire }, maxTicks: 1500 },
        { name: 'Fire calls wind C himself before leaving the start', scripts: { fire: fireCallsCAtStart, air: airSkipsC }, maxTicks: 4000 },
        { name: 'Air jumps up the hole to its door at the end', scripts: { fire, air: airJumpsUpTheHole } },
      ],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Floats down all three spans in the thermals, under the curtains, and lights the torch that lets the chimney run; can never call the wind he needs.',
      air: 'Glides the calm spans, calls wind A from the far end, B from the top corridor and C from the start, riding the chimney up twice.',
    },
  },
};
