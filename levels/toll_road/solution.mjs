// Toll Road: the intended solution, as plain scripts sequenced with flags.
//
// Hall 0 (start) | gate0 | hall 1 | gate1 | hall 2 (homes). Each gate opens only while a key is
// held on BOTH of its banks: gate0 = plate p0 (hall 0) + Fire's seat s1 (hall 1); gate1 = plate
// p1 (hall 1) + Fire's seat s2 (hall 2). A seat is a lava hole: Fire sits in it, or a float
// dropped in holds it for good. Fire walks round between halls 0 and 1 by his lava road, Water
// between halls 1 and 2 by her water road; Earth and the stone only go through the gates.
import { go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';

const S1 = 17, S2 = 38, P0 = 2, P1 = 20;
const ent = (c, id) => c.ent(id).s;
const open = (c, id) => ent(c, id).open >= 30;
const grounded = (c) => c.me.grounded === 1;

/** Jump in direction dir, steering until tile x, and land. */
export function* hop(c, dir, x) {
  yield* until(c, () => grounded(c), 0, 120, 'ground before a hop');
  yield* jump(c, dir, { steerUntil: x });
  yield* until(c, () => grounded(c), 0, 120, 'landing');
}

// ---- Fire --------------------------------------------------------------------------------------
/** Hall 0 floor -> up onto his road landing -> through the lava -> hall 1 floor at x 16. */
export function* fireRoadTo1(c) {
  yield* go(c, 5);
  yield* hop(c, 1, 7);
  yield* go(c, 13);
  yield* go(c, 15.2);                                   // off the landing, onto the hall-1 floor
  yield* until(c, () => grounded(c) && c.bottom === 18 * TILE, 0, 120, 'hall 1 floor');
}
/** Hall 1 floor (left of s1) -> up onto his road landing -> through the lava -> hall 0 floor. */
export function* fireRoadTo0(c) {
  yield* go(c, 14.6);
  yield* hop(c, -1, 12.5);
  yield* go(c, 6.5);
  yield* until(c, () => grounded(c) && c.bottom === 18 * TILE, IN_LEFT, 120, 'hall 0 floor'); // off the landing
}
export function* fireSitS1(c) {
  yield* fireRoadTo1(c);
  yield* go(c, 13);                                     // gem: in the tunnel under his landing
  yield* go(c, S1);                                     // drops into his seat
  yield* until(c, () => ent(c, 's1').on === 1 && grounded(c), 0, 120, 'seat s1');
  c.flag('fireS1');
}
export function* fireToP1(c) {
  yield* waitFlag(c, 'earthAtG1');
  yield* hop(c, 1, 19.2);                               // out of the seat
  yield* go(c, P1);
  c.flag('fireP1');
}
export function* fireToP0(c) {
  yield* waitFlag(c, 'stoneIn1');                        // the stone is through gate1: let go of p1
  yield* go(c, 18.4);
  yield* hop(c, -1, 15.4);                              // over the empty seat
  c.flag('fireLeft1');
  yield* fireRoadTo0(c);
  c.flag('fireAt0');
  yield* waitFlag(c, 'waterOffP0');
  yield* go(c, P0);
  c.flag('fireP0');
}
export function* fireHome(c) {
  yield* waitFlag(c, 'waterThrough0');
  yield* fireRoadTo1(c);                                // gate0 shuts behind Water
  yield* go(c, 15.6);
  yield* hop(c, 1, 18.6);                               // over the stone in s1
  yield* waitFlag(c, 'waterP1');
  yield* until(c, () => open(c, 'gate1') && c.player('earth').x > 28 * TILE, 0, 900, 'gate1 and Earth through');
  yield* go(c, 19);
  yield* hop(c, 1, 21.4);                               // over Water on p1
  yield* go(c, 31.5);
  c.flag('fireIn2');
  yield* hop(c, -1, 29);
  yield* go(c, 29);
}
const fire = function* (c) {
  yield* fireSitS1(c);
  yield* fireToP1(c);
  yield* fireToP0(c);
  yield* fireHome(c);
};

// ---- Water -------------------------------------------------------------------------------------
/** Hall 1 floor -> up onto her road landing -> through the water -> hall 2 landing. */
export function* waterRoadTo2(c) {
  yield* go(c, 21.2);
  yield* hop(c, 1, 24);
  yield* go(c, 29);
}
/** Hall 2 landing -> through the water -> hall 1 floor at x 23. */
export function* waterRoadTo1(c) {
  yield* go(c, 23.5);
  yield* go(c, 21.6);
  yield* until(c, () => grounded(c) && c.bottom === 18 * TILE, 0, 120, 'hall 1 floor');
}
export function* waterCrate(c) {
  yield* waitFlag(c, 'fireS1');
  yield* waitFlag(c, 'earthP0');
  yield* until(c, () => open(c, 'gate0'), 0, 600, 'gate0');
  yield* go(c, 15.6);
  yield* hop(c, 1, 18.6);                               // over Fire in his seat
  yield* waterRoadTo2(c);
  yield* jump(c, 0);                                    // gem: straight up off her landing
  yield* go(c, 31.4);                                   // down off the landing
  yield* go(c, 32);
  yield* hop(c, 1, 34.6);                               // over the stone
  yield* until(c, () => ent(c, 'crate').y > 17.6 * TILE, IN_RIGHT, 600, 'the crate into s2');
  c.flag('crateIn2');
}
export function* waterBack(c) {
  yield* go(c, 34.6);
  yield* hop(c, -1, 32);                                // over the stone
  yield* hop(c, -1, 29.5);                              // up onto her landing
  yield* waterRoadTo1(c);
  yield* go(c, 18.4);
  yield* hop(c, -1, 15.6);                              // over Fire in his seat
  yield* go(c, 5.6);                                    // back through gate0 into hall 0
  c.flag('waterIn0');
  yield* waitFlag(c, 'earthOffP0');
  yield* go(c, P0);
  c.flag('waterP0');
}
export function* waterThird(c) {
  yield* waitFlag(c, 'fireAt0');
  yield* go(c, 1);
  c.flag('waterOffP0');
  yield* waitFlag(c, 'fireP0');
  yield* until(c, () => open(c, 'gate0'), 0, 600, 'gate0');
  yield* hop(c, 1, 3.8);                                // over Fire on p0
  yield* go(c, 15.6);
  c.flag('waterThrough0');
  yield* hop(c, 1, 18.6);                               // over the stone in s1
  yield* waitFlag(c, 'earthReady');
  yield* go(c, P1);
  c.flag('waterP1');
  yield* waitFlag(c, 'fireIn2');
  yield* waterRoadTo2(c);
  yield* go(c, 28);
}
const water = function* (c) {
  yield* waterCrate(c);
  yield* waterBack(c);
  yield* waterThird(c);
};

// ---- Earth -------------------------------------------------------------------------------------
export function* earthPost(c) {
  yield* go(c, P0);
  c.flag('earthP0');
}
export function* earthThrough0(c) {
  yield* waitFlag(c, 'waterIn0');
  yield* go(c, 1);
  c.flag('earthOffP0');
  yield* waitFlag(c, 'waterP0');
  yield* until(c, () => open(c, 'gate0'), 0, 600, 'gate0');
  yield* hop(c, 1, 3.8);                                // over Water on p0
  yield* go(c, 15.6);
  yield* hop(c, 1, 18.6);                               // over Fire in his seat
  yield* go(c, 21);
  c.flag('earthAtG1');
}
export function* earthStone(c) {
  yield* waitFlag(c, 'fireP1');
  yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1');
  yield* go(c, 31.9);
  yield* hop(c, 1, 34.6);                               // over the stone
  yield* until(c, () => ent(c, 'stone').x < 21.2 * TILE, IN_LEFT, 900, 'the stone back through gate1');
  c.flag('stoneIn1');
  yield* waitFlag(c, 'fireLeft1');
  yield* until(c, () => ent(c, 'stone').y > 17.6 * TILE, IN_LEFT, 600, 'the stone into s1');
  yield* go(c, 20);
  yield* jump(c, 0);                                    // gem: over the plate
  yield* go(c, 21);
  c.flag('earthReady');
}
export function* earthHome(c) {
  yield* waitFlag(c, 'waterP1');
  yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1');
  yield* go(c, 34);
}
const earth = function* (c) {
  yield* earthPost(c);
  yield* earthThrough0(c);
  yield* earthStone(c);
  yield* earthHome(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth'],
    scripts: { fire, water, earth },
    shortcuts: [],
  }],
  roles: {
    'fire,water,earth': {
      fire: 'Sits in the far seat of each gate, and walks round by his lava road to hold the plate behind Earth.',
      water: 'The only one who can reach the homes early: drops the crate into the far seat of the last gate, then goes back to the start to let Earth through.',
      earth: 'The only one with no road: goes through both gates, and brings the stone back from the homes to take over Fire\'s seat.',
    },
  },
};
