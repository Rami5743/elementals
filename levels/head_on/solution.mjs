// Head-On: each end of the crawl opens only while BOTH timed buttons on the FAR bank run, so every
// opening takes all four presses, and the one who goes east and the one who goes west run at each
// other down a one-tile crawl. They pass at the loft in the middle: the east-bound runner jumps up
// into it, the other walks under.
//
// Every button lies at the dead end of a one-tile pocket whose floor is a belt the button itself
// runs, faster than anyone walks: the press sweeps the presser out, and nobody gets back to the
// button until its clock has run out. So a clock cannot be renewed while it runs.
//
// Fire must cross east first, because only he melts the ice over the cell of Air's turbine; Water
// must cross west first, because only she puts out the fire wall in the cell of Earth's heavy
// plate. Then Air and Earth go out to their keys and come home. Three windows:
//   1. Fire east, Water west.   2. Air east, Earth west.   3. Earth east, Air west.
// In each, the runner presses the near pocket over the crawl's mouth, and the stayer the far one.
import {
  FOREVER, IN_DOWN, IN_LEFT, IN_RIGHT, TILE, go, goHome, gone, interact, jump, run, until, wait,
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
  if (x < 12 || (up && x < 12.5)) return 'W';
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
};
const crossed = (c, w) => side(c, WINDOW[w].east) === 'E' && side(c, WINDOW[w].west) === 'W' && tx(c, WINDOW[w].west) < 8;
export const at = (c, el, id) => Math.abs(tx(c, el) - BUTTON[id].x) < 0.5 && Math.abs(feet(c, el) - BUTTON[id].floor * TILE) < 2
  && P(c, el).grounded === 1;
/** Everybody stands at their button for window w. */
export const ready = (c, w) => ['bw1', 'bw2', 'be1', 'be2'].every((id) => at(c, WINDOW[w][id], id));

/** Into the pocket of button `id` (the belt is stopped: its clock has run out). */
function* toButton(c, id) {
  const b = BUTTON[id];
  if (b.floor === 15) {
    const west = b.x < 20;
    const landing = west ? 8 : 31;
    while (Math.abs(c.bottom - 15 * TILE) > 2) { // on the hall floor: up onto the landing
      const from = west ? 7.1 : 32.9;
      yield* walkTo(c, from);
      while (Math.abs(c.tx - from) > 0.15) yield c.tx < from ? IN_RIGHT : IN_LEFT;
      yield* jump(c, west ? 1 : -1, { steerUntil: landing + 0.5 });
    }
  }
  // Walk into the pocket, toward its dead end, where the button is (the rest is held into it).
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
const stay = (el, w, id) => ({
  say: `Pressing my clock for window ${w}`,
  done: (c) => crossed(c, w),
  *run(c) {
    while (!crossed(c, w)) {
      if (!on(c, id) && side(c, el) !== 'C') yield* press(c, w, id);
      else yield 0;
    }
  },
});

const inLoft = (c, el) => feet(c, el) <= 15 * TILE + 3 && tx(c, el) > 19.4 && tx(c, el) < 21;

/** East-bound runner: press the west pocket over the mouth, in at the west mouth, up into the loft,
 *  let the other pass under, on east. */
const eastbound = (el, w, other) => ({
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
const westbound = (el, w, other) => ({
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
      if (on(c, 'gw') || tx(c, el) > 13.5) yield IN_LEFT;
      else yield 0; // shut in at the west mouth: the east bank presses again
    }
  },
});

// The two key pits, each one tile wide and two deep, under a lid only one element removes.
const PITS = [{ x: 4, lid: 'lid_earth' }, { x: 34, lid: 'lid_air' }];
const inPit = (c) => c.bottom > 17 * TILE + 2;

/** Walk to x on the hall floors, hopping the open key pits and climbing out of one if fallen in. */
export function* walkTo(c, x, max = 900) {
  for (let i = 0; i < max && Math.abs(c.tx - x) > 0.12; i++) {
    const dir = c.tx < x ? 1 : -1;
    if (inPit(c) && c.me.grounded === 1) { yield* jump(c, dir, { steerUntil: c.tx + dir * 1.2 }); continue; }
    const pit = PITS.find((p) => gone(c, p.lid) && c.bottom === 17 * TILE
      && (dir > 0 ? p.x - c.tx > 0 && p.x - c.tx < 0.75 : c.tx - (p.x + 1) > 0 && c.tx - (p.x + 1) < 0.75)
      && (dir > 0 ? x > p.x + 1 : x < p.x));
    if (pit && c.me.grounded === 1) { yield* jump(c, dir, { steerUntil: dir > 0 ? pit.x + 1.7 : pit.x - 0.7 }); continue; }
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
    say: "Melting the ice in front of Air's turbine",
    done: (c) => gone(c, 'lid_air'),
    *run(c) {
      yield* pit(c, 34, 32.6, function* () {}); // standing on the ice melts it: down he goes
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
    say: 'Turning my turbine: my home in the west opens',
    done: (c) => on(c, 'home_air'),
    *run(c) {
      yield* until(c, () => gone(c, 'lid_air'), 0, FOREVER, 'Fire to melt the ice');
      yield* pit(c, 34, 32.6, function* (c) {
        yield* until(c, () => on(c, 'home_air'), 0, 60, 'my home to open');
      });
    },
  },
  gem('gem_air', 34.5),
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

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions,
      shortcuts: [],
    },
  ],
};
