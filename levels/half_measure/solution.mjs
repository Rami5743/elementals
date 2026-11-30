// Half Measure: Air is the only one who can climb (the draughts lift nobody else), and the scale
// weighs Air as a whole body. So every climb Air makes is one more body on the high pan: a tie
// parks a partner on a landing, and the crate, once it is on a pan, does a body's job.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait, holdAt } from '../../kit.mjs';

const T = 32;
const d = (c) => c.ent('scale').s.d; // + : left pan down, - : right pan down (192 px at the stops)
const leftDown = (c) => d(c) >= 190;
const rightDown = (c) => d(c) <= -190;
const level = (c) => Math.abs(d(c)) < 2;

// Air: ride a draught (left x=1 or right x=38) to the top and step out onto that gallery.
function* fly(c, side) {
  const fx = side === 'left' ? 1 : 38;
  yield* bound(c, fx, 14, 1200, true);
  yield* holdAt(c, fx, () => c.bottom < 7 * T);
  const out = side === 'left' ? 6 : 33;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 7 * T, side === 'left' ? IN_RIGHT : IN_LEFT, 300, 'Air to land on the gallery');
  yield* go(c, out);
}

// A bounding walk: hops whenever grounded, for crossing an empty one-tile pit.
function* bound(c, x, hold = 14, max = 900, air = false) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const dd = goal - c.cx;
    if (Math.abs(dd) < 8 && (air || c.me.grounded === 1)) return;
    if (c.me.grounded === 1) h = h > 0 ? h : hold;
    yield (dd > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
    if (c.me.grounded === 1 && h <= 0) h = 0;
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1-2. Up the left draught, and down the left shaft onto the level plank: it sinks with me.
  yield* fly(c, 'left');
  yield* go(c, 18.5, { max: 900 });
  yield* until(c, () => leftDown(c) && c.me.grounded === 1, 0, 900, 'the left pan to sink with Air');
  c.flag('air-on-left-low');
  // 3-4. Fire boards; I go up the right draught and step on the right pan (up): Fire and I tie.
  yield* until(c, () => c.has('fire-on-left'), 0, 1500, 'Fire to board');
  yield* jump(c, 1, { steerUntil: 24 });
  yield* fly(c, 'right');
  yield* go(c, 20.5, { max: 600 });
  yield* until(c, () => level(c), 0, 900, 'the plank to level (Fire against Air)');
  c.flag('tie-1');
  // 5. Fire steps off onto the left landing: I sink to the floor. Water loads the crate beside me.
  yield* until(c, () => c.has('crate-loaded'), 0, 2000, 'Water to load the crate');
  // 6-7. Up the left draught, onto the left pan: me against the crate, level again.
  yield* jump(c, -1, { steerUntil: 15 });
  yield* fly(c, 'left');
  yield* go(c, 18.5, { max: 600 });
  yield* until(c, () => level(c), 0, 900, 'the plank to level (Air against the crate)');
  c.flag('tie-2');
  // 8-9. Fire steps on: we sink. Water climbs aboard too.
  yield* until(c, () => c.has('water-on-left'), 0, 2000, 'Water to board');
  // 10. Over Water's head, up the right draught, onto the crate's pan: two against two.
  yield* jump(c, 1, { steerUntil: 24 });
  yield* fly(c, 'right');
  yield* go(c, 23.6, { tol: 4, max: 600 });
  yield* jump(c, -1, { hold: 12, steerUntil: 21.0 });
  yield* until(c, () => level(c), 0, 900, 'the plank to level (Air and crate against Fire and Water)');
  c.flag('tie-3');
  // 11-12. Fire steps off: Water rides up; I sink with the crate.
  yield* until(c, () => rightDown(c), 0, 900, 'the right pan to sink');
  yield* until(c, () => c.player('water').inDoor === 1, 0, 2000, 'Water to get home');
  // 13. Over the crate, up the left draught, onto the left pan: me against the crate again.
  yield* jump(c, -1, { steerUntil: 15 });
  yield* fly(c, 'left');
  yield* go(c, 18.5, { max: 600 });
  yield* until(c, () => level(c), 0, 900, 'the plank to level (Air against the crate, again)');
  c.flag('tie-4');
  // 14. Fire steps on: we sink. 15. Up the right draught onto the crate: Fire rises.
  yield* until(c, () => leftDown(c) && c.has('fire-on-left-2'), 0, 1500, 'Fire to step on');
  yield* jump(c, 1, { steerUntil: 24 });
  yield* fly(c, 'right');
  yield* go(c, 23.6, { tol: 4, max: 600 });
  yield* jump(c, -1, { hold: 12, steerUntil: 21.0 });
  yield* until(c, () => rightDown(c), 0, 900, 'the right pan to sink with Air and the crate');
  c.flag('fire-lifted');
  // 17. Home.
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 2000, 'Fire to get home');
  yield* go(c, 26);
  yield* fly(c, 'right');
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 3. Board the left pan beside Air, once it is down.
  yield* until(c, () => c.has('air-on-left-low'), 0, 1500, 'Air to bring the left pan down');
  yield* go(c, 17.4, { tol: 3 });
  c.flag('fire-on-left');
  // 5. When Air ties me, step off onto the left landing (and take my gem there).
  yield* until(c, () => c.has('tie-1'), 0, 2000, 'Air to tie the plank');
  yield* go(c, 12);
  yield* go(c, 15.5);
  // 8. Air ties the crate: step back on, so we sink together.
  yield* until(c, () => c.has('tie-2'), 0, 3000, 'Air to tie the crate');
  yield* go(c, 17.4, { tol: 3 });
  // 11. Air and the crate tie Water and me: step off onto the landing, Water rides up.
  yield* until(c, () => c.has('tie-3'), 0, 3000, 'two against two');
  yield* go(c, 15.5);
  // 14. Air ties the crate again: step on again.
  yield* until(c, () => c.has('tie-4'), 0, 4000, 'Air to tie the crate again');
  yield* go(c, 17.4, { tol: 3 });
  yield* until(c, () => leftDown(c), 0, 600, 'the left pan to sink');
  c.flag('fire-on-left-2');
  // 16. Air and the crate outweigh me: I rise to the gallery and go home.
  yield* until(c, () => c.has('fire-lifted') && c.bottom === 7 * T, 0, 2000, 'the left pan to rise');
  yield* go(c, 11);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 5. Once Air is down on the right pan, push the crate onto it beside Air.
  yield* go(c, 28.6);
  yield* until(c, () => rightDown(c) && c.has('tie-1'), 0, 3000, 'the right pan to come down with Air');
  yield* until(c, () => c.tx <= 23.0, IN_LEFT, 600, 'the crate onto the right pan');
  yield* go(c, 24.5);
  c.flag('crate-loaded');
  // 9. Fire and Air sink on the left pan: climb aboard with them (through the empty right pit).
  yield* until(c, () => leftDown(c) && c.has('tie-2'), 0, 3000, 'the left pan to sink with Fire and Air');
  yield* wait(c, 20);
  yield* bound(c, 19.5);
  yield* go(c, 19.1, { tol: 2 });
  c.flag('water-on-left');
  // 11-12. Ride up when Fire steps off, and go home.
  yield* until(c, () => c.bottom === 7 * T && leftDown(c) === false && d(c) <= -190, 0, 4000, 'the left pan to rise');
  yield* go(c, 8);
};

// ---- Shortcuts that must fail ----
// 1. Fire rides up the left draught on Air's head (a 0.9 draught lifts Air alone, not Air with a rider).
const airCarries = function* (c) {
  yield* go(c, 3);
  yield* until(c, () => c.has('fire-aboard'), 0, 900, 'Fire to climb on');
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 300, 'Air to walk into the draught');
  yield* wait(c, 600);
};
const fireRidesAir = function* (c) {
  yield* go(c, 5);
  yield* leap(c, 3);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Fire to land on Air');
  c.flag('fire-aboard');
  yield* until(c, () => c.bottom === 7 * T && c.me.grounded === 1 && c.tx > 3, IN_RIGHT, 900, 'Fire to be carried through the slot onto the gallery');
  yield* go(c, 11);
};
const waterWaits = function* (c) { yield* wait(c, 10); };
// 2. Fire jumps for the left landing from Water's head (the landing is six tiles above the hall).
const waterLadder = function* (c) {
  yield* bound(c, 14, 14, 1500);
  c.flag('ladder');
  yield* wait(c, 900);
};
const fireClimbsWater = function* (c) {
  yield* until(c, () => c.has('ladder'), 0, 1500, 'Water to stand under the landing');
  yield* go(c, 12);
  yield* leap(c, 14);
  for (let i = 0; i < 4; i++) yield* jump(c, 1, { steerUntil: 15 });
  yield* until(c, () => c.bottom <= 13 * T, 0, 300, 'Fire to reach the left landing');
};
const airIdle = function* (c) { yield* wait(c, 10); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [
        { name: 'Fire rides up a draught on Air\'s head', scripts: { fire: fireRidesAir, water: waterWaits, air: airCarries }, maxTicks: 2400 },
        { name: 'Fire jumps for the landing from Water\'s head', scripts: { fire: fireClimbsWater, water: waterLadder, air: airIdle }, maxTicks: 2400 },
      ],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'A body for the scale: rides it down with Air, parks on the left landing between pumps, and is the last one lifted.',
      water: 'Loads the crate onto the right pan, then rides up first, against Air and the crate.',
      air: 'The pump: the only one the draughts lift. Every climb ends on the high pan, where Air weighs a whole body.',
    },
  },
};
