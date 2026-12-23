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
const grounded = (c, el) => P(c, el).grounded === 1;

// Earth, in the west hall: wait for a rider, carry it east through K to the foot of the stair.
function* earthThroughK(c, rider) {
  yield* go(c, 10);
  yield* until(c, () => onHeadOf(c, rider, 'earth') && grounded(c, rider), 0, FOREVER, `${rider} on Earth's head`);
  yield* wait(c, 6);
  yield* go(c, 13, { noHop: true });
  yield* until(c, () => c.ent('kOut').s.open >= 60, 0, 600, 'the gate east to open');
  yield* go(c, 22, { noHop: true });
}

// A rider: climb onto Earth in the west hall, ride through K, walk off his head to the east.
function* rideThroughK(c, flag) {
  yield* until(c, () => c.has(flag) && Math.abs(tileX(P(c, 'earth')) - 10.5) < 0.3 && grounded(c, 'earth'), 0, FOREVER, 'Earth back in the west hall');
  yield* climbOnto(c, 'earth', -1);
  yield* until(c, () => tileX(P(c, 'earth')) > 21.9, 0, FOREVER, 'through the gate');
}

// Earth, in the east hall: climb onto Air, ride up, walk the loft west and drop home.
function* earthGoesHome(c, n) {
  yield* until(c, () => c.has(`airReady${n}`), 0, FOREVER, 'Air ready to lift');
  yield* climbOnto(c, 'air', -1);
  c.flag(`earthOnAir${n}`);
  yield* until(c, () => c.has(`airLanded${n}`), 0, FOREVER, 'the loft');
  yield* go(c, 6);
  yield* until(c, () => c.ent('loftWest').s.open >= 60, 0, FOREVER, 'Fire to open the loft door');
  yield* until(c, () => c.tx < 4.6, IN_LEFT, 300, 'through the loft door');
  yield* until(c, () => feetRow(c.me) > 19.5 && c.me.grounded === 1, 0, 600, 'down into the west hall');
  c.flag(`earthHome${n}`);
}

// Air lifts Earth into the loft: stand under the thermal, take Earth aboard, jump into it.
function* airLiftsEarth(c, n) {
  yield* go(c, 26);
  c.flag(`airReady${n}`);
  yield* until(c, () => onHeadOf(c, 'earth', 'air') && grounded(c, 'earth'), 0, FOREVER, 'Earth on my head');
  yield* wait(c, 6);
  yield* until(c, () => feetRow(c.me) < 16.5, IN_JUMP, 60, 'into the thermal');
  yield* until(c, () => feetRow(c.me) < 5, 0, 600, 'up the shaft');
  yield* until(c, () => c.me.grounded === 1 && c.tx < 25.4, IN_LEFT, 300, 'onto the loft floor');
  c.flag(`airLanded${n}`);
}

// Air, in the loft: wait for Water's seat to open the east door, then drop into the east hall.
function* airComesDown(c) {
  yield* until(c, () => c.ent('loftEast').s.open >= 60, 0, FOREVER, 'Water to open the loft door');
  yield* until(c, () => c.tx >= 28.7, IN_RIGHT, 300, 'through the loft door');
  yield* until(c, () => c.me.grounded === 1 && feetRow(c.me) > 18.5, 0, 600, 'down into the east hall');
}

// Into a seat: a one-tile booth two tiles up the end wall, its floor a pool of your own liquid.
function* intoSeat(c, dir) {
  const bits = dir < 0 ? IN_LEFT : IN_RIGHT;
  yield* go(c, dir < 0 ? 3 : 36);
  yield* until(c, () => c.me.grounded === 1 && (dir < 0 ? c.tx < 1.7 : c.tx > 38.3), bits | IN_JUMP, 120, 'into the seat');
}
function* outOfSeat(c, dir, x) {
  const floor = dir < 0 ? 20 : 19;
  yield* until(c, () => c.me.grounded === 1 && feetRow(c.me) > floor - 0.5, dir < 0 ? IN_RIGHT : IN_LEFT, 120, 'out of the seat');
  yield* go(c, x);
}

const earth = function* (c) {
  yield* earthThroughK(c, 'air');
  yield* earthGoesHome(c, 1);
  yield* earthThroughK(c, 'water');
  yield* earthGoesHome(c, 2);
  yield* earthThroughK(c, 'fire');
  yield* go(c, 31);
};

const air = function* (c) {
  c.flag('start');
  yield* rideThroughK(c, 'start');
  yield* airLiftsEarth(c, 1);
  yield* airComesDown(c);
  yield* airLiftsEarth(c, 2);
  yield* airComesDown(c);
  c.flag('airDown2');
  yield* go(c, 33);
};

const water = function* (c) {
  yield* go(c, 7);
  yield* rideThroughK(c, 'earthHome1');
  yield* intoSeat(c, 1);
  yield* until(c, () => c.has('airDown2'), 0, FOREVER, 'Air down for good');
  yield* outOfSeat(c, 1, 36);
};

const fire = function* (c) {
  yield* go(c, 3);
  yield* until(c, () => c.has('airLanded1'), 0, FOREVER, 'Earth in the loft');
  yield* intoSeat(c, -1);
  yield* until(c, () => c.has('earthHome1'), 0, FOREVER, 'Earth home');
  yield* outOfSeat(c, -1, 6);
  yield* until(c, () => c.has('airLanded2'), 0, FOREVER, 'Earth in the loft again');
  yield* intoSeat(c, -1);
  yield* until(c, () => c.has('earthHome2'), 0, FOREVER, 'Earth home again');
  yield* outOfSeat(c, -1, 6);
  yield* rideThroughK(c, 'earthHome2');
  yield* go(c, 23);
};

// ---- Shortcuts that must fail ----

// Water hugs Earth's back as he carries Air through the gate, hoping to slip through behind them.
const waterTailgates = function* (c) {
  yield* go(c, 9);
  yield* until(c, () => onHeadOf(c, 'air', 'earth') && grounded(c, 'air'), 0, FOREVER, 'Air aboard');
  yield* until(c, () => tileX(P(c, 'earth')) > 10.6, 0, 600, 'Earth to set off');
  // hug Earth's back all the way: the far door comes down on Water's head, not in front of her
  yield* until(c, () => c.tx > 20, IN_RIGHT, 900, 'east of the gate behind Earth');
  yield* go(c, 36);
};
const earthCarriesAirOnly = function* (c) {
  yield* earthThroughK(c, 'air');
  yield* go(c, 31);
};
const airRidesThenHome = function* (c) {
  c.flag('start');
  yield* rideThroughK(c, 'start');
  yield* go(c, 33);
};
const idle = function* () {};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Water tailgates Earth through the gate east', scripts: { fire: idle, water: waterTailgates, earth: earthCarriesAirOnly, air: airRidesThenHome }, maxTicks: 1500 },
      ],
    },
  ],
};
