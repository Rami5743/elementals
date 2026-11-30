// Stair Switch: five doors, five levers, and every lever flips exactly two doors.
//   Fire, room 0:  doors 0 and 4      Fire, room 1:  doors 0 and 1
//   Water, room 1: doors 2 and 4      Air, room 2:   doors 1 and 3
//   Air, room 4:   doors 2 and 3
// Rooms 0-2 are downstairs (left to right), a ladder climbs room 2, rooms 3-5 are upstairs (right
// to left) and the exits are in room 5. The doors and levers make one ring, so the number of open
// doors is always even: never all five.
import { IN_DOWN, IN_INTERACT, IN_JUMP, TILE, go, until, wait } from '../_lib.mjs';

const open = (c, p) => c.ent(`p${p}a`).s.open >= 90 && c.ent(`p${p}b`).s.open >= 90;
const upstairs = (p) => p.y + 30 <= 10 * TILE;

/** Drop through the hatch you are standing on, into your nook. */
function* drop(c) {
  const floor = c.bottom;
  for (let t = 0; t < 40 && c.bottom <= floor; t++) yield IN_DOWN;
  yield* until(c, () => c.me.grounded === 1, 0, 120, `${c.me.element} to land in the nook`);
}
/** Jump back up through the hatch overhead. */
function* climbOut(c) {
  const floor = c.bottom - 2 * TILE;
  for (let t = 0; t < 20; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === floor, 0, 120, `${c.me.element} to climb out`);
}
function* pull(c) { yield IN_INTERACT; yield 0; yield* wait(c, 30); }
function* intoNook(c, hx, dir) {
  yield* go(c, hx);
  yield* drop(c);
  yield* go(c, hx + 3 * dir);
}
function* outOfNook(c, hx) {
  yield* go(c, hx);
  yield* climbOut(c);
}
/** Up the ladder in room 2, one ledge at a time, onto the upstairs landing. */
function* climbLadder(c) {
  yield* go(c, 37);
  for (let n = 0; n < 6 && c.bottom > 10 * TILE; n++) {
    for (let t = 0; t < 20; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, 0, 120, `${c.me.element} to land on a ledge`);
  }
  if (c.bottom !== 10 * TILE) throw new Error(`${c.me.element} did not reach the landing`);
}

const fire = function* (c) {
  // 1. Fire's lever in room 0: doors 0 and 4 open (door 4 is far away upstairs).
  yield* intoNook(c, 6, -1);
  yield* pull(c);
  c.flag('f0');
  yield* outOfNook(c, 6);
  // 3. Into room 1 and down to Fire's second lever: door 1 opens, door 0 shuts.
  yield* until(c, () => c.has('w1') && c.player('water').y > 18 * TILE, 0, 1200, 'Water in her nook');
  yield* intoNook(c, 16, -1);
  yield* until(c, () => c.player('air').x > 19.5 * TILE, 0, 1200, 'Air in room 1');
  yield* pull(c);
  c.flag('f1');
  // 4. Once Air is through door 1, pull again: door 1 shuts behind Air (door 0 reopens).
  yield* until(c, () => c.player('air').x > 25 * TILE, 0, 1200, 'Air through door 1');
  yield* pull(c);
  c.flag('f2');
  // 5. Air's lever opens doors 1 and 3: through room 2, up the ladder, on to room 4.
  yield* until(c, () => c.has('a1') && open(c, 1), 0, 1200, 'door 1');
  yield* outOfNook(c, 16);
  yield* go(c, 30);
  yield* until(c, () => c.player('air').x > 31 * TILE || upstairs(c.player('air')), 0, 1200, 'Air out of the way');
  yield* climbLadder(c);
  yield* go(c, 12);
  c.flag('fire-in-4');
  // 6. Water's second pull opens door 4: home.
  yield* until(c, () => c.has('w2') && open(c, 4), 0, 1800, 'door 4');
  yield* go(c, 2);
};

const water = function* (c) {
  yield* until(c, () => c.has('f0') && open(c, 0), 0, 600, 'door 0');
  // 2. Water's lever in room 1: door 2 opens (upstairs), door 4 shuts again.
  yield* intoNook(c, 18, 1);
  yield* pull(c);
  c.flag('w1');
  // 6. Once Fire and Air are both upstairs past door 2, pull again: door 2 shuts on them, door 4 opens.
  yield* until(c, () => c.has('fire-in-4') && c.has('air-in-4'), 0, 3000, 'Fire and Air in room 4');
  yield* pull(c);
  c.flag('w2');
  // Now the way through door 2 has shut behind the others: Air has to let her in from room 4.
  yield* outOfNook(c, 18);
  yield* until(c, () => open(c, 1), 0, 600, 'door 1');
  yield* climbLadder(c);
  yield* go(c, 34);
  yield* until(c, () => c.has('a2') && open(c, 2), 0, 1800, 'door 2');
  yield* go(c, 25);
  c.flag('water-in-3');
  yield* until(c, () => c.has('a3') && open(c, 3), 0, 1800, 'door 3');
  yield* go(c, 4);
};

const air = function* (c) {
  yield* until(c, () => c.has('w1') && open(c, 0), 0, 1200, 'door 0');
  yield* go(c, 20);
  // Through door 1 as soon as Fire opens it, and down to Air's lever in room 2.
  yield* until(c, () => c.has('f1') && open(c, 1), 0, 1200, 'door 1');
  yield* intoNook(c, 27, 1);
  // 5. After Fire has shut door 1 again: doors 1 and 3 open together.
  yield* until(c, () => c.has('f2'), 0, 1200, 'Fire to shut door 1');
  yield* wait(c, 20);
  yield* pull(c);
  c.flag('a1');
  yield* outOfNook(c, 27);
  yield* climbLadder(c);
  yield* until(c, () => open(c, 2) && open(c, 3), 0, 1200, 'doors 2 and 3');
  yield* until(c, () => c.has('fire-in-4'), 0, 1200, 'Fire ahead in room 4');
  yield* intoNook(c, 15, 1);
  c.flag('air-in-4');
  // 7. Water's pull has shut door 2 behind us: Air opens it for her, which shuts door 3...
  yield* until(c, () => c.has('w2'), 0, 1800, 'Water to pull');
  yield* pull(c);
  c.flag('a2');
  // 8. ...and once she is in room 3, pull again: door 2 shuts behind her, door 3 opens.
  yield* until(c, () => c.has('water-in-3'), 0, 1800, 'Water in room 3');
  yield* pull(c);
  c.flag('a3');
  yield* until(c, () => c.player('water').x < 14 * TILE, 0, 1800, 'Water past the hatch');
  yield* outOfNook(c, 15);
  yield* go(c, 6);
};

// ---- Shortcuts that must fail ----

// The obvious plan: keep the party together. Everybody follows through each door as it opens and
// nobody stays behind. Upstairs, door 4 is shut, and both of its levers are downstairs.
const togetherFire = function* (c) {
  yield* intoNook(c, 6, -1);
  yield* pull(c);
  c.flag('f0');
  yield* outOfNook(c, 6);
  yield* until(c, () => c.has('w1') && c.player('air').x > 13 * TILE, 0, 1200, 'Water to pull, Air in room 1');
  yield* intoNook(c, 16, -1);
  yield* pull(c);
  c.flag('f1');
  yield* outOfNook(c, 16);
  yield* go(c, 30);
  yield* until(c, () => c.has('a1'), 0, 1200, 'Air to pull');
  yield* until(c, () => upstairs(c.player('air')) || c.player('air').x > 33 * TILE, 0, 1200, 'Air ahead');
  yield* climbLadder(c);
  yield* until(c, () => open(c, 2), 0, 600, 'door 2');
  yield* go(c, 13);
  yield* until(c, () => open(c, 4), 0, 3000, 'door 4');
  yield* go(c, 2);
};
const togetherWater = function* (c) {
  yield* until(c, () => c.has('f0') && open(c, 0), 0, 600, 'door 0');
  yield* intoNook(c, 18, 1);
  yield* pull(c);
  c.flag('w1');
  yield* outOfNook(c, 18);
  yield* until(c, () => c.has('f1') && open(c, 1), 0, 1200, 'door 1');
  yield* go(c, 28);
  yield* until(c, () => upstairs(c.player('fire')), 0, 1800, 'Fire up the ladder');
  yield* climbLadder(c);
  yield* until(c, () => open(c, 2), 0, 600, 'door 2');
  yield* go(c, 16);
  yield* until(c, () => open(c, 4), 0, 3000, 'door 4');
  yield* go(c, 4);
};
const togetherAir = function* (c) {
  yield* until(c, () => c.has('f0') && open(c, 0), 0, 600, 'door 0');
  yield* go(c, 21);
  yield* until(c, () => c.has('f1') && open(c, 1), 0, 1200, 'door 1');
  yield* intoNook(c, 27, 1);
  yield* until(c, () => c.player('fire').x > 25 * TILE && c.player('water').x > 25 * TILE, 0, 1800, 'everybody in room 2');
  yield* pull(c);
  c.flag('a1');
  yield* outOfNook(c, 27);
  yield* climbLadder(c);
  yield* until(c, () => open(c, 2) && open(c, 3), 0, 600, 'doors 2 and 3');
  yield* go(c, 18);
  yield* until(c, () => open(c, 4), 0, 3000, 'door 4');
  yield* go(c, 6);
};

// A body as a doorstop: Air stands in door 2 while Water's second pull shuts it, so that Water can
// come up and walk through without Air's two pulls in room 4. The door rests on Air's head, but
// Air fills the gap: when Air steps out, the door drops before Water can step in.
const stopAir = function* (c) {
  yield* until(c, () => c.has('w1') && open(c, 0), 0, 1200, 'door 0');
  yield* go(c, 20);
  yield* until(c, () => c.has('f1') && open(c, 1), 0, 1200, 'door 1');
  yield* intoNook(c, 27, 1);
  yield* until(c, () => c.has('f2'), 0, 1200, 'Fire to shut door 1');
  yield* wait(c, 20);
  yield* pull(c);
  c.flag('a1');
  yield* outOfNook(c, 27);
  yield* climbLadder(c);
  yield* until(c, () => c.has('fire-in-4'), 0, 1200, 'Fire in room 4');
  yield* go(c, 31); // standing in the doorway
  c.flag('air-in-4');
  yield* until(c, () => c.player('water').x > 33 * TILE && upstairs(c.player('water')), 0, 3000, 'Water on the landing');
  yield* go(c, 28); // step out of the doorway, into room 3, and let Water follow
  yield* go(c, 26);
  yield* until(c, () => open(c, 3), 0, 1200, 'door 3');
};
const stopWater = function* (c) {
  yield* until(c, () => c.has('f0') && open(c, 0), 0, 600, 'door 0');
  yield* intoNook(c, 18, 1);
  yield* pull(c);
  c.flag('w1');
  yield* until(c, () => c.has('fire-in-4') && c.has('air-in-4'), 0, 3000, 'Fire and Air upstairs');
  yield* pull(c);
  c.flag('w2');
  yield* outOfNook(c, 18);
  yield* until(c, () => open(c, 1), 0, 600, 'door 1');
  yield* climbLadder(c);
  yield* go(c, 29); // through door 2 behind Air, if it is still up
  yield* go(c, 4);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [
        { name: 'the party stays together through every door', scripts: { fire: togetherFire, water: togetherWater, air: togetherAir } },
        { name: 'Air holds door 2 up with its body for Water', scripts: { fire, water: stopWater, air: stopAir } },
      ],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Pulls the first lever, then works the lever in room 1 twice: once to let Air through the second door, once to shut it behind Air so that Air\'s lever can open it again.',
      water: 'Stays behind in room 1 and, once the others are upstairs, shuts the way after them to open the way home; then Air lets her through.',
      air: 'Opens the second and fourth doors together from room 2, and from room 4 opens the third door for Water and shuts it behind her.',
    },
  },
};
