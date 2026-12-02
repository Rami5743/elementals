// Chock and Block: Fire rides the cage, Earth (with Air on its head) is the counterweight on the
// geared pan, and the crate under the geared pan stops the cage at the torch corridor halfway up.
import { IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, jump, until, wait } from '../../kit.mjs';

const rope = (c) => c.ent('rope').s;
const cageTop = (c) => 10.9375 * TILE + rope(c).d; // pixel y of the cage (first platform)
const T = (row) => row * TILE;

/** Climb a stack of one-way ledges straight up until standing on `row`. */
function* climbTo(c, row, max = 12) {
  for (let i = 0; i < max && c.bottom > T(row) + 1; i++) {
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'footing before a climb');
    yield 0;
    yield* jump(c, 0, { hold: 20 });
    yield* until(c, () => c.me.grounded === 1 && c.me.vy === 0, 0, 120, 'landing on a ledge');
  }
  if (c.bottom > T(row) + 1) throw new Error(`${c.me.element} could not climb to row ${row} (at ${(c.bottom / TILE).toFixed(2)})`);
}
/** Drop through one-way ledges until standing on `row`. */
function* dropTo(c, row) {
  for (let t = 0; t < 600; t++) {
    if (c.me.grounded === 1 && c.bottom >= T(row) - 1) return;
    yield c.me.grounded === 1 && t % 6 === 0 ? IN_DOWN : 0;
  }
  throw new Error(`${c.me.element} could not drop to row ${row} (at ${(c.bottom / TILE).toFixed(2)})`);
}
/** Wait until the rope has stopped moving. */
function* ropeStill(c, what, max = 3000) {
  let last = -1, still = 0;
  for (let t = 0; t < max; t++) {
    const d = rope(c).d;
    still = d === last ? still + 1 : 0;
    last = d;
    if (still >= 15) return;
    yield 0;
  }
  throw new Error(`rope never settled (${what})`);
}

const chockIn = (c) => rope(c).d > 0 && Math.abs(c.ent('chock').s.x - (18 * TILE + 2)) <= 2;

/** Hop up a one-tile step to the side and walk on to tile x. */
function* stepUp(c, dir, x) {
  yield* jump(c, dir, { hold: 14, steerUntil: x });
  yield* go(c, x);
}

const gateOpen = (c) => c.ent('gate').s.open >= 6 * TILE - 2;
/** From the hall floor, through the gate to tile x. */
function* home(c, x) {
  yield* go(c, 32);
  yield* until(c, () => gateOpen(c), 0, 3000, 'the gate');
  yield* go(c, x);
}

/** Fire: the lava corridor, the cage, the torch where the chock stops it, out by the drop. */
const makeFire = ({ passBy = false, knockOut = false } = {}) => function* (c) {
  if (!passBy) yield* until(c, () => c.has('earthDown') && c.player('air').y > 11 * TILE, 0, 1500, 'the others on their way down');
  yield* go(c, 11.5);
  yield* jump(c, -1, { hold: 20, steerUntil: 9.6 }); // up the step to the lava corridor
  yield* go(c, 3); // through the lava, and down onto the cage
  if (passBy) {
    // cheat: lean into the torch corridor as the cage goes past it, without any chock
    yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 1500, 'the torch from a moving cage');
  } else {
    yield* until(c, () => rope(c).d >= 9 * TILE - 1, 0, 900, 'the cage to reach the bottom');
    // ride back up when the counterweight boards; the chock stops the cage at the torch corridor
    yield* until(c, () => rope(c).d < 9 * TILE - 4, 0, 1500, 'the cage to start back up');
    yield* ropeStill(c, 'cage at the middle');
    if (Math.abs(cageTop(c) - T(12)) > 1) throw new Error(`cage stopped at ${(cageTop(c) / TILE).toFixed(3)}, not the corridor`);
    yield* go(c, 6.5); // gem, torch
    yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 120, 'the torch');
  }
  yield* until(c, () => c.bottom >= T(20) - 1 && c.me.grounded === 1, IN_RIGHT, 300, 'the drop out of the corridor');
  yield* until(c, () => c.tx >= 11.2, IN_RIGHT, 300, 'the foot of the ladder well');
  yield* stepUp(c, 1, 12.5);
  if (knockOut) {
    // cheat: Fire, not Air, tries to push the chock out from under the loaded pan
    yield* dropTo(c, 19);
    yield* until(c, () => c.tx >= 21.3, IN_RIGHT, 900, 'the chock out from under the pan (Fire)');
    c.flag('airUp');
    yield* until(c, () => c.tx >= 22.3, IN_RIGHT, 300, 'the foot of the right well');
    yield* stepUp(c, 1, 23.5);
    yield* climbTo(c, 11);
    yield* home(c, 34);
    return;
  }
  yield* climbTo(c, 11);
  c.flag('fireUp');
  yield* home(c, 34);
};

/** Earth: down to the balcony, onto the geared pan once the chock is under it. */
const makeEarth = ({ jumpOff = false } = {}) => function* (c) {
  yield* go(c, 13);
  yield* dropTo(c, 15); // ledge 13, then ledge 15
  c.flag('earthDown');
  yield* go(c, 15.5); // through the doorway, down onto the balcony
  yield* go(c, 16.5);
  yield* until(c, () => chockIn(c) && rope(c).d >= 9 * TILE - 1, 0, 3000, 'the chock under the raised pan');
  yield* go(c, 18); // onto the geared pan: alone, Earth only balances Fire
  c.flag('earthOn');
  if (jumpOff) {
    // cheat: once the pan sits on the chock, jump back up onto the balcony
    yield* until(c, () => c.has('airOff'), 0, 3000, 'Air off the pan');
    yield* jump(c, -1, { hold: 30, steerUntil: 16.5 });
    yield* go(c, 15.4);
    yield* stepUp(c, -1, 14.5);
    yield* go(c, 13);
    yield* climbTo(c, 11);
    yield* home(c, 35);
    return;
  }
  yield* until(c, () => rope(c).d === 0, 0, 6000, 'the pan to reach the bottom');
  yield* until(c, () => c.has('airUp'), 0, 2000, 'Air out of the right well');
  yield* until(c, () => c.tx >= 22.3, IN_RIGHT, 600, 'the foot of the right well'); // off the pan, over the crate, against the belt
  yield* stepUp(c, 1, 23.5);
  yield* climbTo(c, 11);
  yield* home(c, 35);
};

/** Air: the weight Earth lacks, then the only one small enough to crawl under the propped pan. */
const makeAir = ({ board = true, knockOut = true } = {}) => function* (c) {
  yield* until(c, () => c.has('earthDown'), 0, 900, 'Earth down the well');
  yield* go(c, 13);
  yield* dropTo(c, 15);
  yield* go(c, 15.5);
  yield* until(c, () => c.has('earthOn'), 0, 3000, 'Earth on the pan');
  if (!board) {
    // cheat: leave Earth alone on the pan and go home
    yield* stepUp(c, -1, 14.5);
    yield* go(c, 13);
    yield* climbTo(c, 11);
    yield* home(c, 36);
    return;
  }
  yield* wait(c, 10);
  yield* jump(c, 1, { hold: 20, steerUntil: 18.5 }); // onto Earth's head
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing on Earth');
  yield* ropeStill(c, 'pan on the chock');
  // hop off onto the balcony: Earth alone keeps the pan pressed on the chock
  yield* jump(c, -1, { hold: 20, steerUntil: 16.5 });
  c.flag('airOff');
  if (knockOut) yield* until(c, () => c.has('fireUp'), 0, 2000, 'Fire back in the hall');
  yield* go(c, 15.4);
  yield* jump(c, -1, { hold: 20, steerUntil: 14.5 }); // up the lip into the doorway
  yield* go(c, 13);
  if (!knockOut) {
    yield* climbTo(c, 11);
    yield* home(c, 36);
    return;
  }
  yield* dropTo(c, 19);
  // crawl under the pan and knock the chock out, on along the belt that wants it back
  yield* until(c, () => c.tx >= 21.3, IN_RIGHT, 600, 'the chock out from under the pan');
  yield* jump(c, 1, { hold: 20, steerUntil: 22.4 }); // onto the crate
  yield* stepUp(c, 1, 23.5);
  yield* climbTo(c, 11);
  c.flag('airUp');
  yield* home(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const idle = function* () {};

/** Cheat: Air glides into the lava corridor to take the cage itself. */
const airToTheCage = function* (c) {
  yield* go(c, 11.5);
  yield* jump(c, -1, { hold: 20, steerUntil: 9.6 }); // up the step
  yield* jump(c, -1, { hold: 30, steerUntil: 3 }); // glide in under the low roof
  yield* go(c, 3);
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 1500, 'the torch (Air on the cage)');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth', 'air'],
      scripts: { fire: makeFire(), earth: makeEarth(), air: makeAir() },
      shortcuts: [
        {
          name: 'Fire leans into the torch corridor from the moving cage, with no chock and no counterweight',
          scripts: { fire: makeFire({ passBy: true }), earth: idle, air: idle },
          maxTicks: 3000,
        },
        {
          name: 'Air glides through the lava corridor to ride the cage itself',
          scripts: { fire: idle, earth: idle, air: airToTheCage },
          maxTicks: 1500,
        },
        {
          name: 'Earth alone is the counterweight (Air never boards)',
          scripts: { fire: makeFire(), earth: makeEarth(), air: makeAir({ board: false }) },
        },
        {
          name: 'Earth jumps off the propped pan instead of waiting for Air to knock the chock out',
          scripts: { fire: makeFire(), earth: makeEarth({ jumpOff: true }), air: makeAir({ knockOut: false }) },
        },
        {
          name: 'Fire, not Air, pushes the chock out from under the loaded pan',
          scripts: { fire: makeFire({ knockOut: true }), earth: makeEarth(), air: makeAir({ knockOut: false }) },
        },
      ],
    },
  ],
  roles: {
    'fire,earth,air': {
      fire: 'Rides the cage down from the lava-guarded station, and lights the torch in the corridor where the chock stops the cage on its way back up.',
      earth: 'The counterweight on the geared pan; alone it only balances Fire, and once the pan sits on the chock it is trapped there.',
      air: "Rides on Earth's head to tip the rope, hops off, and is the only one small enough to crawl under the propped pan and knock the chock out.",
    },
  },
};
