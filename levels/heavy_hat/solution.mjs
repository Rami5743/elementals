import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= 1;

/** A low hop left over the sludge under the gate, onto the rope's platform. */
function* hopToRope(c) {
  yield* go(c, 5.6);                                  // a run-up
  yield* until(c, () => c.tx <= 4.5, IN_LEFT, 60, 'the run-up');
  for (let t = 0; t < 40; t++) {
    if (t > 4 && c.me.grounded === 1) break;
    yield IN_LEFT | (t < 12 ? IN_JUMP : 0);
  }
  yield* until(c, () => c.tx <= 1.8, IN_LEFT, 60, 'onto the platform');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 36);                                   // onto his platform: the plate under him opens Air's gate
  yield* until(c, () => c.bottom <= 9 * TILE + 1, 0, 3000, 'the rope to lift Fire');
  yield* until(c, () => c.bottom >= 12 * TILE - 1, IN_LEFT, 200, 'stepping off into the room'); // no way back on
  yield* go(c, 30);                                   // the torch: Air's door opens
  yield* go(c, 33);                                   // under the second crate on its grating
  yield* jump(c, 0);                                  // up through it: he lands on the grating wearing it
  yield* until(c, () => c.me.grounded === 1, 0, 100, 'landing on the grating');
  yield* jump(c, 0);                                  // his gem, straight over the grating
  yield* until(c, () => c.me.grounded === 1, 0, 100, 'landing on the grating');
  yield* leap(c, 30.5);                               // out of the notch, hat and all
  yield* go(c, 30);
  yield* jump(c, 0);                                  // the hat reaches the high plate his own jump cannot: Air's pocket and his gate open
  yield* until(c, () => c.me.grounded === 1, 0, 100, 'landing');
  yield* go(c, 27);
};

/** @type {import('../../kit.mjs').Script} */
function* flyUp(c) {
  yield* go(c, 9.5);                                  // into the draught (bareheaded, it lifts her)
  yield* until(c, () => c.bottom <= 9 * TILE - 4, 0, 300, 'the draught');
  yield* until(c, () => c.tx <= 7.4, IN_LEFT, 200, 'the gallery');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
}

const air = function* (c) {
  yield* flyUp(c);
  yield* go(c, 6);                                    // under the crate on its grating
  yield* jump(c, 0);                                  // up through the grating: she lands on it wearing the crate
  yield* until(c, () => c.me.grounded === 1, 0, 100, 'landing on the grating');
  yield* leap(c, 4.5);                               // out of the notch, hat and all
  for (let t = 0; t < 120 && c.bottom < 9 * TILE - 1; t++) yield c.tx > 4.4 ? IN_LEFT : 0; // down off the wall to the floor
  yield* go(c, 4.4);
  yield* until(c, () => open(c, 'gate'), 0, 2000, 'Fire aboard (the gate)');
  yield* wait(c, 40);                                 // let it clear the doorway
  yield* hopToRope(c);                                // over the sludge onto her platform
  yield* until(c, () => c.bottom >= 18 * TILE - 1, 0, 600, 'the ride down');
  yield* until(c, () => open(c, 'pocket'), 0, 2000, 'the torch (her pocket door)');
  yield* go(c, 23);                                   // into the crawl: its roof scrapes the hat off
  yield* go(c, 9.5);                                  // back out, pushing the crate ahead of her
  yield* until(c, () => c.bottom <= 8 * TILE + 12, 0, 300, 'the draught (her gem)');
  yield* until(c, () => c.tx >= 11.4, IN_RIGHT, 200, 'the gallery');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  yield* go(c, 13);
};

// ---- shortcuts that must fail ---------------------------------------------------------------

/** Fire boards and waits to be lifted, then heads for the torch. */
const fireWaitsToRise = function* (c) {
  yield* go(c, 36);
  yield* until(c, () => c.bottom <= 9 * TILE + 1, 0, 1200, 'the rope to lift Fire');
  yield* until(c, () => c.bottom >= 12 * TILE - 1, IN_LEFT, 200, 'stepping off');
  yield* go(c, 30);
  yield* go(c, 27);
};

/** Air leaves the crate where it is and rides down bareheaded: half a body against a whole one. */
const airRidesBareheaded = function* (c) {
  yield* flyUp(c);
  yield* go(c, 4.4);
  yield* until(c, () => open(c, 'gate'), 0, 2000, 'Fire aboard (the gate)');
  yield* wait(c, 40);
  yield* hopToRope(c);
  yield* until(c, () => c.bottom >= 18 * TILE - 1, 0, 1200, 'the ride down');
};

/** Air takes the hat, lets Fire open the gate and step off again, and slips under it as it shuts. */
const airHoldsTheGate = function* (c) {
  yield* flyUp(c);
  yield* go(c, 6);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1, 0, 100, 'landing on the grating');
  yield* leap(c, 4.5);
  for (let t = 0; t < 120 && c.bottom < 9 * TILE - 1; t++) yield c.tx > 4.4 ? IN_LEFT : 0;
  yield* until(c, () => open(c, 'gate'), 0, 2000, 'the gate');
  yield* wait(c, 40);
  yield* go(c, 4.25);                                 // at the very edge of the sludge, under the gate's edge
  c.flag('holding');
  yield* until(c, () => !open(c, 'gate') || c.ent('gate').s.open < 40, 0, 600, 'the gate to come down on her');
  yield* until(c, () => c.tx <= 2, IN_LEFT, 300, 'past the gate onto the rope');
  yield* until(c, () => c.bottom >= 18 * TILE - 1, 0, 1200, 'the ride down');
};
const fireOpensThenLeaves = function* (c) {
  yield* go(c, 36);
  yield* until(c, () => c.has('holding'), 0, 3000, 'Air under the gate');
  yield* go(c, 33);                                   // off the plate: the gate shuts on Air
  yield* wait(c, 600);
};

/** Air rides down in the hat and goes straight for the draught, hat and all. */
const airFliesInTheHat = function* (c) {
  yield* flyUp(c);
  yield* go(c, 6);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1, 0, 100, 'landing on the grating');
  yield* leap(c, 4.5);
  for (let t = 0; t < 120 && c.bottom < 9 * TILE - 1; t++) yield c.tx > 4.4 ? IN_LEFT : 0;
  yield* go(c, 4.4);
  yield* until(c, () => open(c, 'gate'), 0, 2000, 'the gate');
  yield* wait(c, 40);
  yield* hopToRope(c);
  yield* until(c, () => c.bottom >= 18 * TILE - 1, 0, 600, 'the ride down');
  yield* until(c, () => open(c, 'pocket'), 0, 2000, 'the pocket door');
  yield* go(c, 9.5);                                  // into the draught without the crawl
  yield* until(c, () => c.bottom <= 9 * TILE - 4, 0, 600, 'the draught to lift her in the hat');
  yield* until(c, () => c.tx >= 11.4, IN_RIGHT, 200, 'the gallery');
  yield* go(c, 13);
};

/** Fire tries to climb Air's draught to the gallery and her door. */
const fireClimbsTheDraught = function* (c) {
  yield* go(c, 9.5);
  for (let t = 0; t < 900 && c.bottom > 9 * TILE; t++) yield (t % 30) < 15 ? IN_JUMP : 0;
  if (c.bottom > 9 * TILE) throw new Error('fire could not climb the draught');
  yield* until(c, () => c.tx >= 11.4, IN_RIGHT, 200, 'the gallery');
};
const airWaits = function* (c) { yield* wait(c, 900); };

/** Fire skips his crate and jumps for the high plate bareheaded, then heads home. */
const fireJumpsBareheaded = function* (c) {
  yield* go(c, 36);
  yield* until(c, () => c.bottom <= 9 * TILE + 1, 0, 3000, 'the rope to lift Fire');
  yield* until(c, () => c.bottom >= 12 * TILE - 1, IN_LEFT, 200, 'stepping off into the room');
  yield* go(c, 30);
  for (let i = 0; i < 8; i++) {
    yield* jump(c, 0);
    yield* until(c, () => c.me.grounded === 1, 0, 100, 'landing');
  }
  yield* go(c, 27);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [
        { name: 'Air rides down without the crate', scripts: { fire: fireWaitsToRise, air: airRidesBareheaded }, maxTicks: 2400 },
        { name: 'Air holds the gate with her head after Fire steps off', scripts: { fire: fireOpensThenLeaves, air: airHoldsTheGate }, maxTicks: 3000 },
        { name: 'Fire jumps for the high plate without his crate', scripts: { fire: fireJumpsBareheaded, air }, maxTicks: 3000 },
        { name: 'Fire climbs the draught', scripts: { fire: fireClimbsTheDraught, air: airWaits }, maxTicks: 1500 },
        { name: 'Air flies home still wearing the crate', scripts: { fire, air: airFliesInTheHat }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Rides the rope up to the torch, which opens Air\'s way home.',
      air: 'Wears the crate to outweigh Fire on the rope, then has it scraped off so the draught will lift her.',
    },
  },
};
