// Moorings: each player's steps (see docs/SOLUTIONS.md, "Computer partners").
//
// Air crosses the thawed lake by the shelf and throws the lever, which drops the stone into the
// lake beside the shelf. Water wades out, climbs the stone and reaches her freeze pad. On the ice
// Earth pushes the stone onto mark A under the shelf, and the lift on the west bank runs for as
// long as something heavy is on it. Everyone rides up into the loft, Earth after his push and Water
// last, after giving up her pad (the lake thaws; the stone is moored on mark A and the lift keeps
// running). In the loft Earth holds the anchor plate (the inner door latches), Fire melts the ice,
// and Air glides the gap to the winch, which opens the lane door across the stone's way on the lake.
// Earth rides the lift back down; the others drop through the gap onto the east floor. Water wades
// back to the stone, climbs it to her pad and freezes the lake again; Earth pushes the stone from
// mark A through the lane door onto mark B, which holds the exit gate. Off the ice, Earth is Fire's
// step up to the gallery and Water, leaving her pad, is Earth's. The thaw moors the stone on mark B.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, PHYSIQUE, TILE, climbOnto, go, goHome, interact, jump, leap, until, wait } from '../../kit.mjs';

const frozen = (c) => c.ent('lake').s.on === 1;
const stone = (c) => c.ent('stone').s;
const stoneIn = (c) => stone(c).y >= 17 * TILE; // fallen off the bridge into the lake
const onA = (c) => c.ent('markA').s.on === 1;
const marked = (c) => c.ent('mark').s.on === 1;
const laneOpen = (c) => c.ent('lane').s.open >= 30;
const P = (c, el) => c.player(el);
const bottom = (c, el) => P(c, el).y + PHYSIQUE[el].h;
const tx = (c, el) => (P(c, el).x + PHYSIQUE[el].w / 2) / TILE;
/** On the gallery (or past the gate). */
const up = (c, el) => bottom(c, el) <= 16 * TILE + 1 && bottom(c, el) >= 12 * TILE && tx(c, el) >= 27;
/** Off the lake: up, or on the rock floor east of it. */
const offLake = (c, el) => up(c, el) || (tx(c, el) >= 22.3 && bottom(c, el) >= 19 * TILE - 1);
const onShelf = (c) => c.me.grounded === 1 && c.bottom <= 16 * TILE + 1 && c.bottom > 9 * TILE && c.tx < 24 && c.tx > 9.5;
const shelved = (c, el) => P(c, el).grounded === 1 && bottom(c, el) <= 16 * TILE + 1 && bottom(c, el) > 9 * TILE && tx(c, el) < 24 && tx(c, el) > 9.5;
/** In the loft (standing on its floor, row 8). */
const lofted = (c, el) => bottom(c, el) <= 8 * TILE + 1;
const inLoft = (c) => c.bottom <= 8 * TILE + 1;
const liftY = (c) => c.ent('lift').s.y;
const liftDown = (c) => liftY(c) >= 18 * TILE - 1;
const liftUp = (c) => liftY(c) <= 8 * TILE + 1;
const onBank = (c) => c.tx < 5.6 && c.bottom >= 18 * TILE - 1;

/** Air: jump toward tile x and glide there (hold Jump while falling). */
function* glideTo(c, x) {
  const dir = x * TILE + TILE / 2 > c.me.x + 10 ? IN_RIGHT : IN_LEFT;
  for (let t = 0; t < 14; t++) yield IN_JUMP | dir;
  for (let t = 0; t < 400 && c.me.grounded !== 1; t++) {
    const d = x + 0.5 - c.tx;
    yield IN_JUMP | (Math.abs(d) < 0.15 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
  }
  if (c.me.grounded !== 1) throw new Error(`air did not land near tile ${x}`);
}

/** Over the curb onto the lake (ice, or Water's own water). */
function* overCurb(c) {
  if (c.tx >= 5.6) return;
  yield* go(c, 4, { tol: 4 });
  yield* jump(c, 1, { hold: 12 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing past the curb');
}

/** Back over the curb onto the bank. */
function* backOverCurb(c) {
  if (c.tx < 5) return;
  yield* go(c, 6, { tol: 4 });
  yield* leap(c, 3);
}

/** Up the lift into the loft (one rider at a time). */
function* rideUp(c) {
  if (inLoft(c)) return;
  yield* go(c, 2, { tol: 5 });
  const free = () => ['fire', 'water', 'earth', 'air'].every((el) => el === c.me.element || tx(c, el) > 2.2 || lofted(c, el));
  yield* until(c, () => liftDown(c) && free(), 0, FOREVER);
  yield* leap(c, 1);
  yield* until(c, () => liftUp(c) && c.me.grounded === 1, 0, 900, 'the lift to the loft');
  yield* go(c, 3, { tol: 4 });
}

/** Through the gap in the loft floor, down onto the east floor. */
function* dropEast(c) {
  const dir = c.tx < 24.5 ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.grounded === 0 || Math.abs(c.tx - 24.5) < 0.3, dir, 400, 'the gap');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 16 * TILE - 1, 0, 300, 'landing below the gap');
  if (c.bottom <= 16 * TILE + 1) yield* go(c, 25, { tol: 6 }); // landed on the shelf's end: step off it
}

/** From a partner's head: straight up through the grating at the gallery's lip, then onto it. */
function* upOntoGallery(c) {
  const w = PHYSIQUE[c.me.element].w;
  for (let t = 0; t < 4 || (c.me.x + w > 28 * TILE - 2 && t < 40); t++) yield c.me.x + w > 28 * TILE - 2 ? IN_LEFT : 0;
  for (let t = 0; t < 3; t++) yield 0;
  for (let t = 0; t < 90; t++) {
    yield t < 20 ? IN_JUMP : 0;
    if (t > 4 && c.me.grounded === 1) break;
  }
  if (c.bottom > 16 * TILE + 1) throw new Error(`${c.me.element} did not make the grating`);
  yield* go(c, 29, { tol: 6 });
}

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Over the lake by the shelf, to throw the lever',
    done: (c) => c.ent('bridge').s.on === 1,
    *run(c) {
      if (!onShelf(c)) {
        yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
        if (c.tx < 5) { yield* go(c, 4, { tol: 4 }); yield* leap(c, 5); } // onto the curb
        yield* glideTo(c, 11); // over the lake onto the shelf
      }
      yield* go(c, 22, { tol: 4 });
      yield* interact(c); // the lever
      yield* until(c, () => c.ent('bridge').s.on === 1, 0, 60, 'the bridge to open');
    },
  },
  {
    say: 'Back over the lake to the bank',
    done: (c) => onBank(c) || inLoft(c) || laneOpen(c),
    *run(c) {
      yield* go(c, 10, { tol: 4 });
      yield* glideTo(c, 5);
    },
  },
  {
    say: 'Up the lift, once something heavy holds mark A',
    done: (c) => inLoft(c) || laneOpen(c),
    *run(c) {
      yield* until(c, () => onA(c) && lofted(c, 'fire'), 0, FOREVER);
      yield* rideUp(c);
    },
  },
  {
    say: 'Over the gap to the winch',
    done: (c) => laneOpen(c),
    *run(c) {
      yield* go(c, 6, { tol: 4 });
      yield* until(c, () => c.ent('loftice').s.gone === 1, 0, FOREVER);
      yield* until(c, () => tx(c, 'fire') > 15, 0, 600, 'fire to move on');
      yield* go(c, 22, { tol: 4 });
      yield* glideTo(c, 28);
      yield* interact(c);
      yield* until(c, () => laneOpen(c), 0, 60, 'the lane door');
    },
  },
  {
    say: 'Down through the gap and up to the gallery',
    done: (c) => up(c, 'air'),
    *run(c) {
      if (inLoft(c)) yield* dropEast(c);
      yield* go(c, 26, { tol: 4 });
      yield* leap(c, 28);
    },
  },
  {
    say: 'Taking my gem over the gallery',
    done: (c) => c.ent('gem_air').s.gone === 1,
    *run(c) {
      yield* go(c, 29, { tol: 4 });
      yield* jump(c, 0, { hold: 20 });
    },
  },
  {
    say: 'Waiting for the gate',
    done: (c) => c.ent('gate').s.open >= 90,
    *run(c) { yield* until(c, () => c.ent('gate').s.open >= 90, 0, FOREVER); },
  },
  goHome(37),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Waiting for the stone to fall',
    done: (c) => (stoneIn(c) && !shelved(c, 'air')) || onA(c),
    *run(c) { yield* until(c, () => stoneIn(c) && !shelved(c, 'air'), 0, FOREVER); },
  },
  {
    say: 'Up the stone to my freeze pad',
    done: (c) => (frozen(c) && onShelf(c)) || onA(c),
    *run(c) {
      if (!onShelf(c)) {
        yield* overCurb(c);
        yield* go(c, 8, { tol: 4 });
        yield* leap(c, 9);
        yield* leap(c, 11);
      }
      yield* go(c, 11, { tol: 3 });
    },
  },
  {
    say: 'Keeping the lake frozen while Earth pushes the stone onto mark A',
    done: (c) => onA(c) && lofted(c, 'earth'),
    *run(c) {
      if (!onShelf(c) || Math.abs(c.tx - 11.5) > 0.4) yield* go(c, 11, { tol: 3 });
      yield* until(c, () => onA(c) && lofted(c, 'earth'), 0, FOREVER);
    },
  },
  {
    say: 'Off my pad, back to the bank and up the lift last (the lake will thaw)',
    done: (c) => inLoft(c) || laneOpen(c),
    *run(c) {
      if (c.bottom <= 16 * TILE + 1) {
        yield* go(c, 10, { tol: 3 });
        yield* until(c, () => c.me.grounded === 0 || c.tx < 9.9, IN_LEFT, 60, 'off the shelf');
        yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'into the lake');
      }
      if (c.tx >= 5) yield* backOverCurb(c);
      yield* rideUp(c);
    },
  },
  {
    say: 'Taking my gem in the loft',
    done: (c) => c.ent('gem_water').s.gone === 1,
    *run(c) {
      yield* until(c, () => c.ent('inner').s.open >= 90, 0, FOREVER);
      yield* go(c, 6, { tol: 4 });
      yield* jump(c, 0, { hold: 20 });
    },
  },
  {
    say: 'Down through the gap, back to the stone and up it to my pad',
    done: (c) => frozen(c) && onShelf(c) && Math.abs(c.tx - 11.5) < 0.5 && laneOpen(c),
    *run(c) {
      yield* until(c, () => laneOpen(c), 0, FOREVER);
      if (inLoft(c)) yield* dropEast(c);
      if (!onShelf(c)) {
        yield* go(c, 13, { tol: 3 });
        yield* leap(c, 12);
        yield* leap(c, 11);
      }
      yield* go(c, 11, { tol: 3 });
    },
  },
  {
    say: 'Keeping the lake frozen while you are on it',
    done: (c) => offLake(c, 'fire') && offLake(c, 'earth') && marked(c),
    *run(c) {
      if (!onShelf(c) || Math.abs(c.tx - 11.5) > 0.4) yield* go(c, 11, { tol: 3 });
      yield* until(c, () => offLake(c, 'fire') && offLake(c, 'earth') && marked(c), 0, FOREVER);
    },
  },
  {
    say: "Being Earth's step up",
    done: (c) => up(c, 'earth'),
    *run(c) {
      yield* go(c, 27, { tol: 3 });
      yield* until(c, () => up(c, 'earth'), 0, FOREVER);
    },
  },
  goHome(37),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Up the lift first, once the stone holds mark A',
    done: (c) => inLoft(c) || laneOpen(c),
    *run(c) {
      yield* until(c, () => onA(c), 0, FOREVER);
      yield* rideUp(c);
    },
  },
  {
    say: "Melting the loft's ice",
    done: (c) => c.ent('loftice').s.gone === 1,
    *run(c) {
      yield* go(c, 8, { tol: 3 });
      yield* until(c, () => c.ent('inner').s.open >= 90, 0, FOREVER);
      yield* go(c, 12, { tol: 4 });
      yield* until(c, () => c.ent('loftice').s.gone === 1, IN_RIGHT, 600, 'the ice to melt');
    },
  },
  {
    say: 'Taking my gem in the loft',
    done: (c) => c.ent('gem_fire').s.gone === 1,
    *run(c) {
      yield* go(c, 17, { tol: 4 });
      yield* jump(c, 0, { hold: 20 });
    },
  },
  {
    say: 'Down through the gap, once Air has thrown the winch',
    done: (c) => !inLoft(c) && laneOpen(c),
    *run(c) {
      yield* go(c, 20, { tol: 4 });
      yield* until(c, () => laneOpen(c), 0, FOREVER);
      yield* dropEast(c);
    },
  },
  {
    say: "Up to the gallery from Earth's head",
    done: (c) => up(c, 'fire'),
    *run(c) {
      yield* go(c, 25, { tol: 4 });
      yield* until(c, () => Math.abs(tx(c, 'earth') - 27.5) < 0.3 && P(c, 'earth').grounded === 1, 0, FOREVER);
      yield* climbOnto(c, 'earth');
      yield* upOntoGallery(c);
    },
  },
  goHome(33),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Pushing the stone onto mark A',
    done: (c) => (onA(c) && stoneIn(c) && stone(c).x >= 11.9 * TILE) || inLoft(c) || laneOpen(c),
    *run(c) {
      yield* until(c, () => frozen(c) && stoneIn(c), 0, FOREVER);
      yield* overCurb(c);
      if (c.ent('gem_earth').s.gone !== 1) {
        if (stone(c).x < 10.5 * TILE) {
          yield* go(c, 8, { tol: 3 });
          yield* until(c, () => stone(c).x >= 10.6 * TILE, IN_RIGHT, 300, 'the stone off the drop');
        }
        yield* go(c, 9, { tol: 4 });
        yield* jump(c, 0, { hold: 20 }); // my gem, where the stone fell
      }
      yield* until(c, () => stone(c).x >= 11.95 * TILE, IN_RIGHT, 900, 'the stone onto mark A');
      c.flag('stoneOnA');
    },
  },
  {
    say: 'Off the ice and up the lift',
    done: (c) => inLoft(c) || laneOpen(c),
    *run(c) {
      if (!onBank(c)) {
        yield* go(c, 7, { tol: 4 });
        yield* until(c, () => lofted(c, 'fire') && lofted(c, 'air'), 0, FOREVER);
        yield* backOverCurb(c);
      }
      yield* rideUp(c);
    },
  },
  {
    say: 'Holding the anchor plate (the inner door latches)',
    done: (c) => c.ent('inner').s.open >= 90,
    *run(c) {
      yield* go(c, 4, { tol: 3 });
      yield* until(c, () => c.ent('inner').s.open >= 90, 0, 200, 'the inner door');
    },
  },
  {
    say: 'Back down the lift shaft to the bank',
    done: (c) => onBank(c) || !inLoft(c),
    *run(c) {
      yield* until(c, () => laneOpen(c) && lofted(c, 'water') && tx(c, 'water') > 3, 0, FOREVER);
      yield* go(c, 1, { tol: 6 });
      yield* until(c, () => c.bottom >= 18 * TILE - 1 && c.me.grounded === 1, 0, 900, 'the bank');
      yield* go(c, 3, { tol: 4 });
    },
  },
  {
    say: 'Pushing the stone from mark A onto mark B',
    done: (c) => marked(c) && stoneIn(c),
    *run(c) {
      yield* until(c, () => frozen(c) && shelved(c, 'water') && Math.abs(tx(c, 'water') - 11.5) < 0.5, 0, FOREVER);
      yield* overCurb(c);
      yield* go(c, 11, { tol: 3 });
      yield* until(c, () => stone(c).x >= 16.95 * TILE, IN_RIGHT, 900, 'the stone onto mark B');
    },
  },
  {
    say: "Fire's step up",
    done: (c) => up(c, 'fire'),
    *run(c) {
      yield* go(c, 27, { tol: 3 });
      yield* until(c, () => up(c, 'fire'), 0, FOREVER);
    },
  },
  {
    say: "Up from Water's head",
    done: (c) => up(c, 'earth'),
    *run(c) {
      yield* go(c, 25, { tol: 4 });
      yield* until(c, () => Math.abs(tx(c, 'water') - 27.5) < 0.3 && P(c, 'water').grounded === 1, 0, FOREVER);
      yield* climbOnto(c, 'water');
      yield* upOntoGallery(c);
    },
  },
  goHome(35),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
};
