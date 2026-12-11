// Back of the Queue. Plain scripts, one per player, sequenced with flags.
//
// The tunnel (row 9) is one tile high: nobody jumps and nobody passes anybody. The only way to
// change the order of the queue is to fall through a trapdoor into a pit, drain down its shaft to
// the gallery (row 17) and climb the chimney (column 2) back to the left end of the tunnel, behind
// everybody. Start, left to right: Fire, Water, Earth. Wanted at Fire's trapdoor: Earth, Fire,
// Water, so that Water can later stand on her trapdoor with Earth on its heavy plate behind her.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';

const ROW = (r) => r * TILE;
const inGallery = (p) => p.y + 30 > ROW(17);
const fallen = (p) => p.y > ROW(10);

/** Climb the chimney at column 2: jump up through each one-way ledge until on top of the tunnel. */
function* climb(c) {
  yield* go(c, 2, { tol: 4 });
  for (let t = 0; t < 1200 && c.bottom > ROW(10); t++) {
    if (c.me.grounded === 1) { for (let h = 0; h < 16; h++) yield IN_JUMP; }
    else yield 0;
  }
  if (c.bottom > ROW(10)) throw new Error(`${c.me.element} could not climb the chimney`);
}

/** Down the shaft, along the gallery and up the chimney. */
function* round(c) {
  yield* until(c, () => inGallery(c.me) && c.me.grounded === 1, 0, 600, 'the gallery floor');
  yield* climb(c);
}

/** Walk onto the open hole at tile x and let go: fall straight down into that column. */
function* fallAt(c, x) {
  const dir = c.tx < x ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.grounded === 0, dir, 900, `the hole at ${x}`);
  yield* until(c, () => c.me.grounded === 1, 0, 600, 'landing');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 2);                                   // his gem, at the far left end of the tunnel
  yield* go(c, 7);                                   // p1, left of Fire's trapdoor
  yield* until(c, () => c.has('waterRound'), 0, 3000, 'Water to drop through');
  yield* go(c, 9);                                   // onto Fire's trapdoor, the home side
  yield* until(c, () => fallen(c.me) && c.me.grounded === 1, 0, 3000, 'Water to take p1'); // home
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 9);                                   // onto Fire's trapdoor, on his side: her gem is in his bed
  yield* until(c, () => fallen(c.me) && c.me.grounded === 1, 0, 3000, 'Fire and Earth to hold Fire\'s trapdoor');
  c.flag('waterRound');
  yield* until(c, () => inGallery(c.me), IN_RIGHT, 600, 'Fire\'s shaft');
  yield* round(c);
  yield* go(c, 7);                                   // p1: Fire falls home
  yield* until(c, () => c.has('earthBehind'), 0, 4000, 'Earth to come round behind');
  yield* go(c, 23);                                  // onto her own trapdoor, the home side
  yield* until(c, () => fallen(c.me) && c.me.grounded === 1, 0, 3000, 'Earth on the heavy plate');
};

/** @type {import('../../kit.mjs').Script} */
const fireHome = (c) => c.player('fire').inDoor === 1;
const earth = function* (c) {
  yield* go(c, 31);                                  // its gem, at the far right end, before anyone holds anything
  yield* go(c, 12);                                  // p2, right of Fire's trapdoor
  yield* until(c, () => fireHome(c) && c.ent('trapE').s.open > 60, 0, 4000, 'Fire to get home');
  yield* go(c, 28);
  yield* fallAt(c, 30.6);                              // through its own open home...
  yield* until(c, () => inGallery(c.me), IN_RIGHT, 600, 'the shaft'); // ...and out down its shaft
  yield* round(c);
  yield* go(c, 5);
  c.flag('earthBehind');
  yield* until(c, () => c.player('water').x > ROW(15), 0, 600, 'Water to set off');
  yield* go(c, 21);                                  // the heavy plate: Water falls home
  yield* until(c, () => fallen(c.player('water')), 0, 600, 'Water to fall');
  yield* go(c, 28);
  yield* fallAt(c, 29.45);                             // home
};

// ---- Shortcuts that must fail --------------------------------------------------------------

// Fire holds the left plate, Water the right one, and Fire runs off his own plate into his open
// trapdoor before it shuts. If he made it, Water would never need to go round: Earth would go
// round through its own home and the rest would follow (4 moves instead of 5). The trapdoor
// shuts from its hinge, on Fire's side, faster than anyone walks, and a rock tile lies between
// each plate and the hole, so nobody can hold a plate and step straight in.
/** @type {import('../../kit.mjs').Script} */
const fireRunsIn = function* (c) {
  yield* go(c, 7);
  yield* until(c, () => c.ent('trapF').s.open >= 64, 0, 900, 'the trapdoor to open');
  yield* until(c, () => fallen(c.me), IN_RIGHT, 120, 'the open hole (it shuts first)');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 300, 'landing at home');
};
/** @type {import('../../kit.mjs').Script} */
const waterHoldsRight = function* (c) {
  yield* go(c, 12);
  yield* until(c, () => fireHome(c), 0, 1200, 'Fire home');
  yield* until(c, () => c.has('earthBehind'), 0, 4000, 'Earth round');
  yield* go(c, 23);
  yield* until(c, () => fallen(c.me) && c.me.grounded === 1, 0, 3000, 'home');
};
/** @type {import('../../kit.mjs').Script} */
const earthAfterShortcut = function* (c) {
  yield* go(c, 14);
  yield* until(c, () => fireHome(c) && c.ent('trapE').s.open > 60, 0, 1200, 'Fire home');
  yield* go(c, 28);
  yield* fallAt(c, 30.6);
  yield* until(c, () => inGallery(c.me), IN_RIGHT, 600, 'the shaft');
  yield* round(c);
  yield* go(c, 5);
  c.flag('earthBehind');
  yield* until(c, () => c.player('water').x > ROW(15), 0, 600, 'Water to set off');
  yield* go(c, 21);
  yield* until(c, () => fallen(c.player('water')), 0, 600, 'Water to fall');
  yield* go(c, 28);
  yield* fallAt(c, 29.45);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Fire runs off his own plate into his open trapdoor', scripts: { fire: fireRunsIn, water: waterHoldsRight, earth: earthAfterShortcut } },
      ],
    },
  ],
  roles: {
    'earth,fire,water': {
      fire: 'Holds the left plate of his own trapdoor while Water drops through it, then falls home when she comes round and holds it for him.',
      water: 'Drops through Fire\'s trapdoor to get to the back of the queue, holds it for Fire, and falls home over Earth\'s heavy plate.',
      earth: 'Holds the right plate of Fire\'s trapdoor, drops into its own home and climbs out again to get behind Water, holds her heavy plate, and goes home last.',
    },
  },
};
