import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, until, wait, waitFlag } from '../../kit.mjs';

const T = TILE;
const stone = (c) => c.ent('stone').s;
const bridgeOpen = (c) => c.ent('bridge').s.open;

/** Drop through the grating Fire stands on and stand in the lava under it. */
function* dropIn(c, floorRow) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === floorRow * T, IN_DOWN, 120, `down to row ${floorRow}`);
}

/** Jump straight up through the grating overhead, so the stone lying on it goes on Fire's head. */
function* wearIt(c, gratingRow) {
  for (let t = 0; t < 14; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === gratingRow * T, 0, 120, 'back up on the grating');
  const s = stone(c);
  if (Math.abs(s.y + 30 - c.me.y) > 4) throw new Error(`fire is not wearing the stone (stone y=${s.y}, fire y=${c.me.y})`);
}

/** Fire: fetch the stone, load it onto the bridge, ride the first stroke down, carry the stone home. */
const fire = function* (c) {
  // 1. into the near trench by the lift shaft
  yield* go(c, 1.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T, IN_LEFT, 600, 'down the lift shaft');
  yield* go(c, 10);
  yield* dropIn(c, 20);
  yield* go(c, 12.5);
  yield* wearIt(c, 18);
  // 2. back up on the lift with the stone, and onto the bridge under the lintel, which scrapes it off
  yield* go(c, 4.5);
  yield* until(c, () => c.ent('lift').s.y === 18 * T, 0, 600, 'the lift to come down');
  yield* go(c, 2);
  yield* until(c, () => c.ent('lift').s.y === 11 * T, 0, 600, 'the lift to go up');
  yield* go(c, 26);
  if (stone(c).x > 8 * T) throw new Error('the stone was not left at the root of the bridge');
  c.flag('out');
  // 3. Air's first stroke drops Fire into the far trench
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 15 * T, 0, 600, 'the stroke to drop fire');
  // 4. the second stroke drops the stone onto the grating
  yield* until(c, () => stone(c).y > 13.5 * T && stone(c).y < 15 * T && stone(c).vy === 0, 0, 900, 'the stone on the far grating');
  const sx = stone(c).x / T + 0.5;
  yield* go(c, sx > 24 ? sx - 2 : sx + 2);
  yield* dropIn(c, 17);
  yield* go(c, sx);
  yield* wearIt(c, 15);
  yield* go(c, 36);
};

/** Air: two strokes on the turbine. A touch, then let it run out. */
const air = function* (c) {
  yield* waitFlag(c, 'out');
  yield* go(c, 5);
  // stroke 1: one touch (a jump) and the timer
  for (let t = 0; t < 12; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* until(c, () => bridgeOpen(c) === 0, 0, 600, 'the bridge to shut');
  if (stone(c).x < 16 * T) throw new Error(`stroke 1 left the stone at ${stone(c).x / T}`);
  // stroke 2: keep touching until the stone falls
  while (stone(c).y < 10.5 * T) {
    for (let t = 0; t < 12; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
    yield 0;
  }
  yield* until(c, () => c.ent('gate').s.open >= 90, 0, 3000, 'the end door to open');
  yield* go(c, 32);
};

export const solutions = {
  sets: [{ elements: ['fire', 'air'], scripts: { fire, air } }],
  roles: {
    'fire,air': {
      fire: 'Fetches the stone from the lava under the grating, loads it onto the bridge, rides the first stroke down into the far trench and carries the stone to the heavy plate.',
      air: 'Works the turbine, the only key to the bridge: one short stroke to carry the stone out, one long stroke to drop it.',
    },
  },
};
