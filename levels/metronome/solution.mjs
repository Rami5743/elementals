// Metronome: a stone swinging in a trough keeps the gate open only while it is not at rest.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, until } from '../../kit.mjs';

const stoneX = (c) => c.ent('stone').s.x / TILE;
const gateOpen = (c) => c.ent('gate').s.open >= 28;
const hatchOpen = (c) => c.ent('hatch').s.open >= 60;
const trapOpen = (c) => c.ent('trap').s.open >= 30;
const atRest = (c) => c.ent('bottom').s.on === 1 && Math.abs(c.ent('stone').s.vx ?? 0) < 0.05;

// Down the hole in the start room and along the passage under the trough to the hatch.
function* toHatch(c) {
  yield* go(c, 3);
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, 0, 300, 'the floor of the passage');
  yield* go(c, 18);
}
// Up the ledges in the shaft to the corridor at the gate's near end; the trapdoor above the
// first ledge is open only while the stone sits on the left rim.
function* upTheShaft(c) {
  yield* go(c, 21);
  yield* jump(c, 0, { hold: 14 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* until(c, () => trapOpen(c), 0, 4000, 'the trapdoor');
  for (const row of [13, 11, 10]) {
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

function* earthPlays(c, waitForIce) {
  yield* go(c, 8);                       // through the mud tunnel to the stone on the rim
  yield* jump(c, 1, { hold: 12, steerUntil: 9 }); // up onto the stone
  yield* jump(c, 0);                     // Earth's gem, in the notch only the stone reaches
  yield* jump(c, -1, { hold: 6, steerUntil: 8 });  // back down behind it
  yield* go(c, 8);
  yield* until(c, () => stoneX(c) > 10.2, IN_RIGHT, 300, 'the stone into the trough');
  yield* until(c, () => atRest(c), 0, 1200, 'the stone to settle');
  yield* wind(c);                        // right: the stone on the shelf opens Water's hatch
  yield* until(c, () => c.player('water').x > 20.5 * TILE && c.player('water').y > 13 * TILE && c.player('water').y < 15 * TILE, 0, 3000, 'Water past the hatch');
  yield* letGo(c);
  yield* go(c, 19.6, { noHop: true });   // off the shelf plate
  yield* until(c, () => atRest(c), 0, 1200, 'the stone to settle');
  // left: from the right of the stone, push it up the left flank onto the rim; that opens the trapdoor
  yield* go(c, 15.5);
  yield* until(c, () => stoneX(c) <= 9.05, IN_LEFT, 900, 'the stone onto the rim');
  yield* until(c, () => c.player('water').y < 10 * TILE, 0, 3000, 'Water up the shaft');
  yield* jump(c, -1, { steerUntil: 8 }); // over the stone on the rim
  yield* go(c, 8);
  yield* until(c, () => stoneX(c) > 10.2, IN_RIGHT, 300, 'the stone off the rim'); // Water's swing
  yield* go(c, 7.5, { noHop: true });    // off the rim plate, or the gate stays shut
  yield* until(c, () => c.has('through'), 0, 900, 'Water through the gate');
  yield* until(c, () => atRest(c), 0, 1200, 'the stone to settle');
  // right again, for himself
  yield* go(c, 11);
  yield* wind(c);
  if (waitForIce) yield* until(c, () => c.has('frozen'), 0, 3000, 'the ford frozen');
  yield* letGo(c);                       // Earth's swing
  yield* go(c, 31);                      // race it: gate, ice, the far room
  yield* jump(c, 1, { steerUntil: 31.9 }); // onto Air's head
  yield* jump(c, 1, { steerUntil: 34 });   // onto the block
  yield* go(c, 34);
}
/** @type {import('../../kit.mjs').Script} */
const earth = (c) => earthPlays(c, true);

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
  // the wheel at the far end of the loft is the trapdoor's second key: hold it while the stone is on the rim
  yield* go(c, 3);
  yield* until(c, () => c.ent('rim').s.on === 1 && c.player('water').x > 20.5 * TILE, 0, 4000, 'the stone on the rim and Water under the trapdoor');
  yield* until(c, () => c.player('water').y < 10 * TILE, 0, 600, 'Water up the shaft');
  yield* go(c, 36);                      // along the loft and drop onto the block in the far room
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 7 * TILE - 1, 0, 300, 'the block');
  yield* go(c, 30);
  yield* jump(c, 0);                     // her gem, high over the far room's floor
  yield* go(c, 32);                      // the foot of the block: the step for Water, then for Earth
  yield* until(c, () => c.player('earth').y < 7 * TILE && c.player('earth').x > 33 * TILE, 0, 5000, 'Earth up on the block');
  yield* go(c, 32.2);
  yield* jump(c, 1, { steerUntil: 33 });
  yield* go(c, 33);
};

// ---- Shortcuts that must fail ----
// Earth races his swing before Water has frozen the ford: the ford is water.
/** @type {import('../../kit.mjs').Script} */
const earthRacesUnfrozen = (c) => earthPlays(c, false);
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
// Air tries the water passage and the ford instead of the draught.
/** @type {import('../../kit.mjs').Script} */
const airByTheFord = function* (c) {
  yield* until(c, () => c.player('water').x > 8 * TILE, 0, 600, 'Water along the passage');
  yield* toHatch(c);
  yield* until(c, () => hatchOpen(c), 0, 3000, 'the hatch');
  yield* upTheShaft(c);
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, 31);
};

// Water rides Air's head up the draught into the loft and drops into the far room.
/** @type {import('../../kit.mjs').Script} */
const airLiftsWater = function* (c) {
  yield* go(c, 2);
  yield* until(c, () => c.player('water').y < 8.5 * TILE && Math.abs(c.player('water').x - c.me.x) < 12, 0, 600, 'Water on her head');
  yield* until(c, () => c.bottom <= 3 * TILE, IN_LEFT, 600, 'the loft with Water on her head');
  yield* go(c, 36);
  yield* until(c, () => false, 0, 6000, 'nothing');
};
/** @type {import('../../kit.mjs').Script} */
const waterRidesAir = function* (c) {
  yield* go(c, 4);
  yield* jump(c, -1, { steerUntil: 2 });   // onto Air's head
  yield* until(c, () => c.bottom <= 3 * TILE, 0, 2000, 'the loft');
  yield* go(c, 36);
  yield* go(c, 37);
  c.flag('frozen');
  yield* until(c, () => false, 0, 6000, 'nothing');
};

// Air holds the wheel but then waits up on the block instead of at its foot: no step for Water.
/** @type {import('../../kit.mjs').Script} */
const airNoStep = function* (c) {
  yield* until(c, () => c.tx < 1.5, IN_LEFT, 120, 'the draught');
  yield* until(c, () => c.bottom <= 3 * TILE, 0, 300, 'the loft');
  yield* go(c, 3);
  yield* until(c, () => c.ent('rim').s.on === 1 && c.player('water').x > 20.5 * TILE, 0, 4000, 'the stone on the rim');
  yield* until(c, () => c.player('water').y < 10 * TILE, 0, 600, 'Water up the shaft');
  yield* go(c, 36);
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'the block');
  yield* go(c, 34);
};
// Air skips the wheel and goes straight to the far room.
/** @type {import('../../kit.mjs').Script} */
const airSkipsWheel = function* (c) {
  yield* until(c, () => c.tx < 1.5, IN_LEFT, 120, 'the draught');
  yield* until(c, () => c.bottom <= 3 * TILE, 0, 300, 'the loft');
  yield* go(c, 36);
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'the block');
  yield* go(c, 32);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth', 'air'],
      scripts: { water, earth, air },
      shortcuts: [
        { name: 'Earth races the swing before the ford is frozen', scripts: { water, earth: earthRacesUnfrozen, air } },
        { name: 'Water climbs to the freeze pad without Air', scripts: { water: waterAlone, earth, air: airNoStep } },
        { name: 'Air skips the wheel in the loft', scripts: { water, earth, air: airSkipsWheel } },
        { name: 'Water rides Air up the draught', scripts: { water: waterRidesAir, earth, air: airLiftsWater }, maxTicks: 2400 },
        { name: 'Air comes by the water passage instead of the draught', scripts: { water, earth, air: airByTheFord } },
      ],
    },
  ],
  roles: {
    'water,earth,air': {
      earth: 'Winds the stone three times: onto the shelf (Water\'s hatch), onto the rim (her trapdoor, then her swing), and onto the shelf again to race the swing himself once the ford is frozen.',
      water: 'Walks the water passage through the hatch and the trapdoor, runs a swing through the gate and her own ford, and freezes the ford for Earth from the block, which she reaches only from Air\'s head.',
      air: 'Rides the draught into the loft and holds the wheel at its far end, the trapdoor\'s second key, while Earth has the stone on the rim and Water climbs; then crosses to the far room to be the step onto the block for Water (the freeze pad) and Earth (home).',
    },
  },
};
