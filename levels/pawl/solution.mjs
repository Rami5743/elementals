// Pawl: a seesaw holds its tip for as long as somebody stands under the raised pan.
// The scale's pans are A (x 19-20) and B (x 21-22); its state d is +21 when A is down and B up.
// Each pan travels 42 px: up at y 502, down at 544 (flush with the hall floor and with Fire's lip,
// never below the lava's surface). B up: its underside at 514, one body above Fire's lava lip at
// x 23, and one body above pan A when A is down: so there are two pawls, Fire on his lip, or a light
// player standing on lowered pan A at its seam with B.
// Beyond pan B: an antechamber (x 23) floored by a grating over Fire's lip, then two doors in a
// row: the tall gate (x 24) opens only while someone stands on the raised pan (the rider's plate,
// x 21-22 row 14); the inner door (x 25) only while Earth stands on his plate (x 4). Water's lever
// (x 33, over her water) opens Earth's door (x 2).
import { go, jump, until, wait, interact, TILE, IN_LEFT, IN_RIGHT, IN_JUMP } from '../../kit.mjs';
import { climbOnto } from '../_lib.mjs';

export const D = 21;
export const tip = (c) => c.ent('scale').s.d;                      // + : B up, - : A up
export const bUp = (c) => tip(c) >= D;
export const bDown = (c) => tip(c) <= -D;
export const level = (c) => tip(c) === 0;
export const gateOpen = (c) => c.ent('gate').s.open >= 6 * TILE;      // all the way up
export const innerOpen = (c) => c.ent('inner').s.open >= 2 * TILE;
export const doorOpen = (c) => gateOpen(c) && innerOpen(c);
export const LIP = 23;
const SEAM = 21 * TILE;                                              // B's left edge, A's right

/** Jump in direction `dir`, steering until tile `x`, and wait to land. */
export function* hopTo(c, dir, x) {
  yield 0;                                                    // jump is edge-triggered: release first
  yield* jump(c, dir, { steerUntil: x });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}
/** Fire: from the right hall up into the mouth of his lava corridor and along it to tile x. */
export function* fireAlong(c, x) {
  yield* go(c, 31.5);
  yield* hopTo(c, -1, 30.3);
  yield* go(c, x);
}
/** Fire: from his corridor up onto his lip, beside pan B. */
export function* upOntoLip(c) {
  yield* go(c, 24);
  yield* hopTo(c, -1, 23.5);
  yield* go(c, 22.85, { tol: 1 });                            // clear of the rock over the corridor
}
export function* fireOntoLip(c) { yield* fireAlong(c, 24); yield* upOntoLip(c); }
/** Lean in from the lip under raised pan B. */
export function* leanIn(c) {
  yield* until(c, () => bUp(c), 0, 4000, 'pan B up');
  yield* until(c, () => c.me.x < LIP * TILE - 4, IN_LEFT, 200, 'the lip');
  yield* wait(c, 10);
}

// ---- Water ----
/** Water: from the hall floor, over pan A onto pan B. */
export function* waterBoard(c) {
  yield* go(c, 18);
  yield* until(c, () => !bUp(c), 0, 3000, 'pan B within reach');
  yield* hopTo(c, 1, 21.6);
  yield* go(c, 21.5, { tol: 3 });
  c.flag('waterOnB');
}
/** Water: at the top, once both doors are open, into the gallery; over her water to her lever. */
export function* waterIn(c) {
  yield* until(c, () => bUp(c) && doorOpen(c), 0, 4000, 'B up and the doors open');
  yield* hopTo(c, 1, 23.6);                                   // the antechamber
  yield* go(c, 26);                                           // through the gate and the inner door
  c.flag('waterIn');
  yield* hopTo(c, 1, 27.5);
  yield* go(c, 33);
  yield* interact(c);                                         // Earth's door
  c.flag('lever');
  yield* go(c, 27);
  yield* hopTo(c, -1, 26);
  yield* go(c, 25, { tol: 2 });                               // back to the inner door while Earth
  c.flag('waterBack');                                        // still holds it, and wait under it
}
/** Water: shut in until Fire stands on the raised pan; then out, over him, onto lowered pan A at
 * its seam with B, where her head holds B up when Earth leaves; then home. */
export function* waterOut(c) {
  yield* until(c, () => c.has('fireOnB') && bUp(c) && gateOpen(c), 0, 4000, 'Fire up on the pan');
  yield* go(c, 23.2, { tol: 2 });                             // out through the gate to the antechamber
  yield* hopTo(c, -1, 20.4);                                  // over Fire and down onto pan A
  if (c.bottom !== 17 * TILE) throw new Error('water did not land on pan A');
  yield* until(c, () => c.me.x + 22 > SEAM + 3, IN_RIGHT, 120, 'the seam');
  yield* wait(c, 10);
  c.flag('seam');
  yield* until(c, () => c.has('fireIn'), 0, 4000, 'Fire in');
  yield* go(c, 18);
  yield* go(c, 12);
  yield* jump(c, 0);                                          // her gem, over the hall
  yield* go(c, 5);
}

// ---- Earth ----
/** Earth: onto pan A once someone's weight on B has raised it. */
export function* earthBoard(c, who = 'waterOnB') {
  yield* go(c, 17);
  yield* until(c, () => c.has(who) && bDown(c), 0, 6000, `${who} and pan A up`);
  yield* go(c, 18);
  yield* hopTo(c, 1, 19.4);
  yield* until(c, () => bUp(c), 0, 400, 'A down');
}
/** Earth: to the plate once a pawl holds the pan up; stay until `until_`. */
export function* earthToPlate(c, pawl = 'pawl', until_ = 'waterBack', gem = true) {
  yield* until(c, () => c.has(pawl), 0, 4000, 'a pawl under the pan');
  if (gem) {
    yield* go(c, 11);
    yield* jump(c, 0);                                        // his gem, on the way
  }
  yield* go(c, 4);
  yield* until(c, () => c.has(until_), 0, 6000, until_);
}
/** Earth: back onto pan A to lift Fire; to the plate again once Water holds the pan; home. */
export function* earthSecond(c) {
  yield* earthBoard(c, 'fireOnB');
  yield* go(c, 18.6, { tol: 2 });                             // the far end of pan A, out of Water's way
  yield* earthToPlate(c, 'seam', 'fireIn', false);
  yield* until(c, () => c.ent('home').s.open >= 2 * TILE, 0, 6000, 'his door');
  yield* go(c, 1);
}

// ---- Fire ----
/** Fire: along the lava corridor, up onto his lip, and leaning in under pan B once it is up. */
export function* fireToLip(c) {
  yield* fireOntoLip(c);
  yield* leanIn(c);
  c.flag('pawl');
}
/** Fire: once Water has her lever, out from under the pan and onto it; ride up on Earth's weight;
 * in once Water holds the pan from pan A and Earth is back on the plate. */
export function* fireRides(c) {
  yield* until(c, () => c.has('waterBack'), 0, 4000, 'Water back in the doorway');
  yield* go(c, LIP);
  yield* until(c, () => level(c), 0, 600, 'the pan to level');
  yield* hopTo(c, -1, 22);                                    // the right half of pan B
  yield* go(c, 21.95, { tol: 2 });                            // clear of the gate's foot over the lip
  c.flag('fireOnB');
  yield* until(c, () => c.has('seam') && bUp(c) && doorOpen(c), 0, 6000, 'Water on the seam and both doors open');
  yield* hopTo(c, 1, 23.6);                                   // the antechamber
  yield* go(c, 25.5);                                         // through both doors
  c.flag('fireIn');
  yield* go(c, 26);
  yield* jump(c, 0);                                          // his gem, overhead
  yield* go(c, 26);
}

export const water = function* (c) { yield* waterBoard(c); yield* waterIn(c); yield* waterOut(c); };
export const earth = function* (c) { yield* earthBoard(c); yield* earthToPlate(c); yield* earthSecond(c); };
export const fire = function* (c) { yield* fireToLip(c); yield* fireRides(c); };

// ---- Shortcuts that must fail ----

// 1. Fire rides first: Earth weighs A, then leaves for the plate; nobody holds B up.
const s1fire = function* (c) {
  yield* fireOntoLip(c);
  yield* until(c, () => level(c), 0, 3000, 'pan B level');
  yield* hopTo(c, -1, 21.7);
  c.flag('fireOnB');
  yield* until(c, () => bUp(c) && doorOpen(c), 0, 4000, 'B up and the door open');
  yield* hopTo(c, 1, 23.6);
};
const s1earth = function* (c) {
  yield* earthBoard(c, 'fireOnB');
  yield* go(c, 4);
  yield* wait(c, 4000);
};
const s1water = function* (c) { yield* go(c, 12); yield* wait(c, 5000); };

/** Fire: onto pan B (already down under Water) beside her. */
function* fireBesideWater(c) {
  yield* until(c, () => c.has('waterOnB'), 0, 3000, 'Water on B');
  yield* fireOntoLip(c);
  yield* go(c, 21.95, { tol: 2 });                           // pan B is down, flush with the lip
  c.flag('fireOnB');
}
/** Water: onto the left half of pan B. */
function* waterOntoLeftOfB(c) {
  yield* go(c, 18);
  yield* hopTo(c, 1, 21.3);
  yield* go(c, 21.1, { tol: 2 });
  c.flag('waterOnB');
}

// 2. Earth holds the plate; Water stands on Fire's head on pan B to reach the rider's plate.
const s2fire = function* (c) { yield* fireBesideWater(c); yield* wait(c, 4000); };
const s2water = function* (c) {
  yield* waterOntoLeftOfB(c);
  yield* until(c, () => c.has('fireOnB'), 0, 3000, 'Fire beside her');
  yield* climbOnto(c, 'fire');
  yield* until(c, () => doorOpen(c), 0, 3000, 'the door open');
  yield* hopTo(c, 1, 23.6);
};
const s2earth = function* (c) { yield* go(c, 4); yield* wait(c, 6000); };

// 3. Earth holds the plate; Fire boosts Water from pan B up past the rider's plate.
export function* boostRider(c, tries = 24) {
  for (let k = 0; k < tries; k++) {
    if (c.tx >= 24.9 && c.bottom === 15 * TILE) return;           // past the gate
    if (c.bottom !== c.player('fire').y) yield* climbOnto(c, 'fire');
    c.flag('aboard' + k);
    yield* until(c, () => c.has('kick' + k), 0, 600, 'Fire to jump');
    yield* wait(c, 3 + (k % 12));
    for (let t = 0; t < 90; t++) {
      if (t > 3 && c.me.grounded === 1) break;
      const high = c.bottom <= 15 * TILE + 2;
      yield (t < 20 ? IN_JUMP : 0) | (high || c.tx >= 23.3 ? IN_RIGHT : c.tx > 21.6 ? IN_LEFT : 0);
    }
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
    if (c.tx >= 22.9 && c.bottom === 15 * TILE) {                // the antechamber: try the gate
      for (let t = 0; t < 40 && c.tx < 24.9; t++) yield IN_RIGHT;
      if (c.tx >= 24.9) return;
      yield* hopTo(c, -1, 21.2);
    }
    if (c.bottom !== c.player('fire').y) yield* go(c, 21.2, { tol: 3 });
    c.flag('landed' + k);
  }
  throw new Error('water never got into the gallery by a boost');
}
export function* boostCarrier(c, tries = 24) {
  for (let k = 0; k < tries; k++) {
    yield* until(c, () => c.has('aboard' + k), 0, 900, 'Water aboard');
    c.flag('kick' + k);
    yield* jump(c, 0);
    yield* until(c, () => c.has('landed' + k), 0, 600, 'Water down again');
    yield* go(c, 21.8, { tol: 2 });
  }
}
const s3water = function* (c) {
  yield* waterOntoLeftOfB(c);
  yield* until(c, () => c.has('fireOnB'), 0, 3000, 'Fire on B');
  yield* boostRider(c);
};
const s3fire = function* (c) { yield* fireBesideWater(c); yield* go(c, 21.8, { tol: 2 }); yield* boostCarrier(c); };
const s3earth = function* (c) { yield* go(c, 4); yield* wait(c, 6000); };

// 4. After Water's lever, Fire jumps up through the grating with Earth on the plate.
const s4fire = function* (c) {
  yield* fireToLip(c);
  yield* until(c, () => c.has('lever'), 0, 4000, 'the lever');
  yield* go(c, LIP);
  for (let k = 0; k < 20; k++) {
    yield* jump(c, 0);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
    if (c.bottom === 15 * TILE) break;
    yield* wait(c, 20);
  }
  if (c.bottom !== 15 * TILE) throw new Error('fire never got up through the grating');
  yield* go(c, 25.5);                                         // the gate is in the way
};
const s4earth = function* (c) { yield* earthBoard(c); yield* earthToPlate(c); yield* wait(c, 6000); };
const s4water = function* (c) { yield* waterBoard(c); yield* waterIn(c); };

// 5. Second ride without a second pawl: Water stays in the gallery, Earth lifts Fire and then goes
//    to the plate for the inner door; the pan sinks under Fire.
const s5fire = function* (c) {
  yield* fireToLip(c);
  yield* until(c, () => c.has('lever'), 0, 4000, 'the lever');
  yield* go(c, LIP);
  yield* until(c, () => level(c), 0, 600, 'the pan to level');
  yield* hopTo(c, -1, 22.3);
  c.flag('fireOnB');
  yield* until(c, () => bUp(c) && doorOpen(c), 0, 4000, 'B up and both doors open');
  yield* hopTo(c, 1, 23.6);
};
const s5earth = function* (c) {
  yield* earthBoard(c); yield* earthToPlate(c);
  yield* earthBoard(c, 'fireOnB');
  yield* go(c, 4);
  yield* wait(c, 4000);
};
const s5water = function* (c) { yield* waterBoard(c); yield* waterIn(c); yield* wait(c, 5000); };

// 6. Water, waiting under the inner door, props it with her head and lets Fire follow her in
//    instead of coming out to hold the pan: Fire is in, but Water is shut inside, far from home.
const s6water = function* (c) {
  yield* waterBoard(c); yield* waterIn(c);
  yield* until(c, () => c.has('fireOnB') && bUp(c) && gateOpen(c), 0, 4000, 'Fire up on the pan');
  c.flag('seam');                                             // tells Fire to come (she does not go out)
  yield* until(c, () => c.player('fire').x > 23 * TILE - 4, 0, 600, 'Fire in the doorway');
  yield* go(c, 26);                                           // deeper in: the door rests on Fire
  yield* until(c, () => c.has('fireIn'), 0, 3000, 'Fire past the door');
  yield* go(c, 24);
  yield* wait(c, 3000);
};
const s6fire = function* (c) {
  yield* fireToLip(c);
  yield* until(c, () => c.has('waterBack'), 0, 4000, 'Water at the door');
  yield* go(c, LIP);
  yield* until(c, () => level(c), 0, 600, 'the pan to level');
  yield* hopTo(c, -1, 22);
  yield* go(c, 21.95, { tol: 2 });
  c.flag('fireOnB');
  yield* until(c, () => c.has('seam') && gateOpen(c), 0, 4000, 'the gate');
  yield* hopTo(c, 1, 23.4);
  yield* go(c, 25.5);
  c.flag('fireIn');
  yield* go(c, 26);
};
const s6earth = function* (c) {
  yield* earthBoard(c); yield* earthToPlate(c);
  yield* earthBoard(c, 'fireOnB');
  yield* until(c, () => c.has('fireIn'), 0, 4000, 'Fire in');
  yield* go(c, 1);
};

// 7. Water stops under the gate as it closes, so it rests on her head; Fire leaves the pan, jumps
//    up through the grating into the antechamber and follows her through both doors while Earth is
//    still on the plate. Fire is in without a second ride, but Water is shut inside, far from home.
export function* gateHoldWater(c) {
  yield* waterBoard(c);
  yield* until(c, () => bUp(c) && doorOpen(c), 0, 4000, 'B up and the doors open');
  yield* hopTo(c, 1, 23.6);
  yield* go(c, 24, { tol: 2 });                               // under the gate: it comes down on her
  yield* until(c, () => c.ent('gate').s.open < 6 * TILE - 40, 0, 300, 'the gate on her head');
  c.flag('holding');
  yield* until(c, () => c.player('fire').x > 23 * TILE - 2, 0, 900, 'Fire in the antechamber');
  yield* go(c, 26);                                           // on through the inner door
  c.flag('waterIn');
  yield* hopTo(c, 1, 27.5);
  yield* go(c, 33);
  yield* interact(c);
  c.flag('lever');
}
export function* gateHoldFire(c) {
  yield* fireToLip(c);
  yield* until(c, () => c.has('holding'), 0, 4000, 'Water holding the gate');
  yield* go(c, LIP);
  yield* jump(c, 0);                                          // up through the grating
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* until(c, () => c.me.x > 25.4 * TILE, IN_RIGHT, 400, 'through both doors');
  c.flag('fireIn');
  yield* go(c, 26);
}
const s7water = function* (c) { yield* gateHoldWater(c); yield* wait(c, 5000); };
const s7earth = function* (c) {
  yield* earthBoard(c); yield* earthToPlate(c, 'pawl', 'fireIn');
  yield* until(c, () => c.ent('home').s.open >= 2 * TILE, 0, 6000, 'his door');
  yield* go(c, 1);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth'],
    scripts: { fire, water, earth },
    shortcuts: [
      { name: 'Fire rides first, Earth leaves for the plate', scripts: { fire: s1fire, water: s1water, earth: s1earth } },
      { name: 'Earth holds the plate, Water stands on Fire on pan B', scripts: { fire: s2fire, water: s2water, earth: s2earth } },
      { name: 'Earth holds the plate, Fire boosts Water up from pan B', scripts: { fire: s3fire, water: s3water, earth: s3earth } },
      { name: 'After the lever, Fire jumps up through the grating and walks in (Earth on the plate)', scripts: { fire: s4fire, water: s4water, earth: s4earth } },
      { name: 'Fire rides second with nobody holding his pan (Water stays inside)', scripts: { fire: s5fire, water: s5water, earth: s5earth } },
      { name: 'Water props the inner door with her head and Fire follows her in', scripts: { fire: s6fire, water: s6water, earth: s6earth } },
      { name: 'Water holds the gate with her head and Fire climbs in after her (Earth on the plate)', scripts: { fire: gateHoldFire, water: s7water, earth: s7earth } },
    ],
  }],
  roles: {
    'fire,water,earth': {
      fire: 'The first pawl: leans in from his lava lip under the raised pan so Earth can leave it; then rides up himself.',
      water: 'Rides up first and pulls the lever over her water for Earth; then comes out and is the second pawl, holding the pan from pan A.',
      earth: 'The only weight that lifts anyone, and the only one who holds the plate: does both, in turn, twice.',
    },
  },
};
