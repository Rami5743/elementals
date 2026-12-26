// Mud Barge: Earth wades the mud and pushes the stone, Fire rides it.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, drop, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const T = (x) => x * TILE;
const barge = (c) => c.ent('barge').s;
const open = (c, id) => c.ent(id).s.open >= 60;
const onBarge = (c) => c.me.grounded === 1 && Math.abs(c.bottom - barge(c).y) < 2;

/** Fire: rides the stone, climbs from it, lights Earth's torch. */
const fire = function* (c) {
  yield* go(c, 3.5);
  yield* jump(c, 1, { steerUntil: 5 });                // up onto the quay
  yield* go(c, 7.5);                                   // on the quay, over the stone
  yield* waitFlag(c, 'earth-in-canal');
  yield* until(c, () => onBarge(c), IN_DOWN, 120, 'drop onto the stone');
  c.flag('aboard');
  yield* waitFlag(c, 'at-mouth');
  yield* until(c, () => open(c, 'gate'), 0, 3000, 'the gate');
  yield* jump(c, 1, { steerUntil: 14.6 });             // from the stone up onto the walkway
  c.flag('up');
  yield* go(c, 19.5);
  yield* jump(c, 1, { steerUntil: 22.3 });             // step up onto the gallery's drop
  yield* go(c, 22.5);
  yield* waitFlag(c, 'under-drop');
  yield* until(c, () => onBarge(c), IN_DOWN, 180, 'drop onto the stone again');
  c.flag('aboard-2');
  yield* waitFlag(c, 'ferried');
  yield* jump(c, 1, { steerUntil: 31.5 });             // off onto the east bank
  c.flag('ashore');
  yield* go(c, 32.5);
  yield* until(c, () => c.ent('torch').s.on === 1, IN_JUMP, 60, 'light the torch');
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'land');
  yield* go(c, 32.4);
  yield* until(c, () => c.me.inDoor === 1, 0, 60, 'stand in the door');
};

/** Earth: the bargee. */
const earth = function* (c) {
  yield* until(c, () => c.bottom >= T(18) && c.me.grounded === 1, IN_RIGHT, 200, 'walk down into the canal');
  yield* go(c, 5.5);
  c.flag('earth-in-canal');
  yield* waitFlag(c, 'aboard');
  yield* until(c, () => barge(c).x >= T(12), IN_RIGHT, 900, 'push the stone to the tunnel mouth');
  c.flag('at-mouth');
  // back up to the dais
  yield* go(c, 4.3);
  yield* jump(c, -1, { steerUntil: 3 });               // from the slope up onto the bank
  yield* go(c, 1.5);
  yield* waitFlag(c, 'up');
  // back to the stone
  yield* until(c, () => c.bottom >= T(18) && c.me.grounded === 1, IN_RIGHT, 200, 'walk down into the canal again');
  yield* go(c, 11);
  yield* until(c, () => barge(c).x >= T(22), IN_RIGHT, 1200, 'push the stone under the drop');
  c.flag('under-drop');
  yield* waitFlag(c, 'aboard-2');
  yield* until(c, () => barge(c).x >= T(29), IN_RIGHT, 900, 'ferry Fire east');
  c.flag('ferried');
  yield* waitFlag(c, 'ashore');
  yield* wait(c, 30);
  yield* jump(c, 1, { steerUntil: 30.3 });             // hop over the stone
  yield* until(c, () => c.ent('berth').s.on === 1, IN_LEFT, 1200, 'park the stone on the berth from the east');
  yield* go(c, 29.5);
  yield* jump(c, 1, { steerUntil: 31.5 });             // up onto the east bank
  yield* go(c, 33.6);                                  // over Fire, who stands in his door
  yield* until(c, () => c.ent('home').s.open >= 150, 0, 600, 'the home door');
  yield* jump(c, 1, { steerUntil: 36.5 });             // over the sludge under the door
  yield* until(c, () => c.me.inDoor === 1, IN_RIGHT, 300, 'walk into the door');
};

// Shortcut: Fire stays on the stone and Earth pushes him straight through the tunnel.
const fireRidesThrough = function* (c) {
  yield* go(c, 3.5);
  yield* jump(c, 1, { steerUntil: 5 });
  yield* go(c, 7.5);
  yield* waitFlag(c, 'earth-in-canal');
  yield* until(c, () => onBarge(c), IN_DOWN, 120, 'drop onto the stone');
  c.flag('aboard');
  yield* wait(c, 3000);
};
const earthPushesThrough = function* (c) {
  yield* until(c, () => c.bottom >= T(18) && c.me.grounded === 1, IN_RIGHT, 200, 'walk down into the canal');
  yield* go(c, 5.5);
  c.flag('earth-in-canal');
  yield* waitFlag(c, 'aboard');
  yield* until(c, () => barge(c).x >= T(29), IN_RIGHT, 1500, 'push Fire through the tunnel');
  yield* wait(c, 600);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'earth'],
    scripts: { fire, earth },
    shortcuts: [
      { name: 'Earth pushes Fire through the tunnel on the stone', scripts: { fire: fireRidesThrough, earth: earthPushesThrough }, maxTicks: 2500 },
    ],
  }],
  roles: {
    'fire,earth': {
      fire: 'Rides the stone, climbs off it onto the walkway, lights the torch to Earth\'s home.',
      earth: 'Wades the mud and pushes the stone: holds the gate, ferries Fire, parks the stone on its berth from the east.',
    },
  },
};
