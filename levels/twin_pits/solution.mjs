// Twin Pits: one rope, two bridges. Scripts yield each player's input bits once a tick.
// The rope: far bridge B (tiles 22-27) is the first platform, near bridge A (tiles 8-13) the second.
// On a rope Fire and Water weigh 1, Earth 2, the crate 1, the stone 3; bridge A carries half a
// body of its own, so with nobody aboard A is down and B is up.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, waitFlag } from '../../kit.mjs';

const A_UP = 11 * TILE; // left bank, island, and bridge A when it is up
const A_DOWN = 17 * TILE;
const B_UP = 10 * TILE; // shelf, far bank, and bridge B when it is up
const B_DOWN = 16 * TILE;
const nearIsUp = (c) => Math.abs(c.ent('rope').s.y - A_UP) < 2; // the second platform: bridge A
const level = (c, y) => c.me.grounded === 1 && Math.abs(c.bottom - y) < 2;

/** Over the stone lying on the island (it sits on tile 16). */
function* hopTheStone(c) {
  yield* go(c, 14.6);
  yield* jump(c, 1, { steerUntil: 18 });
}

/** Up onto the island's shelf (tiles 20-21), one tile higher than the rest of the island. */
function* ontoTheShelf(c) {
  yield* go(c, 18.5);
  yield* jump(c, 1, { steerUntil: 20.5 });
}

/** Fire's way to the island: up the tower at the far left and along the lava gallery. */
function* fireToTheShelf(c, gem = true) {
  yield* go(c, 4.3);
  yield* leap(c, 3.5);
  yield* leap(c, 2.5);
  yield* jump(c, 1, { steerUntil: 6 });
  if (gem) yield* go(c, 13);
  yield* go(c, 20); // falls through the hall roof onto the shelf
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on the shelf');
}

const fire = function* (c) {
  // Bridge A is down: nobody can leave the left bank on foot. Fire takes the lava gallery.
  yield* fireToTheShelf(c);
  // 1. Onto bridge B: 1 against A's 0.5, so B sinks with Fire and A comes up for the others.
  yield* go(c, 25.5);
  yield* until(c, () => level(c, B_DOWN), 0, 400, 'bridge B to take Fire down');
  c.flag('fireDown');
  // 3. Water rides A down (1.5 against 1) and B brings Fire back up.
  yield* until(c, () => level(c, B_UP), 0, 1500, 'Water to bring bridge B up');
  // 4. Fetch the crate from the far end of the bank, push it onto B and walk on behind it:
  //    Fire and the crate (2) outweigh Water (1.5).
  yield* go(c, 35.5);
  yield* jump(c, 1, { steerUntil: 38 });
  yield* go(c, 38.2);
  yield* until(c, () => c.tx <= 25.6, IN_LEFT, 1200, 'the crate to be on bridge B');
  yield* until(c, () => level(c, B_DOWN), 0, 400, 'bridge B to take Fire and the crate down');
  // 7. The stone on A (3.5) brings everyone on B (3) back up.
  yield* until(c, () => level(c, B_UP), 0, 3000, 'the stone to bring bridge B up');
  yield* go(c, 34);
};

const water = function* (c) {
  yield* waitFlag(c, 'fireDown');
  yield* until(c, () => nearIsUp(c), 0, 600, 'bridge A to come up');
  // 2. Onto bridge A on purpose: it sinks under her and brings Fire up on B.
  yield* go(c, 10.5);
  yield* until(c, () => level(c, A_DOWN), 0, 400, 'bridge A to take Water down');
  // 5. Fire's crate on B brings her back up.
  yield* until(c, () => level(c, A_UP), 0, 3000, 'the crate to bring bridge A up');
  yield* hopTheStone(c);
  yield* ontoTheShelf(c);
  // 6. Down into pit B beside Fire and the crate: now B weighs 3 and A holds Earth.
  yield* go(c, 22.6);
  yield* until(c, () => level(c, B_DOWN), 0, 400, 'landing in pit B');
  yield* go(c, 23);
  c.flag('waterDown');
  yield* until(c, () => level(c, B_UP), 0, 3000, 'the stone to bring bridge B up');
  yield* until(c, () => c.player('fire').x > 33 * TILE, 0, 600, 'Fire to go ahead');
  // the crate is between her and the bank, under the roof: push it off the bridge, then hop it
  yield* until(c, () => c.tx >= 27.6, IN_RIGHT, 400, 'the crate to be off bridge B');
  yield* jump(c, 1, { steerUntil: 30.5 });
  yield* go(c, 32);
};

const earth = function* (c) {
  yield* waitFlag(c, 'waterDown');
  yield* until(c, () => nearIsUp(c), 0, 600, 'bridge A to be up');
  // 7. Over bridge A: 2.5 against 3, it holds.
  yield* go(c, 14.6);
  yield* jump(c, 1, { steerUntil: 18 }); // over the stone
  yield* go(c, 18); // gem
  yield* go(c, 17.3);
  // 8. Push the stone onto A from the island side and stay on the island.
  yield* until(c, () => c.ent('stone').s.x + 30 <= 14 * TILE - 1, IN_LEFT, 900, 'the stone to be on bridge A');
  yield* go(c, 16.5);
  yield* until(c, () => c.player('water').x > 31 * TILE && c.player('fire').x > 33 * TILE, 0, 3000, 'the others to be on the far bank');
  yield* ontoTheShelf(c);
  // 9. Over bridge B: 2 against the stone's 3.5, it holds.
  yield* go(c, 27.3);
  yield* jump(c, 1, { steerUntil: 30 }); // over the crate Water left on the bank
  yield* go(c, 30);
};

// ---- Shortcuts that must fail ----------------------------------------------------------------

/** Run right at full speed, press jump once on reaching tile `at`, and keep running. */
function* dash(c, at, ticks = 150) {
  let jumped = 0;
  for (let t = 0; t < ticks; t++) {
    if (!jumped && c.tx >= at) jumped = 14;
    yield IN_RIGHT | (jumped > 1 ? IN_JUMP : 0);
    if (jumped > 1) jumped--;
  }
}

const fireSprintsB = function* (c) {
  yield* fireToTheShelf(c, false);
  yield* dash(c, 26.2);
  yield* until(c, () => level(c, B_UP) && c.tx > 28.5, IN_RIGHT, 60, 'Fire to reach the far bank (bridge B sank under her)');
  yield* go(c, 34);
};

const fireBouncesB = function* (c) {
  yield* fireToTheShelf(c, false);
  yield* go(c, 20.6);
  yield* dash(c, 20.9); // jump off the shelf's edge into the roofed bridge
  yield* until(c, () => level(c, B_UP) && c.tx > 28.5, IN_RIGHT, 60, 'Fire to reach the far bank (bridge B sank under her)');
  yield* go(c, 34);
};

const fireSinksB = function* (c) {
  yield* fireToTheShelf(c, false);
  yield* go(c, 25.5);
  yield* until(c, () => level(c, B_DOWN), 0, 400, 'bridge B to take Fire down');
  c.flag('fireDown');
};

const earthSprintsA = function* (c) {
  yield* waitFlag(c, 'fireDown');
  yield* until(c, () => nearIsUp(c), 0, 600, 'bridge A to come up');
  yield* go(c, 6.5);
  yield* dash(c, 13.2);
  yield* until(c, () => level(c, A_UP) && c.tx > 14.3, IN_RIGHT, 60, 'Earth to reach the island (bridge A sank under him)');
};

const waterSprintsA = function* (c) {
  yield* waitFlag(c, 'fireDown');
  yield* until(c, () => nearIsUp(c), 0, 600, 'bridge A to come up');
  yield* go(c, 6.5);
  yield* dash(c, 13.2);
  yield* until(c, () => level(c, A_UP) && c.tx > 14.3, IN_RIGHT, 60, 'Water to reach the island (bridge A sank under her)');
};

const earthRidesA = function* (c) {
  yield* waitFlag(c, 'fireDown');
  yield* until(c, () => nearIsUp(c), 0, 600, 'bridge A to come up');
  yield* go(c, 10.5); // 2.5 against Fire's 1: A sinks with Earth and B brings Fire up
  yield* until(c, () => level(c, A_DOWN), 0, 400, 'bridge A to take Earth down');
  c.flag('earthDown');
  yield* until(c, () => level(c, A_UP), 0, 2000, 'the crate to bring bridge A up (it cannot: 2 against 2.5)');
};

const fireAfterEarthRides = function* (c) {
  yield* fireSinksB(c);
  yield* waitFlag(c, 'earthDown');
  yield* until(c, () => level(c, B_UP), 0, 1500, 'Earth to bring bridge B up');
  yield* go(c, 35.5);
  yield* jump(c, 1, { steerUntil: 38 });
  yield* go(c, 38.2);
  yield* until(c, () => c.tx <= 25.6, IN_LEFT, 1200, 'the crate to be on bridge B');
  yield* until(c, () => level(c, B_DOWN), 0, 400, 'bridge B to take Fire and the crate down (2 against Earth\'s 2.5)');
};

const earthStandsInForTheStone = function* (c) {
  yield* waitFlag(c, 'waterDown');
  yield* until(c, () => nearIsUp(c), 0, 600, 'bridge A to be up');
  yield* go(c, 14.5);
  yield* go(c, 10.5); // back out onto bridge A, as the weight instead of the stone
  yield* until(c, () => level(c, A_DOWN), 0, 600, 'bridge A to sink under Earth (2.5 against 3: it holds)');
};

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Fire runs over bridge B and climbs out at the far end before it sinks', scripts: { fire: fireSprintsB }, maxTicks: 1500 },
        { name: 'Fire jumps off the shelf and bounces off bridge B to the far bank', scripts: { fire: fireBouncesB }, maxTicks: 1500 },
        { name: 'Earth runs over bridge A and climbs out onto the island before it sinks', scripts: { fire: fireSinksB, earth: earthSprintsA }, maxTicks: 2000 },
        { name: 'Water runs over bridge A and climbs out onto the island before it sinks', scripts: { fire: fireSinksB, water: waterSprintsA }, maxTicks: 2000 },
        { name: 'Earth rides bridge A down in Water\'s place', scripts: { fire: fireAfterEarthRides, earth: earthRidesA }, maxTicks: 3500 },
        { name: 'Earth stands on bridge A instead of pushing the stone', scripts: { fire, water, earth: earthStandsInForTheStone }, maxTicks: 4500 },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Wades the lava gallery to the island, sinks bridge B to raise bridge A, then loads the crate onto B to fetch Water back up.',
      water: 'Rides bridge A down on purpose to bring Fire up, then goes down into pit B so that bridge A will hold Earth.',
      earth: 'Crosses last and pushes the stone onto bridge A, which brings the others up and holds bridge B for the last crossing.',
    },
  },
};
