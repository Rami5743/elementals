// Head-On: each end of the crawl opens only while BOTH timed buttons on the FAR bank run, so every
// opening takes all four presses, and the one who goes east and the one who goes west run at each
// other down a one-tile crawl. They pass at the loft in the middle: the east-bound runner jumps up
// into it, the other walks under.
//
// Every button lies at the dead end of a one-tile pocket whose floor is a belt the button itself
// runs, faster than anyone walks: the press sweeps the presser out, and nobody gets back to the
// button until its clock has run out. So a clock cannot be renewed while it runs.
//
// Fire must cross east first, because Air's home opens only to her plate (up a draught that lifts
// nobody else) while the torch beside it burns, and only Fire lights it; Water must cross west
// first, because only she puts out the fire wall over the pit of Earth's heavy plate. Then Air and
// Earth go out to their keys and come home. Three windows:
//   1. Fire east, Water west.   2. Air east, Earth west.   3. Earth east, Air west.
// In each, the runner presses the near pocket over the crawl's mouth, and the stayer the far one.
import {
  FOREVER, IN_LEFT, IN_RIGHT, TILE, companionScript, go, goHome, gone, interact, jump, run, until, wait,
} from '../../kit.mjs';

const WIDTH = { fire: 22, water: 22, earth: 26, air: 20 };
const ALL = ['fire', 'water', 'earth', 'air'];
const P = (c, el) => c.player(el);
export const tx = (c, el) => (P(c, el).x + WIDTH[el] / 2) / TILE;
const feet = (c, el) => P(c, el).y + (el === 'air' ? 28 : 30);
const on = (c, id) => c.ent(id).s.on === 1;

/** Which bank a player is on: 'W', 'E', or 'C' (in the crawl or its loft). */
export function side(c, el) {
  const x = tx(c, el), up = feet(c, el) <= 15 * TILE + 1;
  if (x < 15 || (up && x < 12.5)) return 'W';
  if (x >= 28 || (up && x > 27.5)) return 'E';
  return 'C';
}

// The buttons: where the presser stands, and which row their feet are on.
const BUTTON = {
  bw1: { x: 1.5, floor: 17 }, // west wall pocket (far from the mouth)
  bw2: { x: 11.5, floor: 15 }, // west pocket over the mouth (near)
  be1: { x: 28.5, floor: 15 }, // east pocket over the mouth (near)
  be2: { x: 38.5, floor: 17 }, // east wall pocket (far)
};
// Who presses what in each window, and who runs which way.
const WINDOW = {
  1: { bw1: 'air', bw2: 'fire', be1: 'water', be2: 'earth', east: 'fire', west: 'water' },
  2: { bw1: 'water', bw2: 'air', be1: 'earth', be2: 'fire', east: 'air', west: 'earth' },
  3: { bw1: 'water', bw2: 'earth', be1: 'air', be2: 'fire', east: 'earth', west: 'air' },
  // The two-window shortcut's doubled first window: Fire and Air east, Earth and Water west.
  D: { bw1: 'air', bw2: 'fire', be1: 'earth', be2: 'water' },
  // The natural wrong order (recovery.mjs): Air and Earth go first, find their keys under the ice
  // and the fire wall, and Fire and Water cross second; the third window is the usual one.
  X1: { bw1: 'fire', bw2: 'air', be1: 'earth', be2: 'water', east: 'air', west: 'earth' },
  X2: { bw1: 'earth', bw2: 'fire', be1: 'water', be2: 'air', east: 'fire', west: 'water' },
};
const crossed = (c, w) => side(c, WINDOW[w].east) === 'E' && side(c, WINDOW[w].west) === 'W';
// Standing at the button means pressed against the pocket's dead end, where it is.
const WALL = { bw1: [32, -1], bw2: [384, 1], be1: [896, -1], be2: [1248, 1] };
export const at = (c, el, id) => {
  const p = P(c, el), [wx, side] = WALL[id];
  const touching = side < 0 ? p.x <= wx + 1 : p.x + WIDTH[el] >= wx - 1;
  return touching && Math.abs(feet(c, el) - BUTTON[id].floor * TILE) < 2 && p.grounded === 1;
};
/** Everybody stands at their button for window w. */
export const ready = (c, w) => ['bw1', 'bw2', 'be1', 'be2'].every((id) => at(c, WINDOW[w][id], id));

/** Down off a landing or a home ledge onto the hall floor. */
function* toHallFloor(c, west) {
  const mid = west ? 5.5 : 35.6;
  for (let i = 0; i < 120 && c.bottom < 17 * TILE - 2; i++) yield c.tx < mid ? IN_RIGHT : IN_LEFT;
  yield 0;
}

/** Into the pocket of button `id` (the belt is stopped: its clock has run out). */
export function* toButton(c, id) {
  const b = BUTTON[id];
  if (b.floor === 15) {
    const west = b.x < 20;
    const landing = west ? 8 : 31;
    const onLanding = () => Math.abs(c.bottom - 15 * TILE) <= 2 && (west ? c.tx > 7.5 && c.tx < 12 : c.tx > 28 && c.tx < 32.5);
    while (!onLanding()) { // on the hall floor (or a home ledge): up onto the landing
      yield* toHallFloor(c, west);
      const from = west ? 7.1 : 32.9;
      yield* walkTo(c, from);
      while (Math.abs(c.tx - from) > 0.15) yield c.tx < from ? IN_RIGHT : IN_LEFT;
      yield* jump(c, west ? 1 : -1, { steerUntil: landing + 0.5 });
    }
  }
  // Walk into the pocket, toward its dead end, where the button is (the rest is held into it).
  if (b.floor === 17) yield* toHallFloor(c, b.x < 20);
  const near = b.x + (b.x < 20 === (b.floor === 17) ? 0.6 : -0.6);
  if (b.floor === 17) yield* walkTo(c, near); else yield* go(c, near);
}

/** Press button `id` together with the other three for window w (again if a clock ran out). */
function* press(c, w, id) {
  while (!on(c, id)) {
    yield* toButton(c, id);
    // Hold into the dead end until everyone stands at a button, then press on the same beat.
    const dir = BUTTON[id].x < 20 === (BUTTON[id].floor === 17) ? IN_LEFT : IN_RIGHT;
    while (!on(c, id) && !(ready(c, w) && c.state.tick % 30 === 0)) yield dir;
    if (!on(c, id)) yield* interact(c);
    yield* wait(c, 2);
  }
}

/** Step for a player who presses and stays on their bank: done once both runners are across. */
export const stay = (el, w, id) => ({
  say: `Pressing my clock for window ${w}`,
  done: (c) => crossed(c, w),
  *run(c) {
    while (!crossed(c, w)) {
      const bank = side(c, el);
      // A runner shut in the crawl by a clock that ran out: the clocks on my bank open the door in
      // front of the one running away from me, and nobody else is here, so I press both, alone.
      const shutIn = bank !== 'C' && side(c, bank === 'W' ? WINDOW[w].east : WINDOW[w].west) === 'C';
      const mine = bank === 'W' ? ['bw1', 'bw2'] : ['be1', 'be2'];
      if (shutIn && mine.every((i) => !on(c, i))) {
        for (const i of [id, ...mine.filter((m) => m !== id)]) {
          yield* toButton(c, i);
          const dir = BUTTON[i].x < 20 === (BUTTON[i].floor === 17) ? IN_LEFT : IN_RIGHT;
          for (let k = 0; k < 20; k++) yield dir;
          yield* interact(c);
          yield* wait(c, 4);
        }
        continue;
      }
      if (!on(c, id) && bank !== 'C' && !shutIn) yield* press(c, w, id);
      else yield 0;
    }
  },
});

export const inLoft = (c, el) => feet(c, el) <= 15 * TILE + 3 && tx(c, el) > 19.4 && tx(c, el) < 21;

/** East-bound runner: press the west pocket over the mouth, in at the west mouth, up into the loft,
 *  let the other pass under, on east. */
export const eastbound = (el, w, other) => ({
  say: 'Running east: I wait in the loft',
  done: (c) => side(c, el) === 'E',
  *run(c) {
    let mine = false;
    while (side(c, el) !== 'E') {
      if (side(c, el) === 'W') {
        if (!(on(c, 'gw') && on(c, 'ge'))) {
          yield* press(c, w, 'bw2');
          mine = true;
          yield 0;
          continue;
        }
        if (!mine) { yield 0; continue; } // somebody else's window: let it run out
        for (let i = 0; i < 60 && feet(c, el) <= 15 * TILE + 1; i++) yield IN_LEFT; // off the landing
        if (!on(c, 'gw')) { yield 0; continue; }
        yield* go(c, 19, { noHop: true });
      }
      // In the crawl.
      if (tx(c, el) < 19.6 && !inLoft(c, el) && tx(c, other) > 19) {
        yield* go(c, 19, { noHop: true });
        yield* jump(c, 1, { steerUntil: 20.4 });
        continue;
      }
      if (inLoft(c, el)) {
        yield* until(c, () => tx(c, other) < 18.3 || side(c, other) === 'W', 0, FOREVER, `${other} past`);
        yield* go(c, 19, { noHop: true }); // off the loft, down the shaft
        yield* until(c, () => c.me.grounded === 1 && feet(c, el) >= 17 * TILE - 1, 0, 120, 'back in the crawl');
        continue;
      }
      if (on(c, 'ge')) yield* run(c, 31.5);
      else yield 0; // shut in: the west bank presses again
    }
  },
});

/** West-bound runner: press the east pocket over the mouth, in at the east mouth, wait beside the
 *  loft until the other is up, on west. */
export const westbound = (el, w, other) => ({
  say: 'Running west, against the belt',
  done: (c) => side(c, el) === 'W' && tx(c, el) < 8,
  *run(c) {
    let mine = false;
    while (!(side(c, el) === 'W' && tx(c, el) < 8)) {
      if (side(c, el) === 'E') {
        if (!(on(c, 'gw') && on(c, 'ge'))) {
          yield* press(c, w, 'be1');
          mine = true;
          yield 0;
          continue;
        }
        if (!mine) { yield 0; continue; } // somebody else's window: let it run out
        for (let i = 0; i < 60 && feet(c, el) <= 15 * TILE + 1; i++) yield IN_RIGHT; // off the landing
        if (!on(c, 'ge')) { yield 0; continue; }
        yield IN_LEFT; // in at the east mouth
        continue;
      }
      if (side(c, el) === 'W') { yield IN_LEFT; continue; }
      // In the crawl.
      if (tx(c, el) > 20.5 && side(c, other) !== 'E' && !inLoft(c, other) && tx(c, other) < 21) {
        yield c.me.x / TILE + 0.35 > 21.6 ? IN_LEFT : 0; // wait beside the loft
        continue;
      }
      if (on(c, 'gw') || tx(c, el) > 16.5) yield IN_LEFT;
      else yield 0; // shut in at the west mouth: the east bank presses again
    }
  },
});

// Earth's key pit, one tile wide and two deep, under a fire wall only Water puts out.
const PITS = [{ x: 4, lid: 'lid_earth' }];
const inPit = (c) => c.bottom > 17 * TILE + 2;

/** Walk to x on the hall floors, hopping the open key pits and climbing out of one if fallen in. */
export function* walkTo(c, x, max = 900) {
  let stall = null;
  for (let i = 0; i < max && Math.abs(c.tx - x) > 0.12; i++) {
    const dir = c.tx < x ? 1 : -1;
    if (inPit(c) && c.me.grounded === 1) { yield* jump(c, dir, { steerUntil: c.tx + dir * 1.2 }); continue; }
    const pit = PITS.find((p) => gone(c, p.lid) && c.bottom === 17 * TILE
      && (dir > 0 ? p.x - c.tx > 0 && p.x - c.tx < 0.75 : c.tx - (p.x + 1) > 0 && c.tx - (p.x + 1) < 0.75)
      && (dir > 0 ? x > p.x + 1 : x < p.x));
    if (pit && c.me.grounded === 1) { yield* jump(c, dir, { hold: 6, steerUntil: dir > 0 ? pit.x + 1.7 : pit.x - 0.7 }); continue; }
    // Stuck behind a partner on the floor: hop over them, as a person would.
    const partnerAhead = ['fire', 'water', 'earth', 'air'].some((p) => p !== c.me.element
      && Math.abs(feet(c, p) - c.bottom) < 4 && (tx(c, p) - c.tx) * dir > 0 && (tx(c, p) - c.tx) * dir < 1.2);
    if (partnerAhead && i % 12 === 11 && c.me.grounded === 1 && Math.abs(c.tx - (stall ?? -9)) < 0.05) {
      yield* jump(c, dir, { steerUntil: c.tx + dir * 1.6 });
      continue;
    }
    if (i % 12 === 0) stall = c.tx;
    yield dir > 0 ? IN_RIGHT : IN_LEFT;
  }
  yield 0;
}

/** Into the key pit at px: do `job` at the bottom, and climb out toward `out`. */
function* pit(c, px, out, job) {
  yield* walkTo(c, px + 0.5);
  for (let i = 0; i < 400 && !inPit(c); i++) yield 0; // the lid goes, or it was gone already
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'the pit floor');
  yield* job(c);
  for (let i = 0; i < 3 && inPit(c); i++) {
    yield* jump(c, out < px ? -1 : 1, { steerUntil: out });
    yield* wait(c, 4);
  }
}

/** The last step: into my door at tile x (hopping the pits on the way) and stay there. */
const home = (x) => ({
  say: 'Home',
  done: () => false,
  *run(c) {
    yield* walkTo(c, x + 0.5);
    for (;;) yield 0;
  },
});

const gem = (id, x) => ({
  say: 'Taking my gem',
  done: (c) => gone(c, id),
  *run(c) { yield* walkTo(c, x); yield* jump(c, 0); },
});

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  eastbound('fire', 1, 'water'),
  {
    say: "Lighting the torch Air's home needs",
    done: (c) => on(c, 'torch'),
    *run(c) {
      yield* walkTo(c, 35.5);
      yield* jump(c, 0); // the torch hangs a jump above the floor
      yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing');
    },
  },
  gem('gem_fire', 32.5),
  stay('fire', 2, 'be2'),
  stay('fire', 3, 'be2'),
  home(33),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  westbound('water', 1, 'fire'),
  {
    say: "Putting out the fire in front of Earth's plate",
    done: (c) => gone(c, 'lid_earth'),
    *run(c) {
      yield* pit(c, 4, 5.6, function* () {}); // her touch puts the fire out: down she goes
    },
  },
  gem('gem_water', 6.5),
  stay('water', 2, 'bw1'),
  stay('water', 3, 'bw1'),
  home(3),
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  stay('air', 1, 'bw1'),
  eastbound('air', 2, 'earth'),
  {
    say: 'Up the draught to my plate: my home in the west opens',
    done: (c) => on(c, 'home_air'),
    *run(c) {
      yield* until(c, () => on(c, 'torch'), 0, FOREVER, 'Fire to light the torch');
      yield* walkTo(c, 34.5);
      yield* wait(c, 6);
      yield* jump(c, 0); // into the draught: it carries me up to the plate
      for (let i = 0; i < 200 && !on(c, 'home_air'); i++) yield 0;
      for (let i = 0; i < 120 && c.me.grounded !== 1; i++) yield IN_RIGHT; // out of the draught, down
    },
  },
  westbound('air', 3, 'earth'),
  {
    say: 'Up onto my ledge',
    done: (c) => c.me.grounded === 1 && c.bottom <= 15 * TILE + 1 && c.tx < 3,
    *run(c) {
      yield* walkTo(c, 5.5);
      yield* jump(c, -1, { steerUntil: 1.5 });
    },
  },
  goHome(1),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  stay('earth', 1, 'be2'),
  westbound('earth', 2, 'air'),
  gem('gem_earth', 7.5),
  {
    say: 'Standing on my heavy plate: my home in the east opens',
    done: (c) => on(c, 'home_earth'),
    *run(c) {
      yield* walkTo(c, 5.8); // out of the west mouth's way
      yield* until(c, () => gone(c, 'lid_earth'), 0, FOREVER, 'Water to put the fire out');
      yield* pit(c, 4, 5.6, function* (c) {
        yield* until(c, () => on(c, 'home_earth'), 0, 60, 'my home to open');
      });
    },
  },
  eastbound('earth', 3, 'air'),
  {
    say: 'Up onto my ledge',
    done: (c) => c.me.grounded === 1 && c.bottom <= 15 * TILE + 1 && c.tx > 37,
    *run(c) {
      yield* walkTo(c, 35.6);
      yield* wait(c, 8);
      yield* jump(c, 1, { steerUntil: 38 });
    },
  },
  goHome(38),
];

export const companions = { fire, water, earth, air };

// ---------------------------------------------------------------------------------------------
// Shortcuts that must fail.
const idle = function* (c) { for (;;) yield 0; };
const hold = (dir) => function* (c, pred, max = 2000) { for (let i = 0; i < max && !pred(); i++) yield dir; yield 0; };
const left = hold(IN_LEFT), right = hold(IN_RIGHT), still = hold(0);
/** Walk to x and stay there (against the belt) until pred holds. */
function* keepAt(c, x, pred, max = 2000) {
  for (let i = 0; i < max && !pred(); i++) yield c.tx > x + 0.1 ? IN_LEFT : c.tx < x - 0.1 ? IN_RIGHT : 0;
  yield 0;
}
const offLanding = (c, dir) => hold(dir)(c, () => c.bottom > 15 * TILE + 2, 60);
/** The doubled window by hand, then (if everyone got through) the rest of the level as usual:
 *  Fire melts, Water douses, Air and Earth take their keys and come home in one more window. */
const thenUsual = (el, first) => function* (c) {
  yield* first(c);
  const through = { fire: 'E', air: 'E', water: 'W', earth: 'W' };
  if (side(c, el) !== through[el] || ['fire', 'air', 'water', 'earth'].some((p) => side(c, p) !== through[p])) {
    yield* still(c, () => ['fire', 'air', 'water', 'earth'].every((p) => side(c, p) === through[p]), 120);
  }
  if (['fire', 'air', 'water', 'earth'].some((p) => side(c, p) !== through[p])) yield* idle(c); // a window short
  yield* companionScript(companions[el])(c);
};

// 1. Two each way in the first window, the second east-bound (Air) waiting on the west landing
//    until both west-bound runners are out of the west approach.
const twoEachWayA = {
  fire: thenUsual('fire', function* (c) {
    yield* press(c, 'D', 'bw2');
    yield* offLanding(c, IN_LEFT);
    yield* go(c, 19, { noHop: true });
    yield* jump(c, 1, { steerUntil: 20.4 });
    yield* still(c, () => tx(c, 'earth') < 18.3 && tx(c, 'water') < 18.3);
    yield* go(c, 19, { noHop: true });
    yield* right(c, () => c.tx > 34.5);
  }),
  air: thenUsual('air', function* (c) {
    yield* press(c, 'D', 'bw1');
    yield* walkTo(c, 7.1);
    yield* jump(c, 1, { steerUntil: 8.5 }); // wait up on the landing, out of the way
    yield* still(c, () => tx(c, 'earth') < 6.8 && tx(c, 'water') < 6.8);
    yield* offLanding(c, IN_LEFT);
    yield* right(c, () => c.tx > 33.5); // the whole crawl on the belt
  }),
  earth: thenUsual('earth', function* (c) {
    yield* still(c, () => tx(c, 'water') > 36.5, 200);
    yield* press(c, 'D', 'be1');
    yield* offLanding(c, IN_RIGHT);
    yield* left(c, () => c.tx < 21.8);
    yield* still(c, () => inLoft(c, 'fire'));
    yield* left(c, () => c.tx < 3.2);
  }),
  water: thenUsual('water', function* (c) {
    yield* go(c, 37.6); // over Earth's head to the far pocket
    yield* press(c, 'D', 'be2');
    yield* left(c, () => c.tx < 5.6); // behind Earth all the way
  }),
};

// 2. Two each way, with a west-bound runner (Earth) in the loft: Fire and Air pass under him
//    east, and Water waits in the east hall until they are out, then runs the whole crawl.
const twoEachWayB = {
  fire: thenUsual('fire', function* (c) {
    yield* press(c, 'D', 'bw2');
    yield* offLanding(c, IN_LEFT);
    yield* keepAt(c, 17.4, () => inLoft(c, 'earth'));
    yield* right(c, () => c.tx > 33.2);
    yield* walkTo(c, 35.6); // aside, over the ice
  }),
  air: thenUsual('air', function* (c) {
    yield* press(c, 'D', 'bw1');
    yield* walkTo(c, 13);
    yield* keepAt(c, 16.4, () => inLoft(c, 'earth'));
    yield* right(c, () => c.tx > 32.6);
  }),
  earth: thenUsual('earth', function* (c) {
    yield* still(c, () => tx(c, 'water') > 36.5, 200);
    yield* press(c, 'D', 'be1');
    yield* offLanding(c, IN_RIGHT);
    yield* left(c, () => c.tx < 19.55);
    yield* jump(c, 1, { steerUntil: 20.4 }); // up the shaft into the loft
    yield* still(c, () => tx(c, 'fire') > 21.2 && tx(c, 'air') > 21.2);
    yield* go(c, 19, { noHop: true });
    yield* left(c, () => c.tx < 3.2);
  }),
  water: thenUsual('water', function* (c) {
    yield* go(c, 37.6); // over Earth's head to the far pocket
    yield* press(c, 'D', 'be2');
    yield* walkTo(c, 37.5); // aside in the east hall, past the ice
    yield* still(c, () => tx(c, 'fire') > 35 && tx(c, 'air') > 32.2);
    yield* go(c, 30.6); // over their heads
    yield* left(c, () => c.tx < 5.6);
  }),
};

// 3. Fire and Water ignore the loft and run straight at each other down the crawl.
const throughOrStop = (el, want, first) => function* (c) {
  yield* first(c);
  if (side(c, el) !== want) yield* idle(c);
  yield* companionScript(companions[el])(c);
};
const noLoft = {
  fire: throughOrStop('fire', 'E', function* (c) {
    yield* press(c, 1, 'bw2');
    yield* offLanding(c, IN_LEFT);
    yield* right(c, () => c.tx > 31.5, 700);
  }),
  water: throughOrStop('water', 'W', function* (c) {
    yield* press(c, 1, 'be1');
    yield* offLanding(c, IN_RIGHT);
    yield* left(c, () => c.tx < 7.5, 700);
  }),
  earth: companionScript(companions.earth),
  air: companionScript(companions.air),
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions,
      shortcuts: [
        { name: 'Two each way in one window, the second east-bound waiting outside the west mouth', scripts: twoEachWayA, maxTicks: 6000 },
        { name: 'Two each way in one window, Earth in the loft and Water waiting in the east hall', scripts: twoEachWayB, maxTicks: 6000 },
        { name: 'Fire and Water pass each other in the crawl without the loft', scripts: noLoft, maxTicks: 3000 },
      ],
    },
  ],
};
