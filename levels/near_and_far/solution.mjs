// Near and Far: one rolling stone, thrown short and then long.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';

const stone = (c) => c.ent('stone').s;
const sx = (c) => stone(c).x / TILE; // stone's left edge, in tiles
const sy = (c) => stone(c).y / TILE; // stone's top, in tiles
const onHead = (c) => Math.abs(stone(c).y + 30 - c.me.y) < 3 && Math.abs(stone(c).x + 15 - (c.me.x + 10)) < 16;
const gateOpen = (c, id) => c.ent(id).s.open >= 60;
const stoneOnShelf = (c) => sy(c) > 15.9 && sy(c) < 16.2 && sx(c) > 17.8 && sx(c) < 20.3 && stone(c).vy === 0 && stone(c).vx === 0;
const stoneOnHatch = (c) => sy(c) > 1.9 && sy(c) < 2.2 && sx(c) > 11.8 && sx(c) < 13.3 && stone(c).vy === 0;

/** Jump holding `hold` ticks; each tick, steer = steer(c, t) gives -1, 0 or 1. Returns on landing. */
function* hop(c, hold, steer, max = 200) {
  let left = false;
  for (let t = 0; t < max; t++) {
    const d = steer(c, t);
    const bits = (d < 0 ? IN_LEFT : d > 0 ? IN_RIGHT : 0) | (t < hold ? IN_JUMP : 0);
    yield bits;
    if (c.me.grounded === 0) left = true;
    if (left && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} never landed (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
}
/** Drop through one-way ledges until standing on the hall floor (row 20). */
function* toFloor(c, max = 600) {
  for (let t = 0; t < max; t++) {
    if (c.me.grounded === 1 && c.bottom >= 20 * TILE - 1) return;
    yield c.me.grounded === 1 && t % 6 < 3 ? IN_DOWN : 0;
  }
  throw new Error(`${c.me.element} could not get down to the hall (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
}
/** Steer towards tile centre x once `after` ticks have passed. */
const toward = (x, after = 0) => (c, t) => (t < after ? 0 : Math.abs(c.cx - (x * TILE + TILE / 2)) < 3 ? 0 : c.cx < x * TILE + TILE / 2 ? 1 : -1);
/** Stand still at the centre of tile x until pred(). */
function* waitAt(c, x, pred, what) {
  yield* go(c, x);
  yield* until(c, pred, 0, FOREVER, what);
}

/** Earth: push the stone from wherever it waits on the plateau over the crest, then step back. */
function* throwIt(c) {
  yield* until(c, () => sx(c) > 14.3 || c.tx >= 13.7, IN_RIGHT, 600, 'pushing the stone over the crest');
  yield* go(c, 11.5, { noHop: true });
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. the short throw: Fire stands on the lava lip, the stone drops through the slot's plate
  yield* until(c, () => c.has('braking'), 0, FOREVER, 'Fire on the lip');
  yield* throwIt(c);
  // 2. the long throw nobody stops: it rolls over the plate on the far slope (Water's road)
  yield* until(c, () => stoneOnHatch(c) && c.has('unloaded1') && c.has('fireOff'), 0, FOREVER, 'the stone back, the lip empty');
  yield* throwIt(c);
  // 3. the long throw again, with Water in her pool to stop it on the last plate
  yield* until(c, () => stoneOnHatch(c) && c.has('unloaded2') && c.has('catching'), 0, FOREVER, 'the stone back, Water in her pool');
  yield* throwIt(c);
  yield* until(c, () => gateOpen(c, 'gate2') && gateOpen(c, 'gate3'), 0, FOREVER, 'the exit gates');
  // home: down through the hatch and the crag ledges, then left through the alcove
  yield* go(c, 13);
  yield* toFloor(c);
  yield* go(c, 8);
  yield* hop(c, 30, () => 0);  // the gem up in the lift shaft
  yield* go(c, 4);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 17); // down the slope onto the lava lip
  c.flag('braking');
  yield* until(c, () => sx(c) > 15.5 && sx(c) < 17 && stone(c).vx === 0, 0, FOREVER, 'the stone to stop against Fire');
  yield* wait(c, 20);
  // step off forward: the stone, released from rest on the last slope tile, crosses the lip slowly
  yield* until(c, () => c.tx > 18.4, IN_RIGHT, 60, 'stepping off the lip');
  yield* until(c, () => c.me.grounded === 0, 0, 30, 'off the edge');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the slot');
  c.flag('fireOff');
  // along the walkway and down through the bottom ledge of the crags, out of Air's way
  yield* go(c, 12.5, { tol: 3 });
  yield* toFloor(c);
  yield* go(c, 21);
  yield* hop(c, 30, () => 0); // his gem under the belt
  yield* waitAt(c, 17, () => gateOpen(c, 'gate2') && gateOpen(c, 'gate3'), 'the exit gates');
  yield* go(c, 5);
};

/** Air: take the stone off the shelf, carry it up the crags, leave it on the hatch on the crest. */
function* carry(c, n) {
  yield* waitAt(c, 16, () => stoneOnShelf(c), 'the stone on the shelf');
  yield* go(c, sx(c) + 0.47 - 0.5, { tol: 2 }); // right under the stone's centre
  yield* hop(c, 30, () => 0); // straight up through the shelf: the stone is on her head
  if (!onHead(c)) throw new Error(`air did not pick up the stone (stone ${sx(c).toFixed(2)},${sy(c).toFixed(2)})`);
  // along the walkway to the bottom ledge of the crags, then up the one-way ledges
  yield* go(c, 12.5, { tol: 2 });
  yield* hop(c, 30, toward(10.5, 6));  // L2 (x 10-11, row 14)
  yield* go(c, 10.6, { tol: 2 });
  yield* hop(c, 30, toward(12.5, 6));  // L3 (x 12-13, row 11)
  yield* go(c, 12.4, { tol: 2 });
  yield* hop(c, 30, toward(10.5, 6));  // L4 (x 10-11, row 8)
  yield* go(c, 10.6, { tol: 2 });
  if (n === 1) { // straight up for the gem over L4, and back down
    yield* go(c, 10, { tol: 2 });
    yield* hop(c, 30, () => 0);
    yield* go(c, 10.6, { tol: 2 });
  }
  yield* hop(c, 30, toward(12.5, 4));  // L5 (x 12-13, row 6)
  yield* go(c, 12.9, { tol: 3 });
  yield* hop(c, 30, () => 0);          // straight up through the hatch on the crest
  if (!onHead(c) || c.bottom > 3.2 * TILE) throw new Error(`air did not get the stone onto the hatch (stone ${sx(c).toFixed(2)},${sy(c).toFixed(2)})`);
  yield* until(c, () => c.bottom > 4 * TILE, IN_DOWN, 120, 'dropping back through the hatch');
  c.flag('unloaded' + n);
  yield* toFloor(c);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* carry(c, 1);
  yield* carry(c, 2);
  yield* waitAt(c, 15, () => gateOpen(c, 'gate2') && gateOpen(c, 'gate3'), 'the exit gates');
  yield* go(c, 3);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // gate 1 is latched by the short throw: it is her only way to the far side
  yield* waitAt(c, 23, () => gateOpen(c, 'gate1'), 'gate 1');
  yield* go(c, 35);
  yield* hop(c, 30, toward(36, 4));               // onto the first water step
  yield* go(c, 36.2, { tol: 3 });
  yield* hop(c, 30, toward(34, 6));               // up her own water, two tiles a step
  yield* go(c, 34.2, { tol: 3 });
  yield* hop(c, 30, toward(32, 6));
  yield* go(c, 32, { tol: 2 });
  yield* hop(c, 30, () => 0);                     // straight up from the top step for the gem
  yield* go(c, 27.3, { tol: 3 });
  yield* hop(c, 14, toward(25, 0));               // over the drop, down into the pool
  yield* go(c, 25);                               // the long throw parks against her, on the last slope cell
  c.flag('catching');
  const home = (e) => c.player(e).inDoor === 1;
  yield* until(c, () => home('fire') && home('earth') && home('air'), 0, FOREVER, 'the others home');
  yield* hop(c, 20, toward(27.4, 0));             // back over the drop onto the deck
  yield* go(c, 29);                               // her own door
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
    },
  ],
  roles: {
    'fire,water,earth,air': {
      earth: 'Pushes the stone over the crest, twice.',
      fire: 'Stands on the lava lip so the first throw drops short into the slot.',
      air: 'Takes the stone off the shelf and carries it up the mist crags to the hatch.',
      water: 'Waits in her pool, the one place the long throw can be stopped on its plate.',
    },
  },
};
