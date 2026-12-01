// Plumb Line: solution scripts. One generator per player, yielding input bits once a tick.
import { IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const ROW = (r) => r * TILE;
const HALL = 11; // the hall floor row
const MUD = 18; // the mud surface row, seven tiles down
const rope = (c) => c.ent('rope').s;
// The bridge (the rope's second pan) is up when the first pan has dropped its full seven tiles.
const bridgeUp = (c) => (rope(c).d ?? 0) >= 6.5 * TILE;
const bridgeDown = (c) => (rope(c).d ?? 0) <= 0.5 * TILE;
const stoneDown = (c) => c.ent('stone').s.y >= ROW(12);

/** Hop onto the step at tile x and settle there. */
function* step(c, x) {
  yield* jump(c, Math.sign(x - c.tx), { steerUntil: x });
  yield* go(c, x);
}

/** Leave the mud by the canal and climb the cave stair to the step under the one-way ledge. */
function* outOfTheMud(c) {
  yield* go(c, 4); // along the canal, past the gem: the bridge goes down behind him
  yield* go(c, 5);
  yield* step(c, 6);
  yield* step(c, 7);
  yield* step(c, 8); // under the one-way ledge in the hall floor
}

/** Earth: floats in the mud twice, once per partner, then goes round into the pit to be the second key. */
const earth = function* (c) {
  yield* waitFlag(c, 'water-in-pit');
  yield* go(c, 1.5); // onto the pan: it sinks with him
  yield* until(c, () => c.bottom === ROW(MUD) && c.me.grounded === 1 && bridgeUp(c), 0, 900, 'the pan to set Earth down in the mud');
  // Stand in the mud (the float) until Water is off the bridge.
  yield* waitFlag(c, 'water-across');
  yield* outOfTheMud(c);
  // The bridge has gone down for Fire. Back up into the hall and float again.
  yield* waitFlag(c, 'fire-in-pit');
  yield* jump(c, 0); // up through the ledge
  yield* until(c, () => c.bottom === ROW(HALL) && c.me.grounded === 1, 0, 120, 'Earth to land on the ledge');
  yield* go(c, 1.5);
  yield* until(c, () => c.bottom === ROW(MUD) && c.me.grounded === 1 && bridgeUp(c), 0, 900, 'the pan to set Earth down again');
  yield* waitFlag(c, 'fire-across');
  yield* outOfTheMud(c);
  yield* step(c, 9);
  yield* step(c, 10);
  yield* step(c, 11);
  yield* until(c, () => bridgeDown(c), 0, 600, 'the bridge to come back down');
  yield* go(c, 14); // onto the lowered bridge, onto the plate at the bottom of the pit
  c.flag('earth-in-pit');
  // The stone falls, sinks the pan, and the bridge carries him up to the hall.
  yield* until(c, () => c.bottom === ROW(HALL) && bridgeUp(c), 0, 1800, 'the stone to lift the bridge');
  yield* go(c, 24);
};

/** Water: drops into the pit for her gem, rides the bridge up, crosses, is Fire's ladder. */
const water = function* (c) {
  yield* go(c, 11.2);
  yield* until(c, () => c.tx >= 15.5 && c.me.grounded === 1 && c.bottom === ROW(MUD), IN_RIGHT, 300, 'Water to land in the pit');
  yield* go(c, 16); // the gem
  c.flag('water-in-pit');
  yield* until(c, () => bridgeUp(c), 0, 900, 'Earth to raise the bridge');
  yield* go(c, 18);
  c.flag('water-across');
  yield* go(c, 30); // under the shelf
  yield* waitFlag(c, 'fire-on-shelf');
  yield* go(c, 25);
};

/** Fire: waits for the bridge to come down again, takes her gem in the pit, rides up, climbs Water to the shelf. */
const fire = function* (c) {
  yield* go(c, 10.8);
  yield* until(c, () => bridgeDown(c) && c.has('water-across'), 0, 1800, 'the bridge to come down for Fire');
  yield* until(c, () => c.tx >= 11.8 && c.me.grounded === 1 && c.bottom === ROW(MUD), IN_RIGHT, 300, 'Fire to land in the pit');
  yield* go(c, 12); // the gem
  c.flag('fire-in-pit');
  yield* until(c, () => bridgeUp(c), 0, 1800, 'Earth to raise the bridge again');
  yield* go(c, 18);
  c.flag('fire-across');
  yield* go(c, 28);
  yield* jump(c, 1, { steerUntil: 30 }); // onto Water's head
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'Fire to land on Water');
  yield* wait(c, 4);
  yield* jump(c, 1, { steerUntil: 32 }); // from her head onto the shelf
  yield* go(c, 35); // the plate
  c.flag('fire-on-shelf');
  yield* until(c, () => stoneDown(c), 0, 3000, 'the stone to fall');
  yield* go(c, 26);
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
