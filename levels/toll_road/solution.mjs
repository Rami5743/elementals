// Toll Road: the intended solution, as plain scripts sequenced with flags.
//
// Hall 0 (start) | gate0 | hall 1 | gate1 | hall 2 (homes). Each gate opens only while a key is
// held on BOTH of its banks: gate0 = plate p0 (hall 0) + Fire's seat s1 (hall 1); gate1 = plate
// p1 (hall 1) + Fire's seat s2 (hall 2). A seat is a lava hole: Fire sits in it, or a float
// dropped in holds it for good. Fire walks round between halls 0 and 1 by his lava road, Water
// between halls 1 and 2 by her water road; Earth and the stone only go through the gates.
import { go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';

const S1 = 17, S2 = 38, P0 = 3, P1 = 20;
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
  yield* go(c, 31.2);                                   // down off the landing
  yield* hop(c, 1, 33.4);                               // over the stone
  yield* hop(c, 1, 35.5);                               // up onto the raised floor
  yield* until(c, () => ent(c, 'crate').y > 15.6 * TILE, IN_RIGHT, 600, 'the crate into s2');
  c.flag('crateIn2');
}
export function* waterBack(c) {
  yield* go(c, 35.3);
  yield* go(c, 33.5);                                   // down off the raised floor
  yield* hop(c, -1, 31.2);                              // over the stone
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
  yield* go(c, 2);
  c.flag('waterOffP0');
  yield* waitFlag(c, 'fireP0');
  yield* until(c, () => open(c, 'gate0'), 0, 600, 'gate0');
  yield* hop(c, 1, 4.8);                                // over Fire on p0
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
  yield* go(c, 2);
  c.flag('earthOffP0');
  yield* waitFlag(c, 'waterP0');
  yield* until(c, () => open(c, 'gate0'), 0, 600, 'gate0');
  yield* hop(c, 1, 4.8);                                // over Water on p0
  yield* go(c, 15.6);
  yield* hop(c, 1, 18.6);                               // over Fire in his seat
  yield* go(c, 21);
  c.flag('earthAtG1');
}
export function* earthStone(c) {
  yield* waitFlag(c, 'fireP1');
  yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1');
  yield* go(c, 31);
  yield* hop(c, 1, 33.4);                               // over the stone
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
  yield* go(c, 33.5);
  yield* until(c, () => c.tx > 34.4, IN_RIGHT, 120, 'up the slope');
  yield* hop(c, 1, 35.6);                               // up onto the raised floor
  yield* go(c, 36);
}
const earth = function* (c) {
  yield* earthPost(c);
  yield* earthThrough0(c);
  yield* earthStone(c);
  yield* earthHome(c);
};

// ---- Shortcuts that must fail ------------------------------------------------------------------
// 1. Water stands in gate0's doorway so that Earth can follow her through with nobody on p0. The
//    gates are wide doors: shutting, a wide door grows to the right and shoves whoever is in it out
//    of its far end, so it never rests on anybody and the follower is shut out.
const holdFire = function* (c) { yield* fireSitS1(c); };
const holdWater = function* (c) {
  yield* waitFlag(c, 'fireS1');
  yield* waitFlag(c, 'earthP0');
  yield* until(c, () => open(c, 'gate0'), 0, 600, 'gate0');
  yield* go(c, 9.9);                                    // in the doorway
  c.flag('waterInDoor');
  yield* wait(c, 90);
  yield* go(c, 15.6);
  yield* hop(c, 1, 18.6);
  yield* waterRoadTo2(c);
  yield* go(c, 28);
};
const holdEarth = function* (c) {
  yield* earthPost(c);
  yield* waitFlag(c, 'waterInDoor');
  yield* until(c, () => c.tx > 15, IN_RIGHT, 600, 'through gate0 behind her'); // off p0, straight after her
  yield* hop(c, 1, 18.6);
  yield* go(c, 34);
};

// 2. The plausible wrong plan: the stone brought back is left on plate p1 (it holds gate1 open with
//    the crate, so Fire and Earth can walk home) instead of being dropped into Fire's seat s1. Then
//    nobody can ever hold s1 again while Fire holds p0, and Water is shut in the first hall.
const earthStoneOnP1 = function* (c) {
  yield* earthPost(c);
  yield* earthThrough0(c);
  yield* waitFlag(c, 'fireP1');
  yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1');
  yield* go(c, 31.9);
  yield* hop(c, 1, 34.6);
  yield* until(c, () => ent(c, 'stone').x < 21.2 * TILE, IN_LEFT, 900, 'the stone back through gate1');
  c.flag('stoneIn1');
  yield* waitFlag(c, 'fireLeft1');
  yield* until(c, () => ent(c, 'stone').x < 20.1 * TILE, IN_LEFT, 600, 'the stone onto p1');
  yield* go(c, 21);
  c.flag('earthReady');
  yield* go(c, 34);                                     // gate1 stands open on the stone and the crate
};

// 3. Water rides Fire's head into his lava road. The road is a tube one tile high: the rider is
//    scraped off on the landing, and the lava is death to her.
const rideFire = function* (c) {
  yield* go(c, 5);
  yield* hop(c, 1, 7.3);                                // onto his landing
  c.flag('fireOnLanding');
  yield* waitFlag(c, 'waterOnFire');
  yield* until(c, () => c.tx > 12.5, IN_RIGHT, 300, 'into his road with Water aboard');
  yield* go(c, 15.2);
  yield* go(c, S1);
};
const rideWater = function* (c) {
  yield* waitFlag(c, 'fireOnLanding');
  yield* go(c, 4.4);
  yield* hop(c, 1, 6.4);                                // up onto Fire's landing, behind him
  for (let i = 0; i < 6 && !(c.bottom < 15.5 * TILE && grounded(c)); i++) {   // onto his head
    const fx = c.player('fire').x / TILE + 0.34;
    yield* jump(c, c.tx < fx ? 1 : -1, { steerUntil: fx });
    yield* until(c, () => grounded(c), 0, 120, 'landing');
  }
  yield* until(c, () => c.bottom < 15.5 * TILE && grounded(c), 0, 60, 'standing on Fire');
  c.flag('waterOnFire');
  yield* until(c, () => c.player('fire').x > 10 * TILE, 0, 300, 'Fire to carry her in');
  yield* until(c, () => c.tx > 15, IN_RIGHT, 300, 'along the road behind him');
  yield* waterRoadTo2(c);
  yield* go(c, 28);
};
const rideEarth = function* (c) { yield* wait(c, 10); };   // nobody on p0: gate0 stays shut

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth'],
    scripts: { fire, water, earth },
    shortcuts: [
      { name: 'Water stands in the gate so Earth can follow her through', scripts: { fire: holdFire, water: holdWater, earth: holdEarth } },
      { name: 'The stone is left on plate p1 instead of in Fire\'s seat', scripts: { fire, water, earth: earthStoneOnP1 } },
      { name: 'Water rides Fire\'s head along his lava road', scripts: { fire: rideFire, water: rideWater, earth: rideEarth } },
    ],
  }],
  roles: {
    'fire,water,earth': {
      fire: 'Sits in the far seat of each gate, and walks round by his lava road to hold the plate behind Earth.',
      water: 'The only one who can reach the homes early: drops the crate into the far seat of the last gate, then goes back to the start to let Earth through.',
      earth: 'The only one with no road: goes through both gates, and brings the stone back from the homes to take over Fire\'s seat.',
    },
  },
};
