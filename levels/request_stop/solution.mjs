// Request Stop: one thermal (1.54) is the only way up, and Air is the bus: the warm air lifts her
// with up to two riders and parks the tower with its TOP rider's feet level with the column's top.
// That is only true while Earth is in the tower. Light riders float it higher (one light rider on
// Air parks half a tile too high, two light riders a whole tile), so a light passenger can step off
// into the stop (a one-tile tunnel at the column's top) only with Earth riding underneath her.
// The stop's tunnel holds a wide door keyed by a plate at the column's top: it opens from its far
// end, so its mouth clears only after the plate has been held for 0.8 s, and a rider passing on the
// way up never finds it open.
//
// The wind blows only on a timed button, and there are two: Fire's in a lava alcove on the ground,
// Water's in a water alcove upstairs. Nobody rides a ride they started, so Water goes up first (on
// Fire's clock) and Fire second (on Water's), and both times Earth rides in the middle as ballast.
//
// Phases are exported so that recovery.mjs can play a mistake and finish with the same pieces.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, interact, until, wait } from '../../kit.mjs';

export const FOOT = 20;             // the thermal's column
export const BAY = 19;              // where Air waits beside the foot
export const HALL = 28.6;           // past the stop's tunnel, in the upper hall
export const HOME = { fire: 29, earth: 31, air: 33, water: 35 };
const HALF = { air: 10, fire: 11, water: 11, earth: 13 };
export const feet = (c, who) => (c.player(who).y + (who === 'air' ? 28 : 30)) / TILE;
export const onHead = (c, who, below) => {
  const b = c.player(below), p = c.player(who);
  return p.grounded === 1 && Math.abs(p.y + 30 - b.y) < 3 && Math.abs(p.x + HALF[who] - (b.x + HALF[below])) < 24;
};
export const windOn = (c) => c.ent('thermal').s.on === 1;
export const parked = (c, who) => Math.abs(feet(c, who) - 6) < 0.05;   // level with the stop
export const upstairs = (c, who) => c.player(who).x / TILE >= 28 && c.player(who).y < 7 * TILE;

// a rider parked at the top walks through the stop as soon as its mouth is open
export function* alight(c, max = 600) {
  yield* until(c, () => parked(c, c.me.element), 0, max, `${c.me.element} parked level with the stop`);
  yield* until(c, () => c.tx >= HALL, IN_RIGHT, 300, `${c.me.element} through the stop`);
}

// ---- Air: the bus --------------------------------------------------------------------------------
export function* airToBay(c) {
  yield* go(c, BAY, { tol: 3 });
  c.flag('air-in-bay');
}
// wait at the foot with the stack aboard, step into the wind once it blows, keep still
export function* airRide(c, top, flag) {
  yield* until(c, () => onHead(c, top, 'earth') && onHead(c, 'earth', 'air'), 0, FOREVER, 'the stack aboard');
  c.flag(flag);
  yield* until(c, () => windOn(c), 0, FOREVER, 'the wind');
  yield* until(c, () => c.tx >= FOOT, IN_RIGHT, 120, 'into the column');
}
export function* airFirstRide(c) {
  yield* airToBay(c);
  yield* airRide(c, 'water', 'stack1');
  yield* until(c, () => upstairs(c, 'water'), 0, 900, 'Water off at the stop');
  // Earth stays aboard: when Fire's clock runs out the wind dies and the two of them sink home
  yield* until(c, () => !windOn(c) && c.me.grounded === 1 && feet(c, 'air') > 19.9, 0, FOREVER, 'back at the foot');
}
export function* airSecondRide(c) {
  yield* until(c, () => onHead(c, 'fire', 'earth') && onHead(c, 'earth', 'air'), 0, FOREVER, 'Fire aboard');
  c.flag('stack2');
  yield* until(c, () => upstairs(c, 'fire') && upstairs(c, 'earth'), 0, 1200, 'Fire and Earth off');
  yield* alight(c);
  yield* go(c, HOME.air, { tol: 3 });
}

// ---- Earth: the ballast ------------------------------------------------------------------------
export function* earthBoard(c) {
  yield* until(c, () => c.has('air-in-bay'), 0, FOREVER);
  yield* climbOnto(c, 'air');
}
export function* earthHome(c) {
  yield* until(c, () => upstairs(c, 'fire'), 0, FOREVER, 'Fire off at the stop');
  yield* alight(c);
  yield* go(c, HOME.earth, { tol: 3 });
}

// ---- Water: first up, then the driver upstairs ------------------------------------------------
export function* waterBoard(c) {
  yield* until(c, () => onHead(c, 'earth', 'air'), 0, FOREVER, 'Earth on Air');
  yield* climbOnto(c, 'earth');
}
export function* waterUpAndDrive(c) {
  yield* alight(c);
  yield* go(c, 37, { tol: 3 });                         // into her alcove, over the button
  yield* until(c, () => c.has('stack2'), 0, FOREVER, 'Fire, Earth and Air ready below');
  yield* interact(c);
  yield* until(c, () => upstairs(c, 'air'), 0, 1500, 'everyone up');
  yield* go(c, HOME.water, { tol: 3 });
}

// ---- Fire: the driver below, then last passenger -------------------------------------------------
export function* fireDrive(c) {
  yield* go(c, 2, { tol: 3 });                          // into his alcove, over the button
  yield* until(c, () => c.has('stack1'), 0, FOREVER, 'the stack ready at the foot');
  yield* interact(c);
}
export function* fireBoard(c) {
  yield* go(c, 18, { tol: 4 });
  yield* until(c, () => c.has('air-back') || (!windOn(c) && c.player('air').grounded === 1 && feet(c, 'air') > 19.9 && onHead(c, 'earth', 'air')), 0, FOREVER, 'the bus back at the foot');
  yield* climbOnto(c, 'earth');
}
export function* fireUp(c) {
  yield* alight(c);
  yield* go(c, HOME.fire, { tol: 3 });
}

const air = function* (c) { yield* airFirstRide(c); yield* airSecondRide(c); };
const earth = function* (c) { yield* earthBoard(c); yield* earthHome(c); };
const water = function* (c) { yield* waterBoard(c); yield* waterUpAndDrive(c); };
const fire = function* (c) { yield* fireDrive(c); yield* fireBoard(c); yield* fireUp(c); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [],
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'Starts the wind for the first ride from his lava alcove, then rides the second as its passenger.',
      water: 'Rides first, steps off at the stop, and starts the wind for the second ride from her alcove upstairs.',
      earth: 'The ballast: rides in the middle of both towers so the passenger on top stops level with the door, and gets off last.',
      air: 'The bus: the only one the warm air lifts with riders.',
    },
  },
};
