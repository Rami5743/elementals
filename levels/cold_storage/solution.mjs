// Cold Storage: Water keeps the lake frozen from her cell; Earth takes the stone over her ice.
// The stone starts on a heavy plate that props her cell open; taking it shuts her in on her pad,
// and only Earth, back home on that plate, lets her out.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const T = (x) => x * TILE;
export const stone = (c) => c.ent('stone').s;
export const frozen = (c) => c.ent('lake').s.on === 1;
export const open = (c, id, px = 60) => c.ent(id).s.open >= px;

// ---------- Water ----------
export function* waterSwimsToHerCell(c) {
  yield* go(c, 21.3);                                   // along the lake, standing on her own water
  yield* jump(c, 1, { steerUntil: 23.5 });              // over the keel
  yield* go(c, 27, { max: 600 });
  yield* until(c, () => c.tx >= 27.5, IN_RIGHT, 300, 'walk up to the step');
  yield* jump(c, 1, { steerUntil: 29.5 });              // up the step, through the open cell door, onto the pad
  yield* until(c, () => frozen(c), 0, 120, 'the lake to freeze');
}
export function* waterGoesHome(c) {
  yield* until(c, () => c.ent('cell').s.open === 0, 0, 6000, 'the stone to leave the plate');   // her door shuts
  yield* until(c, () => open(c, 'cell'), 0, 6000, 'the cell door to open again');
  yield* go(c, 23.4);                                   // out, down the step
  yield* jump(c, -1, { steerUntil: 21.2 });             // over the keel and the stone in it
  yield* go(c, 4.2, { max: 2000 });                     // home through the thawing lake
  yield* until(c, () => c.tx <= 3.6, IN_LEFT, 120, 'step into her door');
  yield* until(c, () => c.me.inDoor === 1, 0, 120, 'stand in the door');
}
const water = function* (c) {
  yield* waterSwimsToHerCell(c);
  yield* waterGoesHome(c);
};

// ---------- Earth ----------
export function* earthTakesTheStone(c) {
  yield* until(c, () => frozen(c), 0, 3000, 'the ice');
  yield* until(c, () => c.tx >= 20.3, IN_RIGHT, 2000, 'push the stone over the ice into the keel');
  yield* until(c, () => stone(c).y > T(14.2), IN_RIGHT, 300, 'the stone to tip into the keel');
  yield* until(c, () => c.ent('keel').s.on === 1, 0, 120, 'the stone to float in the keel');
}
export function* earthLetsWaterOut(c) {
  yield* go(c, 7.5);                                    // back over the ice (she is shut in on her pad), onto the plate
  yield* until(c, () => c.player('water').x < T(27.5), 0, 600, 'Water out of her cell');
}
export function* earthGoesHome(c) {
  yield* go(c, 3.2);
  yield* until(c, () => c.tx <= 2.6, IN_LEFT, 120, 'step into his door');
  yield* until(c, () => c.me.inDoor === 1, 0, 120, 'stand in the door');
}
const earth = function* (c) {
  yield* earthTakesTheStone(c);
  yield* earthLetsWaterOut(c);
  yield* earthGoesHome(c);
};

// ---------- shortcuts that must fail ----------
/** Water holds her cell door open with her head as the stone leaves, then swims home free. */
const waterHoldsTheCellDoor = function* (c) {
  yield* waterSwimsToHerCell(c);
  yield* until(c, () => stone(c).x > T(7.15), 0, 3000, 'the stone to start moving');   // the last moment
  yield* until(c, () => c.tx <= 28.5, IN_LEFT, 60, 'step into the doorway');           // off the pad, under the door
  yield* until(c, () => stone(c).x > T(8.5), 0, 1200, 'the stone to leave the plate');
  if (c.ent('cell').s.open < 20) throw new Error('the cell door shut in front of her');
  yield* wait(c, 60);                                   // the door is resting on her head
  yield* go(c, 23.4);
  yield* jump(c, -1, { steerUntil: 21.2 });
  yield* go(c, 3.5, { max: 2000 });
  yield* until(c, () => c.me.inDoor === 1, 0, 600, 'stand in the door');
};
/** Earth races the thaw: stone into the keel and back off the ice before it melts. */
const earthRacesTheThaw = function* (c) {
  yield* earthTakesTheStone(c);
  yield* go(c, 2.5, { max: 2000 });
  yield* until(c, () => c.me.inDoor === 1, 0, 600, 'stand in the door');
};
/** Earth walks into the lake without waiting for the ice. */
const earthWadesTheLake = function* (c) {
  yield* until(c, () => c.player('water').x > T(14), 0, 600, 'Water ahead');
  yield* until(c, () => c.tx >= 20.3, IN_RIGHT, 2000, 'push the stone across the lake');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'earth'],
    scripts: { water, earth },
    shortcuts: [
      { name: 'Water holds her cell door open with her head and swims home while Earth races the thaw', scripts: { water: waterHoldsTheCellDoor, earth: earthRacesTheThaw } },
      { name: 'Earth pushes the stone into the lake without waiting for the ice', scripts: { water, earth: earthWadesTheLake }, maxTicks: 2000 },
    ],
  }],
  roles: {
    'water,earth': {
      water: 'Swims the lake, goes into her cell on the freeze pad, and keeps the ice while the stone shuts her in, until Earth is home.',
      earth: 'Pushes the stone off the plate that props her cell open, over her ice and into the keel, then walks home over the same ice and stands on that plate to let her out.',
    },
  },
};
