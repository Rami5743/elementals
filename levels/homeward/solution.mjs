// Homeward: the solution, one script per player.
//
// The gate east (K) opens only for Earth with somebody on his head, so Earth has to come home
// twice. His only way home is the loft: Air lifts him up the thermal, and the loft's west door
// is held open by Fire, standing in his lava seat in the west hall. Air is then shut in the loft
// until Water, across, sits in her pool seat and opens the loft's east door. So Air crosses
// first, Water second, and Fire, who holds the way home, last.
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, until, wait } from '../../kit.mjs';

const SIZE = { fire: [22, 30], water: [22, 30], earth: [26, 30], air: [20, 28] };
const P = (c, el) => c.player(el);
const tileX = (p) => (p.x + SIZE[p.element][0] / 2) / TILE;
const feetRow = (p) => (p.y + SIZE[p.element][1]) / TILE;
const onHeadOf = (c, top, bottom) => {
  const a = P(c, top), b = P(c, bottom);
  return Math.abs(feetRow(a) * TILE - b.y) < 3 && Math.abs(tileX(a) - tileX(b)) * TILE < 16;
};

// Earth carries a rider east through K and on to the foot of the stair, then stops.
function* earthThroughK(c, rider) {
  yield* go(c, 10);
  yield* until(c, () => onHeadOf(c, rider, 'earth'), 0, FOREVER, `${rider} on Earth's head`);
  yield* wait(c, 10);
  yield* go(c, 13, { noHop: true });
  yield* until(c, () => c.ent('kOut').s.open >= 60, 0, 600, 'the gate east to open');
  yield* go(c, 22, { noHop: true });
}

// Air lifts Earth into the loft: Air stands west of the thermal, Earth climbs on, Air steps in.
function* airLiftsEarth(c) {
  yield* go(c, 25);
  c.flag('airReadyToLift');
  yield* until(c, () => onHeadOf(c, 'earth', 'air'), 0, FOREVER, 'Earth on my head');
  yield* wait(c, 10);
  // step into the column and rise
  yield* until(c, () => c.tx >= 25.9, IN_RIGHT, 120, 'into the thermal');
  yield* until(c, () => feetRow(c.me) < 5, 0, 600, 'up the shaft');
  // out of the column to the west, onto the loft floor
  yield* until(c, () => c.me.grounded === 1 && c.tx < 25.3, IN_LEFT, 300, 'onto the loft floor');
  c.flag('airLanded');
}

const earth = function* (c) {
  // K1: Air rides through
  yield* earthThroughK(c, 'air');
  // climb onto Air for the lift
  yield* until(c, () => c.has('airReadyToLift'), 0, FOREVER, 'Air ready');
  yield* climbOnto(c, 'air', -1);
  c.flag('earthOnAir');
  yield* until(c, () => c.has('airLanded'), 0, FOREVER, 'the loft');
  yield* go(c, 6);
  yield* until(c, () => c.ent('loftWest').s.open >= 60, 0, FOREVER, 'Fire to open the loft door');
  yield* until(c, () => feetRow(c.me) > 19.5 && c.me.grounded === 1, IN_LEFT, 600, 'down into the west hall');
  c.flag('earthHome1');
  yield* go(c, 9);
};

const air = function* (c) {
  yield* wait(c, 20);
  yield* climbOnto(c, 'earth', -1);
  yield* until(c, () => tileX(P(c, 'earth')) > 21.5, 0, FOREVER, 'through the gate');
  // walk off Earth's head, east
  yield* until(c, () => tileX(P(c, 'earth')) > 21.9, 0, FOREVER, 'Earth to stop');
  yield* airLiftsEarth(c);
};

const fire = function* (c) {
  yield* go(c, 3);
  yield* until(c, () => c.has('airLanded'), 0, FOREVER, 'Earth in the loft');
  yield* go(c, 1);
  yield* until(c, () => c.has('earthHome1'), 0, FOREVER, 'Earth home');
  yield* go(c, 3);
};

const water = function* (c) {
  yield* go(c, 4);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
    },
  ],
};
