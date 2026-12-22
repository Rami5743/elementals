// Wrong Floor: the stone rises on the rope only while Earth rides the counterweight pan down, and
// only Earth can push it off at the top. Air's turbine opens the brake while it passes and the
// brake keeps it up there; Fire flies Earth back up the lava flue to unload it.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';

const T = TILE;
const UP_FLOOR = 6 * T;     // feet standing in the upper hall
const DOWN_FLOOR = 20 * T;  // feet standing in the lower hall
const cageY = (c) => c.ent('rope').s.y;          // the cage's platform (second platform)
const cageDown = (c) => cageY(c) >= 20 * T;
const cageUp = (c) => cageY(c) <= 8 * T;
const brakeShut = (c) => c.ent('brake').s.open === 0;
const stone = (c) => c.ent('stone').s;
const on = (c, e) => c.player(e);

/** Walk to x and drop into the pan pit, then wait to land on the pan (anywhere below the hall). */
function* intoPit(c, x) {
  yield* go(c, x, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom > UP_FLOOR, 0, 300, 'the pan');
}

/** Ride the pan down until it rests at the bottom. */
function* rideDown(c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === DOWN_FLOOR, 0, 900, 'the pan at the bottom');
}

/** Fire: stand on the bank, wait for a rider, then walk into the flue and fly up. */
function* fireFlies(c, rider, flag) {
  yield* go(c, 4);
  yield* until(c, () => c.has(flag), 0, 900, `${rider} aboard`);
  // Into the lava and the gale.
  yield* until(c, () => c.cx < 1.6 * T, IN_LEFT, 200, 'the flue');
  // Rise to the roof, then steer right over the parapet.
  yield* until(c, () => c.me.y < 2.2 * T, 0, 400, 'the top of the flue');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === UP_FLOOR, IN_RIGHT, 400, 'the upper hall');
}

/** A rider: climb onto Fire on the bank and stay on him up the flue and into the upper hall. */
function* rideFire(c, flag) {
  yield* go(c, 5);
  yield* until(c, () => Math.abs(on(c, 'fire').x / T - 4) < 0.3 && on(c, 'fire').grounded, 0, 900, 'fire on the bank');
  yield* climbAboard(c, 'fire');
  c.flag(flag);
  yield* rideAlong(c, 'fire', () => on(c, 'fire').grounded === 1 && on(c, 'fire').y + 30 === UP_FLOOR && on(c, 'fire').x > 3.2 * T, 1200);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. Down with Fire, so that there is somebody downstairs to bring him back up.
  yield* intoPit(c, 6);
  yield* rideDown(c);
  // 2. Over the bump to the far side of the stone, and wait for the empty cage to come down.
  yield* go(c, 12);
  yield* jump(c, 1, { steerUntil: 19 });
  yield* go(c, 19);
  yield* until(c, () => cageDown(c), 0, 600, 'the cage down');
  // 3. Load the stone.
  yield* until(c, () => stone(c).x <= 14 * T + 2, IN_LEFT, 600, 'the stone on the cage');
  yield* wait(c, 10);
  c.flag('loaded');
  // 4. Fire carries him up.
  yield* jump(c, -1, { steerUntil: 12 });
  yield* rideFire(c, 'earthOnFire1');
  // 5. Into the pan pit with Fire and Water.
  yield* intoPit(c, 6);
  c.flag('ePit');
  yield* rideDown(c);
  // 7. Off only once the brake is shut under the stone.
  yield* until(c, () => cageUp(c) && brakeShut(c) && c.has('airDone'), 0, 900, 'the brake under the stone');
  yield* wait(c, 20);
  // 8. Up again on Fire.
  yield* rideFire(c, 'earthOnFire2');
  // 9. Into the tunnel behind the stone, push it onto the plate.
  yield* go(c, 13, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 8 * T, IN_DOWN, 200, 'the tunnel');
  yield* until(c, () => stone(c).x >= 19 * T, IN_RIGHT, 600, 'the stone on the plate');
  yield* wait(c, 10);
  // 10. Back out and home.
  yield* go(c, 13, { noHop: true });
  yield* jump(c, 0, { hold: 30 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === UP_FLOOR, IN_RIGHT, 200, 'out of the tunnel');
  yield* until(c, () => c.ent('gate').s.open >= 150, 0, 600, 'the gate');
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* intoPit(c, 8);
  yield* rideDown(c);
  yield* go(c, 5);
  yield* until(c, () => c.has('loaded'), 0, 900, 'the stone loaded');
  yield* fireFlies(c, 'earth', 'earthOnFire1');
  yield* go(c, 9);
  yield* until(c, () => c.has('ePit'), 0, 600, 'earth in the pit');
  yield* intoPit(c, 8);
  yield* rideDown(c);
  yield* until(c, () => cageUp(c) && brakeShut(c) && c.has('airDone'), 0, 900, 'the brake under the stone');
  yield* fireFlies(c, 'earth', 'earthOnFire2');
  yield* go(c, 21);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.has('ePit'), 0, 2400, 'earth in the pit');
  yield* intoPit(c, 7);
  yield* rideDown(c);
  yield* until(c, () => cageUp(c) && brakeShut(c) && c.has('airDone'), 0, 900, 'the brake under the stone');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 15);
  yield* until(c, () => c.has('ePit'), 0, 2400, 'earth in the pit');
  // Spin the turbine while the stone passes the brake, then let it shut.
  yield* until(c, () => cageUp(c), IN_RIGHT, 900, 'the stone up');
  yield* go(c, 13);
  c.flag('airDone');
  yield* until(c, () => brakeShut(c), 0, 300, 'the brake shut');
  yield* go(c, 23);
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
      fire: 'Weighs on the pan and is the only one who can fly Earth back up the lava flue.',
      water: 'The third weight: Earth and Fire only tie the loaded cage, and Air is half a body on a rope.',
      earth: 'Loads the stone, weighs it up as the heavy end of the counterweight, and unloads it at the top.',
      air: 'Spins the turbine that lets the brake open while the stone passes, upstairs.',
    },
  },
};
