// Snuffer: solution scripts (see docs/SOLUTIONS.md).
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, runJump, until, wait, waitFlag } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

const gone = (c, id) => c.ent(id).s.gone === 1;
const open = (c, id) => c.ent(id).s.open >= 60;
const stoneX = (c) => c.ent('stone').s.x / TILE;
const waterBelow = (c) => c.player('water').y > 15 * TILE;

/** Air jumps off the edge and glides, a rider or not, until she lands past tile `x`. */
export function* glideTo(c, x, dir = 1, max = 600) {
  for (let t = 0; t < max; t++) {
    const past = dir > 0 ? c.tx >= x : c.tx <= x;
    if (t > 4 && c.me.grounded === 1 && past) return;
    yield (past ? 0 : dir > 0 ? IN_RIGHT : IN_LEFT) | IN_JUMP;
  }
  throw new Error(`air could not glide to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Hop a one-tile bump on the way to tile `x`. */
export function* hopTo(c, x) {
  yield* jump(c, Math.sign(x - c.tx), { steerUntil: x });
}

/** Earth pushes the stone over the bridge into the sludge notch, then stands on the bridge's plate. */
export function* earthParks(c) {
  yield* jump(c, 0);                                     // gem
  yield* until(c, () => stoneX(c) >= 21.95, IN_RIGHT, 900, 'the stone into the notch');
  yield* go(c, 18);                                      // back onto the bridge's own plate
  c.flag('earthSet');
}

/** Up the stairwell of one-way ledges from the vault to the start side. */
export function* climbStairs(c) {
  yield* go(c, 6);
  for (let i = 0; i < 12 && c.bottom > 9 * TILE + 1; i++) {
    yield* jump(c, 0);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on a ledge');
  }
  if (c.bottom > 9 * TILE + 1) throw new Error(`${c.me.element} did not climb the stairwell (bottom ${c.bottom}, x ${c.tx.toFixed(2)})`);
}

/** Climb onto Air at the start-side edge and ride her glide over the shaft. */
export function* flyOver(c, flag) {
  yield* until(c, () => c.has(flag), 0, 3000, 'Air at the edge');
  yield* climbOnto(c, 'air');
  c.flag(flag + 'Aboard');
  yield* rideAlong(c, 'air', () => c.has(flag + 'Landed'));
}

export const earth = function* (c) {
  yield* earthParks(c);
  yield* until(c, () => gone(c, 'pillar') && c.bottom === 19 * TILE && c.me.grounded === 1, 0, 3000, 'the fall into the vault');
  yield* until(c, () => c.player('water').x > 20 * TILE, 0, 600, 'Water past');
  yield* climbStairs(c);                                 // the only way out of the vault
  yield* go(c, 10);
  yield* until(c, () => c.has('ferryFireLanded'), 0, 3000, 'Fire flown over');
  yield* go(c, 11);
  yield* hopTo(c, 14);
  yield* go(c, 14);
  yield* flyOver(c, 'ferryEarth');
  yield* go(c, 33);
};

export const fire = function* (c) {
  yield* waitFlag(c, 'earthSet');
  yield* go(c, 2);                                       // into the lava pocket, onto the plate
  yield* until(c, () => waterBelow(c), 0, 3000, 'Water through the window');
  yield* go(c, 11);
  yield* hopTo(c, 14);
  yield* go(c, 14);
  yield* jump(c, 0);                                     // gem, while Air comes
  yield* flyOver(c, 'ferryFire');
  yield* go(c, 35);
};

export const air = function* (c) {
  yield* until(c, () => gone(c, 'pillar') && waterBelow(c), 0, 3000, 'the bridge to go out');
  yield* go(c, 11);
  yield* hopTo(c, 15);
  yield* go(c, 16);
  c.flag('ferryFire');
  yield* waitFlag(c, 'ferryFireAboard');
  yield* wait(c, 10);
  yield* glideTo(c, 23);
  c.flag('ferryFireLanded');
  yield* wait(c, 30);
  yield* glideTo(c, 16, -1);                             // back for Earth
  yield* until(c, () => c.player('earth').x > 13 * TILE && c.player('earth').y < 9 * TILE, 0, 3000, 'Earth up the stairwell');
  c.flag('ferryEarth');
  yield* waitFlag(c, 'ferryEarthAboard');
  yield* wait(c, 10);
  yield* glideTo(c, 23);
  c.flag('ferryEarthLanded');
  yield* wait(c, 30);
  yield* go(c, 29);
  yield* jump(c, 0);                                     // gem
  yield* go(c, 37);
};

export const water = function* (c) {
  yield* until(c, () => open(c, 'window'), 0, 3000, 'the window');
  yield* until(c, () => gone(c, 'pillar'), IN_RIGHT, 300, 'the flames to go out');
  yield* until(c, () => c.me.y > 17 * TILE && c.me.grounded === 1, IN_RIGHT, 300, 'the drop into the vault');
  yield* go(c, 21);                                      // over Earth
  yield* jump(c, 0);                                     // gem
  yield* go(c, 23);                                      // onto her pocket plate: the far gate
  yield* until(c, () => ['fire', 'earth', 'air'].every((e) => c.player(e).inDoor === 1), 0, 3000, 'the others home');
  yield* go(c, 25.5);
  yield* jump(c, 1, { steerUntil: 29 });
  yield* go(c, 29);
};

// ---- shortcuts that must fail ----------------------------------------------------------------

/** Earth leaves the stone on the bridge's plate and tries to hold the far plate himself. */
const earthOverTheSludge = function* (c) {
  yield* until(c, () => stoneX(c) >= 18.2, IN_RIGHT, 900, 'the stone onto the bridge plate');
  yield* jump(c, 1, { steerUntil: 20.5 });               // over the stone
  yield* go(c, 22);                                      // the far plate stands over sludge
  c.flag('earthSet');
};

/** The stone rides the bridge instead of Earth: Earth waits past the notch. */
const stoneOnTheBridge = function* (c) {
  yield* until(c, () => stoneX(c) >= 18.2, IN_RIGHT, 900, 'the stone onto the bridge plate');
  yield* jump(c, 1, { steerUntil: 20.5 });
  yield* go(c, 21);
  yield* jump(c, 1, { steerUntil: 24 });                 // over the sludge notch
  c.flag('earthSet');
};

/** Fire holds his plate for the douse, then tries to jump the open shaft himself. */
const fireJumpsTheShaft = function* (c) {
  yield* waitFlag(c, 'earthSet');
  yield* go(c, 2);
  yield* until(c, () => waterBelow(c), 0, 3000, 'Water through the window');
  yield* go(c, 11);
  yield* hopTo(c, 13);
  yield* runJump(c, 13, 16, 22);
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  if (c.bottom > 10 * TILE) throw new Error('fire fell short, into the vault');
  yield* go(c, 34);
};

/** Fire crosses first and Air tries to hold the lava plate for him. */
const fireCrossesFirst = function* (c) {
  yield* waitFlag(c, 'earthSet');
  yield* go(c, 14);
  yield* hopTo(c, 23);                                   // over Earth on the bridge, and the notch
  yield* go(c, 26);
};
const airInTheLava = function* (c) {
  yield* waitFlag(c, 'earthSet');
  yield* go(c, 2);                                       // the pocket's floor is lava
  yield* wait(c, 600);
};
const idle = function* (c) { yield* wait(c, 6000); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Earth holds the far plate himself', scripts: { fire, water, air, earth: earthOverTheSludge } },
      { name: 'the stone rides the bridge instead of Earth', scripts: { fire, water, air, earth: stoneOnTheBridge } },
      { name: 'Fire jumps the open shaft', scripts: { water, earth, air: idle, fire: fireJumpsTheShaft } },
      { name: 'Air holds the lava plate so Fire can cross first', scripts: { water, earth, fire: fireCrossesFirst, air: airInTheLava } },
    ],
  }],
};
