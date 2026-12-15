// Call the Ferry: Air is the only way over the pit (her glide carries one rider either way; the
// breeze that lifts her to the key cell lifts nobody on her head). Both passengers start shut in, and
// both cells open only while Air stands on the key in the key cell, which she cannot climb out of.
// Each time, the passenger she frees has to call her out from the near bank before she can carry
// them: Water by standing in her pool in the pit (it opens the door of the crawl out of the cell), Earth by
// standing on the heavy plate that opens the cell's trapdoor. Earth's cell also wants Water standing
// in her post on the far bank, so Water must be called out and carried first, and by the time Air is
// shut in for Earth, Water is over the pit and cannot call any more.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag, climbOnto, jump, leap, drop } from '../../kit.mjs';

export const wgateOpen = (c) => c.ent('wgate').s.open >= 60;
export const egateOpen = (c) => c.ent('egate').s.open >= 90;
export const trapOpen = (c) => c.ent('trap').s.open >= 30;
export const sideOpen = (c) => c.ent('side').s.open >= 30;

/** Ride along on Air's head without pressing anything until Air has landed. */
export function* ride(c) {
  yield* until(c, () => c.player('air').grounded !== 1, 0, 1200, 'the take-off');
  yield* until(c, () => c.player('air').grounded === 1 && c.me.grounded === 1, 0, 600, 'the landing');
}

/** Air, at the near lip: jump (with or without a rider) and glide east onto the far bank, then walk to x. */
export function* ferryOver(c, x = 25) {
  yield* go(c, 12.6, { noHop: true });
  yield* until(c, () => c.me.grounded !== 1, IN_RIGHT | IN_JUMP, 60, 'air to take off');
  yield* until(c, () => c.tx >= x || c.me.grounded === 1, IN_RIGHT | IN_JUMP, 600, 'air over the pit');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 300, 'air to land on the far bank');
  yield* go(c, x, { noHop: true });
}

/** Air: up the breeze, east through the keyhole, down the shaft and onto the key. */
export function* intoTheKeyCell(c) {
  yield* go(c, 29, { noHop: true });
  yield* until(c, () => c.bottom <= 4 * TILE + 2, 0, 600, 'the breeze to lift air');
  yield* until(c, () => c.tx >= 33, IN_RIGHT, 200, 'air through the keyhole');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'air down the shaft');
  yield* go(c, 31, { noHop: true });
}

/** Air, from the corridor under the key cell: up the breeze and glide home to the near lip. */
export function* homeOverThePit(c) {
  yield* go(c, 29, { noHop: true });
  yield* until(c, () => c.bottom <= 4 * TILE + 2, 0, 600, 'the breeze to lift air');
  yield* until(c, () => c.tx <= 12.5 || c.me.grounded === 1, IN_LEFT | IN_JUMP, 900, 'air back over the pit');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'air to land on the near bank');
  yield* go(c, 12.6, { noHop: true });
}

/** Air: out of the key cell through the crawl door and down the chute (Water stands in her call). */
export function* outThroughTheCrawl(c) {
  yield* until(c, () => sideOpen(c), 0, 3000, 'the crawl door');
  yield* go(c, 33, { noHop: true });
  yield* until(c, () => c.bottom <= 6 * TILE - 2, IN_JUMP, 60, 'air up the shaft');
  yield* until(c, () => c.tx >= 34.4, IN_RIGHT | IN_JUMP, 60, 'air into the crawl');
  yield* until(c, () => c.tx >= 36.5, IN_RIGHT, 120, 'air through the crawl door');
  c.flag('air-past-door');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 13 * TILE, 0, 200, 'air down the chute');
}

/** Air: out through the trapdoor Earth opens from the near bank. */
export function* outThroughTheTrap(c) {
  yield* until(c, () => trapOpen(c), 0, 3000, 'the trapdoor');
  yield* go(c, 32, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 13 * TILE, 0, 200, 'air down through the trapdoor');
}

/** Water: up out of one of her pockets onto the one-way ledge over it. */
export function* climbOut(c) {
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'water back on the ledge');
}

/** Water: down the near-side steps into the pit and into her call, the pocket in its floor. */
export function* intoHerCall(c) {
  yield* go(c, 14, { noHop: true });
  yield* go(c, 16.5, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE, 0, 120, 'water in the pit');
  yield* go(c, 20, { noHop: true });
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 120, 'water in her call');
}

/** Water: out of her call, a hop for her gem, and back up the steps to the lip. */
export function* upFromThePit(c) {
  yield* climbOut(c);
  yield* go(c, 17.5, { noHop: true });
  yield* jump(c, 0, { hold: 12 });
  yield* go(c, 16, { noHop: true });
  yield* leap(c, 15);
  yield* leap(c, 14);
  yield* leap(c, 13);
  yield* go(c, 11, { noHop: true });
}

export const water = function* (c) {
  yield* until(c, () => wgateOpen(c), 0, 3000, 'water\'s gate');
  yield* intoHerCall(c);                                   // Air's crawl door opens
  c.flag('water-calls');
  yield* until(c, () => c.has('air-past-door'), 0, 1200, 'air through the crawl door');
  yield* upFromThePit(c);
  yield* until(c, () => c.has('air-home'), 0, 1200, 'air home');
  yield* climbOnto(c, 'air');
  c.flag('water-aboard');
  yield* ride(c);
  yield* go(c, 38, { noHop: true });
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 15 * TILE, 0, 120, 'water in her post');
  c.flag('water-on-post');
  yield* until(c, () => c.player('earth').x > 5 * TILE, 0, 4000, 'earth out of the cell');
  yield* climbOut(c);
  yield* go(c, 27, { noHop: true });
};

export const earth = function* (c) {
  yield* until(c, () => egateOpen(c), 0, 6000, 'earth\'s gate');
  yield* go(c, 7, { noHop: true });                        // the call plate: open the trapdoor
  c.flag('earth-calls');
  yield* until(c, () => c.has('air-out-2'), 0, 3000, 'air out through the trapdoor');
  yield* go(c, 8, { noHop: true });                        // a jump for the gem over the call plate
  yield* jump(c, 0);
  yield* go(c, 7, { noHop: true });
  yield* waitFlag(c, 'air-home-2');
  yield* climbOnto(c, 'air');
  c.flag('earth-aboard');
  yield* ride(c);
  yield* go(c, 24, { noHop: true });
  c.flag('earth-off');
};

export const air = function* (c) {
  yield* ferryOver(c, 25);                                 // alone, the first time
  yield* intoTheKeyCell(c);
  yield* outThroughTheCrawl(c);
  yield* homeOverThePit(c);
  c.flag('air-home');
  yield* waitFlag(c, 'water-aboard');
  yield* ferryOver(c, 25);
  yield* until(c, () => c.has('water-on-post'), 0, 1200, 'water to her post');
  yield* intoTheKeyCell(c);
  yield* outThroughTheTrap(c);
  c.flag('air-out-2');
  yield* homeOverThePit(c);
  yield* go(c, 8.2, { noHop: true, tol: 4 });             // the gem by the call plate
  yield* go(c, 12.6, { noHop: true });
  c.flag('air-home-2');
  yield* waitFlag(c, 'earth-aboard');
  yield* ferryOver(c, 25.4);
  yield* until(c, () => c.has('earth-off'), 0, 300, 'earth off');
  yield* go(c, 25, { noHop: true });
};

// --- shortcuts that must fail -------------------------------------------------------------------

// 1. Out through the crawl door the second time too, so Earth never has to call: Water is over the
//    pit in her post, nowhere near her call, and the door stays shut.
const crawlTwiceAir = function* (c) {
  yield* ferryOver(c, 25);
  yield* intoTheKeyCell(c);
  yield* outThroughTheCrawl(c);
  yield* homeOverThePit(c);
  c.flag('air-home');
  yield* waitFlag(c, 'water-aboard');
  yield* ferryOver(c, 25);
  yield* until(c, () => c.has('water-on-post'), 0, 1200, 'water to her post');
  yield* intoTheKeyCell(c);
  yield* until(c, () => c.player('earth').x > 5 * TILE, 0, 3000, 'earth out');
  yield* go(c, 33, { noHop: true });
  yield* until(c, () => c.bottom <= 6 * TILE - 2, IN_JUMP, 60, 'air up the shaft');
  yield* until(c, () => c.tx >= 34.4, IN_RIGHT | IN_JUMP, 60, 'air into the crawl');
  yield* until(c, () => c.tx >= 36.5 || c.me.dead, IN_RIGHT, 120, 'air through the crawl door');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 13 * TILE, 0, 200, 'air down the chute');
  yield* homeOverThePit(c);
  c.flag('air-home-2');
  yield* waitFlag(c, 'earth-aboard');
  yield* ferryOver(c, 25.4);
  yield* until(c, () => c.has('earth-off'), 0, 300, 'earth off');
  yield* go(c, 25, { noHop: true });
};
const crawlTwiceEarth = function* (c) {
  yield* until(c, () => egateOpen(c), 0, 6000, 'earth\'s gate');
  yield* go(c, 9, { noHop: true });                        // straight to the lip, no call
  yield* waitFlag(c, 'air-home-2');
  yield* climbOnto(c, 'air');
  c.flag('earth-aboard');
  yield* ride(c);
  yield* go(c, 24, { noHop: true });
  c.flag('earth-off');
};

// 2. Water stays on the near bank to call the ferry out both times: then nobody stands in her post,
//    and Earth's cell never opens.
const homebodyWater = function* (c) {
  yield* until(c, () => wgateOpen(c), 0, 3000, 'water\'s gate');
  yield* intoHerCall(c);
  yield* until(c, () => false, 0, 9000, 'the end');
};
const homebodyAir = function* (c) {
  yield* ferryOver(c, 25);
  yield* intoTheKeyCell(c);
  yield* outThroughTheCrawl(c);
  yield* homeOverThePit(c);
  yield* ferryOver(c, 25);                                 // alone again, back onto the key
  yield* intoTheKeyCell(c);
  yield* until(c, () => egateOpen(c), 0, 4000, 'earth\'s gate to open with nobody in the post');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'earth', 'air'],
    scripts: { water, earth, air },
    shortcuts: [
      { name: 'Air leaves through the crawl door the second time too, so Earth never calls', scripts: { water, earth: crawlTwiceEarth, air: crawlTwiceAir } },
      { name: 'Water stays behind and calls both times', scripts: { water: homebodyWater, earth, air: homebodyAir } },
    ],
  }],
  roles: {
    'water,earth,air': {
      water: 'Freed first; calls the ferry out by standing in her pool in the floor of the pit (it opens the crawl door), then rides over and stands in her post, the second key to Earth\'s cell.',
      earth: 'Freed last; his weight on the call plate opens the key cell\'s trapdoor so Air can come back for him.',
      air: 'The only ferry, and only one way. Shuts herself in the key cell twice, once for each passenger.',
    },
  },
};
