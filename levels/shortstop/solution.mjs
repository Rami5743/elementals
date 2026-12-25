// Shortstop: solution scripts. `node kit.mjs check shortstop`.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';

export const CREST = 11 * TILE;     // feet on the crest
export const LEDGE = 8 * TILE;      // feet on the far ledge
export const FLOOR = 20 * TILE;     // feet on the valley floor
export const LIFT_LOW = 17 * TILE;  // the lift's bottom stop

export const stone = (c) => c.ent('stone').s;
export const lift = (c) => c.ent('lift').s;
/** The stone rides on Air's head. */
export const onAir = (c) => { const a = c.player('air'), s = stone(c); return Math.abs(s.y + 30 - a.y) < 3 && Math.abs((s.x + 15) - (a.x + 10)) < 30; };
export const liftLow = (c) => c.ent('lift').s.y >= LIFT_LOW - 1;
export const liftHigh = (c) => c.ent('lift').s.y <= LEDGE + 1;

/** Walk to tile x, hopping when something stops the walk. */
export function* bound(c, x, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0, lastX = c.me.x, still = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    still = Math.abs(c.me.x - lastX) < 0.5 ? still + 1 : 0;
    lastX = c.me.x;
    if (c.me.grounded === 1 && still > 2 && h <= 0) h = 14;
    const dir = Math.abs(d) < 6 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    yield dir | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Jump (and glide, for Air) toward tile x, steering, until landing. */
export function* leapTo(c, x, hold = 30, max = 400) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    if (t > 4 && c.me.grounded === 1) return;
    const d = goal - c.cx;
    const dir = Math.abs(d) < 4 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    const glide = c.me.element === 'air' && c.me.vy > 0 && Math.abs(d) > TILE;
    yield dir | (t < hold || glide ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} did not land near ${x}`);
}

// ---------------------------------------------------------------- Earth

/** Push the stone from the valley up the slope onto the crest, then get round behind it. */
export function* earthLoads(c) {
  yield* until(c, () => stone(c).x <= 4.6 * TILE, IN_LEFT, 1500, 'pushing the stone up onto the crest');
  yield* wait(c, 6);
  // hop back over the stone onto its uphill side
  for (let t = 0; t < 120; t++) {
    if (t > 6 && c.me.grounded === 1 && c.cx < stone(c).x) break;
    yield IN_LEFT | (t < 16 ? IN_JUMP : 0);
  }
  yield* go(c, 3.4, { noHop: true });
  c.flag('loaded');
}
/** Tip the stone over the crest: it rolls down the slope. */
export function* earthTips(c) {
  yield* until(c, () => stone(c).x > 8 * TILE, IN_RIGHT, 300, 'tipping the stone over the crest');
  yield* go(c, 6, { noHop: true });
}
export const earth = function* (c) {
  yield* earthLoads(c);
  yield* until(c, () => c.has('ready'), 0, 3000, 'Air on the slope');
  yield* earthTips(c);
  yield* until(c, () => c.ent('gate').s.open >= 90, 0, 3000, 'the gate');
  yield* go(c, 1, { tol: 4 });
};

// ---------------------------------------------------------------- Air

/** Through the tunnel, up the breeze, onto the far ledge. */
export function* airUp(c) {
  yield* go(c, 37.5, { noHop: true });
  yield* until(c, () => c.bottom < 6 * TILE, 0, 400, 'rising in the breeze');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === LEDGE, IN_LEFT, 300, 'landing on the far ledge');
}
/** Spin the turbine: the lift comes down. */
export function* airSpins(c) {
  yield* go(c, 34, { noHop: true, tol: 4 });
  yield* until(c, () => c.ent('turbine').s.on === 1, 0, 30, 'the turbine');
  c.flag('spun');
}
/** Back across to the slope: stand on it where the stone will stop against her. */
export function* airToTheSlope(c, x = 13) {
  yield* go(c, 23, { noHop: true });
  yield* leapTo(c, x);
  yield* go(c, x, { noHop: true, tol: 3 });
  c.flag('ready');
}
/** Wait for the stone, then jump: it comes away on her head. */
export function* airHops(c) {
  let last = stone(c).x, still = 0;
  yield* until(c, () => { const x = stone(c).x; still = Math.abs(x - last) < 0.01 && x > 8 * TILE ? still + 1 : 0; last = x; return still >= 3; }, 0, 400, 'the stone stopping against her');
  for (let t = 0; t < 120; t++) { if (t > 4 && c.me.grounded === 1) break; yield t < 20 ? IN_JUMP : 0; }
  if (!onAir(c)) throw new Error('the stone did not come away on her head');
}
/** Onto the lift at its bottom stop, ride it up, unload onto the plate, home. */
export function* airDelivers(c) {
  yield* go(c, 18.5, { noHop: true });
  yield* until(c, () => liftLow(c), 0, 400, 'the lift down');
  yield* leapTo(c, 21, 20);
  if (c.bottom !== LIFT_LOW) throw new Error(`Air is not on the lift (bottom ${c.bottom})`);
  yield* until(c, () => liftHigh(c), 0, 900, 'the lift up');
  yield* go(c, 28, { noHop: true, tol: 3 });
  yield* until(c, () => c.bottom > LEDGE + 20, IN_DOWN, 60, 'dropping through the shelf');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the pocket');
  yield* go(c, 31, { tol: 4 });
};
export const air = function* (c) {
  yield* airUp(c);
  yield* until(c, () => c.has('loaded'), 0, 2000, 'Earth on the crest');
  yield* airSpins(c);
  yield* airToTheSlope(c);
  yield* airHops(c);
  yield* airDelivers(c);
};

export const solutions = {
  sets: [{
    elements: ['earth', 'air'],
    scripts: { earth, air },
    shortcuts: [],
  }],
  roles: {
    'earth,air': {
      earth: 'Pushes the stone up the slope, away from the lift, and tips it down to Air at the right moment.',
      air: 'Calls the lift with the turbine, stops the stone on the slope and hops it onto her head, and rides it up.',
    },
  },
};
