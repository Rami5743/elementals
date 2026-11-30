// Linked Rings: a Chinese-rings lock shared by two players.
// Lever k moves only while lever k-1 is on and every earlier lever is off (lever 1 always moves),
// and the exit gate is lever 4, so the only way out is the sequence 1, 2, 1, 3, 1, 2, 1, 4.
// Fire owns levers 1 and 3 (behind lava), Water owns 2 and 4 (behind water).
import { TILE, go, jump, drop, interact, until, wait } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const tx = (c, el) => (c.player(el).x + 11) / TILE;

/** Stand on the hub floor (row 18) and climb the staggered ledges to `row` (16, 14, 12, 10, 8 or 6). */
function* climb(c, row) {
  const land = (r) => until(c, () => c.me.grounded === 1 && c.bottom === r * TILE, 0, 120, `landing on row ${r}`);
  if (c.bottom === 18 * TILE) { yield* go(c, 17); yield* jump(c, 0); yield* land(16); }
  if (row >= 16) return;
  if (c.bottom === 16 * TILE) { yield* go(c, 17.5); yield* jump(c, 1, { steerUntil: 21.5 }); yield* land(14); }
  if (row >= 14) return;
  if (c.bottom === 14 * TILE) { yield* go(c, 21.5); yield* jump(c, 0); yield* land(12); }
  if (row >= 12) return;
  if (c.bottom === 12 * TILE) { yield* go(c, 17.5); yield* jump(c, 0); yield* land(10); }
  if (row >= 10) return;
  if (c.bottom === 10 * TILE) { yield* go(c, 17.5); yield* jump(c, 1, { steerUntil: 21.5 }); yield* land(8); }
  if (row >= 8) return;
  if (c.bottom === 8 * TILE) { yield* go(c, 21.5); yield* jump(c, 0); yield* land(6); }
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // Move 1: lever 1 on (it is always in reach).
  yield* go(c, 6);
  yield* interact(c);
  // Move 3: lever 1 off again, once Water has thrown lever 2 and stepped back out of its room.
  yield* until(c, () => on(c, 'ring2') && tx(c, 'water') < 31.5, 0, 3000, 'Water to throw lever 2 and come out');
  yield* interact(c);
  // Move 4: lever 3, now that 2 is on and 1 is off.
  yield* go(c, 16);
  yield* climb(c, 12);
  yield* go(c, 2);
  yield* interact(c);
  // Down the chute, straight back to lever 1.
  yield* go(c, 3.5);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, 0, 200, 'landing in the lower room');
  // Move 5: lever 1 on.
  yield* go(c, 6);
  yield* interact(c);
  // Move 7: lever 1 off, once Water has thrown lever 2 back and come out.
  yield* until(c, () => !on(c, 'ring2') && tx(c, 'water') < 31.5, 0, 3000, 'Water to throw lever 2 back');
  yield* interact(c);
  // Home, once Water has thrown lever 4.
  yield* go(c, 16);
  yield* until(c, () => on(c, 'ring4'), 0, 3000, 'Water to throw lever 4');
  yield* climb(c, 6);
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // Move 2: lever 2 on, once lever 1 is on.
  yield* until(c, () => on(c, 'ring1'), 0, 3000, 'lever 1');
  yield* go(c, 37);
  yield* interact(c);
  yield* go(c, 30.5); // out of the room before Fire shuts its door
  // Move 6: lever 2 off, once Fire has thrown 3 and put 1 back on.
  yield* until(c, () => on(c, 'ring3') && on(c, 'ring1') && c.ent('a2_on1').s.open >= 96, 0, 4000, 'lever 3, then lever 1');
  yield* go(c, 37);
  yield* interact(c);
  yield* go(c, 30.5);
  // Move 8: lever 4, once lever 1 is off (3 on, 2 off, 1 off).
  yield* go(c, 22);
  yield* climb(c, 12);
  yield* until(c, () => !on(c, 'ring1') && c.ent('a4_off1').s.open >= 96, 0, 3000, 'lever 1 off');
  yield* go(c, 38);
  yield* interact(c);
  yield* go(c, 22);
  yield* climb(c, 6);
  yield* go(c, 33);
};

// ---- Shortcuts that must fail ----

// The obvious plan: put the levers on in order 1, 2, 3, 4 and never take one off.
/** @type {import('../../kit.mjs').Script} */
const fireInOrder = function* (c) {
  yield* go(c, 6);
  yield* interact(c); // lever 1 on, and it stays on
  yield* until(c, () => on(c, 'ring2'), 0, 3000, 'lever 2');
  yield* go(c, 16);
  yield* climb(c, 12);
  yield* go(c, 2); // lever 3: but its inner gate is shut while lever 1 is on
  yield* interact(c);
};
/** @type {import('../../kit.mjs').Script} */
const waterInOrder = function* (c) {
  yield* until(c, () => on(c, 'ring1'), 0, 3000, 'lever 1');
  yield* go(c, 37);
  yield* interact(c);
  yield* go(c, 22);
  yield* climb(c, 12);
  yield* go(c, 38); // lever 4
  yield* interact(c);
  yield* go(c, 22);
  yield* climb(c, 6);
  yield* go(c, 33);
};

// Half the trick: Fire does take lever 1 off and throws 3, but Water never takes lever 2 back off.
/** @type {import('../../kit.mjs').Script} */
const fireThreeThenHome = function* (c) {
  yield* go(c, 6);
  yield* interact(c);
  yield* until(c, () => on(c, 'ring2') && tx(c, 'water') < 31.5, 0, 3000, 'Water to throw lever 2 and come out');
  yield* interact(c);
  yield* go(c, 16);
  yield* climb(c, 12);
  yield* go(c, 2);
  yield* interact(c);
  yield* until(c, () => c.player('water').y + 30 === 12 * TILE && tx(c, 'water') > 28, 0, 3000, 'Water to pass the hub');
  yield* go(c, 16);
  yield* climb(c, 6);
  yield* go(c, 30);
};
/** @type {import('../../kit.mjs').Script} */
const waterLeavesTwoOn = function* (c) {
  yield* until(c, () => on(c, 'ring1'), 0, 3000, 'lever 1');
  yield* go(c, 37);
  yield* interact(c);
  yield* go(c, 30.5);
  yield* until(c, () => on(c, 'ring3'), 0, 3000, 'lever 3');
  yield* go(c, 22);
  yield* climb(c, 12);
  yield* go(c, 38); // the third gate (lever 2 off) is shut
  yield* interact(c);
  yield* go(c, 22);
  yield* climb(c, 6);
  yield* go(c, 33);
};

// Water works lever 1 herself instead of waiting on Fire.
/** @type {import('../../kit.mjs').Script} */
const waterWadesTheLava = function* (c) {
  yield* go(c, 6);
  yield* interact(c);
};
/** @type {import('../../kit.mjs').Script} */
const fireStandsAside = function* (c) {
  yield* go(c, 23); // out of Water's way
  yield* wait(c, 600);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'throw the levers on in order 1, 2, 3, 4', scripts: { fire: fireInOrder, water: waterInOrder }, maxTicks: 4000 },
        { name: 'lever 2 is never taken back off', scripts: { fire: fireThreeThenHome, water: waterLeavesTwoOn }, maxTicks: 4000 },
        { name: 'Water crosses the lava to lever 1', scripts: { fire: fireStandsAside, water: waterWadesTheLava }, maxTicks: 1500 },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Works levers 1 and 3 behind the lava: lever 1 four times, lever 3 once.',
      water: 'Works levers 2 and 4 behind the water: lever 2 on and off again, then lever 4, the exit gate.',
    },
  },
};
