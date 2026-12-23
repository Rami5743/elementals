import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { drop, go, holdAt, jump, leap, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

const T = TILE;
const YARD = 5 * T;                        // feet of anyone standing in the yard
const HALL = 18 * T;                       // feet of anyone standing in the hall
const LOFT = 13 * T;                       // feet of anyone standing in the loft
const grounded = (c) => c.me.grounded === 1;

// ---- shared moves --------------------------------------------------------------------------

/** Air jumps up into the thermal (x=6) with whoever stands on her head and steps off into the yard. */
export function* ferryUp(c) {
  yield* go(c, 6, { noHop: true });
  yield* wait(c, 16, IN_JUMP);
  yield* holdAt(c, 6, () => c.bottom <= YARD - T, 900, 'the thermal to lift the pair');
  yield* until(c, () => grounded(c) && c.bottom === YARD && c.tx >= 7.6, IN_RIGHT, 300, 'out onto the yard');
  yield* go(c, 8);
}

/** Down the drop shaft at x=10 (from the yard or the loft) to the hall. */
export function* dropDown(c, aside = 9) {
  yield* go(c, 10, { noHop: true });
  yield* until(c, () => grounded(c) && c.bottom === HALL, 0, 300, 'down the drop shaft');
  yield* go(c, aside);                     // out from under the shaft
}

/** Air: from the hall up the breeze (x=13) into the loft. */
export function* breezeUp(c) {
  yield* go(c, 13, { noHop: true });
  yield* wait(c, 16, IN_JUMP);
  yield* holdAt(c, 13, () => c.bottom <= 12 * T, 600, 'the breeze to lift her');
  yield* until(c, () => grounded(c) && c.bottom === LOFT, IN_RIGHT, 300, 'out into the loft');
  yield* go(c, 15);
}

/** Over the sludge under the gate and into the door at x. */
export function* home(c, x) {
  yield* go(c, 7.5);
  yield* until(c, () => c.tx <= 6.4, IN_LEFT, 120, 'the run-up to the gate');
  yield* wait(c, 12, IN_LEFT | IN_JUMP);
  yield* until(c, () => grounded(c), IN_LEFT, 120, 'the hop over the sludge');
  yield* go(c, x);
}

export const gateOpen = (c) => c.ent('gate').s.open >= 90;

// ---- Water ---------------------------------------------------------------------------------

/** Water: up the stack of ledges in the east and in through the slot to the shut door of her room. */
export function* waterToHerDoor(c) {
  yield* go(c, 36);
  for (const row of [16, 14, 12, 10]) {
    yield* jump(c, 0);
    yield* until(c, () => grounded(c), 0, 120, 'landing on a ledge');
    if (c.bottom !== row * T) throw new Error(`water missed the ledge at row ${row} (bottom ${c.bottom})`);
  }
  yield* leap(c, 33.5, 30);                // onto the landing in front of the slot
  yield* go(c, 23);
}

/** Water: once the door is open, spring the flame floor from underneath and catch the stone. */
export function* waterCatches(c) {
  yield* until(c, () => c.ent('wdoor').s.open >= 60, 0, 6000, 'her door');
  yield* go(c, 16);
  yield* jump(c, 0);                       // her head douses the flame floor; the stone lands on it
  yield* until(c, () => grounded(c), 0, 120, 'landing with the stone');
  if (Math.abs(c.ent('stone').s.y + 30 - c.me.y) > 2) throw new Error('the stone is not on Water\'s head');
}

/** Water: wade the stone east; the lintel at the slot sets it down on the hatch. */
export function* waterSetsItOnTheHatch(c) {
  yield* go(c, 31.5);
  yield* until(c, () => c.ent('load').s.on === 1 && c.tx >= 31.2, IN_RIGHT, 300, 'the stone onto the hatch');
  c.flag('stone_on_hatch');
}

/** Water: back out and down the ledges, the gem in the corner, and wait in the hall. */
export function* waterDown(c) {
  yield* go(c, 33.5);
  yield* go(c, 36);
  for (let i = 0; i < 4; i++) { yield* drop(c); yield* until(c, () => grounded(c), 0, 120, 'down a ledge'); }
  yield* go(c, 38);                        // the water gem in the corner
  yield* go(c, 30);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterToHerDoor(c);
  yield* waterCatches(c);
  yield* waterSetsItOnTheHatch(c);
  yield* waterDown(c);
  yield* waitFlag(c, 'earth_home');
  yield* home(c, 4);
};

// ---- Air -----------------------------------------------------------------------------------

/** Air: wait beside the thermal for a rider, and take them up. */
export function* airFerries(c, who) {
  yield* go(c, 7);
  c.flag(`air_ready_${who}`);
  yield* waitFlag(c, `${who}_aboard`);
  yield* ferryUp(c);
  c.flag(`${who}_up`);
  yield* waitFlag(c, `${who}_off`);
  yield* dropDown(c);
}

/** Air: under the hatch, catch the stone, and carry it back over the mist onto the key plate. */
export function* airCarries(c) {
  yield* go(c, 23);
  yield* jump(c, 0);                       // the air gem over the mist
  yield* go(c, 30);                        // into the pocket under the hatch
  yield* until(c, () => c.ent('stone').s.y >= 11 * T, 0, 3000, 'the stone to drop onto her');
  yield* go(c, 15.5);                      // the lintel at the loft's slot sets it on the key
  yield* until(c, () => c.ent('key').s.on === 1, IN_LEFT, 300, 'the stone onto the key plate');
  yield* go(c, 11);
  yield* dropDown(c);
  yield* go(c, 9);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* airFerries(c, 'fire');
  yield* airFerries(c, 'earth');
  yield* breezeUp(c);
  yield* waitFlag(c, 'stone_on_hatch');
  yield* airCarries(c);
  yield* waitFlag(c, 'earth_home');
  yield* home(c, 3);
};

// ---- Fire ----------------------------------------------------------------------------------

/** Fire: aboard Air at the thermal, up, and light the lamp that opens the stone's door. */
export function* fireMelts(c) {
  yield* waitFlag(c, 'air_ready_fire');
  yield* go(c, 8);
  yield* climbAboard(c, 'air');
  c.flag('fire_aboard');
  yield* waitFlag(c, 'fire_up');
  yield* go(c, 9);
  yield* jump(c, 0);                       // up to the lamp under the yard's roof
  if (!c.ent('lamp').s.on) throw new Error('the lamp did not light');
  yield* go(c, 9, { tol: 2 });
  yield* jump(c, 1, { hold: 20, steerUntil: 11 });   // over the drop shaft
  yield* go(c, 11);
  yield* jump(c, 0);                       // the fire gem under the yard's roof
  c.flag('fire_off');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireMelts(c);
  yield* waitFlag(c, 'earth_up');
  yield* dropDown(c);
  yield* go(c, 8);
  yield* until(c, () => gateOpen(c), 0, 6000, 'the gate');
  yield* home(c, 1);
  c.flag('fire_home');
};

// ---- Earth ---------------------------------------------------------------------------------

/** Earth: aboard Air at the thermal and up into the yard. */
export function* earthUp(c) {
  yield* waitFlag(c, 'air_ready_earth');
  yield* go(c, 8);
  yield* climbAboard(c, 'air');
  c.flag('earth_aboard');
  yield* waitFlag(c, 'earth_up');
  yield* jump(c, 0);                       // the earth gem under the yard's roof
  yield* go(c, 9, { noHop: true });
  yield* jump(c, 1, { hold: 20, steerUntil: 11 });   // over the drop shaft
  c.flag('earth_off');
}

/** Earth: push the stone down the crawl until it sits on the flame floor. */
export function* earthPushes(c) {
  yield* go(c, 12);
  yield* until(c, () => c.ent('stone').s.x >= 16 * T, IN_RIGHT, 900, 'the stone onto the flame floor');
  yield* go(c, 11);
  yield* dropDown(c);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 11);
  yield* earthUp(c);
  yield* earthPushes(c);
  yield* go(c, 11);
  yield* until(c, () => gateOpen(c), 0, 6000, 'the gate');
  yield* waitFlag(c, 'fire_home');
  yield* home(c, 2);
  c.flag('earth_home');
};

// ---- cheats that must not work -------------------------------------------------------------

/** Water goes for the flame floor before the stone is on it, to open it early. */
const waterTooEarly = function* (c) {
  yield* waterToHerDoor(c);
  yield* go(c, 16);                        // her door is shut until the stone sits on the trapdoor
  yield* jump(c, 0);
};

/** Earth rides Air up the breeze, hopping, and stands on the key plate himself. */
const earthOnTheKey = function* (c) {
  yield* go(c, 11);
  yield* until(c, () => c.has('air_at_breeze'), 0, 600, 'Air beside the breeze');
  yield* climbAboard(c, 'air');
  c.flag('earth_aboard_breeze');
  yield* until(c, () => Math.abs(c.player('air').x + 10 - 13.5 * T) < 3, 0, 300, 'Air at the breeze');
  for (let t = 0; t < 900 && !(grounded(c) && c.bottom === LOFT); t++) {
    const a = c.player('air');
    const acx = a.x + 10;
    if (c.bottom <= LOFT - 4) { yield IN_RIGHT; continue; }  // high enough: step off into the loft
    const steer = acx > c.cx + 2 ? IN_RIGHT : acx < c.cx - 2 ? IN_LEFT : 0;
    yield ((t % 20) < 10 ? IN_JUMP : 0) | steer;            // hop on her head: she rises only while he is up
  }
  if (c.bottom !== LOFT) throw new Error('earth never got up the breeze');
  c.flag('earth_in_loft');
  yield* go(c, 17);                        // through the slot to the key plate: its floor is Air's mist
  yield* until(c, () => c.has('holder_ready'), 0, 1500, 'a partner under the gate');
  yield* go(c, 11);
  yield* dropDown(c);
  yield* home(c, 2);
};
const airLiftsEarth = function* (c) {
  yield* go(c, 12);
  c.flag('air_at_breeze');
  yield* waitFlag(c, 'earth_aboard_breeze');
  yield* go(c, 13, { noHop: true });
  yield* wait(c, 30);
  yield* wait(c, 16, IN_JUMP);
  for (let t = 0; t < 900 && !(grounded(c) && c.bottom === LOFT); t++) {
    yield c.player('earth').y + 30 <= LOFT - 4 || c.bottom <= LOFT - 40 ? IN_RIGHT : 0;
  }
  yield* go(c, 12);
  yield* until(c, () => gateOpen(c), 0, 1500, 'the gate');
  yield* dropDown(c);
  yield* home(c, 3);
  c.flag('air_home');
};
const fireGoesHome = function* (c) {
  yield* waitFlag(c, 'earth_in_loft');
  yield* go(c, 8);
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* home(c, 1);
};
const waterHoldsTheGate = function* (c) {
  yield* waitFlag(c, 'earth_in_loft');
  yield* go(c, 9);
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* waitFlag(c, 'air_home');
  yield* go(c, 6.5);                       // to the sludge's edge, under the gate
  for (let t = 0; t < 240 && c.me.x > 6 * T - 3; t++) yield c.me.x > 6 * T + 6 ? IN_LEFT : (t % 8 < 1 ? IN_LEFT : 0);
  yield* wait(c, 20);
  if (c.me.dead) throw new Error('the holder slipped into the sludge');
  c.flag('holder_ready');
  yield* until(c, () => c.has('never'), 0, 2000, '');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        {
          name: 'Water opens the flame floor before the stone is on it',
          scripts: { water: waterTooEarly },
          maxTicks: 3000,
        },
        {
          name: 'Earth rides Air up the breeze to stand on the key plate himself, and Water holds the gate',
          scripts: { fire: fireGoesHome, water: waterHoldsTheGate, earth: earthOnTheKey, air: airLiftsEarth },
        },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Rides Air up the thermal and lights the lamp that opens the door holding the stone.',
      water: 'Climbs round to her duct, springs the flame floor from underneath, catches the stone and wades it to the hatch.',
      earth: 'Rides Air up and pushes the stone down the crawl onto the flame floor.',
      air: 'Ferries Fire and then Earth up the thermal, then catches the stone under the hatch and carries it over her mist to the key plate.',
    },
  },
};
