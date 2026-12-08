// Ice Lid — a loaded lift stops for good under a shut door or a block of ice in its shaft (an empty
// one passes straight through both). Air rides and waits under the lid: her seat plate opens Fire's
// cell. Fire climbs to the pocket beside the lid and stands on its plate: the lid opens over her
// head, she rises to wait under the ice, and that seat opens his next gate (while the cell gate
// shuts behind him, and the lid shuts under her when he walks off). He goes round over the loft and
// down to the pocket beside the ice, melts it, and she rides on up to the loft.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, gone, goHome, jump, leap, until, wait } from '../../kit.mjs';

const grounded = (c) => c.me.grounded === 1;
const liftY = (c) => c.ent('lift').s.y;
const haveGem = (c) => gone(c, c.me.element + 'gem');

/** Jump straight up through the one-way ledge overhead and wait until standing on it. */
function* upThrough(c, rowTop) {
  yield* jump(c, 0, { hold: 20 });
  yield* until(c, () => grounded(c) && c.bottom <= rowTop * TILE, 0, 120, `standing on the ledge at row ${rowTop}`);
}

/** Drop through the one-way ledge underfoot and land on whatever is below. */
function* dropDown(c) {
  const from = c.bottom;
  yield* until(c, () => c.bottom > from + 4, IN_DOWN, 60, 'dropping through the grating');
  yield* until(c, () => grounded(c), 0, 120, 'landing');
}

// ---- Air: rides, and waits under the ice ----

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Taking my gem',
    done: (c) => haveGem(c),
    *run(c) {
      yield* go(c, 28);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Boarding the lift',
    done: (c) => Math.abs(c.cx - 20.5 * TILE) < 12 && c.bottom < 18 * TILE - 2,
    *run(c) {
      if (Math.abs(c.cx - 20.5 * TILE) > 12) {
        yield* go(c, 22);
        yield* until(c, () => liftY(c) >= 18 * TILE, 0, FOREVER, 'the lift to come down');
        yield* go(c, 20, { tol: 3 });
      }
      yield* until(c, () => c.bottom < 18 * TILE - 2, 0, 200, 'the lift to start up');
    },
  },
  {
    say: 'Waiting under the ice for Fire to melt it',
    done: (c) => gone(c, 'high') && c.bottom <= 4 * TILE + 1,
    *run(c) {
      yield* until(c, () => gone(c, 'high') && c.bottom <= 4 * TILE + 1, 0, FOREVER, 'Fire to melt both blocks');
    },
  },
  goHome(33),
];

// ---- Fire: melts the ice from the side ----

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Waiting for Air to open my cell',
    done: (c) => c.tx >= 9,
    *run(c) {
      yield* until(c, () => c.ent('cellgate').s.open >= 90, 0, FOREVER, 'the cell gate to open');
      yield* go(c, 10);
    },
  },
  {
    say: 'Standing on the lid plate until Air rises to the ice',
    done: (c) => c.ent('gate2').s.open >= 90,
    *run(c) {
      yield* go(c, 15.5);
      yield* upThrough(c, 16);
      yield* upThrough(c, 14);
      yield* upThrough(c, 12);
      yield* go(c, 19, { tol: 3 });
      yield* until(c, () => c.ent('gate2').s.open >= 90, 0, 600, 'Air to rise to the ice and open gate 2');
    },
  },
  {
    say: 'Climbing the west well to the loft',
    done: (c) => c.bottom <= 4 * TILE && c.tx >= 11,
    *run(c) {
      yield* until(c, () => c.ent('gate2').s.open >= 90, 0, FOREVER, 'gate 2 to open');
      yield* go(c, 10);
      yield* upThrough(c, 10);
      yield* upThrough(c, 8);
      yield* upThrough(c, 6);
      yield* upThrough(c, 4);
      yield* leap(c, 12);
    },
  },
  {
    say: 'Melting the high block from the east pocket',
    done: (c) => gone(c, 'high'),
    *run(c) {
      yield* go(c, 22.5);
      yield* dropDown(c);
      yield* dropDown(c);
      if (!haveGem(c)) {
        yield* go(c, 25); // his gem, high in the corner of the east chamber
        yield* jump(c, 0);
      }
      yield* until(c, () => gone(c, 'high'), IN_LEFT, 300, 'the high block to melt');
    },
  },
  {
    say: 'Climbing back up to the loft',
    done: (c) => c.bottom <= 4 * TILE && c.tx >= 24,
    *run(c) {
      yield* go(c, 22.5);
      yield* upThrough(c, 6);
      yield* upThrough(c, 4);
      yield* leap(c, 25);
    },
  },
  goHome(31),
];

// ---- Shortcuts that must fail ----

/** Air boards hugging the west edge of the lift, so that her head is as close to the pocket as it gets. */
function* airRidesHuggingThePocket(c) {
  yield* until(c, () => liftY(c) < 16 * TILE, 0, 2000, 'the lift to leave');
  yield* until(c, () => liftY(c) >= 18 * TILE, 0, 2000, 'the lift to come down');
  yield* until(c, () => c.me.x <= 646, IN_LEFT, 200, 'stepping to the west edge of the lift'); // under the pocket's lip
  for (let i = 0; i < 20; i++) yield 0;
  yield* until(c, () => c.me.x >= 640, IN_RIGHT, 20, 'stepping fully aboard');
  yield* until(c, () => gone(c, 'high') && c.bottom <= 4 * TILE + 1, 0, 6000, 'riding up');
  yield* go(c, 33);
  yield* until(c, () => false, 0, 6000, 'home');
}

/** Fire stands on the lid plate and keeps walking (and hopping) east, onto Air's head as she rises through the open lid. */
function* fireStepsOntoHerHead(c) {
  yield* until(c, () => c.ent('cellgate').s.open >= 90, 0, 3000, 'the cell gate to open');
  yield* go(c, 15.5);
  yield* upThrough(c, 16);
  yield* upThrough(c, 14);
  yield* upThrough(c, 12);
  yield* go(c, 18);
  for (let t = 0; t < 2000; t++) {
    if (c.bottom <= 4 * TILE + 1) break;
    yield IN_RIGHT | (t % 16 < 8 ? IN_JUMP : 0);
  }
  yield* go(c, 31);
  yield* until(c, () => false, 0, 6000, 'home');
}
function* airRidesNormally(c) {
  yield* until(c, () => liftY(c) < 16 * TILE, 0, 2000, 'the lift to leave');
  yield* until(c, () => liftY(c) >= 18 * TILE, 0, 2000, 'the lift to come down');
  yield* go(c, 20);
  yield* until(c, () => gone(c, 'high') && c.bottom <= 4 * TILE + 1, 0, 6000, 'riding up');
  yield* go(c, 33);
  yield* until(c, () => false, 0, 6000, 'home');
}

/** Air goes round through the crawl into Fire's side and climbs his wells to the loft, instead of riding. */
function* airClimbsFiresRoad(c) {
  yield* until(c, () => liftY(c) < 16 * TILE, 0, 2000, 'the lift to leave');
  yield* until(c, () => liftY(c) >= 18 * TILE, 0, 2000, 'the lift to come down');
  yield* go(c, 16); // across the lift while it waits, and through the crawl
  yield* upThrough(c, 16);
  yield* upThrough(c, 14);
  yield* upThrough(c, 12);
  yield* go(c, 14);
  yield* go(c, 10); // gate 2 is shut: nothing waits under the high block
  yield* upThrough(c, 10);
  yield* upThrough(c, 8);
  yield* upThrough(c, 6);
  yield* upThrough(c, 4);
  yield* go(c, 33);
  yield* until(c, () => false, 0, 6000, 'home');
}
function* fireWaitsInHisCell(c) {
  yield* until(c, () => false, 0, 6000, 'waiting');
}

/** Air hops on the lift at the foot of the shaft, head up towards the low seat, so that Fire can slip
 *  out of his cell without anybody waiting under the ice, and then ride the lift himself. */
function* airHopsAtTheFoot(c) {
  for (let t = 0; t < 4000; t++) {
    const onLift = Math.abs(c.cx - 20.5 * TILE) < 14;
    const liftDown = liftY(c) >= 18 * TILE - 1;
    if (onLift && !liftDown && c.bottom < 18 * TILE - 1) { yield IN_RIGHT; continue; } // never ride it away
    if (liftDown && !onLift) { yield c.cx < 20.5 * TILE ? IN_RIGHT : IN_LEFT; continue; }
    if (liftDown && onLift) { yield grounded(c) ? IN_JUMP : (t % 2 ? IN_JUMP : 0); continue; }
    yield c.cx < 22 * TILE ? IN_RIGHT : 0;
  }
}
function* fireSlipsOutAndRides(c) {
  yield* go(c, 6);
  yield* until(c, () => c.ent('cellgate').s.open >= 30, 0, 4000, 'the cell gate to open a crack');
  yield* until(c, () => c.tx >= 9, IN_RIGHT, 200, 'slipping out');
  yield* go(c, 19);
  yield* until(c, () => liftY(c) >= 18 * TILE, 0, 2000, 'the lift');
  yield* go(c, 20);
  yield* until(c, () => c.bottom <= 4 * TILE + 1, 0, 3000, 'riding up through the ice');
  yield* go(c, 31);
  yield* until(c, () => false, 0, 6000, 'home');
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      companions: { fire, air },
      shortcuts: [
        { name: 'Fire walks off the pocket onto Air\'s head as the lid opens (Air in the middle of the lift)', scripts: { fire: fireStepsOntoHerHead, air: airRidesNormally } },
        { name: 'Fire walks off the pocket onto Air\'s head as the lid opens (Air at the pocket edge of the lift)', scripts: { fire: fireStepsOntoHerHead, air: airRidesHuggingThePocket } },
        { name: 'Air hops at the foot of the shaft to flick the low seat, Fire slips out and rides', scripts: { fire: fireSlipsOutAndRides, air: airHopsAtTheFoot } },
        { name: 'Air walks round into Fire\'s side and climbs his road to the loft', scripts: { fire: fireWaitsInHisCell, air: airClimbsFiresRoad } },
      ],
    },
  ],
  roles: {
    'fire,air': {
      air: 'Rides the lift and waits under the lid, then under the ice: each seat she holds opens Fire\'s next gate.',
      fire: 'Opens the lid over Air\'s head from the plate beside it, then goes the long way round to melt the ice over her from the far side.',
    },
  },
};
