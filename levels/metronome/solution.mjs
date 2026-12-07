// Metronome: a stone swinging in a trough keeps the gate open only while it is not at rest.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, until } from '../../kit.mjs';

const stoneX = (c) => c.ent('stone').s.x / TILE;
const gateOpen = (c) => c.ent('gate').s.open >= 28;
const hatchOpen = (c) => c.ent('hatch').s.open >= 60;
const atRest = (c) => c.ent('bottom').s.on === 1 && Math.abs(c.ent('stone').s.vx ?? 0) < 0.05;

// Down the hole in the start room and along the passage under the trough to the hatch.
function* toHatch(c) {
  yield* go(c, 3);
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, 0, 300, 'the floor of the passage');
  yield* go(c, 18);
}
// Up the ledges in the shaft to the corridor at the gate's near end.
function* upTheShaft(c) {
  yield* go(c, 21);
  for (const row of [15, 13, 11, 10]) {
    yield* jump(c, 0, { hold: 14 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
    if (c.bottom > row * TILE + 1) throw new Error(`${c.me.element} did not reach the ledge at row ${row} (bottom ${c.bottom / TILE})`);
  }
}

// From the left flank, push the stone up the right flank and onto the shelf.
function* wind(c) {
  yield* until(c, () => stoneX(c) >= 18, IN_RIGHT, 900, 'the stone onto the shelf');
}
// Step over the stone on the shelf and push it off: it swings.
function* letGo(c) {
  yield* jump(c, 1, { steerUntil: 20 });
  yield* go(c, 20);
  yield* until(c, () => stoneX(c) < 17.0, IN_LEFT, 300, 'the stone off the shelf');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 8);                       // through the mud tunnel to the stone on the rim
  yield* until(c, () => stoneX(c) > 10.2, IN_RIGHT, 300, 'the stone into the trough');
  yield* go(c, 9);
  yield* jump(c, 0);                     // Earth's gem over the rim
  yield* until(c, () => atRest(c), 0, 1200, 'the stone to settle');
  yield* wind(c);                        // first wind: the stone on the shelf opens Water's hatch
  yield* until(c, () => c.player('water').y < 10 * TILE, 0, 3000, 'Water up the shaft');
  yield* letGo(c);                       // Water's swing
  yield* go(c, 19.6, { noHop: true });                    // off the shelf plate, or the gate stays shut
  yield* until(c, () => c.has('through'), 0, 900, 'Water through the gate');
  yield* until(c, () => atRest(c), 0, 1200, 'the stone to settle');
  // back down into the trough, over the stone to its left, and wind it again
  yield* go(c, 15);
  yield* jump(c, -1, { steerUntil: 12 });
  yield* go(c, 12);
  yield* wind(c);
  yield* until(c, () => c.has('frozen'), 0, 3000, 'the ford frozen');
  yield* letGo(c);                       // Earth's swing
  yield* go(c, 31);                      // race it: gate, ice, the far room
  yield* jump(c, 1, { steerUntil: 31.9 }); // onto Air's head
  yield* jump(c, 1, { steerUntil: 34 });   // onto the block
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* toHatch(c);
  yield* until(c, () => hatchOpen(c), 0, 3000, 'the hatch');
  yield* upTheShaft(c);
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, 30.6);                    // through the gate and her own ford
  c.flag('through');
  yield* until(c, () => c.player('air').x > 31.5 * TILE && c.player('air').grounded === 1 && c.player('air').y > 9 * TILE, 0, 4000, 'Air at the foot of the block');
  yield* jump(c, 1, { steerUntil: 31.9 });   // onto Air's head
  yield* jump(c, 1, { steerUntil: 33.5 });   // onto the block
  yield* go(c, 38);
  yield* jump(c, 0);                         // the gem at the end of the block
  yield* go(c, 37);                          // on the freeze pad
  c.flag('frozen');
  yield* until(c, () => c.player('earth').x > 27 * TILE, 0, 3000, 'Earth over the ford');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // up the draught (it lifts only Air), along the loft and down into the far room
  yield* until(c, () => c.tx < 1.5, IN_LEFT, 120, 'the draught');
  yield* until(c, () => c.bottom <= 3 * TILE, 0, 300, 'the loft');
  yield* go(c, 24);
  yield* jump(c, 0, { hold: 6 });        // her gem in the roof of the loft
  yield* go(c, 36);                      // drop onto the block in the far room
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 7 * TILE - 1, 0, 300, 'the block');
  yield* go(c, 32);                      // down to its foot: the step for Water, then for Earth
  yield* until(c, () => c.player('earth').y < 7 * TILE && c.player('earth').x > 33 * TILE, 0, 5000, 'Earth up on the block');
  yield* go(c, 32.2);
  yield* jump(c, 1, { steerUntil: 33 });
  yield* go(c, 33);
};

// ---- Shortcuts that must fail ----
// Earth races the second swing before Water has frozen the ford: the ford is water.
/** @type {import('../../kit.mjs').Script} */
const earthRacesUnfrozen = function* (c) {
  yield* go(c, 8);
  yield* until(c, () => stoneX(c) > 10.2, IN_RIGHT, 300, 'the stone into the trough');
  yield* until(c, () => atRest(c), 0, 1200, 'the stone to settle');
  yield* wind(c);
  yield* until(c, () => c.player('water').y < 10 * TILE, 0, 3000, 'Water up the shaft');
  yield* letGo(c);
  yield* go(c, 19.6, { noHop: true });
  yield* until(c, () => c.has('through'), 0, 900, 'Water through the gate');
  yield* until(c, () => atRest(c), 0, 1200, 'the stone to settle');
  yield* go(c, 15);
  yield* jump(c, -1, { steerUntil: 12 });
  yield* go(c, 12);
  yield* wind(c);
  yield* letGo(c);
  yield* go(c, 31);
};
// Water tries to reach the freeze pad's ledge on her own.
/** @type {import('../../kit.mjs').Script} */
const waterAlone = function* (c) {
  yield* toHatch(c);
  yield* until(c, () => hatchOpen(c), 0, 3000, 'the hatch');
  yield* upTheShaft(c);
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, 31);
  c.flag('through');
  for (let i = 0; i < 6; i++) {
    yield* go(c, 31.5);
    yield* jump(c, 1, { steerUntil: 34 });
    if (c.bottom <= 7 * TILE + 1) break;
  }
  if (c.bottom > 7 * TILE + 1) throw new Error('water could not reach the ledge without a step');
  yield* go(c, 37);
  c.flag('frozen');
};
// Air stays in the start room: Water has no step to the pad.
/** @type {import('../../kit.mjs').Script} */
const airStays = function* (c) { yield* until(c, () => false, 0, 6000, 'nothing'); };
// Air tries the water passage and the ford instead of the draught.
/** @type {import('../../kit.mjs').Script} */
const airByTheFord = function* (c) {
  yield* until(c, () => c.has('through'), 0, 3000, 'Water through the gate');
  yield* toHatch(c);
  yield* until(c, () => hatchOpen(c), 0, 3000, 'the hatch');
  yield* upTheShaft(c);
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth', 'air'],
      scripts: { water, earth, air },
      shortcuts: [
        { name: 'Earth races the swing before the ford is frozen', scripts: { water, earth: earthRacesUnfrozen, air: airStays } },
        { name: 'Water climbs to the freeze pad without Air', scripts: { water: waterAlone, earth, air: airStays } },
        { name: 'Air comes by the water passage and the ford', scripts: { water, earth, air: airByTheFord } },
      ],
    },
  ],
  roles: {
    'water,earth,air': {
      earth: 'Winds the stone twice: once onto the shelf so Water\'s hatch opens and she can run its swing, and again after she has frozen the ford, to race the swing himself.',
      water: 'Runs the first swing through her own ford and the gate, then freezes the ford for Earth from the ledge in the far room, which she reaches only from Air\'s head.',
      air: 'Rides the draught round to the far room, where she is Water\'s step up to the freeze pad.',
    },
  },
};
