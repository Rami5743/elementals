// Metronome: a stone swinging in a trough keeps the gate open only while it is not at rest.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, until } from '../../kit.mjs';

const stoneX = (c) => c.ent('stone').s.x / TILE;
const gateOpen = (c) => c.ent('gate').s.open >= 28;

// Down the hole in the start room, along the passage under the trough, up the ledges in the shaft.
function* underAndUp(c) {
  yield* go(c, 3);
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, 0, 300, 'the floor of the passage');
  yield* go(c, 21);
  for (const row of [15, 13, 11, 10]) {
    yield* jump(c, 0, { hold: 14 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
    if (c.bottom > row * TILE + 1) throw new Error(`${c.me.element} did not reach the ledge at row ${row} (bottom ${c.bottom / TILE})`);
  }
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 9);                       // through the mud tunnel to the trough's rim
  yield* jump(c, 0);                     // Earth's gem over the rim
  // down into the trough and push the stone up the far flank
  yield* until(c, () => stoneX(c) >= 15.6, IN_RIGHT, 900, 'the stone up the flank');
  // the stone is on neither plate: the gate is open for as long as Earth holds it here
  yield* until(c, () => c.has('through'), 0, 3000, 'Water through the gate');
  yield* until(c, () => stoneX(c) >= 18, IN_RIGHT, 600, 'the stone onto the shelf');
  yield* until(c, () => c.has('frozen'), 0, 3000, 'the ford frozen');
  yield* jump(c, 1, { steerUntil: 20 });  // over the stone
  yield* go(c, 20);
  yield* until(c, () => stoneX(c) < 16.6, IN_LEFT, 300, 'the stone off the shelf');
  yield* go(c, 31);                      // race the swing: shaft top, ice, gate, home
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* underAndUp(c);
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, 33);                      // through her own ford and the gate
  c.flag('through');
  yield* until(c, () => c.player('air').x > 35.5 * TILE && c.player('air').grounded === 1, 0, 1200, 'Air under the ledge');
  yield* go(c, 34.6);
  yield* jump(c, 1, { steerUntil: 35.9 });   // onto Air's head
  yield* jump(c, 1, { steerUntil: 38 });     // onto the ledge
  yield* jump(c, 0);                         // the gem over the ledge
  yield* go(c, 37);                          // on the freeze pad
  c.flag('frozen');
  yield* until(c, () => c.player('earth').x > 26 * TILE, 0, 3000, 'Earth through');
  yield* go(c, 36.2);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 10 * TILE - 1, IN_LEFT, 120, 'off the ledge');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // up the draught (it lifts only Air), the gem on the way, along the loft and down into the far room
  yield* until(c, () => c.tx < 1.5, IN_LEFT, 120, 'the draught');


  yield* until(c, () => c.bottom <= 3 * TILE, 0, 300, 'the loft');
  yield* go(c, 24);
  yield* jump(c, 0, { hold: 6 });        // her gem in the roof of the loft
  yield* go(c, 36);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 10 * TILE - 1, 0, 300, 'the floor of the far room');
  yield* until(c, () => c.has('frozen'), 0, 3000, 'Water on the pad');
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth', 'air'],
      scripts: { water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'water,earth,air': {
      earth: 'Pushes the stone up out of the trough (the gate is open while he holds it there), lets it go from the shelf and races its swing to the gate.',
      water: 'Goes through while Earth holds the stone, then freezes the ford on Earth\'s road from the ledge in the far room, which she reaches only from Air\'s head.',
      air: 'Rides the draught round to the far room, where she is Water\'s step up to the freeze pad.',
    },
  },
};
