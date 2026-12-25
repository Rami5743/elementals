// Shortstop: solution scripts. `node kit.mjs check shortstop`.
export { go } from "../../kit.mjs";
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
export function* leapTo(c, x, hold = 30, max = 400, delay = 0) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    if (t > 4 && c.me.grounded === 1) return;
    const d = goal - c.cx;
    const dir = t < delay || Math.abs(d) < 4 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    const glide = c.me.element === 'air' && c.me.vy > 0 && Math.abs(d) > TILE;
    yield dir | (t < hold || glide ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} did not land near ${x}`);
}

// ---------------------------------------------------------------- Earth

/** Push the stone from the valley up the slope onto the crest, then get round behind it. */
export function* earthLoads(c) {
  yield* until(c, () => stone(c).x <= 6.2 * TILE, IN_LEFT, 1500, 'pushing the stone up onto the crest');
  yield* wait(c, 6);
  // hop back over the stone onto its uphill side
  for (let t = 0; t < 120; t++) {
    if (t > 6 && c.me.grounded === 1 && c.cx < stone(c).x) break;
    yield IN_LEFT | (t < 16 ? IN_JUMP : 0);
  }
  yield* go(c, 4.5, { noHop: true });
  c.flag('loaded');
}
/** Tip the stone over the crest: it rolls down the slope. */
export function* earthTips(c) {
  yield* until(c, () => stone(c).x > 8 * TILE, IN_RIGHT, 300, 'tipping the stone over the crest');
  yield* go(c, 6, { noHop: true });
}
/** Out of the tunnel, behind the stone Air left in the valley. */
export function* earthToTheStone(c) {
  yield* until(c, () => c.has('dropped'), 0, 3000, 'the stone in the valley');
  yield* until(c, () => c.player('air').x > 21 * TILE || c.has('airEast'), 0, 600, 'Air back east');
  yield* go(c, 20.4, { noHop: true });
}
/** While Air is away: up the little ramp for the gem over it, and back behind the stone. */
export function* earthGem(c) {
  yield* go(c, 3.6, { noHop: true, tol: 3 });
  for (let t = 0; t < 90; t++) { if (t > 4 && c.me.grounded === 1) break; yield (t < 14 ? IN_LEFT : 0) | (t < 20 ? IN_JUMP : 0); }
  if (!c.ent('gemEarth').s.gone) throw new Error('Earth missed his gem');
  yield* go(c, 4.5, { noHop: true });
}
export const earth = function* (c) {
  yield* earthLoads(c);
  yield* earthGem(c);
  yield* until(c, () => c.has('ready'), 0, 3000, 'Air on the slope');
  yield* earthTips(c);
  yield* until(c, () => c.ent('home').s.open >= 90, 0, 3000, 'his door');
  yield* go(c, 1, { tol: 4 });
};

// ---------------------------------------------------------------- Air

/** Ride the one-wide breeze up, centred in its column, until the feet are above `top`. */
export function* rise(c, top, max, what) {
  const mid = 21 * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    if (c.bottom < top) return;
    const d = mid - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} timed out waiting for ${what} (feet at row ${(c.bottom / TILE).toFixed(2)})`);
}
/** Over the lintel, up the breeze, onto the far ledge. */
export function* airUp(c) {
  if (c.cx < 19 * TILE) yield* leapTo(c, 19.6, 30, 400);                  // onto the lintel
  yield* rise(c, 6 * TILE, 400, 'rising in the breeze');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === LEDGE && c.cx > 24 * TILE + 6, IN_RIGHT, 300, 'landing on the far ledge');
}
/** Spin the turbine: the lift comes down. */
export function* airSpins(c) {
  yield* go(c, 36, { noHop: true, tol: 4 });
  yield* until(c, () => c.ent('turbine').s.on === 1, 0, 30, 'the turbine');
  c.flag('spun');
}
/** Back across to the slope: stand on it where the stone will stop against her. */
export function* airToTheSlope(c, x = 13) {
  yield* go(c, 24.5, { noHop: true });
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
  yield* go(c, 17.6, { noHop: true, tol: 3 });
  yield* leapTo(c, 19.6, 30, 400, 6);                       // onto the lintel
  if (c.bottom !== 18 * TILE) throw new Error(`Air is not on the lintel (bottom ${c.bottom})`);
  yield* until(c, () => liftLow(c), 0, 400, 'the lift down');
  yield* leapTo(c, 22.7, 30, 400);
  if (c.bottom !== LIFT_LOW) throw new Error(`Air is not on the lift (bottom ${c.bottom})`);
  yield* until(c, () => liftHigh(c), 0, 900, 'the lift up');
  yield* go(c, 30, { noHop: true, tol: 3 });
  for (let t = 0; t < 120; t++) { if (t > 4 && c.me.grounded === 1) break; yield t < 30 ? IN_JUMP : 0; }   // the gem, stone and all
  if (!c.ent('gemAir').s.gone) throw new Error('Air missed her gem');
  yield* until(c, () => c.bottom > LEDGE + 20, IN_DOWN, 60, 'dropping through the shelf');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the pocket');
  yield* until(c, () => c.ent('gate').s.open >= 60, 0, 300, 'her door');
  yield* go(c, 33, { tol: 4 });
};
/** Up the chimney into the stone: it lands on her head and the wind lets her fall. */
export function* airFetches(c) {
  yield* go(c, 23, { noHop: true, tol: 3 });
  yield* until(c, () => onAir(c), 0, 300, 'the stone on her head');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === FLOOR, 0, 300, 'falling back down the chimney');
}
/** West under the lintel: it scrapes the stone off into the valley. */
export function* airScrapes(c) {
  yield* go(c, 16, { noHop: true });
  if (onAir(c)) throw new Error('the lintel did not scrape the stone off');
  c.flag('dropped');
}
/** Back east over the lintel and the stone. */
export function* airBackEast(c) {
  yield* leapTo(c, 21);
  c.flag('airEast');
}
export const air = function* (c) {
  yield* airUp(c);
  yield* until(c, () => c.has('loaded'), 0, 2000, 'Earth on the crest');
  yield* airSpins(c);
  yield* airToTheSlope(c);
  yield* airHops(c);
  yield* airDelivers(c);
};

// ---------------------------------------------------------------- shortcuts that must fail

/** Earth tips the stone as soon as it is up, without waiting for the turbine. */
const earthTipsAtOnce = function* (c) {
  yield* earthLoads(c);
  yield* until(c, () => c.has('ready'), 0, 3000, 'Air on the slope');
  yield* earthTips(c);
  yield* until(c, () => c.ent('home').s.open >= 90, 0, 6000, 'his door');
  yield* go(c, 1, { tol: 4 });
};
/** Air takes the stone first and then tries to fly up to the turbine with it. */
const airCatchesFirst = function* (c) {
  yield* leapTo(c, 19.6, 30, 400);
  yield* until(c, () => c.has('loaded'), 0, 2000, 'Earth on the crest');
  yield* go(c, 13, { noHop: true, tol: 3 });
  c.flag('ready');
  yield* airHops(c);
  // up onto the lintel, then a full jump that comes down into the breeze column from above
  yield* go(c, 17.6, { noHop: true, tol: 3 });
  yield* leapTo(c, 19.6, 30, 400, 6);
  const mid = 21 * TILE + TILE / 2;
  let inWind = 0;
  for (let t = 0; t < 200; t++) {
    if (t > 4 && c.me.grounded === 1) break;
    if (inWind > 10 && !onAir(c)) break;                       // it came off (on the lintel top)
    if (Math.abs(mid - c.cx) < 8 && onAir(c)) inWind++;
    if (inWind > 20 && onAir(c) && c.me.vy < -0.5) break;      // she is rising with it: the wind has her
    const d = mid - c.cx;
    yield IN_JUMP | (Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);   // gliding: she hangs in the column
  }
  if (inWind < 10) throw new Error('she never hung in the breeze with the stone (script error)');
  if (!(onAir(c) && c.me.vy < -0.5)) throw new Error(`the breeze never lifted her with the stone on her head (she sank through ${inWind} ticks of it)`);
  yield* rise(c, 6 * TILE, 400, 'rising in the breeze');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === LEDGE && c.cx > 24 * TILE + 6, IN_RIGHT, 300, 'landing on the far ledge');
  yield* go(c, 30, { noHop: true, tol: 3 });
  yield* until(c, () => c.bottom > LEDGE + 20, IN_DOWN, 60, 'dropping through the shelf');
  yield* until(c, () => c.ent('gate').s.open >= 60, 0, 300, 'her door');
  yield* go(c, 33, { tol: 4 });
};
/** Earth climbs onto the lift from the lintel, rides up and holds the plate himself. */
const earthRidesUp = function* (c) {
  yield* go(c, 18, { noHop: true, tol: 3 });
  yield* leapTo(c, 19.6, 30, 400, 6);
  yield* until(c, () => liftLow(c), 0, 3000, 'the lift down');
  yield* leapTo(c, 22.5, 30, 400);
  yield* until(c, () => liftHigh(c) && c.bottom === LEDGE, 0, 3000, 'the lift up');
  yield* go(c, 29, { noHop: true, tol: 3 });
  c.flag('earthOnPlate');
  yield* until(c, () => c.player('air').inDoor === 1, 0, 1200, 'Air in her door');
  yield* wait(c, 30);
  yield* go(c, 24.5, { noHop: true });
  yield* leapTo(c, 14);                                       // back over to the slope
  yield* until(c, () => c.ent('home').s.open >= 90, 0, 600, 'his door, with nobody on the plate');
  yield* go(c, 1, { tol: 4 });
};
/** Air spins, waits on the far ledge for Earth on the plate, and goes home. */
const airWithoutTheStone = function* (c) {
  yield* airUp(c);
  yield* airSpins(c);
  yield* go(c, 33.5, { noHop: true });
  yield* until(c, () => c.has('earthOnPlate') && c.ent('gate').s.open >= 60, 0, 2400, 'Earth on the plate');
  yield* go(c, 31, { noHop: true, tol: 3 });
  yield* until(c, () => c.bottom > LEDGE + 20, IN_DOWN, 60, 'dropping into the pocket');
  yield* go(c, 33, { tol: 4 });
  yield* wait(c, 900);
};

export const solutions = {
  sets: [{
    elements: ['earth', 'air'],
    scripts: { earth, air },
    shortcuts: [
      { name: 'Air takes the stone first, then flies up to the turbine with it', scripts: { earth: earthTipsAtOnce, air: airCatchesFirst } },
      { name: 'Earth rides the lift up and holds the plate himself', scripts: { earth: earthRidesUp, air: airWithoutTheStone } },
    ],
  }],
  roles: {
    'earth,air': {
      earth: 'Pushes the stone up the slope, away from the lift, and tips it down to Air at the right moment.',
      air: 'Calls the lift with the turbine, stops the stone on the slope and hops it onto her head, and rides it up.',
    },
  },
};
