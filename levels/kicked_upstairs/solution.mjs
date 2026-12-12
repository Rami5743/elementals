// Kicked Upstairs: Air is the ladder into Fire's clock pocket and waits at the foot of the dead
// draught under its mouth. Fire presses: the pocket's belt throws him out onto Air, already rising
// in the wind the same clock started; she carries him up, glides him onto the shelf and rides the
// shelf's shaft (on the same clock) until he lights the torch that opens the hatch in it. Both come back down. Fire
// stands on his trapdoor; Air presses the clock herself, is thrown into the wind alone, flies back
// up the shaft and spins the turbine at its top, which drops Fire into his door.
// Written as each player's steps (docs/SOLUTIONS.md).
import { FOREVER, IN_DOWN, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, goHome, until, wait } from '../../kit.mjs';

export const FOOT = 7;      // the draught's column, under the pocket mouth
export const BUTTON = 4;    // the clock, at the pocket's dead end
export const SHAFT = 24;    // the shelf's wind shaft: its torch, its hatch, the turbine and Air's nook
export const GRATING = 33;  // the way down from the shelf
export const HATCH = 9;     // Fire's trapdoor, over his door

export const clockOn = (c) => c.ent('clock').s.on === 1;
export const plugGone = (c) => c.ent('torch').s.on === 1;   // the torch is lit: the hatch in the shaft is open for good
export const inPocket = (p) => p.x < 7 * TILE && p.y > 12.5 * TILE && p.y < 15 * TILE;
export const upstairs = (p) => p.x > 19.5 * TILE && p.y < 10 * TILE;
export const fireOnHead = (c) => { const f = c.player('fire'), a = c.player('air'); return Math.abs(f.y + 30 - a.y) < 4 && Math.abs(f.x + 11 - (a.x + 10)) < 21; };
export const inNook = (p) => p.x > (SHAFT + 0.4) * TILE && p.x < (SHAFT + 3) * TILE && p.y < 3 * TILE;
export const onHatch = (p) => p.grounded === 1 && p.y > 16.5 * TILE && p.y < 18 * TILE && Math.abs(p.x + 11 - (HATCH + 1) * TILE) < 20;

/** Walk to the grating and drop through it to the undercroft. */
export function* dropDown(c) {
  yield* go(c, GRATING);
  yield* until(c, () => c.me.y > 10.5 * TILE, IN_DOWN, 60, 'the drop');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'the undercroft floor');
}

/** Air: walk into the shelf's shaft and ride it up until `done`. */
export function* rideTheShaft(c, done) {
  yield* go(c, SHAFT, { tol: 2 });
  yield* until(c, done, 0, 600, 'the top of the shaft');
}

/** Air: carried to the top of the west draught, glide east into the shelf, and stop steering
 *  over the shelf's shaft so that its wind takes her straight up. */
export function* glideToShelf(c) {
  const inWind = () => Math.abs(c.me.x + 10 - (FOOT + 0.5) * TILE) < 16 && c.me.y < 18 * TILE;
  if (!inWind() || !clockOn(c)) {
    // a missed run (nobody caught, or she came down short): wait for the clock to run out
    yield* until(c, () => !clockOn(c), 0, FOREVER, 'the clock to run out');
    return;
  }
  yield* until(c, () => c.me.y < 3.5 * TILE || !clockOn(c), 0, 400, 'the top of the draught');
  if (c.me.y >= 3.5 * TILE) return;
  yield* until(c, () => (upstairs(c.me) && c.me.grounded === 1) || (upstairs(c.me) && c.tx >= SHAFT + 0.4), IN_RIGHT | IN_JUMP, 400, 'the shelf');
}

/** From the foot of the draught, jump up into the pocket's mouth. */
export function* jumpIntoPocket(c) {
  for (let t = 0; t < 40 && !(c.me.grounded === 1 && inPocket(c.me)); t++) yield IN_LEFT | (t < 16 ? IN_JUMP : 0);
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'the pocket floor');
}

const fireIn = (c) => c.player('fire').y > 18.5 * TILE;
/** Upstairs with the clock run out and the hatch still shut: the run failed. */
const stranded = (c) => upstairs(c.me) && !clockOn(c) && !plugGone(c);

/** A full-height jump straight up from standing (Jump is edge-triggered: release first). */
export function* hopUp(c, hold = 16) {
  yield* wait(c, 3, 0);
  for (let t = 0; t < hold; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}
const gemTaken = (c, id) => c.ent(id).s.gone === 1;
/** The second run is under way: Air has pressed with Fire on his trapdoor (or he is already in). */
const secondRun = (c) => (plugGone(c) && clockOn(c) && onHatch(c.player('fire'))) || c.player('fire').y > 18.5 * TILE;

/** @type {import('../../kit.mjs').Companion} */
export const fire = [
  {
    say: 'Coming back down to try again',
    undoable: true,
    done: (c) => !stranded(c),
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 600, 'the shelf floor');
      yield* dropDown(c);
    },
  },
  {
    say: 'Climbing into the clock pocket off your head',
    undoable: true,
    done: (c) => plugGone(c) || inPocket(c.me) || clockOn(c) || upstairs(c.me),
    *run(c) {
      if (!fireOnHead(c) && c.me.grounded === 1 && Math.abs(c.cx - (FOOT + 0.5) * TILE) < 24) yield* go(c, FOOT + 2.5);   // off the foot, out of her way
      yield* until(c, () => Math.abs(c.player('air').x + 10 - (FOOT + 0.5) * TILE) < 6 && c.player('air').grounded === 1, 0, FOREVER, 'Air at the foot of the draught');
      if (!fireOnHead(c)) yield* climbOnto(c, 'air', 1);
      yield* wait(c, 4, 0);
      yield* jumpIntoPocket(c);
    },
  },
  {
    say: 'Pressing the clock',
    undoable: true,
    done: (c) => plugGone(c) || clockOn(c) || upstairs(c.me),
    *run(c) {
      yield* until(c, () => c.tx < BUTTON + 0.6, IN_LEFT, 300, 'the button');
      yield* until(c, () => clockOn(c), IN_INTERACT, 10, 'the clock');
    },
  },
  {
    say: 'Riding your head up to light the torch',
    undoable: true,
    done: (c) => plugGone(c),
    *run(c) {
      yield* until(c, () => plugGone(c) || !clockOn(c), 0, FOREVER, 'the torch to light');
    },
  },
  {
    say: 'Going back down',
    undoable: true,
    done: (c) => !upstairs(c.me),
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 600, 'the shelf floor');
      if (fireOnHead(c)) yield* go(c, SHAFT - 2);   // step off her head, out of her way
      yield* until(c, () => c.me.grounded === 1 && ((!upstairs(c.player('air')) && c.player('air').x < 30 * TILE) || c.player('air').inDoor === 1), 0, FOREVER, 'Air out of the way');
      yield* dropDown(c);
    },
  },
  {
    say: 'Taking my gem in the undercroft corner',
    undoable: true,
    done: (c) => gemTaken(c, 'fire_gem') || upstairs(c.me) || c.me.y > 18.5 * TILE,
    *run(c) {
      yield* go(c, 35);
      yield* hopUp(c);
    },
  },
  {
    say: 'Standing on my trapdoor',
    undoable: true,
    done: (c) => onHatch(c.me) || c.me.y > 18.5 * TILE,
    *run(c) {
      yield* until(c, () => c.player('air').x < (HATCH - 1) * TILE || c.player('air').y < 15 * TILE, 0, FOREVER, 'Air past my trapdoor');
      yield* go(c, HATCH + 0.5, { tol: 3 });
    },
  },
  {
    say: 'Waiting for your turbine to drop me in',
    done: (c) => c.me.y > 18.5 * TILE,
    *run(c) {
      yield* until(c, () => c.me.y > 18.5 * TILE, 0, FOREVER, 'the trapdoor to open');
    },
  },
  { ...goHome(HATCH + 1), *run(c) { yield* go(c, HATCH + 1, { tol: 3 }); } },
  { say: 'Home', done: () => false, *run() { yield 0; } },
];

/** @type {import('../../kit.mjs').Companion} */
export const air = [
  {
    say: 'Coming back down to try again',
    undoable: true,
    done: (c) => !stranded(c),
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 600, 'the shelf floor');
      yield* until(c, () => !upstairs(c.player('fire')) || c.player('fire').x > c.me.x, 0, 300, 'Fire out of the way');
      yield* dropDown(c);
    },
  },
  {
    say: 'Being your ladder at the foot of the draught',
    undoable: true,
    done: (c) => plugGone(c) || clockOn(c) || upstairs(c.me),
    *run(c) {
      yield* go(c, FOOT, { tol: 3 });
      yield* until(c, () => clockOn(c), 0, FOREVER, 'Fire to press the clock');
    },
  },
  {
    say: 'Carrying you up and gliding to the shelf',
    undoable: true,
    done: (c) => plugGone(c) || upstairs(c.me),
    *run(c) {
      yield* glideToShelf(c);
    },
  },
  {
    say: 'Riding the shaft so you can light the torch',
    undoable: true,
    done: (c) => plugGone(c),
    *run(c) {
      yield* go(c, SHAFT, { tol: 2 });
      yield* until(c, () => plugGone(c) || !clockOn(c), 0, FOREVER, 'the torch to light');
    },
  },
  {
    say: 'Dropping out of my nook past the turbine for your trapdoor',
    undoable: true,
    done: (c) => !(inNook(c.me) && plugGone(c) && !clockOn(c) && onHatch(c.player('fire'))),
    *run(c) {
      yield* until(c, () => c.me.grounded === 0, IN_LEFT, 60, 'off the edge of the nook');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'the bottom of the shaft');
    },
  },
  {
    say: 'Going back down to the clock',
    undoable: true,
    done: (c) => !upstairs(c.me) || c.me.inDoor === 1 || (clockOn(c) && !upstairs(c.player('fire'))),
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 600, 'the shelf floor');
      yield* until(c, () => !fireOnHead(c), 0, FOREVER, 'Fire off my head');
      yield* dropDown(c);
    },
  },
  {
    say: 'Taking my gem in the undercroft corner',
    undoable: true,
    done: (c) => gemTaken(c, 'air_gem') || upstairs(c.me) || inPocket(c.me) || clockOn(c),
    *run(c) {
      yield* go(c, 37);
      yield* hopUp(c, 30);
    },
  },
  {
    say: 'Pressing the clock myself',
    undoable: true,
    done: (c) => clockOn(c) || upstairs(c.me) || c.me.inDoor === 1,
    *run(c) {
      if (!inPocket(c.me)) {
        yield* until(c, () => c.player('fire').x > (FOOT + 1) * TILE || c.player('fire').y < 12 * TILE, 0, 600, 'Fire away from the foot');
        yield* go(c, FOOT, { tol: 4 });
        yield* wait(c, 3, 0);
        yield* jumpIntoPocket(c);
      }
      yield* until(c, () => c.tx < BUTTON + 0.6, IN_LEFT, 300, 'the button');
      yield* until(c, () => onHatch(c.player('fire')) || fireIn(c), 0, FOREVER, 'Fire on his trapdoor');
      yield* until(c, () => clockOn(c), IN_INTERACT, 10, 'the clock');
    },
  },
  {
    say: 'Flying up past the turbine to my nook',
    undoable: true,
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      if (!upstairs(c.me)) {
        if (!clockOn(c)) return;   // a run that has died under her: press again
        // the belt shoves her into the wind's corner under the mouth: steer out into the column
        yield* until(c, () => c.me.x >= FOOT * TILE + 4 || c.me.y < 11 * TILE || c.tx > FOOT + 1, IN_RIGHT, 120, 'out of the mouth');
        yield* glideToShelf(c);
      }
      if (!clockOn(c)) return;
      yield* go(c, SHAFT, { tol: 2 });
      yield* until(c, () => c.me.y < 1.5 * TILE || !clockOn(c), 0, 600, 'the top of the shaft');
      yield* until(c, () => c.me.inDoor === 1 || !clockOn(c), IN_RIGHT, 120, 'my nook');
    },
  },  { say: 'Home', done: () => false, *run() { yield 0; } },
];

// ---- Shortcuts that must fail ---------------------------------------------------------------

/** Play this player's own steps until `ready` (the steps before the one whose text starts `say`). */
export function* ownStepsUntil(c, list, say, ready) {
  const idx = list.findIndex((st) => st.say.startsWith(say));
  if (idx < 0) throw new Error(`no step "${say}"`);
  for (let g = 0; g < 20000 && !ready(c); g++) {
    const st = list.slice(0, idx).find((x) => !x.done(c));
    if (st) yield* st.run(c); else yield 0;
  }
}
let pressedAt = -1;
const watchPress = (c) => { if (clockOn(c) && pressedAt < 0) pressedAt = c.state.tick; return false; };
const CLOCK_TICKS = 470;
export let LAST_RISE = 80;   // how long before the clock ends Air steps back into the shaft
export const setLastRise = (v) => { LAST_RISE = v; };

/** One clock only: as soon as the torch is lit Fire runs for his trapdoor ... */
export const fireRacesHomeOnTheFirstClock = function* (c) {
  pressedAt = -1;
  yield* ownStepsUntil(c, fire, 'Going back down', (x) => plugGone(x));
  // off Air's head as soon as she has carried him out of the wind, then down and home
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.player('air').x + 10 - (SHAFT + 0.5) * TILE) > 20, 0, 300, 'Air out of the shaft');
  yield* dropDown(c);
  yield* go(c, HATCH + 0.5, { tol: 3 });
  yield* until(c, () => c.me.y > 18.5 * TILE, 0, 1500, 'his trapdoor to open while he stands on it');
  yield* go(c, HATCH + 1, { tol: 3 });
  yield* wait(c, 600);
};
/** ... while Air steps out of the wind with him and goes back in for her one pass of the turbine
 *  at the last moment the clock allows, so that it is still spinning as late as possible. */
export const airSavesTheTurbineForLast = function* (c) {
  yield* ownStepsUntil(c, air, 'Going back down to the clock', (x) => watchPress(x) || plugGone(x));
  // out of the wind on the grating's side, carrying him a step nearer his way down
  yield* until(c, () => c.tx > SHAFT + 1.3, IN_RIGHT, 120, 'out of the shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'the shelf floor');
  yield* until(c, () => c.player('fire').x > c.me.x + 24 || c.player('fire').y > 10.5 * TILE, IN_LEFT, 200, 'Fire off her head');
  yield* until(c, () => c.state.tick >= pressedAt + CLOCK_TICKS - LAST_RISE, 0, 900, 'the last moment');
  yield* go(c, SHAFT, { tol: 2 });
  yield* until(c, () => c.me.y < 2.2 * TILE || !clockOn(c), 0, 300, 'the top of the shaft');
  yield* until(c, () => c.me.inDoor === 1, IN_RIGHT, 120, 'her nook');
  yield* wait(c, 1500);
};

/** The fall from the nook: on the first clock Air carries Fire on up into her nook. When the wind
 *  dies Fire drops down the dead shaft and goes home to his trapdoor, and Air drops past the
 *  turbine from her nook. It lets Fire in, but nothing can take Air back up to her nook. */
export const fireWaitsOnHisTrapdoor = function* (c) {
  yield* ownStepsUntil(c, fire, 'Going back down', (x) => plugGone(x));
  yield* until(c, () => c.player('air').inDoor === 1, 0, 600, 'Air in her nook');
  yield* until(c, () => !clockOn(c), 0, 600, 'the wind to die');
  yield* until(c, () => c.me.y > 4 * TILE, IN_LEFT, 120, 'down the shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'the shelf floor');
  yield* dropDown(c);
  yield* go(c, HATCH + 0.5, { tol: 3 });
  yield* until(c, () => c.me.y > 18.5 * TILE, 0, 2000, 'his trapdoor to open');
  yield* go(c, HATCH + 1, { tol: 3 });
  yield* wait(c, 3000);
};
export const airFallsFromHerNook = function* (c) {
  yield* ownStepsUntil(c, air, 'Going back down to the clock', (x) => plugGone(x));
  yield* until(c, () => c.me.y < 2.2 * TILE || !clockOn(c), 0, 300, 'the top of the shaft');
  yield* until(c, () => c.me.inDoor === 1, IN_RIGHT, 120, 'her nook');
  yield* until(c, () => onHatch(c.player('fire')), 0, 2000, 'Fire on his trapdoor');
  yield* until(c, () => c.me.x < (SHAFT + 0.6) * TILE && c.me.grounded === 0, IN_LEFT, 60, 'off the edge of the nook');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'the bottom of the shaft');
  // and try to get home again without a clock: stand in the dead shaft and jump
  for (let k = 0; k < 4; k++) { yield* go(c, SHAFT, { tol: 2 }); yield* wait(c, 3, 0); for (let t = 0; t < 30; t++) yield IN_JUMP; yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing'); }
  yield* until(c, () => c.me.inDoor === 1, 0, 600, 'a way back up to her nook with no clock');
};

/** Air presses the first clock herself: she is thrown into the wind alone, and Fire, waiting at
 *  the foot of the draught, has no way onto her head. */
export const airPressesFirst = function* (c) {
  yield* go(c, FOOT, { tol: 4 });
  yield* wait(c, 3, 0);
  yield* jumpIntoPocket(c);
  yield* until(c, () => c.tx < BUTTON + 0.6, IN_LEFT, 300, 'the button');
  yield* until(c, () => c.player('fire').grounded === 1 && Math.abs(c.player('fire').x + 11 - (FOOT + 0.5) * TILE) < 12, 0, 600, 'Fire at the foot');
  yield* until(c, () => clockOn(c), IN_INTERACT, 10, 'the clock');
  yield* until(c, () => c.me.x >= FOOT * TILE + 4 || c.me.y < 11 * TILE, IN_RIGHT, 120, 'out of the mouth');
  yield* glideToShelf(c);
  yield* go(c, SHAFT, { tol: 2 });
  yield* until(c, () => plugGone(c), 0, 2400, 'Fire to light the torch');
};
export const fireJumpsForHerHead = function* (c) {
  yield* until(c, () => inPocket(c.player('air')), 0, 600, 'Air in the pocket');
  yield* go(c, FOOT, { tol: 3 });
  yield* until(c, () => clockOn(c), 0, 1200, 'Air to press');
  for (let k = 0; k < 8; k++) { yield* wait(c, 3, 0); for (let t = 0; t < 16; t++) yield IN_JUMP; yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing'); }
  yield* wait(c, 2400);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      companions: { fire, air },
      shortcuts: [
        { name: 'One clock: Fire races home while Air saves her pass of the turbine for the last moment', scripts: { fire: fireRacesHomeOnTheFirstClock, air: airSavesTheTurbineForLast }, maxTicks: 3000 },
        { name: 'Air drops Fire in by falling past the turbine from her nook, with no clock', scripts: { fire: fireWaitsOnHisTrapdoor, air: airFallsFromHerNook }, maxTicks: 4000 },
        { name: 'Air presses the first clock and Fire tries to board her in the wind', scripts: { fire: fireJumpsForHerHead, air: airPressesFirst }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'air,fire': {
      fire: 'Presses the clock and is thrown onto Air; lights the torch under the hatch in the shelf shaft from her head; waits on his trapdoor.',
      air: 'Ladder, catcher, lift and glider; presses the clock herself the second time and spins the turbine that drops Fire into his door.',
    },
  },
};
