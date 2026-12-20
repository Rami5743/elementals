// Overleap: a shuttle runs from the start hall through a slit at the foot of a wall that only its
// deck fits, over a deep pit, and up a one-wide shaft to the far bank. Anyone riding it is scraped
// off at the wall, so a crossing is Air (with one rider on her head) rising in the breeze, over the
// wall top, down through the chamber beyond and onto the shuttle as it comes out of the slit. The
// shuttle runs while two of its four keys are on and goes home when that drops below two:
//   start hall: heavy plate (3,9) Earth; water notch (1,9) Water
//   far bank:   torch (30,2) Fire (stays lit); water notch (38,4) Water
// Trip 1: Earth + Water hold at home, Air carries Fire, who lights the torch.
// Trip 2: torch + Earth, Air carries Water.
// Trip 3: torch + Water from the far bank, Air carries Earth, who hops on her head to climb.
// Air goes home between trips on the shuttle: it scrapes her off at the wall into the pit, and the
// breeze, which blows down there too, lifts her back up to the hall.
// Coordinates are tiles. Floors: hall row 10, wall top (the perch) row 3, deck row 10, far bank row 5.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, PHYSIQUE, TILE, go, holdAt, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

export const T = TILE;
export const shuttle = (c) => c.ent('shuttle').s;
export const shuttleX = (c) => (shuttle(c).x + T / 2) / T;          // centre of the deck, in tiles
export const atHome = (c) => shuttle(c).x <= 11 * T + 1;
export const atDock = (c) => shuttle(c).y <= 5 * T + 1;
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
    if (c.bottom !== c.player('air').y && c.me.grounded === 1) throw new Error(`${c.me.element} fell off air`);
    const d = centreOf(c, 'air') - c.cx;
    let bits = Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (hopping()) { bits |= (k % 20) < 10 ? IN_JUMP : 0; k++; } else k = 0;
    yield bits;
  }
  throw new Error(`${c.me.element} timed out riding air`);
}

/** Air: from the hall into the breeze, up to the roof, over the wall top, and sit on it. */
export function* upAndOver(c, rider) {
  yield* until(c, () => c.tx >= 9.6, IN_RIGHT, 120, 'into the breeze');
  const top = rider ? 2.0 : 1.1;
  yield* until(c, () => c.me.y <= top * T + 2, 0, 1200, 'the top of the breeze');
  yield* until(c, () => c.tx >= 11.9, IN_RIGHT, 240, 'over the wall');
  yield* until(c, () => c.me.grounded === 1, 0, 240, 'down on the wall top');
  if (!onFloor(c, 3)) throw new Error('air is not on the wall top');
}

/** Air: wait on the wall top for the shuttle, then come down the chamber onto it: glide to steer,
 *  drop (Jump released) when over the deck. */
export function* dropOntoShuttle(c, when = 12.5) {
  yield* until(c, () => shuttleX(c) >= when, 0, FOREVER, 'the shuttle at the slit');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'off the wall top');
  for (let t = 0; t < 600; t++) {
    const goal = Math.max(13.6 * T, shuttle(c).x + T / 2);
    const d = goal - c.cx;
    const early = shuttle(c).x < 12.5 * T;
    yield (Math.abs(d) < 10 && !early ? 0 : IN_JUMP) | (Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
    if (t > 2 && c.me.grounded === 1) break;
  }
  if (!onFloor(c, 10) || Math.abs(c.cx - (shuttle(c).x + T / 2)) > 16) throw new Error('air missed the shuttle');
}

/** Air: ride the shuttle home; the wall scrapes her off into the pit; the breeze lifts her to the hall. */
export function* homeThroughPit(c) {
  yield* until(c, () => onFloor(c, 20), 0, FOREVER, 'scraped off into the pit');
  if (c.ent('gem_air').s.gone !== 1) yield* go(c, 16, { tol: 4 });  // gem (16,19), east in the pit
  yield* go(c, 10, { tol: 4 });
  yield* holdAt(c, 9.6, () => c.me.y < 7 * T, 900, 'up the breeze to the hall');
  yield* until(c, () => c.tx <= 8.3, IN_LEFT, 120, 'into the hall');
  yield* until(c, () => c.me.grounded === 1, 0, 240, 'down in the hall');
  if (!onFloor(c, 10)) throw new Error('air did not come down on the hall floor');
}

/** Up the grating shaft (x 5..6) from the tunnel to the hall. */
export function* climbGratings(c) {
  yield* go(c, 5.5, { tol: 3 });
  for (const row of [18, 16, 14, 12, 10]) {
    for (let t = 0; t < 14; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1 && c.me.vy >= 0, 0, 120, `landing on the grating at row ${row}`);
    if (!onFloor(c, row)) throw new Error(`${c.me.element} did not reach the grating at row ${row} (bottom ${c.bottom / T})`);
  }
}

/** A rider: get off at the far dock onto the far bank. */
export function* offAtDock(c) {
  yield* until(c, () => atDock(c) && c.me.grounded === 1, 0, FOREVER, 'the far dock');
  yield* until(c, () => c.tx >= 28.3, IN_RIGHT, 120, 'off onto the far bank');
}

// ---------------------------------------------------------------------------------------------
export const air = function* (c) {
  // trip 1: Fire (Air starts at the edge of the breeze, Fire beside her)
  c.flag('airReady1');
  yield* waitFlag(c, 'fireOnAir');
  yield* upAndOver(c, true);
  c.flag('perch1');
  yield* dropOntoShuttle(c);
  yield* until(c, () => atDock(c), 0, FOREVER, 'the far dock');
  yield* waitFlag(c, 'fireOff');
  yield* homeThroughPit(c);
  // trip 2: Water
  c.flag('airHome2');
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
  yield* until(c, () => c.tx >= 28.3, IN_RIGHT, 120, 'off onto the far bank');
  yield* go(c, 32, { tol: 3 });
};

export const fire = function* (c) {
  yield* waitFlag(c, 'airReady1');
  yield* mountAir(c);
  c.flag('fireOnAir');
  yield* ride(c, () => atDock(c) && c.player('air').grounded === 1);
  yield* offAtDock(c);
  c.flag('fireOff');
  yield* go(c, 30, { tol: 3 });
  yield* jump(c, 0, { hold: 20 });
  if (c.ent('far_torch').s.on !== 1) throw new Error('fire did not light the torch');
  c.flag('torchLit');
  yield* go(c, 35, { tol: 3 });
  yield* jump(c, 0, { hold: 30 });                          // gem (35,1)
  yield* go(c, 34, { tol: 3 });
};

const onFloorOf = (c, who, row) => Math.abs(c.player(who).y + PHYSIQUE[who].h - row * T) < 3;

export const water = function* (c) {
  // trip 1: hold the near notch
  yield* waitFlag(c, 'perch1');
  yield* go(c, 1, { tol: 3 });
  yield* waitFlag(c, 'torchLit');
  yield* go(c, 5.5, { tol: 3 });       // off the notch, over Earth on his plate; Earth and the torch still hold
  c.flag('waterBy');
  // trip 2: ride
  yield* waitFlag(c, 'airHome2');
  yield* mountAir(c);
  c.flag('waterOnAir');
  yield* ride(c, () => atDock(c) && c.player('air').grounded === 1);
  yield* offAtDock(c);
  c.flag('waterOff');
  yield* go(c, 36, { tol: 3 });
  yield* jump(c, 1, { hold: 30, steerUntil: 37.6 });         // up onto the alcove's roof: gem (38,2)
  if (!onFloor(c, 3)) throw new Error('water missed the alcove roof');
  yield* go(c, 38, { tol: 3 });
  yield* go(c, 37, { tol: 3 });
  yield* until(c, () => onFloor(c, 5), IN_LEFT, 120, 'down off the roof');
  yield* go(c, 36.4, { tol: 3 });
  // trip 3: hold the far notch once Air and Earth are on the wall top
  yield* waitFlag(c, 'perch3');
  yield* go(c, 38, { tol: 3, noHop: true });
  yield* waitFlag(c, 'allAcross');
  yield* go(c, 35, { tol: 3, noHop: true });
};

export const earth = function* (c) {
  // trips 1 and 2: hold the heavy plate
  yield* waitFlag(c, 'perch1');
  yield* go(c, 3, { tol: 3 });
  yield* until(c, () => c.has('waterBy') && c.has('torchLit'), 0, FOREVER, 'Water by and the torch lit');
  yield* go(c, 4, { tol: 3 });         // off: the shuttle goes home (only the torch holds)
  yield* waitFlag(c, 'perch2');
  yield* go(c, 3, { tol: 3 });
  yield* until(c, () => c.has('waterOff') && c.player('water').x > 29 * T, 0, FOREVER, 'Water off the shuttle');
  yield* go(c, 4, { tol: 3 });
  yield* go(c, 2, { tol: 3 });
  yield* jump(c, 0, { hold: 30 });                          // gem (2,7)
  // trip 3: ride, hopping in the breeze
  yield* waitFlag(c, 'airHome3');
  yield* go(c, 5.8, { tol: 3 });
  yield* mountAir(c);
  c.flag('earthOnAir');
  const inBreeze = () => c.player('air').x / T > 8.6 && c.player('air').y > 2.1 * T && c.player('air').grounded === 0;
  yield* ride(c, () => atDock(c) && c.player('air').grounded === 1, { hopping: inBreeze });
  yield* offAtDock(c);
  c.flag('earthOff');
  yield* go(c, 33, { tol: 3 });
  c.flag('allAcross');
};
// --- shortcuts that must fail -----------------------------------------------------------------
// 1. A tower of the three walkers at the edge of the breeze, jumping in turn (the best timing a search
//    of 2,000 found: Earth, then Water 7 ticks later, then Fire at 10, Fire steering right): the hall's
//    roof stops the lower two, the breeze column has no floor to stand a tower on, and Fire's feet get
//    to row 4.25 at best, a tile and a quarter short of the wall top (row 3).
let towerAt = 0;
const towerEarth = function* (c) {
  yield* waitFlag(c, 'towerClear');
  yield* go(c, 8, { tol: 3 });
  c.flag('towerBase');
  yield* until(c, () => c.has('towerTop'), 0, 900, 'the tower');
  towerAt = c.state.tick + 10;
  yield* until(c, () => c.state.tick >= towerAt, 0, 60, 'the count');
  for (let t = 0; t < 30; t++) yield IN_JUMP;
  yield* wait(c, 300);
};
const towerWater = function* (c) {
  yield* waitFlag(c, 'towerBase');
  yield* go(c, 7, { tol: 3 });
  yield* climbAboard(c, 'earth');
  c.flag('towerMid');
  yield* until(c, () => towerAt > 0 && c.state.tick >= towerAt + 7, 0, 900, 'the count');
  for (let t = 0; t < 30; t++) yield IN_JUMP;
  yield* wait(c, 300);
};
const towerFire = function* (c) {
  yield* go(c, 6, { tol: 3 });
  yield* waitFlag(c, 'towerMid');
  yield* go(c, 7, { tol: 3 });
  yield* climbAboard(c, 'water');
  c.flag('towerTop');
  yield* until(c, () => towerAt > 0 && c.state.tick >= towerAt + 10, 0, 900, 'the count');
  for (let t = 0; t < 30; t++) yield IN_JUMP | IN_RIGHT;
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 300, 'landing');
  if (!onFloor(c, 3)) throw new Error(`fire did not reach the wall top (feet at row ${(c.bottom / T).toFixed(2)})`);
  yield* wait(c, 600);
};
const towerAir = function* (c) {
  yield* go(c, 2, { tol: 3 });
  c.flag('towerClear');
  yield* wait(c, 900);
};

// 2. Air carries two at once, Water on her head and Fire on Water's: the stack is too heavy for the
//    breeze (it sinks through the hole to the tunnel), and too tall for the passage over the wall.
const pairAir = function* (c) {
  c.flag('pairReady');
  yield* waitFlag(c, 'pairFire');
  yield* upAndOver(c, true);
  yield* dropOntoShuttle(c);
};
const pairWater = function* (c) {
  yield* waitFlag(c, 'pairReady');
  yield* go(c, 7, { tol: 3 });
  yield* mountAir(c);
  c.flag('pairWater');
  yield* ride(c, () => false, { max: 1500 });
};
const pairFire = function* (c) {
  yield* waitFlag(c, 'pairWater');
  yield* go(c, 6, { tol: 3 });
  yield* climbAboard(c, 'water');
  c.flag('pairFire');
  yield* wait(c, 1500);
};
const pairEarth = function* (c) {
  yield* go(c, 3, { tol: 3 });
  yield* wait(c, 1500);
};

// 3. Air, alone, glides from the wall top for the far bank without the shuttle: the chamber's
//    roof drops to two tiles at x 21, and nothing past it is in gliding reach of the far bank.
const glideAir = function* (c) {
  yield* upAndOver(c, false);
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'off the wall top');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP | IN_RIGHT, 900, 'landing');
  if (!onFloor(c, 5)) throw new Error(`air came down at x ${c.tx.toFixed(1)}, row ${(c.bottom / T).toFixed(2)}, not on the far bank`);
  yield* wait(c, 600);
};
const idle = function* (c) { yield* wait(c, 900); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'three walkers tower up to the wall top without Air', scripts: { fire: towerFire, water: towerWater, earth: towerEarth, air: towerAir }, maxTicks: 2400 },
      { name: 'Air carries Water and Fire at once', scripts: { fire: pairFire, water: pairWater, earth: pairEarth, air: pairAir }, maxTicks: 2400 },
      { name: 'Air glides from the wall top to the far bank', scripts: { fire: idle, water: idle, earth: idle, air: glideAir }, maxTicks: 2400 },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'Crosses first, on Air\'s head, and lights the torch on the far bank, which keys the shuttle for the other two crossings.',
      water: 'Holds the near water notch for the first crossing, crosses second, and holds the far water notch for the last.',
      earth: 'Holds the heavy plate for the first two crossings, then crosses last, hopping on Air\'s head to climb the breeze.',
      air: 'The only one who can go over the wall: carries each partner up the breeze and down onto the shuttle, and walks home through the pit between trips.',
    },
  },
};
