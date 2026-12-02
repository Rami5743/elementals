// Census: two exact-count gates (open at exactly two pressed plates). Gate 0 counts the plates of
// rooms A and B, gate 1 those of rooms B and C, so every plate in the middle room counts for both.
// A body on the join of two plates presses both; only Earth presses a heavy one.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait } from '../../kit.mjs';

const GATE = [10, 25];
const FULL = 4 * TILE;
const gateOpen = (c, n) => c.ent(`g${n}_low`).s.open >= FULL && c.ent(`g${n}_high`).s.open >= FULL;
const gateShut = (c, n) => c.ent(`g${n}_low`).s.open === 0 || c.ent(`g${n}_high`).s.open === 0;
const flagged = (c, f) => until(c, () => c.has(f), 0, 9000, f);
const SEAM = { tol: 2 };

/** Hop the sludge under gate n, once both its doors are fully open. */
function* cross(c, n, dir, to) {
  const gx = GATE[n];
  yield* go(c, gx - dir);
  yield* until(c, () => gateOpen(c, n), 0, 4000, `gate ${n} to open`);
  yield* jump(c, dir, { hold: 12, steerUntil: gx + dir });
  if (to !== undefined) yield* go(c, to);
}

/** Room C: down into the crate's dip on the left, or up out of it on either side. */
function* overTheDip(c) {
  // From the gate-1 landing (26..28) down into the dip and up over the crate onto the far floor (33+).
  yield* go(c, 30.5);
  yield* jump(c, 1, { hold: 14, steerUntil: 34 });
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. Earth stands on the join of A's two plates: two keys, so gate 0 opens for Water.
  yield* go(c, 4.5, SEAM);
  c.flag('e-seam-a');
  // 2. Water comes the wrong way, past Earth. Earth steps off to the doorway side and is
  //    Water's step up to its gem, which hangs out of reach of a jump from the floor.
  yield* flagged(c, 'w-in-a');
  yield* go(c, 8);
  c.flag('e-off-a');
  // 3. Water now holds A's join (2): Earth crosses into B and stands on B's heavy|light join.
  yield* flagged(c, 'w-seam-a');
  yield* cross(c, 0, 1, 12);
  yield* go(c, 15.5, SEAM);
  c.flag('e-seam-b');
  // 4. Earth's join is two keys for gate 1 as well: Water walks past and through it.
  yield* flagged(c, 'w-in-c');
  // 5. Earth gives up one key: onto the heavy plate alone (1). The crate on C's plate will be the other.
  yield* go(c, 15);
  c.flag('e-heavy-b');
  // 6. Water comes back to B. Earth steps off (gate 1 shuts), Water takes the light plate (2 again).
  yield* flagged(c, 'w-back-b');
  yield* go(c, 13);
  c.flag('e-off-b');
  yield* flagged(c, 'w-plate-b');
  // Earth's gem hangs over the plate Water now holds: up on Water's head for it.
  yield* go(c, 14.5);
  yield* leap(c, 16, 16);
  if (c.bottom > 17.5 * TILE) throw new Error('earth missed Water\'s head');
  yield* jump(c, 0, { hold: 20 });
  if (!c.ent('gem_earth').s.gone) throw new Error('earth could not reach its gem from Water\'s head');
  yield* go(c, 23);
  yield* cross(c, 1, 1, 26);
  // 7. In C Earth ADDS a key, the heavy plate (3: the gate shuts), so Water can step off and make it 2.
  yield* overTheDip(c);
  yield* go(c, 34);
  c.flag('e-heavy-c');
  yield* flagged(c, 'w-over-dip');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Back into A through gate 0, held by Earth's join; past Earth.
  yield* flagged(c, 'e-seam-a');
  yield* cross(c, 0, -1, 2);
  c.flag('w-in-a');
  // 2. Up on Earth's head for the gem, then Water takes A's join from Earth.
  yield* flagged(c, 'e-off-a');
  yield* go(c, 6.5);
  yield* leap(c, 8, 16);
  if (c.bottom > 17.5 * TILE) throw new Error('water missed Earth\'s head');
  yield* jump(c, 0, { hold: 20 });
  if (!c.ent('gem_water').s.gone) throw new Error('water could not reach its gem from Earth\'s head');
  yield* go(c, 4.5, SEAM);
  c.flag('w-seam-a');
  // 3. Once Earth is on B's join, Water steps off A's (4 -> 2), crosses into B, hops Earth, crosses gate 1.
  yield* flagged(c, 'e-seam-b');
  yield* go(c, 3);
  yield* cross(c, 0, 1, 23);
  yield* cross(c, 1, 1, 26);
  c.flag('w-in-c');
  // 4. The crate goes into the dip's corner, onto C's plate, and can never come off it again.
  yield* flagged(c, 'e-heavy-b');
  yield* go(c, 29);
  yield* until(c, () => c.ent('crate').s.x >= 32 * TILE + 3, IN_RIGHT, 600, 'the crate onto its plate');
  yield* wait(c, 5);
  // Out of the dip on the left and back into B (Earth's heavy plate + the crate = 2).
  yield* go(c, 29.5);
  yield* jump(c, -1, { hold: 12, steerUntil: 27.5 });
  yield* cross(c, 1, -1, 23);
  c.flag('w-back-b');
  // 5. Earth steps off; Water takes B's light plate: the crate + Water = 2, and Earth goes through.
  yield* flagged(c, 'e-off-b');
  yield* go(c, 16);
  c.flag('w-plate-b');
  // 6. Earth on C's heavy plate makes 3; Water steps off (2) and crosses last.
  yield* flagged(c, 'e-heavy-c');
  yield* go(c, 19);
  yield* cross(c, 1, 1, 26);
  yield* overTheDip(c);
  c.flag('w-over-dip');
  yield* go(c, 37);
};

// ---- Shortcuts that must fail ----

/** The "everybody helps" plan: Water holds B's light plate while Earth holds A's join. */
const earthWaitsForHelp = function* (c) {
  yield* go(c, 4.5, SEAM);
  yield* flagged(c, 'w-on-bp');
  yield* go(c, 9);
  yield* until(c, () => gateOpen(c, 0), 0, 1200, 'gate 0 with three plates held');
};
const waterHelpsFromB = function* (c) {
  yield* go(c, 16);
  c.flag('w-on-bp');
  yield* wait(c, 1500);
};

/** Water tries to hold gate 0 up with its body by standing in the doorway. */
const waterPropsTheDoor = function* (c) {
  yield* flagged(c, 'e-seam-a');
  yield* go(c, 11);
  yield* until(c, () => gateOpen(c, 0), 0, 4000, 'gate 0 to open');
  yield* until(c, () => c.tx <= 10.3, IN_LEFT, 120, 'the doorway');
  c.flag('w-in-door');
  yield* wait(c, 600);
};
const earthSlipsUnder = function* (c) {
  yield* go(c, 4.5, SEAM);
  c.flag('e-seam-a');
  yield* flagged(c, 'w-in-door');
  yield* go(c, 9);
  yield* until(c, () => gateOpen(c, 0), 0, 600, 'gate 0, held by a body');
};

/** Earth follows Water into C straight off its join, without the crate: the gate counts nothing. */
const earthNoCrate = function* (c) {
  yield* go(c, 4.5, SEAM);
  c.flag('e-seam-a');
  yield* flagged(c, 'w-in-a');
  yield* go(c, 8);
  c.flag('e-off-a');
  yield* flagged(c, 'w-seam-a');
  yield* cross(c, 0, 1, 12);
  yield* go(c, 15.5, SEAM);
  c.flag('e-seam-b');
  yield* flagged(c, 'w-in-c');
  yield* go(c, 24);
  yield* until(c, () => gateOpen(c, 1), 0, 1200, 'gate 1 with nobody on a plate');
};
const waterNoCrate = function* (c) {
  yield* flagged(c, 'e-seam-a');
  yield* cross(c, 0, -1, 2);
  c.flag('w-in-a');
  yield* flagged(c, 'e-off-a');
  yield* go(c, 4.5, SEAM);
  c.flag('w-seam-a');
  yield* flagged(c, 'e-seam-b');
  yield* go(c, 3);
  yield* cross(c, 0, 1, 23);
  yield* cross(c, 1, 1, 26);
  c.flag('w-in-c');
  yield* go(c, 27);
  yield* wait(c, 1500);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'earth'],
    scripts: { water, earth },
    shortcuts: [
      { name: 'Water helps from B while Earth holds A (three plates)', scripts: { water: waterHelpsFromB, earth: earthWaitsForHelp }, maxTicks: 2500 },
      { name: 'Water props gate 0 with its body', scripts: { water: waterPropsTheDoor, earth: earthSlipsUnder }, maxTicks: 3000 },
      { name: 'Earth follows Water into C without the crate', scripts: { water: waterNoCrate, earth: earthNoCrate }, maxTicks: 4000 },
    ],
  }],
  roles: {
    'water,earth': {
      water: 'Goes the wrong way first, then carries the crate to the last plate and comes back for Earth.',
      earth: 'Holds every join it can as two keys, and gives a key up or adds one at the right moment.',
    },
  },
};
