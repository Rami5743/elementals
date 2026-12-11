import { IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, hop } from '../_lib.mjs';

const STREET = 12 * TILE; // feet on the street
const FLOOR = 16 * TILE;  // feet on a pit floor
const PIT = { 1: 6, 2: 14, 3: 22, 4: 30 }; // left column of each pit

/** From a pit floor, out by the near side: the crawl, the shaft, the step, up through the grating. */
export function* climbOut(c, pit) {
  const p = PIT[pit];
  yield* go(c, p - 2);                                               // through the crawl into the shaft
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 14 * TILE && c.tx < p - 2.2,
    IN_LEFT | IN_JUMP, 200, 'up onto the step');
  yield* go(c, p - 3);
  yield* wait(c, 2);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === STREET, IN_JUMP, 200, 'up through the grating');
}

/** Stand still until somebody's centre is past tile x. */
const past = (c, who, x) => () => c.player(who).x / TILE > x && c.player(who).grounded === 1;

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 9);                                                   // down into pit 1, onto its plate
  yield* until(c, () => c.ent('lid1').s.open === 0, 0, 200, 'lid 1 to shut');
  c.flag('lid1');
  yield* until(c, () => past(c, 'water', 10)() && past(c, 'earth', 10)(), 0, 3000, 'water and earth over lid 1');
  yield* climbOut(c, 1);                                             // the first pier climbs out behind
  c.flag('fireOut1');
  yield* waitFlag(c, 'lid2');                                        // Earth has fetched him with the lever
  yield* go(c, 25);                                                  // over lids 1 and 2, down onto pit 3's plate
  yield* until(c, () => c.ent('lid3').s.open === 0, 0, 300, 'lid 3 to shut');
  c.flag('lid3');
  yield* until(c, () => past(c, 'water', 26)() && past(c, 'air', 26)(), 0, 3000, 'water and air over lid 3');
  yield* climbOut(c, 3);
  c.flag('fireOut3');
  yield* go(c, 20);
  yield* hop(c);                                                     // his gem, over the bank
  yield* waitFlag(c, 'bridged');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'lid1');
  yield* go(c, 14);                                                  // over lid 1, down into pit 2
  c.flag('earthIn');
  yield* waitFlag(c, 'fireOut1');
  yield* until(c, () => c.ent('lever1').s.on === 1, IN_INTERACT, 30, 'the lever in pit 2');
  yield* go(c, 16);                                                  // onto the heavy plate
  yield* until(c, () => c.ent('lid2').s.open === 0, 0, 200, 'lid 2 to shut');
  c.flag('lid2');
  yield* until(c, () => past(c, 'fire', 18)() && past(c, 'water', 18)() && past(c, 'air', 18)(), 0, 4000, 'everyone over lid 2');
  yield* climbOut(c, 2);
  yield* hop(c);                                                     // his gem, over the grating
  c.flag('earthOut');
  yield* waitFlag(c, 'bridged');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'lid1');
  yield* waitFlag(c, 'earthIn');
  yield* go(c, 12);
  yield* waitFlag(c, 'lid3');
  yield* go(c, 28);
  yield* hop(c);                                                     // her gem, on the last bank
  yield* go(c, 33);                                                  // down into pit 4
  yield* until(c, () => c.me.grounded === 1 && c.bottom === FLOOR, 0, 200, 'the floor of pit 4');
  c.flag('ladder');
  yield* waitFlag(c, 'airOut');
  yield* climbOut(c, 4);
  c.flag('waterOut');
  yield* waitFlag(c, 'bridged');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'ladder');
  yield* go(c, 31);                                                  // down into pit 4 too
  yield* until(c, () => c.me.grounded === 1 && c.bottom === FLOOR, 0, 200, 'the floor of pit 4');
  yield* climbAboard(c, 'water');                                    // onto Water's head
  yield* until(c, () => c.me.grounded === 1 && c.bottom === STREET && c.tx > 34, IN_RIGHT | IN_JUMP, 200, 'out onto the far bank');
  c.flag('airOut');
  yield* go(c, 34);
  yield* until(c, () => c.has('fireOut3') && c.has('earthOut') && c.has('waterOut'), 0, 3000, 'everyone out of the pits');
  yield* until(c, () => c.ent('lever2').s.on === 1, IN_INTERACT, 30, 'the far lever');
  c.flag('bridged');
  yield* go(c, 35);
  yield* hop(c);                                                     // her gem, by the doors
  yield* go(c, 38);
};


// ---- cheats that must not work ------------------------------------------------
// 1. No ladder: Water stays on the last bank, and Air takes a running jump at pit 4, then tries
//    every jump she has from its floor. Four tiles is more than her 3.75, and the roof over the pit
//    keeps a running jump short.
const waterStaysOnTheBank = function* (c) {
  yield* waitFlag(c, 'lid1');
  yield* waitFlag(c, 'earthIn');
  yield* go(c, 12);
  yield* waitFlag(c, 'lid3');
  yield* go(c, 27);
  c.flag('ladder');
  yield* wait(c, 3000);
};
const airJumpsAlone = function* (c) {
  yield* waitFlag(c, 'ladder');
  yield* go(c, 28);
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT | IN_JUMP, 60, 'a running jump');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'landing');
  for (let k = 0; k < 6 && !(c.tx > 34 && c.bottom === STREET); k++) {
    yield* go(c, 30 + (k % 3));                                      // jump from every spot on the floor
    for (let t = 0; t < 60; t++) yield IN_RIGHT | (t < 30 ? IN_JUMP : 0);
  }
  yield* until(c, () => c.tx > 34 && c.bottom === STREET, 0, 1, 'air out of pit 4 with nobody to stand on');
};

// 2. Air as the ladder: Water climbs onto Air's head in pit 4 and jumps. Air is shorter, and
//    from a head Water reaches only 3.6 tiles.
const airIsTheLadder = function* (c) {
  yield* waitFlag(c, 'lid3');
  yield* go(c, 33);
  c.flag('ladder');
  yield* wait(c, 3000);
};
const waterClimbsOnAir = function* (c) {
  yield* waitFlag(c, 'lid1');
  yield* waitFlag(c, 'earthIn');
  yield* go(c, 12);
  yield* waitFlag(c, 'ladder');
  yield* go(c, 32);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === FLOOR, 0, 300, 'the floor of pit 4');
  yield* climbAboard(c, 'air');
  for (let k = 0; k < 400; k++) { yield (k % 40 < 25 ? IN_JUMP : 0) | IN_RIGHT; if (c.tx > 34 && c.bottom === STREET) break; }
  yield* until(c, () => c.tx > 34 && c.bottom === STREET, 0, 1, 'water out of pit 4 off air');
};

// 3. A light player holds Earth's plate in pit 2 so that Earth can cross: the plate is heavy.
const waterHoldsPostTwo = function* (c) {
  yield* waitFlag(c, 'lid1');
  yield* go(c, 16);                                                  // down into pit 2, onto the heavy plate
  c.flag('earthIn');
  yield* wait(c, 3000);
};
const earthWalksOver = function* (c) {
  yield* waitFlag(c, 'lid1');
  yield* waitFlag(c, 'earthIn');
  yield* wait(c, 60);
  yield* go(c, 20);
};
const idle = function* (c) { yield* wait(c, 3000); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Air gets out of the last pit without a ladder', scripts: { fire, earth, water: waterStaysOnTheBank, air: airJumpsAlone } },
      { name: 'Water gets out of the last pit on Air’s head', scripts: { fire, earth, water: waterClimbsOnAir, air: airIsTheLadder } },
      { name: 'A light player holds the heavy plate in pit 2 for Earth', scripts: { fire, water: waterHoldsPostTwo, earth: earthWalksOver, air: idle } },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'Pier of the first pit, fetched back by Earth’s lever, then pier of the third.',
      earth: 'Pier of the second pit, whose lever fetches Fire back over the first; so he can never be the pier of the last.',
      water: 'The ladder: she goes down into the last pit so that Air can climb out of it.',
      air: 'Jumps out of the last pit from Water’s head and works the lever on the far bank.',
    },
  },
};
