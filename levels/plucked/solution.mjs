// Plucked: the solution, one script per player, sequenced with flags.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_INTERACT, IN_DOWN, TILE, go, until, wait, waitFlag, drop, leap } from '../../kit.mjs';

const stone = (c) => c.ent('stone').s;
const gateOpen = (c) => c.ent('gate').s.open >= 60;
export const stoneHome = (c) => stone(c).x < 13.6 * TILE && stone(c).y > 5.5 * TILE && stone(c).y < 7 * TILE;
export const stoneInF = (c) => stone(c).x > 31 * TILE && stone(c).y > 15.5 * TILE;
export const stoneClear = (c) => stone(c).x > 16 * TILE;

const W = (c) => c.player('water');
export const waterLifted = (c) => {
  const x = W(c).x / TILE, feet = (W(c).y + 30) / TILE;
  return (x > 19 && x < 30 && feet > 3.5 && feet <= 8.2) || (x > 25.4 && x < 28.5 && feet < 14.5 && feet > 4);
};
export const waterInF = (c) => W(c).x > 29 * TILE && W(c).y + 30 >= 18 * TILE && W(c).grounded === 1;
export const waterLeftBehind = (c) => W(c).x < 16 * TILE && W(c).grounded === 1 && stone(c).x > 20 * TILE;
const settled = (c) => stoneInF(c) && Math.abs(stone(c).vx || 0) < 0.05;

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

/** Port the stone from the lift in F back to the pocket: lift, corridor, drop. Earth starts in F. */
export function* earthPorts(c) {
  yield* until(c, () => stone(c).x <= 31.1 * TILE || c.tx <= 32.55, IN_LEFT, 600, 'the stone onto the lift');
  yield* wait(c, 4);
  yield* until(c, () => c.ent('lift_btn').s.on === 1, IN_INTERACT, 10, 'the lift button');
  yield* until(c, () => c.ent('lift').s.d >= 16 * TILE - 1, 0, 400, 'the lift at the top');
  yield* until(c, () => stone(c).y > 3.6 * TILE || c.tx < 14.42, IN_LEFT, 900, 'the stone into the drop');
  yield* until(c, () => stoneHome(c), 0, 200, 'the stone home in the pocket');
  yield* go(c, 32, { noHop: true });
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, 0, 600, 'earth down the shaft again');
}

/**
 * The three scripts, with optional mistakes for recovery.mjs and the shortcuts:
 *  late      Earth steps off the scale too late on Water's ride (she crosses into F instead)
 *  early     Earth steps off before the stone is out of the gate (it stays, or goes without her)
 *  noScale   Fire boards and Water holds before Earth is on the scale (nothing opens)
 *  runAhead  Water holds right while riding with the wind stilled, then tries to walk back to the wind
 */
export function make(m = {}) {
  const earth = function* (c) {
    yield* earthDownToF(c);
    yield* go(c, 34, { noHop: true });
    yield* hopTo(c, 34, 1, 16);                      // his gem over his door
    if (m.noScale) yield* until(c, () => c.has('nothing-opened'), 0, 2000, 'the others to find the gate shut');
    yield* go(c, 35, { noHop: true });               // onto the scale: the wind dies, one key in
    c.flag('earth-on-scale');
    yield* waitFlag(c, 'fire-off');
    yield* earthPorts(c);
    c.flag('stone-home');
    for (let attempt = 0; ; attempt++) {
      yield* go(c, 34, { noHop: true });
      yield* waitFlag(c, 'fire-holding');
      yield* until(c, () => c.has('water-aboard-' + attempt), 0, 4000, 'water aboard');
      yield* go(c, 35, { noHop: true });             // second key: the gate opens, the wind dies
      if (m.early && attempt === 0) {
        yield* until(c, () => gateOpen(c), 0, 100, 'the gate');
        yield* go(c, 34, { noHop: true });           // the mistake: off before the stone is out
      } else if ((m.late || m.runAhead) && attempt === 0) {
        yield* until(c, () => stoneInF(c), 0, 600, 'the stone in F');   // the mistake: never off in time
        yield* go(c, 34, { noHop: true });
      } else {
        yield* until(c, () => stoneClear(c), 0, 200, 'the stone out of the gate');
        yield* go(c, 34, { noHop: true });           // off the scale: the wind blows as she passes
      }
      yield* until(c, () => waterLifted(c) || ((waterInF(c) || waterLeftBehind(c)) && settled(c)), 0, 900, 'the ride to end');
      if (waterLifted(c)) break;
      yield* earthPorts(c);                          // the stone went down without lifting her: haul it home again
      c.flag('stone-home-' + (attempt + 1));
    }
    yield* go(c, 34, { noHop: true });
  };

  const fire = function* (c) {
    yield* go(c, 6, { noHop: true });                // his gem, while Earth heads down
    yield* go(c, 12, { noHop: true });
    yield* hopTo(c, 13, 1, 8);                       // onto the stone
    c.flag('fire-aboard');
    if (m.noScale) {
      yield* wait(c, 120);
      c.flag('nothing-opened');                      // the gate wants a second key: Earth's
    }
    yield* until(c, () => stoneInF(c) && Math.abs(c.me.vx) < 0.1, 0, 2400, 'the ride to the far bank');
    yield* wait(c, 10);
    yield* go(c, 38, { noHop: false });              // over Earth, into the lava alcove
    c.flag('fire-off');
    yield* waitFlag(c, 'stone-home');
    yield* until(c, () => waterLifted(c), IN_INTERACT, 6000, 'water lifted');
    yield* go(c, 36, { noHop: true });
  };

  const water = function* (c) {
    yield* go(c, 7, { noHop: true });
    yield* drop(c);                                  // into her cell
    yield* until(c, () => c.me.grounded === 1 && c.bottom >= 9 * TILE - 1, 0, 60, 'water in her cell');
    yield* waitFlag(c, 'fire-aboard');
    yield* until(c, () => stoneClear(c), IN_INTERACT, 2500, 'the stone out of the gate');
    yield* wait(c, 5);
    yield* hopTo(c, 7, 1, 14);                       // back up through the ledge
    yield* until(c, () => c.bottom <= 7 * TILE + 1 && c.me.grounded === 1, 0, 60, 'water out of her cell');
    yield* waitFlag(c, 'stone-home');
    let aboard = false;
    for (let attempt = 0; ; attempt++) {
      if (!aboard) {
        if (attempt > 0) yield* waitFlag(c, 'stone-home-' + attempt);
        yield* go(c, 12, { noHop: true });
        yield* hopTo(c, 13, 1, 8);                   // aboard
      }
      aboard = false;
      c.flag('fire-holding');
      c.flag('water-aboard-' + attempt);
      if (m.runAhead && attempt === 0) {
        yield* until(c, () => stone(c).x > 22 * TILE, 0, 600, 'the stone down the run');
        yield* until(c, () => c.tx > 33 || c.me.dead, IN_RIGHT, 400, 'water ahead into F');
        yield* until(c, () => c.tx < 27.5, IN_LEFT | (c.state.tick % 20 < 10 ? IN_JUMP : 0), 300, 'water back up to the wind');
      }
      yield* until(c, () => waterLifted(c) || waterInF(c) || waterLeftBehind(c), 0, 900, 'the wind');
      if (waterLifted(c)) break;
      if (waterInF(c)) {                             // she crossed instead: wait for the stone, then up the shaft
        yield* go(c, 34.6, { noHop: false });
        yield* waitFlag(c, 'stone-home-' + (attempt + 1));
        yield* go(c, 32, { noHop: false });
        yield* until(c, () => c.bottom < 4 * TILE, IN_JUMP, 300, 'up the shaft');
        yield* until(c, () => c.bottom <= 3 * TILE + 1 && c.me.grounded === 1, IN_LEFT, 120, 'into the corridor');
        yield* go(c, 14.6, { noHop: true });
        yield* until(c, () => c.me.grounded === 0, IN_LEFT, 60, 'into the drop');
        yield* until(c, () => c.me.grounded === 1, 0, 200, 'down onto the stone');
        aboard = true;                               // she lands on the stone in the pocket
      } else {
        yield* go(c, 11, { noHop: true });           // left behind: out of the way of the stone's drop
      }
    }
    yield* until(c, () => c.bottom <= 5 * TILE, 0, 300, 'up into the loft');
    yield* go(c, 29, { noHop: true });               // her gem in the far corner
    yield* go(c, 21, { noHop: true });
  };
  return { fire, water, earth };
}

const { fire, water, earth } = make();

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

// Water props the release gate with her head (Fire's and Earth's keys open it once), the stone is
// hauled home against her, and she hops aboard with the wind blowing and nobody on the scale.
const fireHoldsForThePropThenStays = function* (c) {
  yield* go(c, 12, { noHop: true });
  yield* hopTo(c, 13, 1, 8);
  c.flag('fire-aboard');
  yield* until(c, () => stoneInF(c) && Math.abs(c.me.vx) < 0.1, 0, 1500, 'the ride to the far bank');
  yield* go(c, 38, { noHop: false });
  c.flag('fire-off');
  yield* until(c, () => c.has('water-propping'), IN_INTERACT, 3000, 'water under the gate');
};
const earthOpensForThePropThenPorts = function* (c) {
  yield* earthDownToF(c);
  yield* go(c, 35, { noHop: true });
  c.flag('earth-on-scale');
  yield* waitFlag(c, 'water-propping');
  yield* wait(c, 30);
  yield* until(c, () => stone(c).x <= 31.1 * TILE || c.tx <= 32.55, IN_LEFT, 400, 'the stone onto the lift');
  yield* wait(c, 4);
  yield* until(c, () => c.ent('lift_btn').s.on === 1, IN_INTERACT, 10, 'the lift button');
  yield* until(c, () => c.ent('lift').s.d >= 16 * TILE - 1, 0, 400, 'the lift at the top');
  yield* until(c, () => stone(c).y > 3.6 * TILE || c.tx < 14.42, IN_LEFT, 900, 'the stone into the drop');
  yield* go(c, 32, { noHop: true });
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, 0, 600, 'earth down');
  yield* go(c, 34, { noHop: true });
};
const waterPropsTheGate = function* (c) {
  yield* go(c, 7, { noHop: true });
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 9 * TILE - 1, 0, 60, 'water in her cell');
  yield* waitFlag(c, 'fire-aboard');
  yield* until(c, () => stoneClear(c), IN_INTERACT, 1500, 'the stone out of the gate');
  yield* wait(c, 5);
  yield* hopTo(c, 7, 1, 14);
  yield* waitFlag(c, 'fire-off');
  yield* until(c, () => gateOpen(c), 0, 600, 'the gate on fire and earth');
  yield* go(c, 14.5, { noHop: true });               // under the gate
  c.flag('water-propping');
  yield* until(c, () => stone(c).x < 13.8 * TILE && stone(c).y > 5.5 * TILE, 0, 3000, 'the stone home against her');
  yield* wait(c, 20);
  yield* hopTo(c, 13, -1, 10);                       // onto the stone
  yield* until(c, () => c.bottom < 8 * TILE && c.tx > 24, 0, 600, 'water lifted into the loft');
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
      { name: 'Water runs ahead off the stone with the wind stilled, then makes back up for the wind', maxTicks: 5000,
        scripts: make({ runAhead: 1 }) },
      { name: 'Water props the release gate with her head and boards the stone when it comes home', maxTicks: 5000,
        scripts: { fire: fireHoldsForThePropThenStays, water: waterPropsTheGate, earth: earthOpensForThePropThenPorts } },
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
