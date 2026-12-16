// Plucked: the solution, one script per player, sequenced with flags.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_INTERACT, IN_DOWN, TILE, go, until, wait, waitFlag, drop, leap } from '../../kit.mjs';

const stone = (c) => c.ent('stone').s;
const gateOpen = (c) => c.ent('gate').s.open >= 60;
export const stoneHome = (c) => stone(c).x < 13.6 * TILE && stone(c).y > 5.5 * TILE && stone(c).y < 7 * TILE;
export const stoneInF = (c) => stone(c).x > 31 * TILE && stone(c).y > 15.5 * TILE;
export const stoneClear = (c) => stone(c).x > 16 * TILE;

/** Hop straight up, drifting `dir` until the centre passes `x`, and land. */
export function* hopTo(c, x, dir, hold = 14, max = 120) {
  const goal = x * TILE + TILE / 2;
  let t = 0;
  for (; t < max; t++) {
    const far = dir > 0 ? c.cx < goal - 2 : c.cx > goal + 2;
    yield (t < hold ? IN_JUMP : 0) | (far ? (dir > 0 ? IN_RIGHT : IN_LEFT) : 0);
    if (t > 4 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} could not hop to ${x} (at ${c.tx.toFixed(2)})`);
}

/** Earth: from the start hall up the ledge, through the hole, along the corridor and down the shaft. */
export function* earthDownToF(c) {
  yield* go(c, 4);
  yield* hopTo(c, 3, -1, 14);                        // onto the ledge
  yield* until(c, () => c.bottom <= 5 * TILE + 1 && c.me.grounded === 1, 0, 60, 'earth on the ledge');
  yield* go(c, 2.5, { noHop: true, tol: 3 });       // under the middle of the hole
  yield* hopTo(c, 4, 1, 20);                         // up through the hole onto the corridor
  yield* until(c, () => c.bottom <= 3 * TILE + 1 && c.me.grounded === 1, 0, 60, 'earth in the corridor');
  yield* go(c, 12.3, { noHop: true, tol: 2 });
  yield* hopTo(c, 14, 1, 14);                        // over the drop to the pocket
  yield* go(c, 32, { noHop: true });                 // into the shaft: Earth falls through the wind
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, 0, 300, 'earth down the shaft');
}

const earth = function* (c) {
  yield* earthDownToF(c);
  yield* go(c, 34, { noHop: true });
  yield* hopTo(c, 34, 1, 16);                        // his gem over his door
  yield* go(c, 35, { noHop: true });                 // onto the scale: the wind dies, one key in
  c.flag('earth-on-scale');
  yield* waitFlag(c, 'fire-off');
  // port the stone: push it to the left end of the lift, ride up, push it home along the corridor
  yield* until(c, () => stone(c).x <= 31.1 * TILE || c.tx <= 32.55, IN_LEFT, 400, 'the stone onto the lift');
  yield* wait(c, 4);
  yield* until(c, () => c.ent('lift_btn').s.on === 1, IN_INTERACT, 10, 'the lift button');
  yield* until(c, () => c.ent('lift').s.d >= 16 * TILE - 1, 0, 400, 'the lift at the top');
  yield* until(c, () => stone(c).y > 3.6 * TILE || c.tx < 14.42, IN_LEFT, 900, 'the stone into the drop');
  yield* until(c, () => stoneHome(c), 0, 200, 'the stone home in the pocket');
  c.flag('stone-home');
  yield* go(c, 32, { noHop: true });
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, 0, 600, 'earth down the shaft again');
  yield* go(c, 34, { noHop: true });
  yield* waitFlag(c, 'fire-holding');
  yield* waitFlag(c, 'water-aboard');
  yield* go(c, 35, { noHop: true });                 // second key: the gate opens, the wind dies
  yield* until(c, () => stoneClear(c), 0, 200, 'the stone out of the gate');
  yield* go(c, 34, { noHop: true });                 // off the scale: the wind blows as she passes
};

const fire = function* (c) {
  yield* go(c, 6, { noHop: true });                  // his gem, while Earth heads down
  yield* go(c, 12, { noHop: true });
  yield* hopTo(c, 13, 1, 8);                         // onto the stone
  c.flag('fire-aboard');
  yield* until(c, () => stoneInF(c) && Math.abs(c.me.vx) < 0.1, 0, 900, 'the ride to the far bank');
  yield* wait(c, 10);
  yield* go(c, 38, { noHop: false });                // over Earth, into the lava alcove
  c.flag('fire-off');
  yield* waitFlag(c, 'stone-home');
  yield* waitFlag(c, 'water-aboard');
  c.flag('fire-holding');
  yield* until(c, () => stoneClear(c), IN_INTERACT, 900, 'the stone out of the gate');
  yield* go(c, 36, { noHop: true });
};

const water = function* (c) {
  yield* go(c, 7, { noHop: true });
  yield* drop(c);                                    // into her cell
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 9 * TILE - 1, 0, 60, 'water in her cell');
  yield* waitFlag(c, 'fire-aboard');
  yield* until(c, () => stoneClear(c), IN_INTERACT, 1500, 'the stone out of the gate');
  yield* wait(c, 5);
  yield* hopTo(c, 7, 1, 14);                         // back up through the ledge
  yield* until(c, () => c.bottom <= 7 * TILE + 1 && c.me.grounded === 1, 0, 60, 'water out of her cell');
  yield* waitFlag(c, 'stone-home');
  yield* go(c, 12, { noHop: true });
  yield* hopTo(c, 13, 1, 8);                         // aboard
  c.flag('water-aboard');
  yield* until(c, () => c.bottom < 8 * TILE && c.me.grounded === 0, 0, 900, 'the wind');
  yield* until(c, () => c.bottom <= 5 * TILE, 0, 300, 'up into the loft');
  yield* go(c, 29, { noHop: true });                 // her gem in the far corner
  yield* go(c, 21, { noHop: true });
};

// ---- shortcuts that must fail ----------------------------------------------------------------

/** A light player climbs into the corridor and tries to go down the lift shaft to the far bank. */
export function* lightUpToTheCorridor(c) {
  yield* go(c, 4);
  yield* hopTo(c, 3, -1, 14);
  yield* until(c, () => c.bottom <= 5 * TILE + 1 && c.me.grounded === 1, 0, 60, 'on the ledge');
  yield* go(c, 2.5, { noHop: true, tol: 3 });
  yield* hopTo(c, 4, 1, 20);
  yield* until(c, () => c.bottom <= 3 * TILE + 1 && c.me.grounded === 1, 0, 60, 'in the corridor');
  yield* go(c, 12.3, { noHop: true, tol: 2 });
  yield* hopTo(c, 14, 1, 14);
}
const fireDownTheShaft = function* (c) {
  yield* lightUpToTheCorridor(c);
  yield* go(c, 30, { noHop: true });
  yield* until(c, () => c.bottom >= 18 * TILE, IN_RIGHT | IN_DOWN, 900, 'fire down the lift shaft');
};
const fireRidesTheLiftDown = function* (c) {
  yield* until(c, () => c.player('earth').y + 30 >= 17 * TILE - 1, 0, 3000, 'earth down');
  yield* lightUpToTheCorridor(c);
  yield* go(c, 30, { noHop: true });
  c.flag('fire-at-shaft');
  yield* until(c, () => c.ent('lift').s.d >= 16 * TILE - 1, 0, 3000, 'the lift at the top');
  yield* until(c, () => c.tx >= 32, IN_RIGHT, 60, 'onto the lift');
  yield* until(c, () => c.bottom >= 18 * TILE, 0, 900, 'fire carried down on the lift');
};
const earthSendsTheLiftUp = function* (c) {
  yield* earthDownToF(c);
  yield* go(c, 32, { noHop: true });
  yield* waitFlag(c, 'fire-at-shaft');
  yield* until(c, () => c.ent('lift_btn').s.on === 1, IN_INTERACT, 10, 'the lift button');
  yield* until(c, () => c.bottom < 12 * TILE, 0, 400, 'earth up');
  yield* until(c, () => c.ent('lift').s.d < 1, 0, 900, 'the lift back down');
  yield* go(c, 35, { noHop: true });
};
const waterWaits = function* (c) { yield* wait(c, 10); };

// Water walks down the run behind the open gate (Fire's and Earth's keys) to reach the wind on foot.
const earthHoldsTheScale = function* (c) {
  yield* earthDownToF(c);
  yield* go(c, 35, { noHop: true });
  c.flag('earth-on-scale');
  yield* waitFlag(c, 'fire-off');
  c.flag('stone-home');                              // (not true: nobody ports it in this attempt)
};
const fireCrossesThenHolds = function* (c) {
  yield* go(c, 12, { noHop: true });
  yield* hopTo(c, 13, 1, 8);
  c.flag('fire-aboard');
  yield* until(c, () => stoneInF(c) && Math.abs(c.me.vx) < 0.1, 0, 1500, 'the ride to the far bank');
  yield* go(c, 38, { noHop: false });
  c.flag('fire-off');
  yield* until(c, () => c.has('water-below'), IN_INTERACT, 3000, 'water down the run');
};
const waterWalksTheRun = function* (c) {
  yield* go(c, 7, { noHop: true });
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 9 * TILE - 1, 0, 60, 'water in her cell');
  yield* waitFlag(c, 'fire-aboard');
  yield* until(c, () => stoneClear(c), IN_INTERACT, 1500, 'the stone out of the gate');
  yield* wait(c, 5);
  yield* hopTo(c, 7, 1, 14);
  yield* waitFlag(c, 'fire-off');
  yield* until(c, () => gateOpen(c), 0, 600, 'the gate on fire and earth');
  yield* go(c, 15.4, { noHop: true });               // down the run behind the gate
  c.flag('water-below');
  yield* until(c, () => c.tx >= 19, IN_RIGHT | IN_JUMP, 120, 'water over the sludge');
  yield* go(c, 26, { noHop: false, max: 600 });
  yield* until(c, () => c.bottom < 8 * TILE, 0, 900, 'water lifted into the loft');
  yield* go(c, 21, { noHop: true });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth'],
    scripts: { fire, water, earth },
    shortcuts: [
      { name: 'Fire drops down the lift shaft instead of riding the stone', maxTicks: 3000,
        scripts: { fire: fireDownTheShaft, water: waterWaits, earth: waterWaits } },
      { name: 'Fire rides the lift down from the corridor while Earth sends it up', maxTicks: 4000,
        scripts: { fire: fireRidesTheLiftDown, water: waterWaits, earth: earthSendsTheLiftUp } },
      { name: 'Water walks down the run behind the open gate and makes for the wind on foot', maxTicks: 4000,
        scripts: { fire: fireCrossesThenHolds, water: waterWalksTheRun, earth: earthHoldsTheScale } },
    ],
  }],
  roles: {
    'fire,water,earth': {
      fire: 'Crosses with the wind stilled, then holds the far key in the lava so Water can be sent.',
      water: 'Holds the home key for Fire\'s crossing, then rides the stone and is plucked into the loft.',
      earth: 'Stills the wind from the scale, carries the stone back by lift and corridor, and steps off the scale as Water passes.',
    },
  },
};
