import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, jump, until, wait, waitFlag } from '../../kit.mjs';

// Tiles (see level.json): crate starts at x=11; the wind plate is x=14, in a breeze; thermal shaft
// x=24..25; Air's doorstep pocket x=22..23 (door and plate at 23); the loft x=26..32 with the drop to
// the bay at x=27 (it runs past the firewall plug at x=28, row 9) and Water's door at x=31; the lift
// at x=28 (top stop row 8, bottom stop row 19).
const PLATE = 14, SHAFT = 24.5, DOOR_A = 23, SPARE_A = 22, DROP = 27, LIFT = 28, DOOR_W = 31;
const liftAt = (c, row) => Math.abs(c.ent('lift').s.y - row * TILE) < 1;
const crateX = (c) => c.ent('crate').s.x / TILE;
const windOn = (c) => c.ent('thermal').s.on === 1;

/** Push the crate right until its left edge reaches tile x (fractions allowed). */
function* pushRight(c, x) {
  yield* until(c, () => crateX(c) >= x, IN_RIGHT, 900, `the crate to x=${x}`);
}
function* pushLeft(c, x) {
  yield* until(c, () => crateX(c) <= x, IN_LEFT, 900, `the crate to x=${x}`);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* pushRight(c, PLATE + 0.06);                     // the crate holds the wind on
  yield* until(c, () => windOn(c), 0, 60, 'the wind');
  yield* jump(c, 1, { steerUntil: PLATE + 2 });          // over the crate
  yield* go(c, 21.5);
  yield* waitFlag(c, 'air_ready');
  yield* climbOnto(c, 'air');                            // ride Air up the thermal
  c.flag('on_head');
  for (let t = 0; c.me.y >= 4 * TILE; t++) {           // stay centred on Air on the way up
    if (t > 900) throw new Error('water never reached the top of the thermal');
    const air = c.player('air'), d = (air.x + 10) - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  c.flag('at_top');
  // stay aboard while Air carries her out over the loft: her gem hangs up under the roof
  const airLanded = () => c.player('air').grounded === 1 && c.player('air').y + 28 === 8 * TILE;
  for (let t = 0; !(c.ent('gem_water').s.gone && airLanded()); t++) {
    if (t > 600) throw new Error('water never got her gem');
    const air = c.player('air'), d = (air.x + 10) - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 8 * TILE, IN_LEFT, 120, 'stepping off Air into the loft');
  c.flag('water_in_loft');
  yield* waitFlag(c, 'air_in_pocket');
  yield* go(c, DROP, { noHop: true });                   // fall past the plug: it goes out
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 17 * TILE, 0, 300, 'the bay floor');
  yield* go(c, PLATE + 1.5);
  yield* pushLeft(c, PLATE - 2.6);                       // take the crate off: the wind stops
  yield* until(c, () => !windOn(c), 0, 60, 'the wind to stop');
  yield* go(c, PLATE - 1.1);
  yield* jump(c, 1, { hold: 10, steerUntil: PLATE + 1.6 }); // hop over the plate, not onto it
  yield* until(c, () => liftAt(c, 19), 0, 1500, 'the lift to come down');
  yield* go(c, LIFT);
  c.flag('aboard');
  yield* until(c, () => liftAt(c, 8), 0, 1500, 'the lift to reach the loft');
  yield* go(c, DOOR_W);
  c.flag('water_off');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 23);                                      // wait beside the thermal
  c.flag('air_ready');
  yield* waitFlag(c, 'on_head');
  yield* until(c, () => c.cx > (SHAFT - 0.1) * TILE, IN_RIGHT, 300, 'into the thermal');
  yield* until(c, () => c.cx >= SHAFT * TILE + 6, IN_RIGHT, 60, 'the middle of the shaft');
  yield* waitFlag(c, 'at_top');
  // carry Water out over the loft (her gem), then fetch her own from the far corner
  yield* until(c, () => c.ent('gem_water').s.gone && c.cx > 29.6 * TILE, IN_RIGHT | IN_JUMP, 300, "water's gem");
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 8 * TILE, 0, 300, 'landing in the loft');
  yield* go(c, 32);
  yield* jump(c, 0);
  if (!c.ent('gem_air').s.gone) throw new Error('air missed her gem');
  yield* go(c, LIFT);                                    // the lift's roof, beside the drop
  yield* until(c, () => c.cx < SHAFT * TILE, IN_LEFT | IN_JUMP, 300, 'back into the thermal'); // hop the drop
  yield* until(c, () => c.me.y < 4 * TILE, 0, 300, 'the top again');
  yield* until(c, () => c.cx < (SPARE_A + 0.6) * TILE, IN_LEFT, 300, 'into the doorstep pocket');
  c.flag('air_in_pocket');
  yield* until(c, () => c.me.grounded === 1, 0, 3000, 'landing on the doorstep');
  yield* go(c, DOOR_A);                                  // home: the lift comes down
  yield* waitFlag(c, 'aboard');
  yield* go(c, SPARE_A);                                 // out of the door: the lift goes up
  yield* waitFlag(c, 'water_off');
  yield* go(c, DOOR_A);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'air'], scripts: { water, air } }],
  roles: {
    'water,air': {
      water: 'Puts the crate on the breeze plate, rides Air up to fall past the firewall plug in the lift, then takes the crate off again so Air can land.',
      air: 'The only one the thermal lifts: carries Water up, waits in the wind over her door, and steps out of it again to send the lift up for Water.',
    },
  },
};
