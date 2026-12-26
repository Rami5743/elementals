import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, until, wait, waitFlag } from '../../kit.mjs';

const T = TILE;
export const stone = (c) => c.ent('stone').s;
export const bridgeOpen = (c) => c.ent('bridge').s.open;
export const onFarGrating = (c) => c.me.grounded === 1 && c.bottom === 15 * T;
export const stoneOnFarGrating = (c) => stone(c).y > 13.5 * T && stone(c).y < 15 * T && stone(c).vy === 0;
export const stoneOnNearGrating = (c) => stone(c).y > 16.5 * T && stone(c).vy === 0;

/** Drop through the grating underfoot and stand in the lava under it. */
export function* dropIn(c, floorRow) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === floorRow * T, IN_DOWN, 120, `down to row ${floorRow}`);
}

/** Jump straight up through the grating overhead, so the stone lying on it goes on Fire's head. */
export function* wearIt(c, gratingRow) {
  for (let t = 0; t < 14; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === gratingRow * T, 0, 120, 'back up on the grating');
  const s = stone(c);
  if (Math.abs(s.y + 30 - c.me.y) > 4) throw new Error(`fire is not wearing the stone (stone y=${s.y}, fire y=${c.me.y})`);
}

/** Jump up and down on the spot (for a gem overhead). */
export function* hop(c) {
  for (let t = 0; t < 20; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

/** Fire, in the near trench: pick the stone off the near grating wherever it lies. */
export function* fetchFromNear(c) {
  const sx = stone(c).x / T + 0.5;
  yield* go(c, sx > 8 ? sx - 2 : sx + 2);
  yield* dropIn(c, 20);
  yield* go(c, sx);
  yield* wearIt(c, 18);
}

/** Fire, wearing the stone in the near trench: lift up, and onto the bridge under the lintel. */
export function* loadBridge(c) {
  yield* go(c, 4.5);
  yield* until(c, () => c.ent('lift').s.y === 18 * T, 0, 900, 'the lift to come down');
  yield* go(c, 2);
  yield* until(c, () => c.ent('lift').s.y === 11 * T, 0, 600, 'the lift to go up');
  yield* until(c, () => bridgeOpen(c) === 0, 0, 900, 'the bridge to be shut');
  yield* go(c, 26);
  if (stone(c).x > 8 * T) throw new Error('the stone was not left at the root of the bridge');
}

/** Fire, in the far trench: pick up the stone and carry it under the lintel onto the plate. */
export function* fireHome(c) {
  yield* until(c, () => stoneOnFarGrating(c) && bridgeOpen(c) === 0, 0, 1200, 'the stone on the far grating');
  const sx = stone(c).x / T + 0.5;
  yield* go(c, sx > 24 ? sx - 2 : sx + 2);
  yield* dropIn(c, 17);
  yield* go(c, sx);
  yield* wearIt(c, 15);
  yield* go(c, 35);
  yield* hop(c);                                        // the fire gem over the exit bay
  yield* go(c, 36);
}

/** Fire: fetch the stone, load it onto the bridge, ride the first stroke down, carry the stone home. */
const fire = function* (c) {
  yield* go(c, 1.5);                                    // into the near trench by the lift shaft
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T, IN_LEFT, 600, 'down the lift shaft');
  yield* fetchFromNear(c);
  yield* loadBridge(c);
  c.flag('out');
  yield* until(c, () => onFarGrating(c), 0, 900, 'the stroke to drop fire');
  yield* fireHome(c);
};

/** Air: one touch of the turbine (a jump through it), and let its clock run out. */
export function* touch(c) {
  for (let t = 0; t < 12; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}
/** Air: the first stroke, which drops Fire and carries the stone out over the far trench. */
export function* shortStroke(c) {
  yield* go(c, 5);
  yield* touch(c);
  yield* until(c, () => bridgeOpen(c) === 0, 0, 600, 'the bridge to shut');
}
/** Air: touch again and again until the stone falls off the bridge, then let it shut. */
export function* longStroke(c) {
  yield* go(c, 5);
  while (stone(c).y < 10.5 * T) { yield* touch(c); yield 0; }
  yield* until(c, () => bridgeOpen(c) === 0, 0, 900, 'the bridge to shut');
}
/** Air: over the bridge to the end door, taking her gem on the way. */
export function* airHome(c) {
  yield* until(c, () => c.ent('gate').s.open >= 90, 0, 3000, 'the end door to open');
  yield* go(c, 14);
  yield* hop(c);                                        // the air gem under the hall roof
  yield* go(c, 32);
}

const air = function* (c) {
  yield* waitFlag(c, 'out');
  yield* shortStroke(c);
  if (stone(c).x < 16 * T) throw new Error(`stroke 1 left the stone at ${stone(c).x / T}`);
  yield* longStroke(c);
  yield* airHome(c);
};

// ---- cheats that must not work ------------------------------------------------
// 1. One long stroke "to let Fire down": the tip runs under the stone before Air lets go, and the
//    stone falls short, into the near trench. Fire, already in the far trench, cannot follow it:
//    the only way from the far trench to the near one is a drop, and there is no way back up.
const airHoldsItOpen = function* (c) {
  yield* waitFlag(c, 'out');
  yield* go(c, 5);
  while (bridgeOpen(c) < 23 * T - 4) { yield* touch(c); yield 0; }
  yield* until(c, () => bridgeOpen(c) === 0, 0, 900, 'the bridge to shut');
  yield* airHome(c);
};
const fireChasesTheStone = function* (c) {
  yield* go(c, 1.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T, IN_LEFT, 600, 'down the lift shaft');
  yield* fetchFromNear(c);
  yield* loadBridge(c);
  c.flag('out');
  yield* until(c, () => onFarGrating(c), 0, 900, 'the stroke to drop fire');
  yield* until(c, () => stoneOnNearGrating(c), 0, 900, 'the stone to fall short');
  yield* fireHome(c);                                   // waits for a stone on the far grating that never comes
};

// 2. Fire carries the stone across the bridge on his head: the lintel at the root of the bridge
//    takes it off him.
const fireWalksItOver = function* (c) {
  yield* go(c, 1.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T, IN_LEFT, 600, 'down the lift shaft');
  yield* fetchFromNear(c);
  yield* go(c, 4.5);
  yield* until(c, () => c.ent('lift').s.y === 18 * T, 0, 900, 'the lift to come down');
  yield* go(c, 2);
  yield* until(c, () => c.ent('lift').s.y === 11 * T, 0, 600, 'the lift to go up');
  yield* go(c, 12);
  if (Math.abs(stone(c).x + 0.5 * T - c.cx) < T) yield* go(c, 29);
  throw new Error(`the stone stayed behind at x=${(stone(c).x / T).toFixed(1)}: the lintel took it`);
};
const airWaits = function* (c) { yield* wait(c, 3000); };

// 3. Air fetches the stone instead: only Fire can stand in the lava under a grating, so only he can
//    jump up under the stone. Air walks the near grating and jumps on the spot over it.
const airTriesToWearIt = function* (c) {
  yield* go(c, 1.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T, IN_LEFT, 600, 'down the lift shaft');
  yield* go(c, 12.5);
  yield* touch(c);
  if (stone(c).y < 16.5 * T) yield* go(c, 26);
  throw new Error('air cannot get under the grating (the lava below it is Fire\'s)');
};
const fireWaitsOnBank = function* (c) { yield* go(c, 6); yield* wait(c, 3000); };

export const solutions = {
  sets: [{
    elements: ['fire', 'air'],
    scripts: { fire, air },
    shortcuts: [
      { name: 'Air holds the turbine until the bridge is all the way open', scripts: { fire: fireChasesTheStone, air: airHoldsItOpen } },
      { name: 'Fire carries the stone over the bridge on his head', scripts: { fire: fireWalksItOver, air: airWaits } },
      { name: 'Air picks the stone off the grating instead of Fire', scripts: { fire: fireWaitsOnBank, air: airTriesToWearIt } },
    ],
  }],
  roles: {
    'fire,air': {
      fire: 'Fetches the stone from the lava under the grating, loads it onto the bridge, rides the first stroke down into the far trench and carries the stone to the heavy plate.',
      air: 'Works the turbine, the only key to the bridge: one short stroke to carry the stone out, one long stroke to drop it.',
    },
  },
};
