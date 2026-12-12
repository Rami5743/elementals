// Pawl: a seesaw holds its tip for as long as somebody stands under the raised pan.
// The scale's pans are A (x 21-22) and B (x 23-24); its state d is +20 when A is down and B up.
// B up: top at y 502, underside at 514, one body above Fire's lava lip at x 25 (row 17), where only
// Fire can stand. Two doors in a row lead into the gallery: the tall gate (x 25, above a grating)
// opens only while someone stands on the raised pan (the rider's plate, x 23-24 row 14); the inner
// door (x 26) opens on Earth's heavy plate (x 4) or on Water's lever (x 34). Fire's lever at the end
// of his lava crawl (x 31) opens the door in front of Earth's exit (x 2).
import { go, jump, until, wait, interact, TILE, IN_LEFT, IN_RIGHT, IN_JUMP } from '../../kit.mjs';
import { climbOnto } from '../_lib.mjs';

export const D = 20;
export const tip = (c) => c.ent('scale').s.d;                      // + : B up, - : A up
export const bUp = (c) => tip(c) >= D;
export const bDown = (c) => tip(c) <= -D;
export const level = (c) => tip(c) === 0;
export const gateOpen = (c) => c.ent('gate').s.open >= 6 * TILE;      // all the way up
export const innerOpen = (c) => c.ent('inner').s.open >= 2 * TILE;
export const doorOpen = (c) => gateOpen(c) && innerOpen(c);
const LIP = 25;

/** Jump in direction `dir`, steering until tile `x`, and wait to land. */
export function* hopTo(c, dir, x) {
  yield 0;                                                    // jump is edge-triggered: release first
  yield* jump(c, dir, { steerUntil: x });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}
/** Fire: from the right hall up into the mouth of his lava corridor and along it to tile x. */
export function* fireAlong(c, x) {
  yield* go(c, 32.5);
  yield* hopTo(c, -1, 31.3);
  yield* go(c, x);
}
/** Fire: from his corridor (x 26 or further along) up onto his lip, beside pan B. */
export function* upOntoLip(c) {
  yield* go(c, 26);
  yield* hopTo(c, -1, 25.5);
  yield* go(c, 24.85, { tol: 1 });                            // clear of the rock over the corridor
}
/** Fire: from the right hall along his corridor and up onto his lip. */
export function* fireOntoLip(c) {
  yield* fireAlong(c, 26);
  yield* upOntoLip(c);
}

// ---- Water ----
/** Water: from the hall floor, over pan A onto pan B. */
export function* waterBoard(c) {
  yield* go(c, 20);
  yield* until(c, () => !bUp(c), 0, 3000, 'pan B within reach');
  yield* hopTo(c, 1, 23.6);
  yield* go(c, 23.5, { tol: 3 });
  c.flag('waterOnB');
}
/** Water: at the top, once the door is all the way up, hop into the gallery; the lever; home. */
export function* waterIn(c) {
  yield* until(c, () => bUp(c) && doorOpen(c), 0, 4000, 'B up and the door open');
  yield* hopTo(c, 1, 25.6);
  if (c.tx < 25.3) throw new Error('water did not get into the gallery');
  yield* go(c, 27);
  c.flag('waterIn');
  yield* hopTo(c, 1, 28.5);
  yield* go(c, 34);
  yield* interact(c);
  c.flag('lever');
}
/** Water: shut in until someone stands on the raised pan; out onto it beside Fire; down and home. */
export function* waterOut(c) {
  yield* go(c, 28);
  yield* hopTo(c, -1, 27);                                    // back down into the lower gallery
  yield* go(c, 25.4);                                         // the doorway
  yield* until(c, () => c.has('fireOnB') && bUp(c) && gateOpen(c), 0, 4000, 'Fire up on the pan');
  yield* hopTo(c, -1, 24.5);                                  // down onto the pan's right half, beside Fire
  c.flag('waterOut');
  yield* until(c, () => bDown(c), 0, 4000, 'Earth to let the pan down');
  yield* hopTo(c, -1, 22.2);                                  // up onto pan A
  yield* go(c, 20);
  yield* go(c, 12);
  yield* jump(c, 0);                                          // her gem, over the hall
  yield* go(c, 5);
}

// ---- Earth ----
/** Earth: onto pan A once someone's weight on B has raised it. */
export function* earthBoard(c, who = 'waterOnB') {
  yield* go(c, 19);
  yield* until(c, () => c.has(who) && bDown(c), 0, 4000, `${who} and pan A up`);
  yield* go(c, 20);
  yield* hopTo(c, 1, 21.6);
  yield* until(c, () => bUp(c), 0, 400, 'A down');
}
/** Earth: once Fire holds the pan up, off pan A and along the hall to the plate, until Water is in. */
export function* earthToPlate(c) {
  yield* until(c, () => c.has('pawl'), 0, 4000, 'Fire under the pan');
  yield* go(c, 11);
  yield* jump(c, 0);                                          // his gem, on the way
  yield* go(c, 4);
  yield* until(c, () => c.has('waterIn'), 0, 6000, 'Water in the gallery');
}
/** Earth: back onto pan A to lift Fire; then, once Fire has opened his door, home. */
export function* earthSecond(c) {
  yield* earthBoard(c, 'fireOnB');
  yield* until(c, () => c.has('fireIn') && c.has('waterOut'), 0, 6000, 'Fire in and Water out');
  yield* go(c, 20);                                           // off A: the pan comes down with Water
  yield* until(c, () => c.ent('home').s.open >= 2 * TILE, 0, 6000, 'his door');
  yield* go(c, 1);
}

// ---- Fire ----
/** Fire: along the lava ledge to the lip, and leaning under pan B once it is up. */
export function* fireToLip(c) {
  yield* fireOntoLip(c);
  yield* until(c, () => bUp(c), 0, 4000, 'pan B up');
  yield* until(c, () => c.me.x < LIP * TILE - 4, IN_LEFT, 200, 'the lip');
  yield* wait(c, 10);
  c.flag('pawl');
}
/** Fire: once Water is through, out from under the pan and onto it; ride up on Earth's weight. */
export function* fireRides(c) {
  yield* until(c, () => c.has('waterIn'), 0, 4000, 'Water in');
  yield* go(c, LIP);
  yield* until(c, () => level(c), 0, 600, 'the pan to level');
  yield* hopTo(c, -1, 23.3);                                  // the pan's left half
  yield* go(c, 23.3, { tol: 2 });
  c.flag('fireOnB');
  yield* until(c, () => c.has('waterOut') && bUp(c) && doorOpen(c), 0, 4000, 'Water out and both doors open');
  yield* hopTo(c, 1, 25.6);
  if (c.tx < 25.3) throw new Error('fire did not get into the gallery');
  yield* go(c, 26.5);
  c.flag('fireIn');
  yield* go(c, 31);                                           // along his lava crawl to his lever
  yield* interact(c);
  yield* go(c, 27);
  yield* jump(c, 0);                                          // his gem, overhead
  yield* go(c, 27);
}

export const water = function* (c) { yield* waterBoard(c); yield* waterIn(c); yield* waterOut(c); };
export const earth = function* (c) { yield* earthBoard(c); yield* earthToPlate(c); yield* earthSecond(c); };
export const fire = function* (c) { yield* fireToLip(c); yield* fireRides(c); };

// ---- Shortcuts that must fail ----

// 1. Fire rides first: Earth weighs A, then leaves for the plate; nobody can hold B up.
const s1fire = function* (c) {
  yield* fireOntoLip(c);
  yield* until(c, () => level(c), 0, 3000, 'pan B level');
  yield* hopTo(c, -1, 23.7);
  c.flag('fireOnB');
  yield* until(c, () => bUp(c) && doorOpen(c), 0, 4000, 'B up and the door open');
  yield* hopTo(c, 1, 25.6);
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
  yield* hopTo(c, -1, 24.3);
  c.flag('fireOnB');
}
/** Water: onto the left half of pan B. */
function* waterOntoLeftOfB(c) {
  yield* go(c, 20);
  yield* hopTo(c, 1, 23.3);
  yield* go(c, 23.1, { tol: 2 });
  c.flag('waterOnB');
}

// 2. Earth holds the plate; Water stands on Fire's head on pan B to reach the rider's plate.
const s2fire = function* (c) { yield* fireBesideWater(c); yield* wait(c, 4000); };
const s2water = function* (c) {
  yield* waterOntoLeftOfB(c);
  yield* until(c, () => c.has('fireOnB'), 0, 3000, 'Fire beside her');
  yield* climbOnto(c, 'fire');
  yield* until(c, () => doorOpen(c), 0, 3000, 'the door open');
  yield* hopTo(c, 1, 25.6);
};
const s2earth = function* (c) { yield* go(c, 4); yield* wait(c, 6000); };

// 3. Earth holds the plate; Fire boosts Water from pan B up past the rider's plate.
export function* boostRider(c, tries = 24) {
  for (let k = 0; k < tries; k++) {
    if (c.tx >= 24.9 && c.bottom === 15 * TILE) return;           // in the doorway
    if (c.bottom !== c.player('fire').y) yield* climbOnto(c, 'fire');
    c.flag('aboard' + k);
    yield* until(c, () => c.has('kick' + k), 0, 600, 'Fire to jump');
    yield* wait(c, 3 + (k % 12));
    // Jump off the rising carrier; steer right only while the feet are above the gallery floor.
    for (let t = 0; t < 90; t++) {
      if (t > 3 && c.me.grounded === 1) break;
      const high = c.bottom <= 15 * TILE + 2;
      yield (t < 20 ? IN_JUMP : 0) | (high || c.tx >= 25.3 ? IN_RIGHT : c.tx > 23.6 ? IN_LEFT : 0);
    }
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
    if (c.tx >= 24.9 && c.bottom === 15 * TILE) return;
    if (c.bottom !== c.player('fire').y) yield* go(c, 23.2, { tol: 3 });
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
    yield* go(c, 23.8, { tol: 2 });
  }
}
const s3water = function* (c) {
  yield* waterOntoLeftOfB(c);
  yield* until(c, () => c.has('fireOnB'), 0, 3000, 'Fire on B');
  yield* boostRider(c);
};
const s3fire = function* (c) { yield* fireBesideWater(c); yield* boostCarrier(c); };
const s3earth = function* (c) { yield* go(c, 4); yield* wait(c, 6000); };

// 4. Water goes in properly and pulls her lever; then Fire jumps up through the grating instead of
//    riding the pan (Earth stays on the plate).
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
  yield* go(c, 26);
};
const s4earth = function* (c) { yield* earthBoard(c); yield* earthToPlate(c); yield* wait(c, 6000); };
const s4water = function* (c) { yield* waterBoard(c); yield* waterIn(c); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth'],
    scripts: { fire, water, earth },
    shortcuts: [
      { name: 'Fire rides first, Earth leaves for the plate', scripts: { fire: s1fire, water: s1water, earth: s1earth } },
      { name: 'Earth holds the plate, Water stands on Fire on pan B', scripts: { fire: s2fire, water: s2water, earth: s2earth } },
      { name: 'Earth holds the plate, Fire boosts Water up from pan B', scripts: { fire: s3fire, water: s3water, earth: s3earth } },
      { name: 'After the lever, Fire jumps up through the grating instead of riding (Earth on the plate)', scripts: { fire: s4fire, water: s4water, earth: s4earth } },
    ],
  }],
  roles: {
    'fire,water,earth': {
      fire: 'The pawl: leans in from his lava lip under the raised pan so that Earth can leave it; then rides up himself and pulls the lever for Earth.',
      water: 'Rides up first, walks the water gallery and pulls the lever that stands in for Earth on the plate.',
      earth: 'The only weight that lifts anyone, and the only one who holds the plate: does both, in turn, twice.',
    },
  },
};
