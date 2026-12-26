// Cold Storage: Water keeps the lake frozen from her cell; Earth takes the stone over her ice.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const T = (x) => x * TILE;
export const stone = (c) => c.ent('stone').s;
export const frozen = (c) => c.ent('lake').s.on === 1;
export const open = (c, id, px = 60) => c.ent(id).s.open >= px;

// ---------- Water ----------
export function* waterSwimsToHerCell(c) {
  yield* jump(c, 1, { steerUntil: 8.6 });               // over the stone in Earth's doorway
  yield* go(c, 21.3);                                   // along the lake, standing on her own water
  yield* jump(c, 1, { steerUntil: 23.5 });              // over the keel
  yield* go(c, 27, { max: 600 });                         // hopping over Earth
  yield* until(c, () => c.tx >= 27.5, IN_RIGHT, 300, 'walk up to the step');
  yield* jump(c, 1, { steerUntil: 29.5 });              // up the step, through the open cell door, onto the pad
  yield* until(c, () => frozen(c), 0, 120, 'the lake to freeze');
  c.flag('on-pad');
}
export function* waterGoesHome(c) {
  yield* waitFlag(c, 'keel');                           // shut in on her pad until the stone is in the keel
  yield* until(c, () => open(c, 'cell'), 0, 6000, 'the cell door');
  yield* go(c, 23.4);                                   // out, down the step
  yield* jump(c, -1, { steerUntil: 21.2 });             // over the keel and the stone in it
  yield* go(c, 1.5, { max: 2000 });                     // home, hopping over Earth in his doorway
  yield* go(c, 2.5);
  yield* until(c, () => c.me.inDoor === 1, 0, 120, 'stand in the door');
}
const water = function* (c) {
  yield* waterSwimsToHerCell(c);
  yield* waterGoesHome(c);
};

// ---------- Earth ----------
export function* earthComesHome(c) {
  yield* waitFlag(c, 'on-pad');
  yield* go(c, 23.4);
  yield* jump(c, -1, { steerUntil: 21.2 });             // over the empty keel
  yield* go(c, 8.4);                                    // over the ice, home
  yield* jump(c, -1, { steerUntil: 7.5 });              // up onto the stone in his doorway
  yield* go(c, 5.6);                                    // and down behind it
}
export function* earthTakesTheStone(c) {
  yield* until(c, () => c.tx >= 20.3, IN_RIGHT, 2000, 'push the stone over the ice into the keel');
  yield* until(c, () => stone(c).y > T(14.2), IN_RIGHT, 300, 'the stone to tip into the keel');
  yield* until(c, () => c.ent('keel').s.on === 1, 0, 120, 'the stone to float in the keel');
  c.flag('keel');
}
export function* earthGoesHome(c) {
  yield* go(c, 8.2);                                    // back over the ice: Water is shut in on her pad
  yield* until(c, () => c.tx <= 7.6, IN_LEFT, 120, 'step into his doorway');
  yield* until(c, () => c.me.inDoor === 1, 0, 120, 'stand in the door');
}
const earth = function* (c) {
  yield* earthComesHome(c);
  yield* earthTakesTheStone(c);
  yield* earthGoesHome(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'earth'],
    scripts: { water, earth },
    shortcuts: [],
  }],
  roles: {
    'water,earth': {
      water: 'Swims the lake, shuts herself into her cell on the freeze pad, and keeps the ice until Earth is home.',
      earth: 'Pushes the stone out of his own doorway, over the ice and into the keel, then walks home over the ice and stands in his doorway to let Water out.',
    },
  },
};
