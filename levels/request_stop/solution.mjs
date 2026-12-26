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
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, drop, go, interact, jump, until, wait } from '../../kit.mjs';

export const FOOT = 19.5;           // the middle of the thermal's two-tile column
export const BAY = 18;              // where Air waits beside the foot
export const HALL = 28.6;           // past the stop's tunnel, in the upper hall
export const HOME = { fire: 23, earth: 24, air: 25, water: 26 };
const HALF = { air: 10, fire: 11, water: 11, earth: 13 };
export const feet = (c, who) => (c.player(who).y + (who === 'air' ? 28 : 30)) / TILE;
export const onHead = (c, who, below) => {
  const b = c.player(below), p = c.player(who);
  return p.grounded === 1 && Math.abs(p.y + 30 - b.y) < 3 && Math.abs(p.x + HALF[who] - (b.x + HALF[below])) < 24;
};
export const windOn = (c) => c.ent('thermal').s.on === 1;
export const parked = (c, who) => Math.abs(feet(c, who) - 6) < 0.05;   // level with the stop
export const upstairs = (c, who) => c.player(who).x >= 21 * TILE && c.player(who).y < 6 * TILE;   // off the bus, through the stop

// onto a partner's head: from beside them, a full jump steered onto their centre; checked, retried
export function* mount(c, partner, side = -1) {
  const me = c.me.element;
  for (let attempt = 0; attempt < 4; attempt++) {
    if (onHead(c, me, partner)) return;
    const p = c.player(partner);
    const px = (p.x + HALF[partner]) / TILE - 0.5;       // partner's centre, as a go() target
    const goal = (px + side * 0.95 + 0.5) * TILE;          // approach: stop when close, or when blocked
    for (let t = 0, last = c.cx, still = 0; t < 400; t++) {
      const dx = goal - c.cx;
      if (Math.abs(dx) < 5 || still > 8) break;
      yield dx > 0 ? IN_RIGHT : IN_LEFT;
      still = Math.abs(c.cx - last) < 0.5 ? still + 1 : 0;
      last = c.cx;
    }
    yield* wait(c, 2);
    let held = 0;
    for (let t = 0; t < 120; t++) {
      const q = c.player(partner);
      const dx = q.x + HALF[partner] - c.cx;
      const up = c.me.vy < 0;
      const steer = (!up || c.bottom < q.y + 4) ? (dx > 2 ? IN_RIGHT : dx < -2 ? IN_LEFT : 0) : 0;
      yield (held++ < 26 ? IN_JUMP : 0) | steer;
      if (t > 4 && c.me.grounded === 1) break;
    }
  }
  if (!onHead(c, me, partner)) throw new Error(`${me} could not get onto ${partner}`);
}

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
  yield* go(c, FOOT, { tol: 2 });                       // into the column, centred
}
export function* airFirstRide(c) {
  yield* airToBay(c);
  yield* airRide(c, 'water', 'stack1');
  yield* until(c, () => upstairs(c, 'water') && upstairs(c, 'earth'), 0, 900, 'Water and Earth off at the stop');
  // the bus is empty: when Fire's clock runs out the wind dies and Air sinks to the foot
  yield* until(c, () => !windOn(c) && c.me.grounded === 1 && feet(c, 'air') > 19.9, 0, FOREVER, 'back at the foot');
  yield* go(c, 16, { tol: 3 });
  yield* jump(c, 0);                                   // her gem in the bay's roof
  c.flag('air-waiting');
}
export function* airSecondRide(c) {
  yield* until(c, () => onHead(c, 'fire', 'earth') && onHead(c, 'earth', 'air'), 0, FOREVER, 'Earth and Fire aboard');
  yield* go(c, BAY, { tol: 3 });
  yield* airRide(c, 'fire', 'stack2');
  yield* until(c, () => c.player('earth').x < 27 * TILE && c.player('earth').y < 4 * TILE, 0, 1200, 'Fire and Earth off and into the gallery');
  yield* until(c, () => c.tx >= 27.9, IN_RIGHT, 300, 'Air through the stop');   // alone, she bobs level with it
  yield* toGallery(c, HOME.air);
}

// from the landing, up into the gallery and along to the door at x
export function* toGallery(c, x) {
  yield* go(c, 28, { tol: 3 });
  yield* jump(c, -1, { hold: 30, steerUntil: 26.6 });
  yield* go(c, x, { tol: 3 });
}

// ---- Earth: the ballast ------------------------------------------------------------------------
export function* earthBoard(c) {
  yield* until(c, () => c.has('air-in-bay'), 0, FOREVER);
  yield* climbOnto(c, 'air');
}
// off after Water, the stone onto the scale, and down the back stairs
export function* earthSetsTheStone(c) {
  yield* until(c, () => upstairs(c, 'water'), 0, FOREVER, 'Water off at the stop');
  yield* alight(c);
  yield* go(c, 31, { tol: 3 });
  yield* until(c, () => c.ent('stone').s.x >= 35 * TILE - 1, IN_RIGHT, 600, 'the stone onto the scale');
  yield* go(c, 30, { tol: 3 });
  yield* jump(c, 0);                                   // his gem, on the way back to the stairs
  yield* go(c, 28, { tol: 3 });
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 300, 'down the back stairs');
}
export function* earthBoardAgain(c) {
  yield* until(c, () => c.has('air-waiting'), 0, FOREVER, 'Air waiting in the bay');
  yield* mount(c, 'air', 1);                           // from the right, the side he comes in by
}
export function* earthHome(c) {
  yield* until(c, () => upstairs(c, 'fire'), 0, FOREVER, 'Fire off at the stop');
  yield* alight(c);
  yield* toGallery(c, HOME.earth);
}

// ---- Water: first up, then the driver upstairs ------------------------------------------------
export function* waterBoard(c) {
  yield* until(c, () => onHead(c, 'earth', 'air'), 0, FOREVER, 'Earth on Air');
  yield* climbOnto(c, 'earth');
}
export function* waterToAlcove(c) {
  yield* alight(c);
  yield* go(c, 29, { tol: 3 });
  yield* jump(c, 0);                                   // her gem high over the landing
  yield* go(c, 30, { tol: 3 });
  yield* jump(c, 1, { hold: 30, steerUntil: 31.5 });   // up onto the ledge, out of Earth's way
  yield* until(c, () => c.ent('alcove_gate').s.open >= 30, 0, FOREVER, 'the stone on the scale');
  yield* go(c, 34, { tol: 3 });                        // into her alcove, over her clock
}
export function* waterDrives(c) {
  yield* until(c, () => c.has('stack2'), 0, FOREVER, 'the stone on the scale and the bus loaded');
  yield* interact(c);
  yield* until(c, () => upstairs(c, 'air'), 0, 1500, 'everyone up');
  yield* go(c, 30, { tol: 3 });
  yield* toGallery(c, HOME.water);
}

// ---- Fire: the driver below, then last passenger -------------------------------------------------
export function* fireDrive(c) {
  yield* go(c, 2, { tol: 3 });                          // into his alcove, over the button
  yield* until(c, () => c.has('stack1'), 0, FOREVER, 'the stack ready at the foot');
  yield* interact(c);
}
export function* fireBoard(c) {
  yield* go(c, 14, { tol: 4 });
  yield* until(c, () => c.player('air').x < 17 * TILE && onHead(c, 'earth', 'air'), 0, FOREVER, 'Earth on Air in the bay');
  yield* mount(c, 'earth', -1);
}
export function* fireUp(c) {
  yield* until(c, () => parked(c, 'fire'), 0, 600, 'Fire parked level with the stop');
  yield* jump(c, 0, { hold: 12 });                     // his gem, in the top of the warm air
  yield* alight(c);
  yield* toGallery(c, HOME.fire);
}

// ---- Shortcuts that must fail ------------------------------------------------------------------
// a cheat leaning on the stop for as long as the wind blows
function* leanWhileItBlows(c, what) {
  const through = () => upstairs(c, c.me.element);
  yield* until(c, () => through() || !windOn(c), IN_RIGHT, 1500, what);
  if (!through()) throw new Error(`${what}: the wind died with ${c.me.element} still on the bus`);
}
// 1. Water rides Air alone on Fire's clock, leaning on the stop all the way up and while parked.
const sc1 = {
  air: function* (c) {
    yield* go(c, BAY, { tol: 3 });
    c.flag('air-in-bay');
    yield* until(c, () => onHead(c, 'water', 'air'), 0, 900, 'Water aboard');
    c.flag('stack1');
    yield* until(c, () => windOn(c), 0, 600, 'the wind');
    yield* go(c, FOOT, { tol: 2 });
    yield* wait(c, 900);
  },
  water: function* (c) {
    yield* until(c, () => c.has('air-in-bay'), 0, 900);
    yield* mount(c, 'air', -1);
    yield* until(c, () => feet(c, 'air') < 17, 0, 900, 'the bus going up');
    yield* leanWhileItBlows(c, 'Water through the stop without Earth under her');
    yield* go(c, 34, { tol: 3 });
  },
  earth: function* (c) { yield* go(c, 24, { tol: 3 }); },   // out of the way, along the back corridor
  fire: fireDrive,
};
// 2. The first ride goes as intended, but Earth stays upstairs, so Fire rides Air alone on
//    Water's clock, leaning on the stop all the way.
const sc2 = {
  air: function* (c) {
    yield* airFirstRide(c);
    yield* until(c, () => onHead(c, 'fire', 'air'), 0, 1200, 'Fire aboard');
    yield* go(c, BAY, { tol: 3 });
    c.flag('stack2');
    yield* until(c, () => windOn(c), 0, 900, 'the wind');
    yield* go(c, FOOT, { tol: 2 });
    yield* wait(c, 1200);
  },
  earth: function* (c) {
    yield* earthBoard(c);
    yield* until(c, () => upstairs(c, 'water'), 0, 900, 'Water off');
    yield* alight(c);
    yield* go(c, 31, { tol: 3 });
    yield* until(c, () => c.ent('stone').s.x >= 35 * TILE - 1, IN_RIGHT, 600, 'the stone onto the scale');
    yield* go(c, 29, { tol: 3 });                       // and stays up
  },
  water: function* (c) {
    yield* waterBoard(c);
    yield* waterToAlcove(c);
    yield* until(c, () => c.has('stack2'), 0, FOREVER, 'Fire on Air');
    yield* interact(c);
    yield* until(c, () => false, 0, FOREVER);              // and keeps her post
  },
  fire: function* (c) {
    yield* fireDrive(c);
    yield* go(c, 13, { tol: 3 });
    yield* until(c, () => c.has('air-waiting'), 0, 1500, 'Air back in the bay');
    yield* mount(c, 'air', -1);
    yield* until(c, () => feet(c, 'air') < 17, 0, 1200, 'the bus going up');
    yield* leanWhileItBlows(c, 'Fire through the stop without Earth under him');
  },
};

const air = function* (c) { yield* airFirstRide(c); yield* airSecondRide(c); };
const earth = function* (c) { yield* earthBoard(c); yield* earthSetsTheStone(c); yield* earthBoardAgain(c); yield* earthHome(c); };
const water = function* (c) { yield* waterBoard(c); yield* waterToAlcove(c); yield* waterDrives(c); };
const fire = function* (c) { yield* fireDrive(c); yield* fireBoard(c); yield* fireUp(c); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Water rides Air alone, leaning on the stop all the way', scripts: sc1, maxTicks: 2400 },
      { name: 'Earth stays upstairs and Fire rides Air alone, leaning on the stop', scripts: sc2, maxTicks: 3600 },
    ],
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
