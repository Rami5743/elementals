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

// ---- Water -------------------------------------------------------------------------------
/** Along her crawl, down into the pit: the lake freezes while she is down there. */
function* waterIntoThePit(c) {
  yield* go(c, 12);
  yield* go(c, 19, { noHop: true });
  yield* until(c, () => grounded(c) && c.bottom === 18 * T, 0, 120, 'the pit floor');
  yield* until(c, () => frozen(c), 0, 30, 'the lake to freeze');
  c.flag('frozen');
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterIntoThePit(c);
  yield* until(c, () => c.has('fire_in_pit'), 0, 4000, 'Fire in the pit');
  yield* climbOnto(c, 'fire');                        // onto his head
  yield* until(c, () => grounded(c) && c.bottom === P(c, 'fire').y, 0, 60, 'standing on Fire');
  c.flag('water_aboard');
  yield* until(c, () => c.has('fire_home_side'), 0, 2000, 'Fire through the gate');
  yield* jump(c, -1, { steerUntil: 29 });
  yield* until(c, () => grounded(c), 0, 60, 'landing');
  c.flag('water_off');
  yield* waterHome(c);
};

function* waterHome(c) {
  yield* until(c, () => galeOn(c), 0, 600, 'the gale');
  yield* until(c, () => c.has('earth_home'), 0, 2000, 'Fire and Earth up the gale');
  yield* go(c, 35);
  yield* jump(c, 0);                                   // her gem, over the key
  yield* rideTheGale(c, 34);
}

// ---- Earth -------------------------------------------------------------------------------
/** Up the ledges and over the ice to the bank, where he waits for his rider. */
function* earthToTheBank(c) {
  yield* upTheLedges(c);
  yield* go(c, 12);
  yield* until(c, () => c.has('frozen'), 0, 1200, 'the lake to freeze');
  yield* go(c, 25, { noHop: true });
  yield* jump(c, 0);                                   // his gem, under the bank's roof
  yield* go(c, 29, { noHop: true });
  c.flag('earth_waiting');
}

/** From the key in the lower hall: hold it until the pair is out, then ride Fire up the gale. */
function* earthOnTheKey(c) {
  yield* until(c, () => grounded(c) && c.bottom === 18 * T, 0, 200, 'the lower hall floor');
  yield* until(c, () => c.has('pair_out'), 0, 3000, 'Fire and Water out of the tunnel');
  yield* go(c, 31);                                    // off the key: the gate shuts, the gale blows
  yield* climbOnto(c, 'fire', 1);
  yield* until(c, () => grounded(c) && c.bottom === P(c, 'fire').y, 0, 60, 'standing on Fire');
  c.flag('earth_aboard');
  yield* until(c, () => c.bottom <= 5 * T - 30, IN_RIGHT, 600, 'up the gale on Fire');  // keep to the shaft's wall
  yield* until(c, () => grounded(c) && c.bottom === 6 * T - 30 && ptx(c, 'fire') < 32.5, 0, 900, 'Fire to carry him up');
  yield* go(c, 31);                                    // off Fire's head, into his door
  c.flag('earth_home');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthToTheBank(c);
  yield* until(c, () => c.has('fire_aboard'), 0, 1200, 'Fire on his head');
  yield* go(c, 33.5, { noHop: true });                // onto the trapdoor: down they go
  yield* earthOnTheKey(c);
};

// ---- Fire --------------------------------------------------------------------------------
function* fireToTheBank(c) {
  yield* until(c, () => ptx(c, 'earth') > 7.5 || c.bottom === 13 * T, 0, 600, 'Earth off the floor');
  yield* upTheLedges(c);
  yield* go(c, 12);
  yield* until(c, () => c.has('frozen') && ptx(c, 'earth') > 23, 0, 1500, 'Earth over the ice');
  yield* go(c, 27, { noHop: true });
}

/** From the lower hall floor: back through the gate and the lava, and out again with Water. */
function* fireFetchesWater(c) {
  yield* until(c, () => gateOpen(c), 0, 200, 'the gate to open');
  yield* go(c, 21, { noHop: true });                  // back west through the gate and the lava
  yield* jump(c, 1, { steerUntil: 22 });               // his gem, up in the pit
  yield* go(c, 21);
  c.flag('fire_in_pit');
  yield* until(c, () => c.has('water_aboard'), 0, 600, 'Water on his head');
  yield* go(c, 30, { noHop: true });
  c.flag('fire_home_side');
  yield* until(c, () => c.has('water_off'), 0, 200, 'Water off');
  c.flag('pair_out');
}

function* fireHome(c) {
  yield* until(c, () => c.has('earth_aboard'), 0, 600, 'Earth on his head');
  yield* rideTheGale(c, 32);                           // with Earth on his head
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireToTheBank(c);
  yield* until(c, () => c.has('earth_waiting'), 0, 1200, 'Earth waiting on the bank');
  yield* climbOnto(c, 'earth');                       // onto Earth's head
  yield* until(c, () => grounded(c) && c.bottom === P(c, 'earth').y, 0, 60, 'standing on Earth');
  c.flag('fire_aboard');
  yield* until(c, () => grounded(c) && c.bottom === 18 * T - 30, 0, 300, 'riding Earth down into the hall');
  yield* jump(c, -1, { steerUntil: 31 });              // off his head
  yield* fireFetchesWater(c);
  yield* fireHome(c);
};

// ---- Shortcuts that must fail --------------------------------------------------------------
/** Earth walks onto the trapdoor alone and jumps on it, again and again. */
const earthDropsAlone = function* (c) {
  yield* earthToTheBank(c);
  yield* go(c, 33.5, { noHop: true });
  for (let i = 0; i < 10 && c.bottom < 18 * T - 2; i++) {
    yield* jump(c, i % 2 ? 1 : -1, { hold: 30 });
    yield* wait(c, 4);
  }
  yield* earthOnTheKey(c);
};
/** Fire stands at the trapdoor's edge and jumps in after Earth whenever it opens. */
const fireFollowsEarth = function* (c) {
  yield* fireToTheBank(c);
  yield* go(c, 32, { noHop: true });
  yield* until(c, () => c.ent('trap').s.open > 0 || ptx(c, 'earth') < 33, 0, 900, 'the trapdoor to open');
  yield* until(c, () => c.bottom >= 18 * T - 2, IN_RIGHT, 300, 'falling in after Earth');
  yield* fireFetchesWater(c);
  yield* fireHome(c);
};

/** Water leaves the pit on her own: a running jump over the lava once the gate is open. */
const waterJumpsTheLava = function* (c) {
  yield* waterIntoThePit(c);
  yield* until(c, () => gateOpen(c), 0, 4000, 'the gate to open');
  yield* go(c, 19);
  yield* until(c, () => c.tx >= 22.3, IN_RIGHT, 120, 'the lava edge');
  yield* jump(c, 1, { steerUntil: 29 });
  yield* until(c, () => grounded(c) && c.tx > 27.5, IN_RIGHT, 120, 'past the gate');
  c.flag('water_off');
  yield* waterHome(c);
};
/** Fire rides Earth down as intended, then waits in the lower hall instead of fetching her. */
const fireWaitsBelow = function* (c) {
  yield* fireToTheBank(c);
  yield* until(c, () => c.has('earth_waiting'), 0, 1200, 'Earth waiting on the bank');
  yield* climbOnto(c, 'earth');
  yield* until(c, () => grounded(c) && c.bottom === P(c, 'earth').y, 0, 60, 'standing on Earth');
  c.flag('fire_aboard');
  yield* until(c, () => grounded(c) && c.bottom === 18 * T - 30, 0, 300, 'riding Earth down into the hall');
  yield* jump(c, -1, { steerUntil: 30 });
  yield* until(c, () => c.has('water_off'), 0, 3000, 'Water out by herself');
  c.flag('pair_out');
  yield* fireHome(c);
};

/** Earth lets go of the key and walks into the gale on his own feet. */
const earthClimbsTheGaleAlone = function* (c) {
  yield* earthToTheBank(c);
  yield* until(c, () => c.has('fire_aboard'), 0, 1200, 'Fire on his head');
  yield* go(c, 33.5, { noHop: true });
  yield* until(c, () => grounded(c) && c.bottom === 18 * T, 0, 200, 'the lower hall floor');
  yield* until(c, () => c.has('pair_out'), 0, 3000, 'Fire and Water out of the tunnel');
  yield* until(c, () => c.tx >= 36.6, IN_RIGHT, 300, 'into the gale');
  for (let i = 0; i < 12 && c.bottom > 6 * T; i++) { yield* jump(c, 1); yield* wait(c, 3); }
  yield* until(c, () => c.bottom <= 5 * T, IN_RIGHT, 300, 'rising to the exits room');
  yield* until(c, () => c.tx <= 31.4 && grounded(c), IN_LEFT, 300, 'onto the exits room floor');
  c.flag('earth_home');
};
/** Fire and Water go up the gale on their own, Water first. */
const fireUpAlone = function* (c) {
  yield* fireToTheBank(c);
  yield* until(c, () => c.has('earth_waiting'), 0, 1200, 'Earth waiting on the bank');
  yield* climbOnto(c, 'earth');
  yield* until(c, () => grounded(c) && c.bottom === P(c, 'earth').y, 0, 60, 'standing on Earth');
  c.flag('fire_aboard');
  yield* until(c, () => grounded(c) && c.bottom === 18 * T - 30, 0, 300, 'riding Earth down into the hall');
  yield* jump(c, -1, { steerUntil: 31 });
  yield* fireFetchesWater(c);
  yield* until(c, () => c.has('earth_home'), 0, 1200, 'Earth up the gale');
  yield* rideTheGale(c, 32);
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
      shortcuts: [
        { name: 'Earth drops through the trapdoor alone and Fire jumps in after him',
          scripts: { fire: fireFollowsEarth, water, earth: earthDropsAlone } },
        { name: 'Water jumps the lava herself once the gate is open',
          scripts: { fire: fireWaitsBelow, water: waterJumpsTheLava, earth } },
        { name: 'Earth climbs the gale on his own feet',
          scripts: { fire: fireUpAlone, water, earth: earthClimbsTheGaleAlone } },
      ],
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

// Phases, shared with recovery.mjs.
export {
  upTheLedges, waterIntoThePit, waterHome, earthToTheBank, earthOnTheKey, fireToTheBank,
  fireFetchesWater, fireHome, rideTheGale,
};
