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
const HALF = { air: 10, water: 11, earth: 13 };
export const onHead = (c, who, below) => {            // `who` stands on `below`'s head
  const b = c.player(below), p = c.player(who);
  return p.grounded === 1 && Math.abs(p.y + 30 - b.y) < 3 && Math.abs(p.x + HALF[who] - (b.x + HALF[below])) < 24;
};
export const onAir = (c, who) => onHead(c, who, 'air');
export const onEarth = (c, who) => onHead(c, who, 'earth');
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
    const goal = p.x + HALF[partner];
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
  const isOn = () => onHead(c, c.me.element, below);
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
export function* airBoard(c, first = 'earth', second = 'water') {   // keep station at the first stop
  yield* glideTo(c, STOP1 - 0.15);
  yield* hang(c, STOP1, () => onAir(c, first) && onHead(c, second, first), 900, 'both aboard');
}
// the tower comes up at the second stop with `top` on top; wait until `top` has stepped off
export function* airToStop2(c, top = 'water', below = 'earth', flag = 'at-stop2') {
  yield* glideTo(c, 17.5);
  yield* hang(c, 17.5, () => airFeet(c) > 13.0, 200, 'low enough to pass under the nook');
  yield* glideTo(c, STOP2 - 0.1);
  yield* hang(c, STOP2, () => settledAt(c, top, STOP_ROW), 200, 'the tower up at the second stop');
  c.flag(flag);
  yield* hang(c, STOP2, () => !onHead(c, top, below) && c.player(top).grounded === 1, 300, `${top} off`);
  yield* hang(c, STOP2, () => settledAt(c, below, STOP_ROW), 120, 'the tower settled again');
}
export function* airToStop3(c, top = 'earth', gem = true, flag = 'at-stop3') {
  yield* glideTo(c, 24.6);                                // over the second stop's wall
  yield* hang(c, 24.6, () => airFeet(c) > (gem ? 15.9 : 12.0), 300, gem ? 'down to the gem in the second pit' : 'low enough');
  yield* glideTo(c, STOP3 - 0.1);
  yield* hang(c, STOP3, () => settledAt(c, top, STOP_ROW), 200, 'the tower up at the third stop');
  c.flag(flag);
  yield* hang(c, STOP3, () => !onAir(c, top) && c.player(top).grounded === 1, 300, `${top} off`);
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
// step off the ledge onto `below`, once `below` has come up level with the ledge at the first stop
export function* board(c, below) {
  const ready = below === 'air'
    ? () => Math.abs(airX(c) - STOP1) < 0.25 && airFeet(c) > LEDGE + 0.9
    : () => onAir(c, below) && Math.abs(airX(c) - STOP1) < 0.25 && c.player(below).grounded === 1;
  yield* until(c, ready, 0, FOREVER, `${below} at the stop`);
  const head = (c.player(below).y) / TILE;               // the top of the head to step onto, in rows
  if (head < LEDGE - 0.15) {                             // it stands above the ledge: hop up onto it
    yield* go(c, LEDGE_TIP, { tol: 4 });
    for (let t = 0; t < 10; t++) yield IN_JUMP | IN_RIGHT;
    yield* fallOnto(c, below);
  } else {
    yield* stepAcross(c, LEDGE_TIP, () => onHead(c, c.me.element, below));
    if (c.me.grounded === 0) yield* fallOnto(c, below);
  }
  if (!onHead(c, c.me.element, below)) throw new Error(`${c.me.element} missed ${below}`);
}
// at the stop flagged `flag`, (jump for the gem off the tower,) step left into the nook, go to tile x
export function* alight(c, flag, below, nookTile, x, gem = true) {
  yield* until(c, () => c.has(flag), 0, FOREVER, flag);
  if (gem) yield* jumpForGem(c, below);
  yield* until(c, () => c.tx <= nookTile + 0.6 && c.me.grounded === 1 && !onHead(c, c.me.element, below), IN_LEFT, 120, 'into the nook');
  yield* go(c, x, { tol: 3 });
}
export function* earthBoard(c) { yield* board(c, 'air'); }
export function* earthAlight(c, flag = 'at-stop3') { yield* alight(c, flag, 'air', NOOK_E, 27); }   // onto the scale, in his door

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
export function* waterBoard(c) { yield* board(c, 'earth'); }
export function* waterAlight(c, flag = 'at-stop2') { yield* alight(c, flag, 'earth', NOOK_W, 20); }  // onto her pad
export function* waterHome(c) {                          // her door is her pad: she stays on it
  yield* go(c, NOOK_W, { tol: 3 });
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

// ---- shortcuts that must fail --------------------------------------------------------------------
// The plan nearly everyone tries first: the heavy one at the bottom of the tower. Water steps onto
// Air, Earth onto Water. Then Earth is on top at Water's stop and Water on top at Earth's: each can
// only get off into the other's nook, the lake stays water, the gate stays shut.
const wrongOrder = {
  air: function* (c) {
    yield* airIntoCage(c);
    yield* airUp(c);
    yield* until(c, () => c.has('earth-ready') && c.has('water-ready'), 0, FOREVER, 'both on the ledge');
    yield* airLaunch(c);
    yield* airBoard(c, 'water', 'earth');
    yield* airToStop2(c, 'earth', 'water');
    yield* airToStop3(c, 'water', false);
    yield* airHome(c);                                     // waits for ice and the gate, forever
  },
  earth: function* (c) {
    yield* earthToPan(c);
    yield* until(c, () => d(c) <= 0 && c.player('air').x > 1.6 * TILE, 0, 900, 'Air off the cage');
    yield* upToLedge(c, 8);                                // stands back, letting Water go first
    c.flag('earth-ready');
    yield* board(c, 'water');
    yield* alight(c, 'at-stop2', 'water', NOOK_W, 20, false);
  },
  water: function* (c) {
    yield* waterToPan(c);
    yield* until(c, () => d(c) <= 0 && c.player('earth').x > 6.6 * TILE, 0, 900, 'Earth up the ladder');
    yield* upToLedge(c, 10);
    c.flag('water-ready');
    yield* board(c, 'air');
    yield* alight(c, 'at-stop3', 'air', NOOK_E, 27, false);
  },
};
// Earth alone on the pan: (2 / 2) against the cage's half and Air's half only ties the rope.
const earthAloneOnThePan = {
  air: function* (c) { yield* airIntoCage(c); yield* airUp(c); },
  earth: function* (c) { yield* earthToPan(c); yield* wait(c, 900); },
  water: function* (c) { yield* wait(c, 900); },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'earth', 'air'],
    scripts: { water, earth, air },
    shortcuts: [
      { name: 'the heavy one at the bottom: Water steps onto Air first, Earth onto Water', scripts: wrongOrder, maxTicks: 4000 },
      { name: 'Earth alone on the pan lifts Air', scripts: earthAloneOnThePan, maxTicks: 1500 },
    ],
  }],
  roles: {
    'water,earth,air': {
      air: 'Rides the rope to the launch and runs the bus: three warm-air stops, then home over the ice.',
      earth: 'Half the counterweight; steps aboard first, rides second, alights at the last stop on the scale.',
      water: 'Half the counterweight; steps aboard last, rides on top, alights first onto her freeze pad.',
    },
  },
};
