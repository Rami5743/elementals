// Overleap: a shuttle runs from the start bank through a slit at the foot of a wall that only its
// deck fits, then on over a deep pit to the far dock. Anyone on it is scraped off at the wall, so a
// crossing is Air (with one rider on her head) rising in the breeze, over the wall top, down the
// shaft beyond, and landing on the shuttle as it comes out of the slit. The shuttle runs only while
// two of its four element-locked plates are held, and goes home when that drops below two:
//   near bank: heavy plate (3,11) Earth; water notch (1,11) Water
//   far bank:  lava notch (38,11) Fire;  water notch on the shelf (38,8) Water
// Trip 1: Earth + Water hold at home, Air carries Fire, who takes the lava notch.
// Trip 2: Fire + Earth hold, Air carries Water.
// Trip 3: Fire + Water hold from the far bank, Air carries Earth, who hops on her head to climb.
// Air goes home between trips by dropping into the pit and walking back through the tunnel.
// Coordinates are tiles. Floors: start bank row 12, wall top (the perch) row 4, far bank row 12.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, PHYSIQUE, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

export const T = TILE;
export const shuttle = (c) => c.ent('shuttle').s;
export const shuttleX = (c) => (shuttle(c).x + T / 2) / T;          // centre of the deck, in tiles
export const atHome = (c) => shuttle(c).x <= 10 * T + 1;
export const atDock = (c) => shuttle(c).x >= 29 * T - 1;
export const onFloor = (c, row) => c.me.grounded === 1 && Math.abs(c.bottom - row * T) < 3;
const centreOf = (c, who) => c.player(who).x + PHYSIQUE[who].w / 2;

/** Climb onto Air's head (she is narrower: brake on the way in). */
export function* mountAir(c) {
  for (let t = 0; t < 4 || !c.me.grounded; t++) {
    const want = centreOf(c, 'air') - c.cx - c.me.vx * 6;
    yield (t < 16 ? IN_JUMP : 0) | (Math.abs(want) < 3 ? 0 : want > 0 ? IN_RIGHT : IN_LEFT);
    if (t > 240) throw new Error(`${c.me.element} never came down onto air`);
  }
  if (c.bottom !== c.player('air').y) throw new Error(`${c.me.element} is not on air`);
}

/** Ride on Air's head until `done`, steering to stay centred. `hopping`: Earth hops to climb the breeze. */
export function* ride(c, done, { hopping = () => false, max = 4000 } = {}) {
  let k = 0;
  for (let t = 0; t < max; t++) {
    if (done()) return;
    const d = centreOf(c, 'air') - c.cx;
    let bits = Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (hopping()) { bits |= (k % 20) < 10 ? IN_JUMP : 0; k++; } else k = 0;
    yield bits;
  }
  throw new Error(`${c.me.element} fell off air`);
}

/** Air: from the start bank into the breeze, up to the roof, over the wall top, and sit on it. */
export function* upAndOver(c, rider) {
  yield* until(c, () => c.tx >= 9.6, IN_RIGHT, 120, 'into the breeze');
  const top = rider ? 3.0 : 2.1;
  yield* until(c, () => c.me.y <= top * T + 2, 0, 900, 'the top of the breeze');
  yield* until(c, () => c.tx >= 11.9, IN_RIGHT, 240, 'over the wall');
  yield* until(c, () => c.me.grounded === 1, 0, 240, 'down on the wall top');
  if (!onFloor(c, 4)) throw new Error('air is not on the wall top');
}

/** Air: wait on the wall top for the shuttle to come out of the slit, then glide down onto it. */
export function* dropOntoShuttle(c, when = 12.0) {
  yield* until(c, () => shuttleX(c) >= when, 0, FOREVER, 'the shuttle at the slit');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'off the wall top');
  yield* until(c, () => c.tx >= 13.6, IN_RIGHT, 60, 'over the shaft');
  // fall straight down the shaft (no glide) until the rider is below its mouth, then glide to the deck
  yield* until(c, () => c.me.y >= 9.0 * T, 0, 200, 'down the shaft');
  for (let t = 0; t < 600; t++) {
    const d = shuttle(c).x + T / 2 - c.cx;
    yield IN_JUMP | (Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
    if (t > 2 && c.me.grounded === 1) break;
  }
  if (!onFloor(c, 12) || Math.abs(c.cx - (shuttle(c).x + T / 2)) > 16) throw new Error('air missed the shuttle');
}

/** Air: off the far end of the shuttle into the pit, back through the tunnel and up the gratings. */
export function* homeThroughPit(c) {
  yield* until(c, () => c.tx <= 28.3, IN_LEFT, 120, 'off the shuttle');
  yield* until(c, () => onFloor(c, 20), IN_LEFT, 600, 'the pit floor');
  yield* go(c, 5.5, { tol: 3 });
  yield* climbGratings(c);
  yield* go(c, 7.5, { tol: 3 });
}

/** Up the grating shaft (x 5..6) from the tunnel to the start bank. */
export function* climbGratings(c) {
  for (const row of [18, 16, 14, 12]) {
    for (let t = 0; t < 14; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1 && c.me.vy >= 0, 0, 120, `landing on the grating at row ${row}`);
    if (!onFloor(c, row)) throw new Error(`${c.me.element} did not reach the grating at row ${row} (bottom ${c.bottom / T})`);
  }
}

/** A rider: get off at the far dock to the right. */
function* offAtDock(c) {
  yield* until(c, () => atDock(c) && c.me.grounded === 1, 0, FOREVER, 'the far dock');
  yield* until(c, () => c.tx >= 30.2, IN_RIGHT, 120, 'off onto the far bank');
}

/** Water from the far bank up the step and the shelf to her notch (x 38, floor row 9). */
export function* toShelf(c, stop = 38) {
  yield* go(c, 34.3, { tol: 3 });
  yield* jump(c, 1, { hold: 20, steerUntil: 35.2 });
  if (!onFloor(c, 10)) throw new Error('water missed the step');
  yield* jump(c, 1, { hold: 12, steerUntil: 36.3 });
  if (!onFloor(c, 9)) throw new Error('water missed the shelf');
  yield* go(c, stop, { tol: 3, noHop: true });
}

// ---------------------------------------------------------------------------------------------
const air = function* (c) {
  // trip 1: Fire (Air starts at the foot of the breeze, Fire beside her)
  c.flag('airReady1');
  yield* waitFlag(c, 'fireOnAir');
  yield* upAndOver(c, true);
  c.flag('perch1');
  yield* dropOntoShuttle(c);
  yield* until(c, () => atDock(c), 0, FOREVER, 'the far dock');
  yield* waitFlag(c, 'fireOff');
  yield* homeThroughPit(c);
  // trip 2: Water
  yield* waitFlag(c, 'waterOnAir');
  yield* upAndOver(c, true);
  c.flag('perch2');
  yield* dropOntoShuttle(c);
  yield* until(c, () => atDock(c), 0, FOREVER, 'the far dock');
  yield* waitFlag(c, 'waterOff');
  yield* homeThroughPit(c);
  // trip 3: Earth
  yield* until(c, () => atHome(c), 0, FOREVER, 'the shuttle home');
  c.flag('airHome3');
  yield* waitFlag(c, 'earthOnAir');
  yield* upAndOver(c, true);
  c.flag('perch3');
  yield* dropOntoShuttle(c);
  yield* until(c, () => atDock(c), 0, FOREVER, 'the far dock');
  yield* waitFlag(c, 'earthOff');
  yield* go(c, 31, { tol: 3 });
};

const fire = function* (c) {
  yield* waitFlag(c, 'airReady1');
  yield* mountAir(c);
  c.flag('fireOnAir');
  yield* ride(c, () => atDock(c) && c.player('air').grounded === 1);
  yield* offAtDock(c);
  c.flag('fireOff');
  yield* go(c, 38, { tol: 3 });
  c.flag('fireHolds');
  yield* waitFlag(c, 'allAcross');
  yield* go(c, 34, { tol: 3 });
};

const water = function* (c) {
  // trip 1: hold the near notch
  yield* go(c, 4, { tol: 3 });
  yield* waitFlag(c, 'perch1');
  yield* go(c, 1, { tol: 3 });
  yield* waitFlag(c, 'fireHolds');
  yield* go(c, 6.6, { tol: 3 });       // off the notch, over Earth on his plate; Earth and Fire still hold
  c.flag('waterBy');
  // trip 2: ride
  yield* until(c, () => c.player('air').grounded === 1 && onFloorOf(c, 'air', 12) && c.player('air').x / T > 7.5, 0, FOREVER, 'air home');
  yield* mountAir(c);
  c.flag('waterOnAir');
  yield* ride(c, () => atDock(c) && c.player('air').grounded === 1);
  yield* offAtDock(c);
  c.flag('waterOff');
  yield* toShelf(c, 37);
  // trip 3: hold the far notch once Air and Earth are on the wall top
  yield* waitFlag(c, 'perch3');
  yield* go(c, 38, { tol: 3, noHop: true });
  yield* waitFlag(c, 'allAcross');
  yield* go(c, 36.3, { tol: 3, noHop: true });
  yield* until(c, () => c.bottom >= 12 * T - 1 || c.tx < 35, IN_LEFT, 240, 'off the shelf');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 12 * T, IN_DOWN | IN_LEFT, 240, 'down to the floor');
  yield* go(c, 33, { tol: 3 });
};
const onFloorOf = (c, who, row) => Math.abs(c.player(who).y + PHYSIQUE[who].h - row * T) < 3;

const earth = function* (c) {
  // trips 1 and 2: hold the heavy plate
  yield* go(c, 4, { tol: 3 });
  yield* waitFlag(c, 'perch1');
  yield* go(c, 3, { tol: 3 });
  yield* until(c, () => c.has('waterBy') && c.player('air').y > 13 * T, 0, FOREVER, 'Water by, Air in the pit');
  yield* go(c, 4, { tol: 3 });         // off: the shuttle goes home (Fire alone holds)
  yield* waitFlag(c, 'perch2');
  yield* go(c, 3, { tol: 3 });
  yield* until(c, () => c.has('waterOff') && c.player('air').y > 13 * T, 0, FOREVER, 'Water off, Air in the pit');
  yield* go(c, 4, { tol: 3 });
  // trip 3: ride, hopping in the breeze
  yield* waitFlag(c, 'airHome3');
  yield* go(c, 6.6, { tol: 3 });
  yield* mountAir(c);
  c.flag('earthOnAir');
  const inBreeze = () => c.player('air').x / T > 8.6 && c.player('air').x / T < 10.6 && c.player('air').y > 3.1 * T;
  yield* ride(c, () => atDock(c) && c.player('air').grounded === 1, { hopping: inBreeze });
  yield* offAtDock(c);
  c.flag('earthOff');
  yield* go(c, 32, { tol: 3 });
  c.flag('allAcross');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'Crosses first, on Air\'s head, and holds the lava notch on the far bank for the other two crossings.',
      water: 'Holds the near water notch for the first crossing, crosses second, and holds the far water notch for the last.',
      earth: 'Holds the heavy plate for the first two crossings, then crosses last, hopping on Air\'s head to climb the breeze.',
      air: 'The only one who can go over the wall: carries each partner up the breeze and down onto the shuttle, and walks home through the pit between trips.',
    },
  },
};
