// Leapfrog Ford: each pair crosses its striped ford by swapping carrier and rider at every seam.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, interact, wait, waitFlag } from '../../kit.mjs';

const UP_FLOOR = 8 * TILE; // feet of somebody standing on the upper ford
const LOW_FLOOR = 16 * TILE; // feet of somebody standing on the lower ford

/** Jump onto the head of the partner standing at tile x (steer to its centre). */
function* mount(c, x, floor, hold = 30) {
  const goal = x * TILE + TILE / 2;
  let t = 0;
  let left = false;
  for (; t < 300; t++) {
    const d = goal - c.cx;
    const steer = Math.abs(d) < 3 || c.bottom > floor - 31 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (!left) {
      if (c.me.grounded === 0) left = true;
      yield steer | (t < hold ? IN_JUMP : 0);
      continue;
    }
    if (c.me.grounded === 1 && c.bottom < floor - 20) return;
    if (c.me.grounded === 1 && c.bottom >= floor - 1) throw new Error(`${c.me.element} missed the head at ${x} (at ${c.tx.toFixed(2)})`);
    yield steer | (t < hold ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not mount at ${x}`);
}

/** Step forward off the carrier's head and walk to tile x on the floor. */
function* dismount(c, x, floor) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= floor - 1, IN_RIGHT, 200, `${c.me.element} to step down`);
  yield* go(c, x, { noHop: true });
}

const W = { fire: 22, water: 22, earth: 26, air: 20 };
const H = { fire: 30, water: 30, earth: 30, air: 28 };
const pcx = (c, e) => c.player(e).x + W[e] / 2;

/** Stand still (as a carrier) until the partner is on my head. */
function* carry(c, partner) {
  yield* until(c, () => {
    const p = c.player(partner);
    return p.grounded === 1 && p.y + H[partner] <= c.me.y + 1 && Math.abs(pcx(c, partner) - c.cx) < 14;
  }, 0, 400, `${partner} on ${c.me.element}'s head`);
}

/** Ride until the carrier reaches tile x. */
function* ride(c, carrier, x) {
  yield* until(c, () => {
    const p = c.player(carrier);
    return Math.abs(pcx(c, carrier) - (x * TILE + TILE / 2)) < 4 && p.vx === 0;
  }, 0, 600, `${carrier} to carry ${c.me.element} to ${x}`);
}

// Upper ford, x6..30: lava 6-10, water 11-15, lava 16-20, water 21-25, lava 26-30.
const fire = function* (c) {
  yield* go(c, 5, { noHop: true });
  yield* carry(c, 'water');
  yield* go(c, 10, { noHop: true }); // over lava 6-10 carrying Water
  c.flag('f1');
  yield* until(c, () => c.has('w1'), 0, 400, 'Water down in the water');
  yield* mount(c, 11, UP_FLOOR); // onto Water's head, over the water 11-15 (gem)
  c.flag('f1m');
  yield* until(c, () => c.has('w2'), 0, 600, 'Water at the second seam');
  yield* dismount(c, 16, UP_FLOOR);
  yield* carry(c, 'water');
  yield* go(c, 20, { noHop: true });
  c.flag('f3');
  yield* until(c, () => c.has('w3'), 0, 400, 'Water down again');
  yield* mount(c, 21, UP_FLOOR);
  c.flag('f3m');
  yield* until(c, () => c.has('w4'), 0, 600, 'Water at the fourth seam');
  yield* dismount(c, 26, UP_FLOOR);
  yield* carry(c, 'water');
  yield* go(c, 31, { noHop: true });
  yield* until(c, () => c.has('w5'), 0, 400, 'Water off onto the bank');
  yield* go(c, 34, { noHop: true });
  yield* until(c, () => c.ent('upgate').s.open >= 96, 0, 6000, 'the upper gate');
  yield* go(c, 37, { noHop: true });
};

const water = function* (c) {
  yield* go(c, 4, { noHop: true });
  yield* until(c, () => c.player('fire').vx === 0 && Math.abs(pcx(c, 'fire') - 5.5 * TILE) < 4, 0, 300, 'Fire at the lip');
  yield* mount(c, 5, UP_FLOOR);
  yield* until(c, () => c.has('f1'), 0, 600, 'Fire at the first seam');
  yield* dismount(c, 11, UP_FLOOR);
  c.flag('w1');
  yield* carry(c, 'fire');
  yield* until(c, () => c.has('f1m'), 0, 100, 'fire mounted');
  yield* go(c, 15, { noHop: true });
  c.flag('w2');
  yield* until(c, () => c.has('fire_down2') || (c.player('fire').grounded === 1 && c.player('fire').y + 30 >= UP_FLOOR - 1), 0, 300, 'Fire down in the lava');
  yield* mount(c, 16, UP_FLOOR);
  yield* until(c, () => c.has('f3'), 0, 600, 'Fire at the third seam');
  yield* dismount(c, 21, UP_FLOOR);
  c.flag('w3');
  yield* carry(c, 'fire');
  yield* until(c, () => c.has('f3m'), 0, 100, 'fire mounted');
  yield* go(c, 25, { noHop: true });
  c.flag('w4');
  yield* until(c, () => c.player('fire').grounded === 1 && c.player('fire').y + 30 >= UP_FLOOR - 1, 0, 300, 'Fire down in the lava');
  yield* mount(c, 26, UP_FLOOR);
  yield* ride(c, 'fire', 31);
  yield* dismount(c, 32, UP_FLOOR);
  c.flag('w5');
  yield* interact(c); // the lever opens the lower ford
  c.flag('lever');
  yield* go(c, 33, { noHop: true });
  yield* until(c, () => c.ent('upgate').s.open >= 96 && c.player('fire').x > 36 * TILE, 0, 6000, 'Fire through the gate');
  yield* go(c, 38, { noHop: true });
};

// Lower ford, x9..33 under a two-tile roof: mud 9-13, mist 14-18, mud 19-23, mist 24-28, mud 29-33.
const earth = function* (c) {
  yield* go(c, 7, { noHop: true });
  yield* carry(c, 'air');
  yield* until(c, () => c.ent('lowgate').s.open >= 128, 0, 6000, 'the lower gate');
  yield* go(c, 13, { noHop: true });
  c.flag('e1');
  yield* until(c, () => c.has('a1'), 0, 400, 'Air down in the mist');
  yield* mount(c, 14, LOW_FLOOR, 10);
  c.flag('e1m');
  yield* until(c, () => c.has('a2'), 0, 600, 'Air at the second seam');
  yield* dismount(c, 19, LOW_FLOOR);
  yield* carry(c, 'air');
  yield* go(c, 23, { noHop: true });
  c.flag('e3');
  yield* until(c, () => c.has('a3'), 0, 400, 'Air down again');
  yield* mount(c, 24, LOW_FLOOR, 10);
  c.flag('e3m');
  yield* until(c, () => c.has('a4'), 0, 600, 'Air at the fourth seam');
  yield* dismount(c, 29, LOW_FLOOR);
  yield* carry(c, 'air');
  yield* go(c, 34, { noHop: true });
  yield* until(c, () => c.has('a5'), 0, 400, 'Air off onto the bank');
  yield* go(c, 35, { noHop: true }); // the heavy plate opens the upper gate
  yield* until(c, () => c.player('fire').inDoor === 1 && c.player('water').inDoor === 1, 0, 6000, 'Fire and Water home');
  yield* go(c, 37, { noHop: true });
};

const air = function* (c) {
  yield* go(c, 6, { noHop: true });
  yield* until(c, () => c.player('earth').vx === 0 && Math.abs(pcx(c, 'earth') - 7.5 * TILE) < 4, 0, 300, 'Earth at the gate');
  yield* mount(c, 7, LOW_FLOOR);
  yield* until(c, () => c.has('e1'), 0, 6000, 'Earth at the first seam');
  yield* dismount(c, 14, LOW_FLOOR);
  c.flag('a1');
  yield* carry(c, 'earth');
  yield* until(c, () => c.has('e1m'), 0, 100, 'earth mounted');
  yield* go(c, 18, { noHop: true });
  c.flag('a2');
  yield* until(c, () => c.player('earth').grounded === 1 && c.player('earth').y + 30 >= LOW_FLOOR - 1, 0, 300, 'Earth down in the mud');
  yield* mount(c, 19, LOW_FLOOR, 10);
  yield* until(c, () => c.has('e3'), 0, 600, 'Earth at the third seam');
  yield* dismount(c, 24, LOW_FLOOR);
  c.flag('a3');
  yield* carry(c, 'earth');
  yield* until(c, () => c.has('e3m'), 0, 100, 'earth mounted');
  yield* go(c, 28, { noHop: true });
  c.flag('a4');
  yield* until(c, () => c.player('earth').grounded === 1 && c.player('earth').y + 30 >= LOW_FLOOR - 1, 0, 300, 'Earth down in the mud');
  yield* mount(c, 29, LOW_FLOOR, 10);
  yield* ride(c, 'earth', 34);
  yield* go(c, 38, { noHop: true });
  c.flag('a5');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Carries Water over the lava stripes and rides her over the water ones.',
      water: 'Carries Fire over the water stripes, rides him over the lava, and throws the lever for the lower ford.',
      earth: 'Carries Air over the mud stripes, rides it over the mist, and holds the heavy plate under the upper gate.',
      air: 'Carries Earth over the mist stripes and rides it over the mud.',
    },
  },
};
