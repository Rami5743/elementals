// Hitchhikers: Air is the only bus across, and it runs through three warm-air stops. In a thermal
// (strength 1.54) Air rises with whatever stands on her, and the tower settles with its TOP rider's
// feet level with the top of the column, whoever that is: so at a stop only the top of the tower can
// step off, and a passenger can only step on at the top. Each stop's way on is a wall whose top is
// one body above the column's top: a tower of three cannot leave the second stop, a tower of two
// cannot leave the third.
//
// Water's stop (the second) has her freeze pad; Earth's (the third) has his heavy plate. Water has
// to get off first, so she has to get on last: Earth steps onto Air at the first stop, Water onto
// Earth. Water's pad turns the lake on Air's way home to ice; Earth's plate holds the gate beyond it.
//
// The phases are exported so that recovery.mjs can play a mistake and then finish the level with
// the same pieces.
import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, jump } from '../../kit.mjs';

export const d = (c) => c.ent('rope').s.d;            // how far the cage has dropped from the launch, px
export const CAGE_DOWN = 6 * TILE;
export const LEDGE = 6, LEDGE_TIP = 12;                // the first stop's ledge
export const STOP1 = 13.4, STOP2 = 21.4, STOP3 = 29.4; // where Air keeps station in each column
export const STOP_ROW = 9;                             // the top of the second and third columns
export const NOOK_W = 20, NOOK_E = 28;                 // the tile just inside Water's / Earth's nook
export const airFeet = (c) => (c.player('air').y + 28) / TILE;
export const airX = (c) => (c.player('air').x + 10) / TILE;
export const feetOf = (c, who) => (c.player(who).y + 30) / TILE;
export const onAir = (c, who) => {                    // `who` is standing on Air's head
  const a = c.player('air'), p = c.player(who);
  return p.grounded === 1 && Math.abs(p.y + 30 - a.y) < 3 && Math.abs(p.x + 11 - (a.x + 10)) < 24;
};
export const onEarth = (c, who) => {
  const e = c.player('earth'), p = c.player(who);
  return p.grounded === 1 && Math.abs(p.y + 30 - e.y) < 3 && Math.abs(p.x + 11 - (e.x + 13)) < 26;
};
const settledAt = (c, who, row) => Math.abs(feetOf(c, who) - row) < 0.15;

// up a ladder of one-way ledges until the feet are at row `top`
export function* climb(c, top) {
  for (let i = 0; i < 12 && c.bottom > top * TILE + 2; i++) {
    yield* wait(c, 2, 0);
    yield* jump(c, 0, { hold: 20 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the next ledge');
  }
  if (c.bottom > top * TILE + 2) throw new Error(`${c.me.element} could not climb to row ${top}`);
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
// walk off the ledge onto the head waiting beside it: done once clear of the rock, aboard or falling
function* stepAcross(c, tip, aboard) {
  const clear = (tip + 1) * TILE + (c.me.element === 'earth' ? 13 : 11) + 1;
  yield* until(c, () => c.me.grounded === 0 || (aboard() && c.cx >= clear), IN_RIGHT, 150, 'stepping across');
}
// from the ledge, up the ladder and the step onto the first stop's ledge, to tile x
export function* upToLedge(c, x) {
  yield* go(c, 5, { tol: 3 });
  yield* climb(c, 8);
  yield* go(c, 6, { tol: 3 });
  yield* jump(c, 1, { hold: 14, steerUntil: 7.5 });     // up the step
  yield* jump(c, 1, { hold: 14, steerUntil: 8.6 });     // up onto the ledge
  yield* go(c, x, { tol: 3 });
}

// straight up off the top of the tower and back down onto the same head
export function* jumpForGem(c, below) {
  const isOn = below === 'air' ? () => onAir(c, c.me.element) : () => onEarth(c, c.me.element);
  yield* wait(c, 6);
  for (let t = 0; t < 16; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing back on the tower');
  if (!isOn()) throw new Error(`${c.me.element} did not land back on ${below}`);
}

// ---- Air ----------------------------------------------------------------------------------------
// hold Jump (glide; never a fresh press) and keep station at centre x until `pred`
export function* hang(c, x, pred, max, what) {
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    const dx = x * TILE - c.cx;
    yield IN_JUMP | (dx > 3 ? IN_RIGHT : dx < -3 ? IN_LEFT : 0);
  }
  throw new Error(`air timed out waiting for ${what}`);
}
export function* glideTo(c, x, max = 600) {
  yield* until(c, () => c.tx >= x, IN_RIGHT | IN_JUMP, max, `gliding to x=${x}`);
}
export function* airIntoCage(c) {
  yield* until(c, () => d(c) >= CAGE_DOWN, 0, 600, 'the cage at the bottom');
  yield* go(c, 1, { tol: 3 });
  c.flag('air-in-cage');
}
export function* airUp(c) {
  yield* until(c, () => d(c) <= 0, 0, 900, 'the cage at the launch');
  yield* go(c, 2, { tol: 4 });
}
export function* airLaunch(c) {
  yield* go(c, 3.6, { tol: 3 });                         // through the turbine: the hatch opens, the stops blow
  yield* until(c, () => c.ent('hatch').s.open >= 30, IN_RIGHT, 60, 'the hatch');
}
export function* airBoard(c) {                           // keep station at the first stop until both are aboard
  yield* glideTo(c, STOP1 - 0.15);
  yield* hang(c, STOP1, () => onAir(c, 'earth') && onEarth(c, 'water'), 900, 'both aboard');
}
export function* airToStop2(c) {
  yield* glideTo(c, 17.5);
  yield* hang(c, 17.5, () => airFeet(c) > 13.0, 200, 'low enough to pass under the nook');
  yield* glideTo(c, STOP2 - 0.1);
  yield* hang(c, STOP2, () => settledAt(c, 'water', STOP_ROW), 200, 'the tower up at the second stop');
  c.flag('at-stop2');
  yield* hang(c, STOP2, () => !onEarth(c, 'water') && c.player('water').grounded === 1, 300, 'Water off');
}
export function* airToStop3(c) {
  yield* hang(c, STOP2, () => settledAt(c, 'earth', STOP_ROW), 120, 'the tower settled again');
  yield* glideTo(c, 24.6);                                // over the second stop's wall
  yield* hang(c, 24.6, () => airFeet(c) > 15.9, 300, 'down to the gem in the second pit');
  yield* glideTo(c, STOP3 - 0.1);
  yield* hang(c, STOP3, () => settledAt(c, 'earth', STOP_ROW), 200, 'the tower up at the third stop');
  c.flag('at-stop3');
  yield* hang(c, STOP3, () => !onAir(c, 'earth') && c.player('earth').grounded === 1, 300, 'Earth off');
}
export function* airHome(c) {
  yield* hang(c, STOP3, () => Math.abs(airFeet(c) - STOP_ROW) < 0.15, 120, 'up level with the shelf');
  yield* until(c, () => c.tx >= 31.5 && c.me.grounded === 1, IN_RIGHT, 120, 'onto the shelf');
  yield* until(c, () => c.ent('lake').s.on === 1 && c.ent('gate').s.open >= 30, 0, FOREVER, 'ice and gate');
  yield* go(c, 38, { tol: 3 });
  c.flag('air-home');
}

// ---- Earth --------------------------------------------------------------------------------------
export function* earthToPan(c) {
  yield* until(c, () => c.has('air-in-cage'), 0, FOREVER);
  yield* go(c, 3, { tol: 3 });
}
export function* earthToLedge(c) {
  yield* until(c, () => d(c) <= 0 && c.player('air').x > 1.6 * TILE, 0, 900, 'Air off the cage');
  yield* upToLedge(c, 10);
  c.flag('earth-ready');
}
export function* earthBoard(c) {
  yield* until(c, () => Math.abs(airX(c) - STOP1) < 0.25 && airFeet(c) > LEDGE + 0.9, 0, FOREVER, 'Air at the stop');
  yield* stepAcross(c, LEDGE_TIP, () => onAir(c, 'earth'));
  if (c.me.grounded === 0) yield* fallOnto(c, 'air');
  if (!onAir(c, 'earth')) throw new Error('earth missed Air');
}
export function* earthAlight(c) {
  yield* until(c, () => c.has('at-stop3'), 0, FOREVER, 'the third stop');
  yield* jumpForGem(c, 'air');                          // off the top of the tower for his gem
  yield* until(c, () => c.tx <= NOOK_E + 0.3 && c.me.grounded === 1 && !onAir(c, 'earth'), IN_LEFT, 120, 'into the nook');
  yield* go(c, 27, { tol: 3 });                          // onto the scale, in the door
}

// ---- Water --------------------------------------------------------------------------------------
export function* waterToPan(c) {
  yield* until(c, () => c.has('air-in-cage'), 0, FOREVER);
  yield* go(c, 2, { tol: 3 });
}
export function* waterToLedge(c) {
  yield* until(c, () => d(c) <= 0 && c.player('air').x > 1.6 * TILE && c.player('earth').x > 4.2 * TILE, 0, 900, 'Earth off the pan');
  yield* until(c, () => c.player('earth').x > 6.6 * TILE, 0, 900, 'Earth up the ladder');
  yield* upToLedge(c, 9);
  c.flag('water-ready');
}
export function* waterBoard(c) {
  yield* until(c, () => onAir(c, 'earth') && Math.abs(airX(c) - STOP1) < 0.25 && feetOf(c, 'earth') > LEDGE + 0.9, 0, FOREVER, 'Earth aboard');
  yield* stepAcross(c, LEDGE_TIP, () => onEarth(c, 'water'));
  if (c.me.grounded === 0) yield* fallOnto(c, 'earth');
  if (!onEarth(c, 'water')) throw new Error('water missed Earth');
}
export function* waterAlight(c) {
  yield* until(c, () => c.has('at-stop2'), 0, FOREVER, 'the second stop');
  yield* jumpForGem(c, 'earth');                        // off the top of the tower for her gem
  yield* until(c, () => c.tx <= NOOK_W + 0.6 && c.me.grounded === 1 && !onEarth(c, 'water'), IN_LEFT, 120, 'into the nook');
  yield* go(c, 20, { tol: 3 });                          // on the pad
}
export function* waterHome(c) {
  yield* until(c, () => c.has('air-home'), 0, FOREVER, 'Air across the lake');
  yield* go(c, 19, { tol: 3 });
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* airIntoCage(c);
  yield* airUp(c);
  yield* until(c, () => c.has('earth-ready') && c.has('water-ready'), 0, FOREVER, 'both on the ledge');
  yield* airLaunch(c);
  yield* airBoard(c);
  yield* airToStop2(c);
  yield* airToStop3(c);
  yield* airHome(c);
};
/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthToPan(c);
  yield* earthToLedge(c);
  yield* earthBoard(c);
  yield* earthAlight(c);
};
/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterToPan(c);
  yield* waterToLedge(c);
  yield* waterBoard(c);
  yield* waterAlight(c);
  yield* waterHome(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'earth', 'air'], scripts: { water, earth, air } }],
  roles: {
    'water,earth,air': {
      air: 'Rides the rope to the launch and runs the bus: three warm-air stops, then home over the ice.',
      earth: 'Half the counterweight; steps aboard first, rides second, alights at the last stop on the scale.',
      water: 'Half the counterweight; steps aboard last, rides on top, alights first onto her freeze pad.',
    },
  },
};
