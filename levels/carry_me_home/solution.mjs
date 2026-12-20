// Carry Me Home: Fire + Water.
// Upstairs, Water wades her pond with Fire on her head so he can light the torch that opens her
// trapdoor; she drops first and puts the flames under Fire's lava tunnel out from below. Downstairs,
// Fire wades the lava with Water on his head to her shore, where her door stands on her freeze pad,
// and the pond she leaves frozen behind her is Fire's only way to his island.
import { go, jump, until, wait, waitFlag, TILE } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';

const at = (c, who, x) => Math.abs(c.player(who).x + 11 - (x * TILE + TILE / 2)) < 6;
const onHead = (c, rider, carrier) => {
  const r = c.player(rider), k = c.player(carrier);
  return r.y + 30 === k.y && Math.abs(r.x - k.x) < 20;
};

/** @type {import('../../kit.mjs').Script} */
export const water = function* (c) {
  // 1. Ferry Fire to his torch over the pond, and back.
  yield* go(c, 14);
  c.flag('waterReady');
  yield* until(c, () => onHead(c, 'fire', 'water'), 0, 600, 'Fire on her head');
  yield* go(c, 9);
  yield* until(c, () => c.ent('torch').s.on === 1, 0, 300, 'the torch');
  yield* go(c, 14);
  c.flag('backAtShore');
  yield* waitFlag(c, 'fireOff');
  // 2. Down through her trapdoor, across the lower pond, and the flames from below.
  yield* go(c, 3);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE, 0, 300, 'landing below');
  yield* go(c, 16);
  yield* jump(c, 0);                                 // her gem, under the bank's roof
  yield* go(c, 27);
  yield* waitFlag(c, 'fireAtFlames');
  yield* jump(c, 0);
  yield* until(c, () => c.ent('flames').s.gone === 1, 0, 60, 'the flames to go out');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* go(c, 17);
  c.flag('waterAside');
  // 3. Fire's island: she ferries him home to light the lamp that opens the lava gate, and back.
  yield* until(c, () => onHead(c, 'fire', 'water'), 0, 900, 'Fire on her head again');
  yield* go(c, 10);
  c.flag('atIsland');
  yield* until(c, () => c.ent('lamp').s.on === 1 && onHead(c, 'fire', 'water'), 0, 600, 'the lamp, and Fire back aboard');
  yield* go(c, 17);
  c.flag('backFromIsland');
  // 4. Onto Fire's head; he wades the lava to her shore.
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 18);
  yield* climbAboard(c, 'fire');
  c.flag('waterOn');
  yield* rideAlong(c, 'fire', () => at(c, 'fire', 36), 900);
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
export const fire = function* (c) {
  yield* waitFlag(c, 'waterReady');
  yield* go(c, 15);
  yield* climbAboard(c, 'water');
  yield* rideAlong(c, 'water', () => c.has('backAtShore'), 900);
  yield* go(c, 17);
  c.flag('fireOff');
  // His lava tunnel, to the flames he stands on.
  yield* go(c, 25);
  c.flag('fireAtFlames');
  yield* until(c, () => c.ent('flames').s.gone === 1, 0, 1200, 'the flames to go out');
  yield* waitFlag(c, 'waterAside');
  yield* go(c, 26.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE, 0, 300, 'landing below');
  yield* go(c, 18);
  yield* climbAboard(c, 'water');
  yield* rideAlong(c, 'water', () => c.has('atIsland'), 900);
  yield* go(c, 9);                                   // steps off onto his island: the lamp
  yield* until(c, () => c.ent('lamp').s.on === 1, 0, 120, 'the lamp');
  yield* climbAboard(c, 'water');
  yield* rideAlong(c, 'water', () => c.has('backFromIsland'), 900);
  yield* go(c, 19.5);
  c.flag('fireReady');
  yield* waitFlag(c, 'waterOn');
  yield* go(c, 36);
  yield* until(c, () => c.player('water').inDoor === 1, 0, 300, 'Water home');
  yield* until(c, () => c.ent('pondB').s.on === 1, 0, 300, 'the pond to freeze');
  yield* go(c, 33);
  yield* jump(c, 0);                                 // his gem, in the notch over the lava
  yield* go(c, 10);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Rides Water to his torch, then carries her through the lava to her shore and walks home over the ice she leaves.',
      water: 'Carries Fire to his torch, goes down first to put out the flames under him, and freezes his pond from her door.',
    },
  },
};
