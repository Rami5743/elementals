// Plumb Line: solution scripts. One generator per player, yielding input bits once a tick.
import { IN_RIGHT, TILE, drop, go, jump, until, wait, waitFlag } from '../../kit.mjs';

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

/** A light player goes down through the one-way ledge and the cave to the foot of the pit. */
function* downToThePit(c) {
  yield* go(c, 8);
  yield* drop(c); // through the one-way ledge in the hall floor
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing under the ledge');
  yield* go(c, 9);
  yield* go(c, 10);
  yield* go(c, 11);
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
  yield* go(c, 9); // downhill from here: walk, a hop would go up through the ledge
  yield* go(c, 10);
  yield* go(c, 11);
  yield* until(c, () => bridgeDown(c), 0, 600, 'the bridge to come back down');
  yield* go(c, 14); // onto the lowered bridge, onto the plate at the bottom of the pit
  c.flag('earth-in-pit');
  // The stone falls, sinks the pan, and the bridge carries him up to the hall.
  yield* until(c, () => c.bottom === ROW(HALL) && bridgeUp(c), 0, 1800, 'the stone to lift the bridge');
  yield* go(c, 24);
};

/** Water: drops into the pit for her gem, rides the bridge up, crosses, is Fire's ladder. */
const water = function* (c) {
  yield* downToThePit(c);
  yield* go(c, 16); // onto the lowered bridge, and the gem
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
  yield* waitFlag(c, 'water-in-pit');
  yield* downToThePit(c);
  yield* until(c, () => bridgeDown(c) && c.has('water-across'), 0, 1800, 'the bridge to come down for Fire');
  yield* go(c, 12); // onto the lowered bridge, and the gem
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

// ---- Shortcuts that must fail ----

/** Earth floats once and stays, hoping the bridge brings both partners up at once. */
const earthFloatsOnce = function* (c) {
  yield* until(c, () => c.has('water-in-pit') && c.has('fire-in-pit'), 0, 1200, 'both partners on the bridge');
  yield* go(c, 1.5);
  yield* until(c, () => c.bottom === ROW(MUD) && c.me.grounded === 1, 0, 900, 'Earth\'s pan to sink against the two riders');
  yield* wait(c, 3000);
};
/** Both light players stand on the lowered bridge together and wait to be carried up. */
const waterRidesWithFire = function* (c) {
  yield* downToThePit(c);
  yield* go(c, 16);
  c.flag('water-in-pit');
  yield* until(c, () => bridgeUp(c), 0, 1500, 'the bridge to carry two');
  yield* go(c, 25);
};
const fireRidesWithWater = function* (c) {
  yield* waitFlag(c, 'water-in-pit');
  yield* downToThePit(c);
  yield* go(c, 13);
  c.flag('fire-in-pit');
  yield* until(c, () => bridgeUp(c), 0, 1500, 'the bridge to carry two');
  yield* go(c, 26);
};

/** Fire tries the shelf plate without a ladder: three tiles is more than her jump. */
const fireJumpsToShelf = function* (c) {
  yield* waitFlag(c, 'water-in-pit');
  yield* downToThePit(c);
  yield* until(c, () => bridgeDown(c) && c.has('water-across'), 0, 1800, 'the bridge to come down for Fire');
  yield* go(c, 12);
  c.flag('fire-in-pit');
  yield* until(c, () => bridgeUp(c), 0, 1800, 'Earth to raise the bridge again');
  yield* go(c, 18);
  c.flag('fire-across');
  for (let i = 0; i < 4; i++) {
    yield* go(c, 28.5);
    yield* jump(c, 1, { steerUntil: 32 });
  }
  yield* until(c, () => c.bottom <= ROW(8), IN_RIGHT, 30, 'Fire to land on the shelf');
  yield* go(c, 35);
  c.flag('fire-on-shelf');
  yield* until(c, () => stoneDown(c), 0, 3000, 'the stone to fall');
  yield* go(c, 26);
};
/** Water does her part but stays by her door instead of standing under the shelf. */
const waterNoLadder = function* (c) {
  yield* downToThePit(c);
  yield* go(c, 16);
  c.flag('water-in-pit');
  yield* until(c, () => bridgeUp(c), 0, 900, 'Earth to raise the bridge');
  yield* go(c, 18);
  c.flag('water-across');
  yield* go(c, 25);
};

/** Earth floats twice, then lets Water ride the bridge down to the pit plate in his place. */
const earthStaysNearSide = function* (c) {
  yield* waitFlag(c, 'water-in-pit');
  yield* go(c, 1.5);
  yield* until(c, () => c.bottom === ROW(MUD) && c.me.grounded === 1 && bridgeUp(c), 0, 900, 'the first float');
  yield* waitFlag(c, 'water-across');
  yield* outOfTheMud(c);
  yield* waitFlag(c, 'fire-in-pit');
  yield* jump(c, 0);
  yield* until(c, () => c.bottom === ROW(HALL) && c.me.grounded === 1, 0, 120, 'Earth to land on the ledge');
  yield* go(c, 1.5);
  yield* until(c, () => c.bottom === ROW(MUD) && c.me.grounded === 1 && bridgeUp(c), 0, 900, 'the second float');
  yield* waitFlag(c, 'water-on-bridge');
  yield* outOfTheMud(c); // the bridge takes Water down to the pit plate
  yield* jump(c, 0);
  yield* until(c, () => bridgeUp(c), 0, 3000, 'the stone to raise the bridge for Earth');
};
/** Water ladders Fire onto the shelf, then goes back over and rides the bridge down to the pit plate. */
const waterHoldsPitPlate = function* (c) {
  yield* downToThePit(c);
  yield* go(c, 16);
  c.flag('water-in-pit');
  yield* until(c, () => bridgeUp(c), 0, 900, 'Earth to raise the bridge');
  yield* go(c, 18);
  c.flag('water-across');
  yield* go(c, 30);
  yield* waitFlag(c, 'fire-on-shelf');
  yield* go(c, 14); // back onto the bridge, over the pit plate
  c.flag('water-on-bridge');
  yield* until(c, () => stoneDown(c), 0, 2400, 'the stone to fall for Water on the pit plate');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Fire and Water ride the bridge up on one float, together', scripts: { fire: fireRidesWithWater, water: waterRidesWithFire, earth: earthFloatsOnce } },
        { name: 'Water holds the pit plate instead of Earth', scripts: { fire, water: waterHoldsPitPlate, earth: earthStaysNearSide } },
        { name: 'Fire jumps onto the shelf without standing on Water', scripts: { fire: fireJumpsToShelf, water: waterNoLadder, earth } },
      ],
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
