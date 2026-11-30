// Escapement: Fire works the west belt, Water the gate and the east belt.
import { IN_INTERACT, IN_LEFT, IN_RIGHT, TILE, go, interact, until, wait, waitFlag } from '../../kit.mjs';

const STONES = ['stone_a', 'stone_b', 'stone_c'];
const xs = (c) => STONES.map((id) => c.ent(id).s.x);
const westOf = (c, col) => xs(c).filter((x) => x < col * TILE).length;
const eastOf = (c, col) => xs(c).filter((x) => x >= col * TILE).length;

/** Stand still until no stone has moved for `quiet` ticks. */
function* settle(c, quiet = 30, max = 2400) {
  let last = xs(c).join(',');
  let still = 0;
  for (let t = 0; t < max; t++) {
    const now = xs(c).join(',');
    still = now === last ? still + 1 : 0;
    last = now;
    if (still >= quiet) return;
    yield 0;
  }
  throw new Error(`${c.me.element}: the stones never settled`);
}

/** Pull the lever under you and wait until it reads `on`. */
function* throwLever(c, id, on) {
  if (c.ent(id).s.on === on) return;
  yield* interact(c);
  yield* until(c, () => c.ent(id).s.on === on, 0, 30, `${id} to read ${on}`);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 31);                                   // through the water (the gem) to the east lever
  yield* throwLever(c, 'east_lever', 1);              // east belt runs west: all three leave the east bay
  yield* until(c, () => westOf(c, 6) === 3, 0, 2400, 'all three stones in the west bay');
  yield* throwLever(c, 'east_lever', 0);              // and back east, or nothing ever stays east
  yield* go(c, 21);
  yield* throwLever(c, 'gate_lever', 1);              // shut the gate one stone past the seam
  c.flag('gate_shut');
  yield* waitFlag(c, 'cut_one');                      // Fire pressed the train and pulled it back
  yield* throwLever(c, 'gate_lever', 0);              // the one stone in the pocket rolls east
  yield* until(c, () => c.ent('east_bay').s.on === 1, 0, 1200, 'the stone to reach the east bay');
  yield* settle(c);
  yield* throwLever(c, 'gate_lever', 1);
  c.flag('gate_shut_again');
  yield* until(c, () => c.ent('water_home').s.open >= 90, 0, 2400, 'Water\'s door');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 9);                                    // through the lava (the gem) to the west lever
  yield* waitFlag(c, 'gate_shut');
  yield* until(c, () => westOf(c, 6) === 3, 0, 600, 'the stones home in the west bay');
  yield* throwLever(c, 'west_lever', 1);              // the train runs east and stops on the gate
  yield* until(c, () => c.ent('pocket').s.on === 1, 0, 1200, 'a stone in the pocket');
  yield* settle(c);
  yield* throwLever(c, 'west_lever', 0);              // the west belt turns: the train is cut at the seam
  yield* until(c, () => westOf(c, 6) === 2, 0, 1200, 'two stones back west');
  c.flag('cut_one');
  yield* waitFlag(c, 'gate_shut_again');
  yield* throwLever(c, 'west_lever', 1);              // again: one into the pocket...
  yield* until(c, () => c.ent('pocket').s.on === 1, 0, 1200, 'a stone in the pocket');
  yield* settle(c);
  yield* throwLever(c, 'west_lever', 0);              // ...and one back home
  yield* until(c, () => c.ent('fire_home').s.open >= 90, 0, 1200, 'Fire\'s door');
  yield* go(c, 2);
};

// ---- cheats that must not work ------------------------------------------------
// 1. Water jumps the lava to reach the west lever itself: the roof over the lava is one tile up.
const waterJumpsTheLava = function* (c) {
  yield* go(c, 16);
  for (let t = 0; t < 300; t++) yield IN_LEFT | (c.me.grounded ? 16 : 0);
  yield* go(c, 9);
};
const fireWaits = function* (c) { yield* wait(c, 3000); };

// 2. Fire tries to cut the train alone: shut the gate, run the train, pull it back, and go back
//    to open the gate. The full pocket keeps the airlock shut, so Fire is held at the west lever.
const fireCutsAlone = function* (c) {
  yield* until(c, () => westOf(c, 6) === 3, 0, 2400, 'all three stones in the west bay');
  yield* go(c, 21);
  yield* throwLever(c, 'gate_lever', 1);
  yield* go(c, 9);
  yield* throwLever(c, 'west_lever', 1);
  yield* until(c, () => c.ent('pocket').s.on === 1, 0, 1200, 'a stone in the pocket');
  yield* settle(c);
  yield* throwLever(c, 'west_lever', 0);
  yield* settle(c);
  yield* go(c, 21);                                   // the airlock is shut while the pocket is full
  yield* throwLever(c, 'gate_lever', 0);
  yield* go(c, 9);
  yield* throwLever(c, 'west_lever', 1);
  yield* until(c, () => c.ent('pocket').s.on === 1, 0, 1200, 'a stone in the pocket');
  yield* settle(c);
  yield* throwLever(c, 'west_lever', 0);
  yield* go(c, 2);
};
// Water sends the stones west and then does nothing more.
const waterSendsWestOnly = function* (c) {
  yield* go(c, 31);
  yield* throwLever(c, 'east_lever', 1);
  yield* until(c, () => westOf(c, 6) === 3, 0, 2400, 'all three stones in the west bay');
  yield* throwLever(c, 'east_lever', 0);
  yield* go(c, 24);
  yield* wait(c, 3000);
};

// 3. Shut the gate on the moving train, hoping it closes between two stones: it rests on the
//    stone under it and the whole train runs through.
const waterShutsOnTheTrain = function* (c) {
  yield* go(c, 31);
  yield* throwLever(c, 'east_lever', 1);
  yield* until(c, () => westOf(c, 6) === 3, 0, 2400, 'all three stones in the west bay');
  yield* throwLever(c, 'east_lever', 0);
  yield* go(c, 21);
  c.flag('ready');
  // shut the gate while the middle of the train is under it
  yield* until(c, () => xs(c).some((x) => Math.abs(x - 21 * TILE) < 6), 0, 1200, 'a stone under the gate');
  yield* throwLever(c, 'gate_lever', 1);
  yield* settle(c);
  yield* wait(c, 1200);
};
const fireRunsTheTrain = function* (c) {
  yield* go(c, 9);
  yield* waitFlag(c, 'ready');
  yield* throwLever(c, 'west_lever', 1);
  yield* settle(c, 60);
  yield* throwLever(c, 'west_lever', 0);
  yield* settle(c, 60);
  yield* go(c, 2);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Water jumps the lava to the west lever', scripts: { fire: fireWaits, water: waterJumpsTheLava }, maxTicks: 3000 },
        { name: 'Fire cuts the train alone', scripts: { fire: fireCutsAlone, water: waterSendsWestOnly } },
        { name: 'the gate shuts on the moving train', scripts: { fire: fireRunsTheTrain, water: waterShutsOnTheTrain } },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Works the west belt from behind the lava: runs the train onto the shut gate and turns it back.',
      water: 'Works the east belt and the gate: sends all three stones west, then opens and shuts the gate around each cut.',
    },
  },
};
