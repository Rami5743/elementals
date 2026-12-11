// Hard Hat: the solution as each player's steps (see docs/SOLUTIONS.md). The same steps record
// the replay `check` tests and play as computer partners; recovery.mjs hands over to them after
// each mistake it plays.
import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, companionScript, drop, go, jump, until, wait } from '../../kit.mjs';

const T = TILE;
const P = (c, el) => c.player(el);
export const lit = (c) => c.ent('torch').s.on === 1;
export const liftY = (c) => c.ent('lift').s.y;
export const liftUp = (c) => liftY(c) <= 9 * T + 1;
/** The lift has come down and is resting on a caller (its top at 532 px). */
export const liftDown = (c) => liftY(c) >= 16 * T + 18;
export const scaleOn = (c) => c.ent('scale').s.on === 1;
export const stone = (c) => c.ent('stone').s;
/** Feet on the ground somewhere in the column of tile x. */
export const cx = (p) => p.x + (p.element === 'earth' ? 13 : 11);
const at = (p, x0, x1) => cx(p) >= x0 * T && cx(p) < (x1 + 1) * T;
export const inTopHall = (p) => p.y + 30 <= 9 * T + 1;
export const inWestNiche = (p) => p.y + 30 <= 15 * T + 1 && p.y > 11 * T && at(p, 18, 19);
export const inEastNiche = (p) => p.y + 30 <= 15 * T + 1 && p.y > 11 * T && at(p, 21, 25);
export const onLift = (p, c) => Math.abs(p.y + 30 - liftY(c)) < 3 && Math.abs(cx(p) - 20.5 * T) < 5;
export const inPocket = (p) => p.y > 19 * T;
/** At the foot of the shaft, on the grating or on the stone. */
export const atFoot = (p) => p.y + 30 <= 19 * T + 1 && p.y + 30 > 16 * T + 20 && at(p, 19, 20);
/** The stone is on somebody's head (lifted off the grating). */
export const stoneWorn = (c) => stone(c).y < 18 * T - 8;

export const gemTaken = (c, id) => c.ent(id).s.gone === 1;
/** A hop sideways: `hold` ticks of jump while walking. */
export function* hop(c, dir, hold = 12, n = 40) {
  for (let t = 0; t < 12; t++) yield dir > 0 ? IN_RIGHT : IN_LEFT; // lean on whatever is in the way first
  for (let t = 0; t < n; t++) yield (dir > 0 ? IN_RIGHT : IN_LEFT) | (t < hold ? IN_JUMP : 0);
}
/** Down the stairwell's ledges to the cellar floor. */
export function* downStairs(c) {
  yield* go(c, 9.5, { noHop: true });
  while (c.bottom < 21 * T) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1, 0, 200, 'the next ledge');
  }
}
/** From the top hall down to the foot of the shaft: the stairwell, the tunnel, up through the grating. */
export function* toFoot(c) {
  if (inTopHall(c.me)) yield* downStairs(c);
  if (inPocket(c.me)) {
    yield* go(c, 19, { noHop: true });
    yield* jump(c, 0, { hold: 14 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'the grating');
  }
}
/** From the foot of the shaft down through the grating into the tunnel. */
export function* intoTunnel(c) {
  if (!atFoot(c.me)) return;
  yield* go(c, 19, { noHop: true });
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the tunnel floor');
}
/** Up the stairwell, one ledge per jump, to the top hall. */
export function* upStairs(c) {
  yield* go(c, 9.5, { noHop: true });
  while (c.bottom > 9 * T) {
    const b = c.bottom;
    yield* jump(c, 0, { hold: 14 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'a ledge');
    if (c.bottom >= b) throw new Error(`${c.me.element} stuck in the stairwell at ${c.bottom}`);
  }
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Riding the lift down to the torch',
    done: (c) => lit(c),
    *run(c) {
      if (inTopHall(c.me)) {
        yield* go(c, 20, { noHop: true }); // onto the lift
        yield* until(c, () => liftDown(c) && c.me.grounded === 1, 0, FOREVER, 'Earth to call the lift');
      }
      yield* jump(c, -1, { steerUntil: 18.5 }); // up off the lift into the west niche
      yield* go(c, 18.3, { noHop: true }); // the torch
    },
  },
  {
    say: 'Dropping to the pocket under the stone',
    done: (c) => inPocket(c.me) || stoneWorn(c) || scaleOn(c),
    *run(c) {
      if (inWestNiche(c.me)) {
        // wait for the lift to go back up past the niche, then step out into the empty shaft
        yield* until(c, () => liftUp(c), 0, FOREVER, 'the lift to go back up');
        yield* until(c, () => c.me.grounded === 1 && c.bottom > 18 * T, IN_RIGHT, 300, 'the fall down the shaft');
      }
      if (inTopHall(c.me)) {
        // back up top: out of Earth's way, until Earth has climbed the stairs and gone past
        yield* go(c, 14, { noHop: true });
        yield* until(c, () => inTopHall(P(c, 'earth')) && P(c, 'earth').x > 16 * T, 0, FOREVER, 'Earth to come up the stairs');
        yield* downStairs(c);
      } else yield* intoTunnel(c); // off the stone onto the grating beside it, and down through it
    },
  },
  {
    say: 'Wearing the stone, so the lift comes down for Earth',
    done: (c) => scaleOn(c),
    *run(c) {
      if (!stoneWorn(c)) {
        if (!inPocket(c.me)) yield* intoTunnel(c);
        if (!gemTaken(c, 'gem_fire')) yield* go(c, 22, { noHop: true }); // his gem, at the far end of the pocket
        const sx = Math.floor((stone(c).x + 16) / T);
        yield* go(c, sx, { noHop: true }); // under the stone
        yield* until(c, () => onLift(P(c, 'earth'), c) && liftUp(c), 0, FOREVER, 'Earth to board the lift');
        yield* jump(c, 0, { hold: 12 }); // up through the grating: the stone lands on his head
        yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing under the stone');
      }
      if (c.tx < 19.9) yield* go(c, 20, { noHop: true }); // the stone over the shaft: weight on shoulders
      yield* until(c, () => scaleOn(c), 0, FOREVER, 'Earth to reach the scale');
    },
  },
  {
    say: 'Going home through the gate',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      if (!inTopHall(c.me)) {
        yield* intoTunnel(c); // west under the low roof, which takes the stone off, and down the grating
        yield* upStairs(c);
      }
      yield* go(c, 34, { noHop: true });
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Standing on the stone to call the lift for Fire',
    done: (c) => lit(c),
    *run(c) {
      yield* toFoot(c);
      yield* go(c, 19, { noHop: true });
      yield* hop(c, 1); // up onto the stone: weight on shoulders
      yield* until(c, () => lit(c), 0, FOREVER, 'Fire to light the torch');
    },
  },
  {
    say: 'Back up to board the lift',
    done: (c) => (onLift(c.me, c) && inTopHall(c.me)) || inEastNiche(c.me) || (onLift(c.me, c) && liftDown(c)),
    *run(c) {
      if (onLift(c.me, c)) { // riding: stay aboard until the lift stops at one end
        yield* until(c, () => liftUp(c) || liftDown(c), 0, FOREVER, 'the lift to stop');
        return;
      }
      if (!inTopHall(c.me)) {
        yield* intoTunnel(c); // off the stone and down the grating: the lift goes back up
        yield* upStairs(c);
      }
      yield* go(c, 20); // hops over Fire if he is waiting up here
    },
  },
  {
    say: 'Riding down to the scale',
    done: (c) => inEastNiche(c.me) && gemTaken(c, 'gem_earth'),
    *run(c) {
      yield* until(c, () => liftDown(c) && c.me.grounded === 1, 0, FOREVER, 'Fire to call the lift');
      if (!inEastNiche(c.me)) yield* jump(c, 1, { steerUntil: 22.5 });
      if (!gemTaken(c, 'gem_earth')) { yield* go(c, 24, { noHop: true }); yield* jump(c, 0, { hold: 10 }); } // his gem, a hop past the scale
    },
  },
  {
    say: 'Holding the gate for Fire, then home',
    done: (c) => c.me.inDoor === 1 && P(c, 'fire').inDoor === 1,
    *run(c) {
      yield* go(c, 23, { noHop: true }); // on the scale: the gate opens
      yield* until(c, () => P(c, 'fire').inDoor === 1, 0, FOREVER, 'Fire to get home');
      yield* go(c, 25, { noHop: true });
    },
  },
];


// ---- Shortcuts that must fail -------------------------------------------------------------

/** Play the first `n` of an element's steps, then return. */
function* steps(c, list, n) {
  const g = companionScript(list.slice(0, n))(c);
  for (let r = g.next(); !r.done; r = g.next()) yield r.value;
}
/** Jump again and again, steering `dir`, until `ok` holds or the tries run out. */
function* keepJumping(c, dir, ok, tries = 12) {
  for (let i = 0; i < tries && !ok(c); i++) {
    yield* wait(c, 4);
    for (let t = 0; t < 60; t++) {
      if (t > 3 && c.me.grounded === 1) break;
      yield (t < 20 ? IN_JUMP : 0) | (t > 6 ? (dir > 0 ? IN_RIGHT : IN_LEFT) : 0);
    }
    yield* until(c, () => c.me.grounded === 1, dir > 0 ? IN_RIGHT : IN_LEFT, 120, 'landing');
  }
}
/** Earth, after the torch: on to the scale if he is in the niche, wait for Fire, go home. */
function* earthFinish(c) {
  yield* go(c, 24, { noHop: true });
  yield* jump(c, 0, { hold: 10 });
  yield* go(c, 23, { noHop: true });
  yield* until(c, () => P(c, 'fire').inDoor === 1, 0, 3000, 'Fire to get home');
  yield* go(c, 25, { noHop: true });
}
/** Fire, from wherever he is: down the shaft or the tunnel, up the stairs, through the gate. */
function* fireFinish(c) {
  yield* until(c, () => scaleOn(c), 0, 3000, 'the scale (Earth never got there)');
  if (inWestNiche(c.me)) yield* until(c, () => c.me.grounded === 1 && c.bottom > 18 * T, IN_RIGHT, 300, 'the shaft');
  if (!inTopHall(c.me)) { yield* intoTunnel(c); yield* upStairs(c); }
  yield* go(c, 34, { noHop: true });
}

/** Fire on the stone (light, so nothing calls the lift) jumps for the torch niche himself. */
const fireJumpsFromTheStone = {
  fire: function* (c) {
    yield* toFoot(c);
    yield* go(c, 19, { noHop: true });
    yield* hop(c, 1);
    yield* keepJumping(c, -1, (c) => inWestNiche(c.me));
    if (!inWestNiche(c.me)) throw new Error('fire could not reach the west niche from the stone');
    yield* go(c, 18.3, { noHop: true });
    yield* fireFinish(c);
  },
  earth: function* (c) {
    yield* until(c, () => lit(c), 0, 3000, 'the torch');
    yield* steps(c, earth, 3);
    yield* earthFinish(c);
  },
};
/** Earth calls for Fire, then, the torch lit, jumps from the stone for the scale instead of riding. */
const earthJumpsFromTheStone = {
  fire: function* (c) { yield* steps(c, fire, 1); yield* fireFinish(c); },
  earth: function* (c) {
    yield* steps(c, earth, 1);
    yield* keepJumping(c, 1, (c) => inEastNiche(c.me));
    if (!inEastNiche(c.me)) throw new Error('earth could not reach the east niche from the stone');
    yield* earthFinish(c);
  },
};
/** Fire wears the stone; Earth climbs onto it from beside it (a tower) and jumps for the scale. */
const earthClimbsTheHat = {
  fire: function* (c) {
    yield* steps(c, fire, 2);
    yield* go(c, 20, { noHop: true });
    yield* jump(c, 0, { hold: 12 });
    yield* fireFinish(c);
  },
  earth: function* (c) {
    yield* steps(c, earth, 1);
    yield* intoTunnel(c);
    yield* go(c, 15, { noHop: true }); // out of Fire's way to the pocket
    yield* until(c, () => stoneWorn(c), 0, 3000, 'Fire to put the stone on');
    yield* toFoot(c);
    for (let i = 0; i < 12 && !inEastNiche(c.me); i++) {
      yield* hop(c, 1, 20, 50); // onto the stone on Fire's head...
      yield* keepJumping(c, 1, (c) => inEastNiche(c.me), 1); // ...and up into the niche
      if (c.tx > 19.6) yield* go(c, 19, { noHop: true });
    }
    if (!inEastNiche(c.me)) throw new Error('earth could not climb onto the stone on Fire\'s head');
    yield* earthFinish(c);
  },
};
/** Earth boards first, and Fire stands on the stone to call the lift (he is too light). */
const fireStandsOnTheStone = {
  fire: function* (c) {
    yield* toFoot(c);
    yield* go(c, 19, { noHop: true });
    yield* hop(c, 1);
    yield* wait(c, 900);
    yield* fireFinish(c);
  },
  earth: function* (c) {
    yield* go(c, 20, { noHop: true });
    yield* until(c, () => liftDown(c), 0, 1500, 'the lift to come down for him');
    yield* earthFinish(c);
  },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      companions: { fire, earth },
      shortcuts: [
        { name: 'Fire jumps from the stone into the torch niche (no ride)', scripts: fireJumpsFromTheStone },
        { name: 'Earth jumps from the stone into the scale niche (no ride)', scripts: earthJumpsFromTheStone },
        { name: "Earth climbs onto the stone on Fire's head and jumps (a tower, no ride)", scripts: earthClimbsTheHat },
        { name: 'Fire stands on the stone so Earth can ride first', scripts: fireStandsOnTheStone },
      ],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Rides down to light the torch, then wears the stone so the lift comes down for Earth.',
      earth: 'Stands on the stone to call the lift for Fire, then rides it down to the scale.',
    },
  },
};
