// Leapfrog Ford: each pair crosses its striped ford by swapping carrier and rider at every seam,
// once out and once back.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, interact, wait } from '../../kit.mjs';

const UP_FLOOR = 5 * TILE; // feet of somebody standing on the upper ford
const LOW_FLOOR = 17 * TILE; // feet of somebody standing on the lower ford
const W = { fire: 22, water: 22, earth: 26, air: 20 };
const H = { fire: 30, water: 30, earth: 30, air: 28 };
const pcx = (c, e) => c.player(e).x + W[e] / 2;
const at = (c, e, x) => Math.abs(pcx(c, e) - (x * TILE + TILE / 2)) < 5 && c.player(e).vx === 0 && c.player(e).grounded === 1;

/** Jump onto the head of the partner standing at tile x (steer only once above its head). */
function* mount(c, x, floor, hold = 30) {
  const goal = x * TILE + TILE / 2;
  let left = false;
  for (let t = 0; t < 300; t++) {
    const d = goal - c.cx;
    const steer = Math.abs(d) < 3 || c.bottom > floor - 31 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    const bits = steer | (t < hold ? IN_JUMP : 0);
    if (!left) {
      if (c.me.grounded === 0) left = true;
      yield bits;
      continue;
    }
    if (c.me.grounded === 1 && c.bottom < floor - 20) return;
    if (c.me.grounded === 1 && c.bottom >= floor - 1) throw new Error(`${c.me.element} missed the head at ${x} (at ${c.tx.toFixed(2)})`);
    yield bits;
  }
  throw new Error(`${c.me.element} could not mount at ${x}`);
}

/** Step off the carrier's head in direction dir and walk to tile x on the floor. */
function* dismount(c, x, floor, dir) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= floor - 1, dir > 0 ? IN_RIGHT : IN_LEFT, 200, `${c.me.element} to step down`);
  yield* go(c, x, { noHop: true });
}

/** Stand still (as a carrier) until the partner is on my head. */
function* carry(c, partner) {
  yield* until(c, () => {
    const p = c.player(partner);
    return p.grounded === 1 && p.y + H[partner] <= c.me.y + 1 && Math.abs(pcx(c, partner) - c.cx) < 14;
  }, 0, 400, `${partner} on ${c.me.element}'s head`);
}

/**
 * Cross a striped ford as one of a pair. `stripes` lists [owner, firstTile, lastTile] in the order
 * they are crossed; `bank` is the tile the first carrier waits on, `dir` +1 right / -1 left.
 * The last carrier walks on to `end` with the rider still on its head.
 */
function* cross(c, tag, partner, stripes, dir, bank, end, floor) {
  const me = c.me.element;
  for (let i = 0; i < stripes.length; i++) {
    const [owner, first, last] = stripes[i];
    if (owner === me) {
      if (i === 0) {
        yield* go(c, bank, { noHop: true });
        c.flag(`${tag}s`);
      } else {
        yield* until(c, () => c.has(`${tag}e${i - 1}`), 0, 900, `${tag}: ${partner} at seam ${i}`);
        yield* dismount(c, first, floor, dir);
        c.flag(`${tag}d${i}`);
      }
      yield* carry(c, partner);
      yield* go(c, i === stripes.length - 1 ? end : last, { noHop: true });
      c.flag(`${tag}e${i}`);
    } else {
      if (i === 0) {
        yield* go(c, bank - dir, { noHop: true });
        yield* until(c, () => c.has(`${tag}s`) && at(c, partner, bank), 0, 900, `${tag}: ${partner} at the bank`);
        yield* mount(c, bank, floor);
      } else {
        yield* until(c, () => c.has(`${tag}d${i}`), 0, 900, `${tag}: ${partner} down at seam ${i}`);
        yield* mount(c, first, floor);
      }
      yield* until(c, () => c.has(`${tag}e${i}`), 0, 900, `${tag}: ${partner} across stripe ${i}`);
    }
  }
}

// Upper ford x6..30: lava 6-10, water 11-15, lava 16-20, water 21-25, lava 26-30.
const UP_OUT = [['fire', 6, 10], ['water', 11, 15], ['fire', 16, 20], ['water', 21, 25], ['fire', 26, 30]];
const UP_BACK = [['fire', 30, 26], ['water', 25, 21], ['fire', 20, 16], ['water', 15, 11], ['fire', 10, 6]];
// Lower ford x9..33: mud 9-13, mist 14-18, mud 19-23, mist 24-28, mud 29-33.
const LOW_OUT = [['earth', 9, 13], ['air', 14, 18], ['earth', 19, 23], ['air', 24, 28], ['earth', 29, 33]];
const LOW_BACK = [['earth', 33, 29], ['air', 28, 24], ['earth', 23, 19], ['air', 18, 14], ['earth', 13, 9]];

const fire = function* (c) {
  yield* cross(c, 'uo', 'water', UP_OUT, 1, 5, 31, UP_FLOOR);
  yield* until(c, () => c.has('w-pit'), 0, 300, 'Water off into the pit');
  yield* go(c, 35, { noHop: true }); // drop into the pit
  yield* go(c, 36, { noHop: true });
  yield* interact(c); // the lever opens the lower ford for good
  c.flag('lever');
  yield* go(c, 32, { noHop: true }); // onto the lift, left half
  yield* until(c, () => c.ent('lift').s.d >= 5 * TILE - 1, 0, 6000, 'the lift at the top');
  yield* cross(c, 'ub', 'water', UP_BACK, -1, 31, 1, UP_FLOOR);
  c.flag('fire-home');
};

const water = function* (c) {
  yield* cross(c, 'uo', 'fire', UP_OUT, 1, 5, 31, UP_FLOOR);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 10 * TILE - 1, IN_RIGHT, 300, 'Water down in the pit');
  yield* go(c, 38, { noHop: true });
  c.flag('w-pit');
  yield* until(c, () => c.has('lever') && at(c, 'fire', 32), 0, 900, 'Fire on the lift');
  yield* go(c, 33, { noHop: true });
  c.flag('on-lift');
  yield* until(c, () => c.ent('lift').s.d >= 5 * TILE - 1, 0, 6000, 'the lift at the top');
  yield* cross(c, 'ub', 'fire', UP_BACK, -1, 31, 1, UP_FLOOR);
  yield* dismount(c, 2, UP_FLOOR, 1);
  c.flag('water-home');
};

const earth = function* (c) {
  yield* go(c, 7, { noHop: true });
  yield* until(c, () => c.ent('lowgate').s.open >= 4 * TILE, 0, 6000, 'the lower gate');
  yield* cross(c, 'lo', 'air', LOW_OUT, 1, 7, 34, LOW_FLOOR);
  yield* until(c, () => c.has('a-far'), 0, 300, 'Air off onto the far bank');
  yield* go(c, 36, { noHop: true }); // the heavy plate brings the lift up
  yield* until(c, () => c.has('on-lift') && c.has('ubs') && c.player('water').y + 30 < UP_FLOOR - 20, 0, 6000, 'Fire and Water off the lift');
  yield* cross(c, 'lb', 'air', LOW_BACK, -1, 34, 1, LOW_FLOOR);
};

const air = function* (c) {
  yield* until(c, () => c.ent('lowgate').s.open >= 4 * TILE, 0, 6000, 'the lower gate');
  yield* cross(c, 'lo', 'earth', LOW_OUT, 1, 7, 34, LOW_FLOOR);
  yield* dismount(c, 38, LOW_FLOOR, 1);
  c.flag('a-far');
  yield* until(c, () => c.has('lbs'), 0, 6000, 'Earth back at the bank');
  yield* cross(c, 'lb', 'earth', LOW_BACK, -1, 34, 1, LOW_FLOOR);
  yield* dismount(c, 2, LOW_FLOOR, 1);
};

// ---- Shortcuts that must fail ----

/** Air waits for the gate and hops the first mud stripe on its own, then flies on home. */
const airHopsTheMud = function* (c) {
  yield* until(c, () => c.ent('lowgate').s.open >= 4 * TILE && c.player('earth').x < 2.5 * TILE, 0, 6000, 'the lower gate and Earth out of the way');
  yield* until(c, () => c.tx >= 8.4, IN_RIGHT, 300, 'air to the lip');
  for (let t = 0; t < 200 && !(t > 3 && c.me.grounded === 1); t++) yield IN_RIGHT | (t < 30 ? IN_JUMP : 0);
  yield* until(c, () => c.tx >= 35, IN_RIGHT | IN_JUMP, 900, 'air to cross the ford alone');
};
/** Earth stays at home and leaves Air to it. */
const earthWaits = function* (c) {
  yield* go(c, 1);
};
/** Water takes a running jump at the first lava stripe on her own. */
const waterJumpsTheLava = function* (c) {
  yield* until(c, () => c.player('fire').x < 2.5 * TILE, 0, 600, 'Fire out of the way');
  yield* until(c, () => c.tx >= 5.3, IN_RIGHT, 300, 'water to the lip');
  for (let t = 0; t < 200 && !(t > 3 && c.me.grounded === 1); t++) yield IN_RIGHT | (t < 30 ? IN_JUMP : 0);
  yield* until(c, () => c.tx >= 31, IN_RIGHT, 900, 'water to cross the ford alone');
};
const fireWaits = function* (c) {
  yield* go(c, 1);
};
/** Fire and Water skip the lift: Water climbs on Fire's head at the foot of the pit wall and jumps for the rim. */
const fireStackInPit = function* (c) {
  yield* cross(c, 'uo', 'water', UP_OUT, 1, 5, 31, UP_FLOOR);
  yield* until(c, () => c.has('w-pit'), 0, 300, 'Water off into the pit');
  yield* go(c, 35, { noHop: true });
  yield* go(c, 36, { noHop: true });
  yield* interact(c);
  yield* go(c, 32, { noHop: true });
  c.flag('stack-base');
  yield* until(c, () => c.has('climbed'), 0, 600, 'Water up on the rim');
};
const waterStackInPit = function* (c) {
  yield* cross(c, 'uo', 'fire', UP_OUT, 1, 5, 31, UP_FLOOR);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 10 * TILE - 1, IN_RIGHT, 300, 'Water down in the pit');
  yield* go(c, 38, { noHop: true });
  c.flag('w-pit');
  yield* until(c, () => c.has('stack-base') && at(c, 'fire', 32), 0, 900, 'Fire at the wall');
  yield* go(c, 33, { noHop: true });
  yield* mount(c, 32, 10 * TILE);
  for (let t = 0; t < 120; t++) yield IN_LEFT | (t < 30 ? IN_JUMP : 0); // full jump off his head at the rim
  yield* until(c, () => c.bottom <= UP_FLOOR && c.tx < 32, IN_LEFT, 60, 'water to climb out of the pit onto the rim');
  c.flag('climbed');
};
/** Earth crosses but leaves the plate alone: there is no other way to bring the lift up. */
const earthSkipsPlate = function* (c) {
  yield* go(c, 7, { noHop: true });
  yield* until(c, () => c.ent('lowgate').s.open >= 4 * TILE, 0, 6000, 'the lower gate');
  yield* cross(c, 'lo', 'air', LOW_OUT, 1, 7, 34, LOW_FLOOR);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Air hops a mud stripe on its own', scripts: { fire, water, earth: earthWaits, air: airHopsTheMud }, maxTicks: 3000 },
        { name: 'Water jumps a lava stripe on her own', scripts: { fire: fireWaits, water: waterJumpsTheLava, earth, air }, maxTicks: 3000 },
        { name: 'Fire and Water stack up out of the pit without the lift', scripts: { fire: fireStackInPit, water: waterStackInPit, earth: earthSkipsPlate, air }, maxTicks: 4000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Carries Water over the lava stripes, rides her over the water ones, and throws the lever in the pit.',
      water: 'Carries Fire over the water stripes and rides him over the lava, out and back.',
      earth: 'Carries Air over the mud stripes, rides it over the mist, and stands on the plate that brings the lift up.',
      air: 'Carries Earth over the mist stripes and rides it over the mud, out and back.',
    },
  },
};
