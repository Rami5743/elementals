// Hitchhikers: Air glides across the chasm, and the only way anybody else crosses is to drop onto
// her as she passes. Earth steps off the high ledge onto her head, Water steps off the low ledge onto
// Earth's, and the stack comes apart from the top: Water hops off onto her island (her freeze pad
// turns the far lake to ice), Air and Earth land in Air's mist, Earth walks the ice to the scale, and
// the scale lays the bridge that brings Water home.
//
// The rope that lifts Air to her launch moves only under Water and Earth together, and lets the cage
// fall the moment they step off, so there is one flight and both have to be on it.
//
// The phases are exported so that recovery.mjs can play a mistake and then finish the level with
// the same pieces.
import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, until, wait, jump } from '../../kit.mjs';

export const d = (c) => c.ent('rope').s.d;            // how far the cage has dropped from the launch, px
export const CAGE_DOWN = 6 * TILE;
export const U_ROW = 6, D_ROW = 10, U_TIP = 12, D_TIP = 18; // ledge surfaces and tip tiles
export const ISLAND = 23;                              // the tile with Water's pad on her island
const feet = (p) => (p.y + 30) / TILE;
const airFeet = (c) => (c.player('air').y + 28) / TILE;
const airX = (c) => (c.player('air').x + 10) / TILE;  // Air's centre, tiles
export const onAir = (c, who) => {                    // `who` is standing on Air's head
  const a = c.player('air'), p = c.player(who);
  return p.grounded === 1 && Math.abs(p.y + 30 - a.y) < 3 && Math.abs(p.x + 11 - (a.x + 10)) < 24;
};
export const onEarth = (c, who) => {
  const e = c.player('earth'), p = c.player(who);
  return p.grounded === 1 && Math.abs(p.y + 30 - e.y) < 3 && Math.abs(p.x + 11 - (e.x + 13)) < 26;
};

// up a ladder of one-way ledges until the feet are at row `top`
export function* climb(c, top) {
  for (let i = 0; i < 12 && c.bottom > top * TILE + 2; i++) {
    yield* wait(c, 2, 0);
    yield* jump(c, 0, { hold: 20 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the next ledge');
  }
  if (c.bottom > top * TILE + 2) throw new Error(`${c.me.element} could not climb to row ${top}`);
}
// glide: hold Jump (never a fresh press) and steer
function* glideRightTo(c, x, max = 600) {
  yield* until(c, () => c.tx >= x, IN_RIGHT | IN_JUMP, max, `gliding to x=${x}`);
}
function* sinkUntil(c, pred, max = 300, what = 'sinking') {
  yield* until(c, pred, IN_JUMP, max, what);
}
// steer a falling body onto a partner's head
function* fallOnto(c, partner, max = 200) {
  for (let t = 0; t < max; t++) {
    const p = c.player(partner);
    const goal = p.x + (partner === 'earth' ? 13 : 10);
    const dx = goal - c.cx;
    if (c.me.grounded === 1 && t > 2) return;
    yield Math.abs(dx) < 2 ? 0 : dx > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} never landed on ${partner}`);
}

// ---- Air ----------------------------------------------------------------------------------------
export function* airIntoCage(c) {
  yield* until(c, () => d(c) >= CAGE_DOWN, 0, 600, 'the cage at the bottom');
  yield* go(c, 1, { tol: 3 });
  c.flag('air-in-cage');
}
export function* airUp(c) {
  yield* until(c, () => d(c) <= 0, 0, 900, 'the cage at the launch');
  yield* go(c, 2, { tol: 4 });
}
// launch, pick up `first` past the upper ledge and `second` past the lower one, set the top rider
// down over the island, land in the mist
export function* airFly(c) {
  yield* go(c, 4.6, { tol: 3 });                        // through the turbine; the hatch opens
  yield* until(c, () => c.ent('hatch').s.open >= 30, IN_RIGHT, 60, 'the hatch');
  yield* glideRightTo(c, U_TIP + 1.4);
  yield* sinkUntil(c, () => onAir(c, 'earth'), 200, 'Earth aboard');
  yield* glideRightTo(c, D_TIP + 1.4);
  yield* sinkUntil(c, () => onEarth(c, 'water'), 200, 'Water aboard');
  yield* glideRightTo(c, 21.4);
  c.flag('over-the-island');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT | IN_JUMP, 400, 'landing in the mist');
}
export function* airHome(c) {
  // from the mist carry Earth out onto the lip, then go home before the bridge comes across
  yield* until(c, () => c.tx >= 32.5, IN_RIGHT, 200, 'onto the lip');
  yield* until(c, () => !onAir(c, 'earth'), 0, 200, 'Earth off');
  yield* go(c, 27.5, { tol: 3 });
  yield* jump(c, -1, { hold: 30, steerUntil: 25.5 });
  yield* go(c, 25, { tol: 3 });
}

// ---- Earth --------------------------------------------------------------------------------------
export function* earthToPan(c) {
  yield* until(c, () => c.has('air-in-cage'), 0, FOREVER);
  yield* go(c, 6, { tol: 3 });
}
export function* earthToUpperLedge(c) {
  yield* until(c, () => d(c) <= 0 && c.player('air').x > 1.6 * TILE, 0, 900, 'Air off the cage');
  yield* go(c, 4, { tol: 3 });
  yield* go(c, 3, { tol: 3 });
  yield* climb(c, 8);
  yield* until(c, () => d(c) >= CAGE_DOWN, 0, 600, 'the pan back up');
  yield* go(c, 10, { tol: 3 });
  c.flag('earth-ready');
}
export function* earthBoard(c) {
  yield* until(c, () => airX(c) > U_TIP + 1.2 && airFeet(c) > U_ROW + 0.95, 0, FOREVER, 'Air below the ledge');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'stepping off the ledge');
  yield* fallOnto(c, 'air');
  if (!onAir(c, 'earth')) throw new Error('earth missed Air');
}
export function* earthAcross(c) {
  yield* until(c, () => c.me.grounded === 1 && c.tx > 32.2 && c.bottom >= 18 * TILE - 2, 0, 600, 'off Air on the lip');
  yield* go(c, 38, { tol: 3 });
  yield* until(c, () => c.player('water').x > 33 * TILE, 0, FOREVER, 'Water over the bridge');
  yield* until(c, () => c.player('water').grounded === 1 && c.player('water').x > 32.5 * TILE, 0, FOREVER);
  yield* go(c, 37, { tol: 3 });
}

// ---- Water --------------------------------------------------------------------------------------
export function* waterToPan(c) {
  yield* until(c, () => c.has('air-in-cage'), 0, FOREVER);
  yield* go(c, 5, { tol: 3 });
}
export function* waterToLowerLedge(c) {
  yield* until(c, () => d(c) <= 0 && c.player('air').x > 1.6 * TILE && c.player('earth').x < 4.8 * TILE, 0, 900, 'Earth off the pan');
  yield* go(c, 16, { tol: 3 });
  c.flag('water-ready');
}
export function* waterBoard(c) {
  yield* until(c, () => onAir(c, 'earth') && airX(c) > D_TIP + 1.2 && airFeet(c) - 1.81 > D_ROW + 0.08, 0, FOREVER, 'the stack below the ledge');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'stepping off the ledge');
  yield* fallOnto(c, 'earth');
  if (!onEarth(c, 'water')) throw new Error('water missed Earth');
}
export function* waterHopOff(c) {
  yield* until(c, () => c.has('over-the-island'), 0, 300, 'over the island');
  yield* jump(c, 0, { hold: 12 });                      // straight up: Air and Earth fly on beneath
  yield* until(c, () => c.me.grounded === 1, c.tx < ISLAND + 0.5 ? IN_RIGHT : 0, 200, 'landing on the island');
  yield* go(c, ISLAND, { tol: 3 });
}
export function* waterHome(c) {
  yield* until(c, () => c.ent('bridge').s.open <= 0, 0, FOREVER, 'the bridge');
  yield* go(c, 32.5, { tol: 4 });
  yield* go(c, 36, { tol: 3 });
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* airIntoCage(c);
  yield* airUp(c);
  yield* until(c, () => c.has('earth-ready') && c.has('water-ready'), 0, FOREVER, 'both on their ledges');
  yield* airFly(c);
  yield* airHome(c);
};
/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthToPan(c);
  yield* earthToUpperLedge(c);
  yield* earthBoard(c);
  yield* earthAcross(c);
};
/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterToPan(c);
  yield* waterToLowerLedge(c);
  yield* waterBoard(c);
  yield* waterHopOff(c);
  yield* waterHome(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'earth', 'air'], scripts: { water, earth, air } }],
  roles: {
    'water,earth,air': {
      air: 'Rides the rope up to the launch, glides, and sinks under each ledge for a passenger.',
      earth: 'Half the counterweight; boards first from the high ledge; walks the ice to the scale.',
      water: 'Half the counterweight; boards last from the low ledge; hops off onto her pad.',
    },
  },
};
