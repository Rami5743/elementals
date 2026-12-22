// Fire Escape: the intended solution, one script per player.
import { IN_LEFT, IN_RIGHT, TILE, climbOnto, go, jump, until, wait } from '../../kit.mjs';

const T = TILE;
const frozen = (c) => c.ent('lake').s.on === 1;
const gateOpen = (c) => c.ent('gate').s.open >= 60;
const P = (c, el) => c.player(el);
const ptx = (c, el) => (P(c, el).x + (el === 'earth' ? 13 : 11)) / T;
const grounded = (c) => c.me.grounded === 1;
const galeOn = (c) => c.ent('gale').s.on === 1;

/** Up the two one-way ledges of the west hall to the corridor (row 11). */
function* upTheLedges(c) {
  yield* go(c, 6);
  yield* jump(c, 0);
  yield* until(c, () => grounded(c) && c.bottom === 13 * T, 0, 60, 'landing on the low ledge');
  yield* go(c, 8);
  yield* jump(c, 0);
  yield* until(c, () => grounded(c) && c.bottom === 11 * T, 0, 60, 'landing on the high ledge');
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 12);
  yield* go(c, 19, { noHop: true });                 // along her crawl and down into the pit
  yield* until(c, () => grounded(c) && c.bottom === 18 * T, 0, 120, 'the pit floor');
  yield* until(c, () => frozen(c), 0, 30, 'the lake to freeze');
  c.flag('frozen');
  // She stays on the pad until Fire comes for her through the lava.
  yield* until(c, () => c.has('fire_in_pit'), 0, 4000, 'Fire in the pit');
  yield* climbOnto(c, 'fire');                        // onto his head
  yield* until(c, () => grounded(c) && c.bottom === P(c, 'fire').y, 0, 60, 'standing on Fire');
  c.flag('water_aboard');
  yield* until(c, () => c.has('fire_home_side'), 0, 2000, 'Fire through the gate');
  yield* jump(c, -1, { steerUntil: 29 });
  yield* until(c, () => grounded(c), 0, 60, 'landing');
  c.flag('water_off');
  yield* until(c, () => galeOn(c), 0, 600, 'the gale');
  yield* until(c, () => c.has('earth_home'), 0, 900, 'Fire and Earth up the gale');
  yield* rideTheGale(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* upTheLedges(c);
  yield* go(c, 12);
  yield* until(c, () => c.has('frozen'), 0, 1200, 'the lake to freeze');
  yield* go(c, 29, { noHop: true });                  // over the ice, along the bank
  c.flag('earth_waiting');
  yield* until(c, () => c.has('fire_aboard'), 0, 1200, 'Fire on his head');
  yield* go(c, 33.5, { noHop: true });                // onto the trapdoor: down they go
  yield* until(c, () => grounded(c) && c.bottom === 18 * T, 0, 200, 'the exit hall floor');
  yield* until(c, () => c.has('pair_out'), 0, 3000, 'Fire and Water out of the tunnel');
  yield* go(c, 31);                                    // off the key: the gate shuts, the gale blows
  yield* climbOnto(c, 'fire', 1);
  yield* until(c, () => grounded(c) && c.bottom === P(c, 'fire').y, 0, 60, 'standing on Fire');
  c.flag('earth_aboard');
  yield* until(c, () => c.bottom <= 5 * T - 30, IN_RIGHT, 600, 'up the gale on Fire');  // keep to the shaft's wall
  yield* until(c, () => grounded(c) && c.bottom === 6 * T - 30 && ptx(c, 'fire') < 32.5, 0, 900, 'Fire to carry him up');
  yield* go(c, 31);                                    // off Fire's head, into his door
  c.flag('earth_home');
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => ptx(c, 'earth') > 7.5 || c.bottom === 13 * T, 0, 600, 'Earth off the floor');
  yield* upTheLedges(c);
  yield* go(c, 12);
  yield* until(c, () => c.has('frozen') && ptx(c, 'earth') > 23, 0, 1500, 'Earth over the ice');
  yield* go(c, 27, { noHop: true });
  yield* until(c, () => c.has('earth_waiting'), 0, 1200, 'Earth waiting on the bank');
  yield* climbOnto(c, 'earth');                       // onto Earth's head
  yield* until(c, () => grounded(c) && c.bottom === P(c, 'earth').y, 0, 60, 'standing on Earth');
  c.flag('fire_aboard');
  yield* until(c, () => grounded(c) && c.bottom === 18 * T - 30, 0, 300, 'riding Earth down into the hall');
  yield* jump(c, -1, { steerUntil: 31 });              // off his head
  yield* until(c, () => gateOpen(c), 0, 200, 'the gate to open');
  yield* go(c, 21, { noHop: true });                  // back west through the gate and the lava
  c.flag('fire_in_pit');
  yield* until(c, () => c.has('water_aboard'), 0, 600, 'Water on his head');
  yield* go(c, 30, { noHop: true });
  c.flag('fire_home_side');
  yield* until(c, () => c.has('water_off'), 0, 200, 'Water off');
  c.flag('pair_out');
  yield* until(c, () => c.has('earth_aboard'), 0, 600, 'Earth on his head');
  yield* rideTheGale(c, 32);                           // with Earth on his head
};

/** Into the gale at x 37, up to the exits room, and out onto its floor at x. */
function* rideTheGale(c, x) {
  yield* until(c, () => c.tx >= 36.6, IN_RIGHT, 300, 'into the gale');
  yield* until(c, () => c.bottom <= 5 * T, IN_RIGHT, 400, 'rising to the exits room');
  yield* until(c, () => c.tx <= x + 0.4 && grounded(c), IN_LEFT, 300, 'onto the exits room floor');
  yield* go(c, x);
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      water: 'Walks her crawl down into the pit and freezes the lake from there, stranded.',
      earth: 'Carries Fire through the trapdoor (it opens only for him with a rider) and holds the gate key.',
      fire: 'Rides Earth down, walks back through the gate and wades Water out through his lava.',
    },
  },
};
