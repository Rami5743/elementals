// Near and Far: one rolling stone, three throws off the same slope.
//   1. SHORT: Fire stands on the lava lip, the stone stops against him and, when he steps off,
//      crosses the lip slowly and drops through the slot, over key_short (latches gate 3).
//   2. LONG, with nobody to stop it: it flies over the slot onto the far slope, rolls over key_long
//      (latches gate 1, Water's road), over the empty pool and down the drop; the belt brings it
//      back to the shelf in the hall.
//   3. LONG again, with Water standing in her pool: it parks on key_catch (holds gate 2).
// Between throws Air takes the stone off the shelf and carries it up the crags to the hatch.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';

export const stone = (c) => c.ent('stone').s;
export const sx = (c) => stone(c).x / TILE; // stone's left edge, in tiles
export const sy = (c) => stone(c).y / TILE; // stone's top, in tiles
export const onHead = (c) => Math.abs(stone(c).y + 30 - c.me.y) < 3 && Math.abs(stone(c).x + 15 - (c.me.x + 10)) < 16;
export const gateOpen = (c, id) => c.ent(id).s.open >= 60;
export const stoneOnShelf = (c) => sy(c) > 15.9 && sy(c) < 16.2 && sx(c) > 17.8 && sx(c) < 20.3 && stone(c).vy === 0 && stone(c).vx === 0;
export const stoneOnHatch = (c) => sy(c) > 1.9 && sy(c) < 2.2 && sx(c) > 11.8 && sx(c) < 13.3 && stone(c).vy === 0;
export const exitsOpen = (c) => gateOpen(c, 'gate2') && gateOpen(c, 'gate3');

/** Jump holding `hold` ticks; each tick, steer(c, t) gives -1, 0 or 1. Returns on landing. */
export function* hop(c, hold, steer, max = 200) {
  let left = false;
  for (let t = 0; t < max; t++) {
    const d = steer(c, t);
    yield (d < 0 ? IN_LEFT : d > 0 ? IN_RIGHT : 0) | (t < hold ? IN_JUMP : 0);
    if (c.me.grounded === 0) left = true;
    if (left && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} never landed (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
}
/** Drop through one-way ledges until standing on the hall floor (row 20). */
export function* toFloor(c, max = 600) {
  for (let t = 0; t < max; t++) {
    if (c.me.grounded === 1 && c.bottom >= 20 * TILE - 1) return;
    yield c.me.grounded === 1 && t % 6 < 3 ? IN_DOWN : 0;
  }
  throw new Error(`${c.me.element} could not get down to the hall (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
}
/** Steer towards tile centre x once `after` ticks have passed. */
export const toward = (x, after = 0) => (c, t) => (t < after ? 0 : Math.abs(c.cx - (x * TILE + TILE / 2)) < 3 ? 0 : c.cx < x * TILE + TILE / 2 ? 1 : -1);
/** Stand still at the centre of tile x until pred(). */
export function* waitAt(c, x, pred, what) {
  yield* go(c, x);
  yield* until(c, pred, 0, FOREVER, what);
}

// --- Earth -------------------------------------------------------------------------------------

/** Push the stone from wherever it waits on the plateau over the crest, then step back. */
export function* throwIt(c) {
  yield* until(c, () => sx(c) > 14.3 || c.tx >= 13.7, IN_RIGHT, 600, 'pushing the stone over the crest');
  yield* go(c, 11.5, { noHop: true });
}
/** Down through the hatch and the crag ledges, the gem in the lift shaft, and into his door. */
export function* earthHome(c) {
  yield* go(c, 13);
  yield* toFloor(c);
  yield* go(c, 8);
  yield* hop(c, 30, () => 0);
  yield* go(c, 4);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => c.has('braking'), 0, FOREVER, 'Fire on the lip');
  yield* throwIt(c); // 1. short
  yield* until(c, () => stoneOnHatch(c) && c.has('unloaded1') && c.has('fireOff'), 0, FOREVER, 'the stone back, the lip empty');
  yield* throwIt(c); // 2. long, nobody to stop it
  yield* until(c, () => stoneOnHatch(c) && c.has('unloaded2') && c.has('catching'), 0, FOREVER, 'the stone back, Water in her pool');
  yield* throwIt(c); // 3. long, into Water's keeping
  yield* until(c, () => exitsOpen(c), 0, FOREVER, 'the exit gates');
  yield* earthHome(c);
};

// --- Fire --------------------------------------------------------------------------------------

/** Onto the lava lip, wait for the stone to stop against him, then step off forward into the slot. */
export function* fireBrake(c) {
  yield* go(c, 17);
  c.flag('braking');
  yield* until(c, () => sx(c) > 15.5 && sx(c) < 17 && stone(c).vx === 0, 0, FOREVER, 'the stone to stop against Fire');
  yield* wait(c, 20);
  yield* until(c, () => c.tx > 18.4, IN_RIGHT, 60, 'stepping off the lip');
  yield* until(c, () => c.me.grounded === 0, 0, 30, 'off the edge');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the slot');
  c.flag('fireOff');
}
/** Off the shelf along the walkway, down through the bottom ledge into the hall, out of Air's way. */
export function* fireDown(c) {
  yield* go(c, 12.5, { tol: 3 });
  yield* toFloor(c);
}
export function* fireHome(c) {
  yield* go(c, 21);
  yield* hop(c, 30, () => 0); // his gem under the belt
  yield* waitAt(c, 17, () => exitsOpen(c), 'the exit gates');
  yield* go(c, 5);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireBrake(c);
  yield* fireDown(c);
  yield* fireHome(c);
};

// --- Air ---------------------------------------------------------------------------------------

/** Take the stone off the shelf: from right under it, straight up through the shelf. */
export function* takeFromShelf(c) {
  yield* waitAt(c, 16, () => stoneOnShelf(c), 'the stone on the shelf');
  yield* go(c, sx(c) + 0.47 - 0.5, { tol: 2 });
  yield* hop(c, 30, () => 0);
  if (!onHead(c)) throw new Error(`air did not pick up the stone (stone ${sx(c).toFixed(2)},${sy(c).toFixed(2)})`);
}
/** From the bottom ledge (row 17), up the one-way ledges with the stone and onto the hatch. */
export function* climb(c, gem = false) {
  yield* go(c, 12.5, { tol: 2 });
  yield* hop(c, 30, toward(10.5, 6));  // L2 (x 10-11, row 14)
  yield* go(c, 10.6, { tol: 2 });
  yield* hop(c, 30, toward(12.5, 6));  // L3 (x 12-13, row 11)
  yield* go(c, 12.4, { tol: 2 });
  yield* hop(c, 30, toward(10.5, 6));  // L4 (x 10-11, row 8)
  if (gem) { // straight up for her gem over L4, and back down
    yield* go(c, 10, { tol: 2 });
    yield* hop(c, 30, () => 0);
  }
  yield* go(c, 10.6, { tol: 2 });
  yield* hop(c, 30, toward(12.5, 4));  // L5 (x 12-13, row 6)
  yield* go(c, 12.9, { tol: 3 });
  yield* hop(c, 30, () => 0);          // straight up through the hatch on the crest
  if (!onHead(c) || c.bottom > 3.2 * TILE) throw new Error(`air did not get the stone onto the hatch (stone ${sx(c).toFixed(2)},${sy(c).toFixed(2)})`);
}
/** Drop back through the hatch: the stone stays on it. */
export function* unload(c, n) {
  yield* until(c, () => c.bottom > 4 * TILE, IN_DOWN, 120, 'dropping back through the hatch');
  c.flag('unloaded' + n);
  yield* toFloor(c);
}
export function* airHome(c) {
  yield* waitAt(c, 15, () => exitsOpen(c), 'the exit gates');
  yield* go(c, 3);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* takeFromShelf(c);
  yield* climb(c, true);
  yield* unload(c, 1);
  yield* takeFromShelf(c);
  yield* climb(c);
  yield* unload(c, 2);
  yield* airHome(c);
};

// --- Water -------------------------------------------------------------------------------------

/** Through gate 1 (latched by the long throw), up her water steps, the gem, onto the deck. */
export function* waterRoad(c, gem = true) {
  yield* waitAt(c, 23, () => gateOpen(c, 'gate1'), 'gate 1');
  yield* go(c, 35);
  yield* hop(c, 30, toward(36, 4));   // onto the first water step
  yield* go(c, 36.2, { tol: 3 });
  yield* hop(c, 30, toward(34, 6));   // up her own water, two tiles a step
  yield* go(c, 34.2, { tol: 3 });
  yield* hop(c, 30, toward(32, 6));
  if (gem) {
    yield* go(c, 32, { tol: 2 });
    yield* hop(c, 30, () => 0);       // straight up from the top step for the gem
  }
  yield* go(c, 27.3, { tol: 3 });
}
/** From the deck over the drop into the pool: the long throw will park against her. */
export function* intoPool(c) {
  yield* hop(c, 14, toward(25, 0));
  yield* go(c, 25);
  c.flag('catching');
}
/** Once the others are home, back over the drop to her own door on the deck. */
export function* waterHome(c) {
  const home = (e) => c.player(e).inDoor === 1;
  yield* until(c, () => home('fire') && home('earth') && home('air'), 0, FOREVER, 'the others home');
  yield* hop(c, 20, toward(27.4, 0));
  yield* go(c, 29);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterRoad(c);
  yield* intoPool(c);
  yield* waterHome(c);
};

// --- Shortcuts that must fail ------------------------------------------------------------------

/** Fire stays out of the way (down the hatch into the hall) so every throw goes long. */
const fireAway = function* (c) {
  yield* go(c, 12.6, { tol: 3 });
  yield* toFloor(c);
  yield* waitAt(c, 17, () => exitsOpen(c), 'the exit gates');
  yield* go(c, 5);
};
const earthLongLong = function* (c) {
  yield* until(c, () => c.player('fire').y > 10 * TILE, 0, FOREVER, 'Fire out of the quarry');
  yield* throwIt(c);
  yield* until(c, () => stoneOnHatch(c) && c.has('unloaded1') && c.has('catching'), 0, FOREVER, 'the stone back, Water in her pool');
  yield* throwIt(c);
  yield* until(c, () => exitsOpen(c), 0, FOREVER, 'the exit gates');
  yield* earthHome(c);
};
const airOnce = function* (c) {
  yield* takeFromShelf(c);
  yield* climb(c);
  yield* unload(c, 1);
  yield* airHome(c);
};
/** Earth tries to be the brake himself: down the slope onto the lip. */
const earthToTheLip = function* (c) {
  yield* go(c, 17, { max: 600 });
};
/** Air climbs the crags bare-headed, walks down the slope and tries to glide over the lava lip. */
const airOverTheLip = function* (c) {
  yield* go(c, 11.5, { tol: 2 });
  yield* hop(c, 30, toward(11.5, 0)); // up through the bottom ledge (row 17)
  yield* go(c, 12.5, { tol: 2 });
  yield* hop(c, 30, toward(10.5, 6));
  yield* go(c, 10.6, { tol: 2 });
  yield* hop(c, 30, toward(12.5, 6));
  yield* go(c, 12.4, { tol: 2 });
  yield* hop(c, 30, toward(10.5, 6));
  yield* go(c, 10.6, { tol: 2 });
  yield* hop(c, 30, toward(12.5, 4));
  yield* go(c, 12.9, { tol: 3 });
  yield* hop(c, 30, () => 0);         // up through the hatch onto the crest
  yield* go(c, 15.5, { tol: 4 });     // down the slope under its low roof
  yield* hop(c, 30, () => 1);         // and a jump with a glide out over the lip
  yield* go(c, 24, { max: 600 });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        {
          name: 'Skip the short throw: long, then long into Water\'s keeping',
          scripts: { fire: fireAway, earth: earthLongLong, air: airOnce, water },
        },
        {
          name: 'Earth walks down the slope to stop the stone on the lip himself',
          scripts: { earth: earthToTheLip },
        },
        {
          name: 'Air glides off the slope over the lava lip to the far side',
          scripts: { air: airOverTheLip },
        },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      earth: 'Pushes the stone over the crest three times.',
      fire: 'Stands on the lava lip so one throw stops against him and drops short through the slot.',
      air: 'Takes the stone off the shelf and carries it up the crags to the hatch, twice.',
      water: 'Takes the road the long throw opens and stands in her pool, the one place the last throw can be stopped on its plate.',
    },
  },
};
