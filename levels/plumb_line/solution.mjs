// Plumb Line: solution scripts. One generator per player, yielding input bits once a tick.
import { IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const ROW = (r) => r * TILE;
const rope = (c) => c.ent('rope').s;
// The bridge (the rope's second pan) is up when the first pan has dropped its full five tiles.
const bridgeUp = (c) => (rope(c).d ?? 0) >= 4.5 * TILE;
const bridgeDown = (c) => (rope(c).d ?? 0) <= 0.5 * TILE;

/** Earth: rides the pan down into the mud, waits there while the bridge is in use, walks out. */
const earth = function* (c) {
  yield* waitFlag(c, 'water-in-pit');
  yield* go(c, 1.5); // onto the pan: it sinks with him
  yield* until(c, () => c.bottom === ROW(18) && c.me.grounded === 1 && bridgeUp(c), 0, 900, 'the pan to set Earth down in the mud');
  c.flag('bridge-up');
  // Stay in the mud (the float) until both partners are across.
  yield* waitFlag(c, 'fire-across');
  yield* go(c, 4); // the gem in the canal
  yield* go(c, 5);
  yield* jump(c, 1, { steerUntil: 6 }); // onto the first step
  yield* go(c, 6);
  yield* jump(c, 1, { steerUntil: 7 }); // onto the second step, under the one-way ledge
  yield* go(c, 7);
  yield* jump(c, 0); // up through the ledge into the hall
  yield* until(c, () => c.bottom === ROW(13) && c.me.grounded === 1, 0, 120, 'Earth to land on the ledge');
  yield* go(c, 9);
  c.flag('earth-out');
  // Wait for the stone to sink the pan and raise the bridge again.
  yield* until(c, () => bridgeUp(c), 0, 1800, 'the stone to raise the bridge');
  yield* until(c, () => c.ent('stone').s.y >= ROW(17), 0, 600, 'the stone to settle in the mud');
  yield* go(c, 36);
};

/** Water: drops into the pit for her gem, rides the bridge up, crosses, holds a plate. */
const water = function* (c) {
  yield* go(c, 9.2);
  yield* until(c, () => c.tx >= 11.5 && c.me.grounded === 1 && c.bottom === ROW(18), IN_RIGHT, 300, 'Water to land in the pit');
  yield* go(c, 12); // the gem
  c.flag('water-in-pit');
  yield* until(c, () => bridgeUp(c), 0, 900, 'Earth to raise the bridge');
  yield* go(c, 26); // across, onto the first plate
  c.flag('water-across');
  yield* until(c, () => c.ent('stone').s.y >= ROW(14), 0, 3000, 'the stone to fall');
  yield* go(c, 37);
};

/** Fire: crosses only once Water is off the bridge, takes the gem, holds the other plate. */
const fire = function* (c) {
  yield* waitFlag(c, 'water-across');
  yield* go(c, 9);
  yield* go(c, 28);
  yield* jump(c, 1, { steerUntil: 29 }); // the gem over the hall floor
  yield* go(c, 31);
  c.flag('fire-across');
  yield* waitFlag(c, 'earth-out');
  // Water is already on the first plate: Fire's weight on the second opens the hatch.
  yield* until(c, () => c.ent('stone').s.y >= ROW(14), 0, 3000, 'the stone to fall');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      earth: 'Rides the pan down into his own mud and stands there: that holds the bridge over the pit up for one partner at a time.',
      water: 'Takes her gem at the bottom of the pit and rides the bridge up as Earth goes down; then holds one of the two plates that drop the stone.',
      fire: 'Crosses alone after Water, and holds the other plate, so the stone falls onto the pan and holds the bridge up for Earth.',
    },
  },
};
