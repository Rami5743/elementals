// Rockfall: one stone, two rides. The stone (3) lifts Fire + Water together (2) or Earth alone (2),
// never all three, so it is spent twice: the light pair first, then Earth, who has to load it on
// the hoist and beat it to the far pan.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, interact, jump, leap, until, wait } from '../../kit.mjs';

const SUMMIT = 10 * TILE;          // feet on the summit floor / raised far pan
const onSummit = (p) => p.y + 30 <= SUMMIT + 1 && p.x >= 14 * TILE;
const stone = (c) => c.ent('stone').s;
const scale = (c) => c.ent('scale').s; // d > 0: near (left) pan down

/** Push the stone left into the hoist shaft, then step back into the wall gap. */
function* loadHoist(c) {
  yield* until(c, () => stone(c).x <= TILE + 2, IN_LEFT, 900, 'the stone into the hoist shaft');
  yield* until(c, () => c.me.x >= 3 * TILE + 3, IN_RIGHT, 120, 'earth to step off the hoist');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 10);                         // the far pan
  c.flag('fireOn');
  yield* until(c, () => c.bottom <= SUMMIT + 1, 0, 3000, 'the scale to lift fire');
  yield* until(c, () => onSummit(c.player('water')), 0, 300, 'water onto the summit');
  yield* go(c, 37);                         // the lava nook: fire's gem
  yield* go(c, 21);                         // plate a
  c.flag('fireOnPlate');
  yield* until(c, () => c.player('earth').y + 30 <= 14 * TILE - 40, 0, 6000, 'earth to be riding up');
  yield* go(c, 29);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 19);                         // the pool in the approach: water's gem
  yield* go(c, 12);                         // the far pan
  c.flag('waterOn');
  yield* until(c, () => c.bottom <= SUMMIT + 1, 0, 3000, 'the scale to lift water');
  yield* go(c, 24);                         // plate b
  c.flag('waterOnPlate');
  yield* until(c, () => c.player('earth').y + 30 <= 14 * TILE - 40, 0, 6000, 'earth to be riding up');
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Ride 1: the pair waits on the far pan; Earth loads the stone.
  yield* until(c, () => c.has('fireOn') && c.has('waterOn'), 0, 2000, 'the pair on the far pan');
  yield* loadHoist(c);
  yield* interact(c);                       // the hoist's call button
  // Wait for the stone to come down on the near pan and the pair to step off at the top.
  yield* until(c, () => scale(c).d >= 120 && onSummit(c.player('fire')) && onSummit(c.player('water')), 0, 3000, 'ride 1');
  // Haul: step onto the sunk near pan, hop over the stone, push it back into the shaft.
  yield* go(c, 4.6);
  yield* leap(c, 8);
  yield* loadHoist(c);
  // Race: once the summit holds the gate open and the hoist has taken the stone up, run for the far pan.
  yield* until(c, () => c.ent('gate').s.open >= 90, 0, 3000, 'the summit to open the gate');
  yield* interact(c);
  yield* go(c, 20.5);
  yield* leap(c, 22.6);                     // onto the step (earth's gem)
  yield* leap(c, 19.5);                     // up onto the approach
  yield* go(c, 11);                         // the far pan
  yield* until(c, () => c.bottom <= SUMMIT + 1, 0, 2000, 'the scale to lift earth');
  yield* until(c, () => c.player('water').inDoor === 1 && c.player('fire').inDoor === 1, 0, 1200, 'the pair home');
  yield* go(c, 28);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Rides up with Water on the first fall, then holds one of the two plates that open the tunnel for Earth.',
      water: 'Rides up with Fire on the first fall, then holds the other plate.',
      earth: 'The only one who can load the stone: loads it twice, and the second time beats it to the far pan.',
    },
  },
};
