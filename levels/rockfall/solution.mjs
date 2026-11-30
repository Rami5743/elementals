// Rockfall: one stone, two rides. The stone (3) lifts Fire + Water together (2) or Earth alone (2),
// never all three, so it is spent twice: the light pair first, then Earth, who has to load it on
// the hoist and beat it to the far pan.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, interact, jump, leap, until, wait } from '../../kit.mjs';

const SUMMIT = 10 * TILE;          // feet on the summit floor / raised far pan
const onSummit = (p) => p.y + 30 <= SUMMIT + 1 && p.x >= 14 * TILE;
const stone = (c) => c.ent('stone').s;
const scale = (c) => c.ent('scale').s; // d > 0: near (left) pan down

/** Push the stone left onto the hoist platform in the bay, then step back out past the bay door. */
function* loadHoist(c) {
  yield* until(c, () => c.ent('bay_door').s.open >= 90, 0, 1200, 'the bay door to reopen');
  yield* until(c, () => stone(c).x <= TILE + 2, IN_LEFT, 900, 'the stone onto the hoist');
  yield* until(c, () => c.me.x >= 4 * TILE + 2, IN_RIGHT, 120, 'earth to step back out of the bay');
}

/** Jump straight up through a one-way grating and land on it (its surface is tile row `row`). */
function* climbTo(c, row) {
  for (let t = 0; t < 16; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= row * TILE + 1, 0, 120, `earth up onto row ${row}`);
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
  // Ride 1: the stone starts on the hoist. Once the pair waits on the far pan, call the hoist and
  // get out from under the pans (across the sunk far pan to the foot of the gate).
  yield* until(c, () => c.has('fireOn') && c.has('waterOn'), 0, 2000, 'the pair on the far pan');
  yield* go(c, 4.5);
  yield* interact(c);                       // the hoist's call button
  yield* go(c, 14);
  // The stone falls on the near pan, the pair rises; wait for them to step off at the top.
  yield* until(c, () => scale(c).d >= 120 && onSummit(c.player('fire')) && onSummit(c.player('water')), 0, 3000, 'ride 1');
  // Haul: walk back onto the sunk near pan, east of the stone, and push it home into the bay.
  yield* go(c, 7.6);
  yield* loadHoist(c);
  // Race: once the summit holds the gate open, call the hoist and run for the far pan.
  yield* until(c, () => c.ent('gate').s.open >= 90, 0, 3000, 'the summit to open the gate');
  yield* go(c, 4.5);
  yield* interact(c);
  yield* go(c, 21.5);
  yield* climbTo(c, 16);                    // up through the low grating (earth's gem)
  yield* climbTo(c, 14);                    // up through the approach floor
  yield* go(c, 11);                         // the far pan
  yield* until(c, () => c.bottom <= SUMMIT + 1, 0, 2000, 'the scale to lift earth');
  yield* until(c, () => c.player('water').inDoor === 1 && c.player('fire').inDoor === 1, 0, 1200, 'the pair home');
  yield* go(c, 28);
};

// ---- Shortcuts that must fail -------------------------------------------------------------

/** Everybody on the far pan for the first fall: 1 + 1 + 2 outweighs the stone's 3, nobody rises. */
const fireAllAboard = function* (c) {
  yield* go(c, 10);
  c.flag('fireOn');
  yield* until(c, () => c.bottom <= SUMMIT + 1, 0, 2500, 'the scale to lift fire with everyone aboard');
  yield* go(c, 29);
};
const waterAllAboard = function* (c) {
  yield* go(c, 12);
  c.flag('waterOn');
  yield* until(c, () => c.bottom <= SUMMIT + 1, 0, 2500, 'the scale to lift water with everyone aboard');
  yield* go(c, 30);
};
const earthAllAboard = function* (c) {
  yield* until(c, () => c.has('fireOn') && c.has('waterOn') && scale(c).d <= -120, 0, 2000, 'the pair on the far pan');
  yield* go(c, 4.5);
  yield* interact(c);
  yield* go(c, 11);                         // onto the sunk far pan, beside the pair, before the stone lands
  yield* until(c, () => c.bottom <= SUMMIT + 1, 0, 2500, 'the scale to lift all three');
  yield* go(c, 28);
};

/** Fire stands on Water's head under the summit hatch and jumps up through it. */
const waterLadder = function* (c) {
  yield* go(c, 26);
  c.flag('ladder');
  yield* wait(c, 900);
};
const fireOffTheHead = function* (c) {
  yield* until(c, () => c.has('ladder'), 0, 900, 'water under the hatch');
  yield* go(c, 24.5);
  yield* leap(c, 26);                       // onto Water's head
  for (let k = 0; k < 4; k++) {
    for (let t = 0; t < 20; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'fire to land');
    if (c.bottom <= SUMMIT + 1) break;
  }
  yield* until(c, () => c.bottom <= SUMMIT + 1, 0, 60, 'fire up through the hatch from a head');
  yield* go(c, 29);
};
const earthWaits = function* (c) {
  yield* wait(c, 600);
};

/** After the first ride the pair goes straight home, so the gate stays shut and Earth cannot reach the far pan. */
const fireStraightHome = function* (c) {
  yield* go(c, 10);
  c.flag('fireOn');
  yield* until(c, () => c.bottom <= SUMMIT + 1, 0, 3000, 'the scale to lift fire');
  yield* go(c, 37);
  yield* go(c, 29);
};
const waterStraightHome = function* (c) {
  yield* go(c, 19);
  yield* go(c, 12);
  c.flag('waterOn');
  yield* until(c, () => c.bottom <= SUMMIT + 1, 0, 3000, 'the scale to lift water');
  yield* go(c, 30);
};
const earthWithoutTheGate = function* (c) {
  yield* until(c, () => c.has('fireOn') && c.has('waterOn'), 0, 2000, 'the pair on the far pan');
  yield* go(c, 4.5);
  yield* interact(c);
  yield* go(c, 14);
  yield* until(c, () => scale(c).d >= 120 && onSummit(c.player('fire')) && onSummit(c.player('water')), 0, 3000, 'ride 1');
  yield* go(c, 7.6);
  yield* loadHoist(c);
  yield* go(c, 4.5);
  yield* interact(c);
  yield* go(c, 21.5);                       // the gate is shut: nobody holds the summit plates
  yield* climbTo(c, 16);
  yield* climbTo(c, 14);
  yield* go(c, 11);
  yield* until(c, () => c.bottom <= SUMMIT + 1, 0, 2000, 'the scale to lift earth');
  yield* go(c, 28);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'All three ride the first fall', scripts: { fire: fireAllAboard, water: waterAllAboard, earth: earthAllAboard } },
        { name: 'Fire jumps through the summit hatch from Water\'s head', scripts: { fire: fireOffTheHead, water: waterLadder, earth: earthWaits } },
        { name: 'The pair goes home and Earth runs for the far pan anyway', scripts: { fire: fireStraightHome, water: waterStraightHome, earth: earthWithoutTheGate } },
      ],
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
