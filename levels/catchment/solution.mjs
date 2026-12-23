import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { drop, go, holdAt, jump, leap, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, clear } from '../_lib.mjs';

const YARD = 6 * TILE;                     // the yard's floor (feet when standing there)

/** Air rides the thermal (x=6) with whoever stands on her head, then steps off east into the yard. */
function* ferryUp(c) {
  yield* go(c, 6, { noHop: true });
  yield* wait(c, 16, IN_JUMP);             // a jump takes the pair up into the column
  yield* holdAt(c, 6, () => c.bottom <= YARD - 32, 900, 'the thermal to lift the pair');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === YARD && c.tx >= 7.6, IN_RIGHT, 300, 'out onto the yard');
  yield* go(c, 8);
}

/** From the yard, down the drop shaft at x=10 to the hall. */
function* dropDown(c) {
  yield* go(c, 10, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, 0, 300, 'down the drop shaft');
}

/** Over the sludge under the gate and into the door at x. */
function* home(c, x) {
  yield* go(c, 7.5);
  yield* until(c, () => c.tx <= 6.4, IN_LEFT, 120, 'the run-up to the gate');
  yield* wait(c, 12, IN_LEFT | IN_JUMP);
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'the hop over the sludge');
  yield* go(c, x);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 7);
  c.flag('air_ready_fire');
  yield* waitFlag(c, 'fire_aboard');
  yield* ferryUp(c);
  c.flag('fire_up');
  yield* waitFlag(c, 'fire_off');
  yield* dropDown(c);
  yield* go(c, 7);
  c.flag('air_ready_earth');
  yield* waitFlag(c, 'earth_aboard');
  yield* ferryUp(c);
  c.flag('earth_up');
  yield* waitFlag(c, 'earth_off');
  yield* dropDown(c);
  // up the breeze into the loft
  yield* go(c, 13, { noHop: true });
  yield* wait(c, 16, IN_JUMP);
  yield* holdAt(c, 13, () => c.bottom <= 12 * TILE, 600, 'the breeze to lift her');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 13 * TILE, IN_RIGHT, 300, 'out into the loft');
  yield* go(c, 15);
  yield* waitFlag(c, 'stone_on_hatch');     // stand under the hatch only once the stone is on it
  yield* go(c, 23);
  yield* jump(c, 0);                        // the air gem over the mist
  yield* go(c, 30);                         // across her mist to the pocket
  yield* until(c, () => c.ent('stone').s.y >= 11 * TILE, 0, 300, 'the stone to drop onto her');
  yield* go(c, 15.5);                       // back over the mist; the lintel sets the stone on the key
  yield* until(c, () => c.ent('key').s.on === 1, IN_LEFT, 300, 'the stone onto the key plate');
  yield* go(c, 11);
  yield* go(c, 10, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, 0, 300, 'down the drop shaft');
  yield* go(c, 9);
  yield* waitFlag(c, 'earth_home');
  yield* home(c, 3);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'air_ready_fire');
  yield* go(c, 8);
  yield* climbAboard(c, 'air');
  c.flag('fire_aboard');
  yield* waitFlag(c, 'fire_up');
  yield* go(c, 9);
  yield* leap(c, 11, 20);                  // over the drop shaft
  yield* clear(c, 'cage', IN_RIGHT);       // melt the ice that pins the stone
  yield* jump(c, 0);                       // the fire gem under the yard's roof
  yield* go(c, 11);
  c.flag('fire_off');
  yield* waitFlag(c, 'earth_up');
  yield* dropDown(c);
  yield* go(c, 8);
  yield* until(c, () => c.ent('gate').s.open >= 90, 0, 6000, 'the gate');
  yield* home(c, 1);
  c.flag('fire_home');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 11);
  yield* waitFlag(c, 'air_ready_earth');
  yield* go(c, 8);
  yield* climbAboard(c, 'air');
  c.flag('earth_aboard');
  yield* waitFlag(c, 'earth_up');
  yield* jump(c, 0);                       // the earth gem under the yard's roof
  yield* go(c, 9, { noHop: true });
  yield* leap(c, 11, 20);                  // over the drop shaft
  c.flag('earth_off');
  yield* go(c, 12);
  // push the stone down the crawl until it sits on the flame floor
  yield* until(c, () => c.ent('stone').s.x >= 16 * TILE, IN_RIGHT, 900, 'the stone onto the flame floor');
  yield* go(c, 11);
  yield* dropDown(c);
  yield* go(c, 11);
  yield* until(c, () => c.ent('gate').s.open >= 90, 0, 6000, 'the gate');
  yield* waitFlag(c, 'fire_home');
  yield* home(c, 2);
  c.flag('earth_home');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // up the east stairs to the slot
  yield* go(c, 36);
  for (const row of [16, 14, 12, 10]) {      // up the stack of ledges
    yield* jump(c, 0);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on a ledge');
    if (c.bottom !== row * TILE) throw new Error(`water missed the ledge at row ${row} (bottom ${c.bottom})`);
  }
  yield* leap(c, 33.5, 30);                // the landing (row 9)
  yield* go(c, 23);                        // through the slot and along the duct to her door
  yield* until(c, () => c.ent('wdoor').s.open >= 60, 0, 6000, 'her door');
  yield* go(c, 16);
  // spring the flame floor from underneath: the stone lands on her head
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing with the stone');
  yield* go(c, 31.5);                      // the lintel scrapes the stone onto the hatch
  yield* until(c, () => c.ent('stone').s.x >= 29.5 * TILE && c.ent('stone').s.y <= 8.2 * TILE && c.tx >= 31.2, IN_RIGHT, 300, 'the stone onto the hatch');
  c.flag('stone_on_hatch');
  yield* go(c, 33.5);
  yield* go(c, 36);
  for (let i = 0; i < 4; i++) { yield* drop(c); yield* until(c, () => c.me.grounded === 1, 0, 120, 'down a ledge'); }
  yield* go(c, 38);                        // the water gem in the corner
  yield* go(c, 30);
  yield* waitFlag(c, 'earth_home');
  yield* home(c, 4);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Rides Air up the thermal and melts the ice that pins the stone.',
      water: 'Climbs round to her duct, springs the flame floor from underneath, catches the stone and wades it to the plate.',
      earth: 'Rides Air up and pushes the stone down the crawl onto the flame floor.',
      air: 'Ferries Fire and then Earth up the thermal.',
    },
  },
};
