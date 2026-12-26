// Mud Barge: Earth wades the mud and pushes the stone, Fire rides it.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const T = (x) => x * TILE;
export const barge = (c) => c.ent('barge').s;
const open = (c, id) => c.ent(id).s.open >= 60;
export const onBarge = (c) => c.me.grounded === 1 && Math.abs(c.bottom - barge(c).y) < 2;

// ---------- Fire's phases ----------
export function* fireBoards(c) {
  yield* go(c, 3.5);
  yield* jump(c, 1, { steerUntil: 5 });                // up onto the quay
  yield* go(c, 7.5);                                   // on the quay, over the stone
  yield* waitFlag(c, 'earth-in-canal');
  yield* until(c, () => onBarge(c), IN_DOWN, 120, 'drop onto the stone');
  c.flag('aboard');
}
export function* fireClimbsToTheWalkway(c) {
  yield* waitFlag(c, 'at-mouth');
  yield* until(c, () => open(c, 'gate'), 0, 3000, 'the gate');
  yield* jump(c, 1, { steerUntil: 14.6 });             // from the stone up onto the walkway
  c.flag('up');
}
export function* fireIsFerriedEast(c) {
  yield* go(c, 17.5);
  yield* jump(c, 0);                                   // the gem over the walkway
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
  c.flag('lit');
}
export function* fireGoesHome(c) {
  yield* go(c, 32.4);
  yield* until(c, () => c.me.inDoor === 1, 0, 60, 'stand in the door');
}

/** Fire: rides the stone, climbs from it, lights the torch to Earth's home. */
const fire = function* (c) {
  yield* fireBoards(c);
  yield* fireClimbsToTheWalkway(c);
  yield* fireIsFerriedEast(c);
  yield* fireGoesHome(c);
};

// ---------- Earth's phases ----------
export function* earthIntoTheCanal(c) {
  yield* until(c, () => c.bottom >= T(18) && c.me.grounded === 1, IN_RIGHT, 200, 'walk down into the canal');
}
export function* earthFerriesToTheMouth(c) {
  yield* earthIntoTheCanal(c);
  yield* go(c, 5.5);
  c.flag('earth-in-canal');
  yield* waitFlag(c, 'aboard');
  yield* until(c, () => barge(c).x >= T(12), IN_RIGHT, 900, 'push the stone to the tunnel mouth');
  c.flag('at-mouth');
}
export function* earthHoldsTheDais(c) {
  yield* go(c, 4.3);
  yield* jump(c, -1, { steerUntil: 3 });               // from the slope up onto the bank
  yield* go(c, 1.5);
  yield* waitFlag(c, 'up');
}
export function* earthFerriesEast(c) {
  yield* earthIntoTheCanal(c);
  yield* go(c, 11);
  yield* until(c, () => barge(c).x >= T(22), IN_RIGHT, 1200, 'push the stone through the tunnel, under the drop');
  c.flag('under-drop');
  yield* waitFlag(c, 'aboard-2');
  yield* until(c, () => barge(c).x >= T(29), IN_RIGHT, 900, 'ferry Fire east');
  c.flag('ferried');
  yield* waitFlag(c, 'ashore');
  yield* go(c, 25.5);
  yield* jump(c, 0);                                   // the gem over the canal
  yield* go(c, 28.2);
}
export function* earthParksFromTheEast(c) {
  yield* jump(c, 1, { steerUntil: 30.3 });             // hop over the stone
  yield* until(c, () => c.ent('berth').s.on === 1, IN_LEFT, 1200, 'park the stone on the berth from the east');
}
export function* earthGoesHome(c) {
  yield* go(c, 29.5);
  yield* jump(c, 1, { steerUntil: 31.5 });             // up onto the east bank
  yield* go(c, 33.6);                                  // over Fire, who stands in his door
  yield* until(c, () => c.ent('home').s.open >= 150, 0, 600, 'the home door');
  yield* jump(c, 1, { steerUntil: 36.5 });             // over the sludge under the door
  yield* until(c, () => c.me.inDoor === 1, IN_RIGHT, 300, 'walk into the door');
}

/** Earth: the bargee. */
const earth = function* (c) {
  yield* earthFerriesToTheMouth(c);
  yield* earthHoldsTheDais(c);
  yield* earthFerriesEast(c);
  yield* earthParksFromTheEast(c);
  yield* earthGoesHome(c);
};

// ---------- Shortcuts that must fail ----------

// 1. Fire stays on the stone and Earth pushes him straight through the tunnel.
const fireRidesThrough = function* (c) {
  yield* fireBoards(c);
  yield* wait(c, 3000);
};
const earthPushesThrough = function* (c) {
  yield* earthIntoTheCanal(c);
  yield* go(c, 5.5);
  c.flag('earth-in-canal');
  yield* waitFlag(c, 'aboard');
  yield* until(c, () => barge(c).x >= T(29), IN_RIGHT, 1500, 'push Fire through the tunnel');
  yield* wait(c, 600);
};

// 2. Earth is the ladder: Fire rides on his head to the tunnel mouth and jumps for the walkway.
const fireOnEarthsHead = function* (c) {
  yield* go(c, 3.5);
  yield* jump(c, 1, { steerUntil: 5 });
  yield* go(c, 5.5);
  yield* waitFlag(c, 'earth-under-quay');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === c.player('earth').y, IN_DOWN, 120, 'drop onto Earth');
  c.flag('aboard');
  yield* waitFlag(c, 'at-mouth');
  yield* jump(c, 1, { steerUntil: 14.6 });
  yield* until(c, () => c.tx >= 14 && c.me.grounded === 1, 0, 200, 'land on the walkway');
  yield* go(c, 32.4);
};
const earthCarriesFire = function* (c) {
  yield* earthIntoTheCanal(c);
  yield* go(c, 5.5);
  c.flag('earth-under-quay');
  yield* waitFlag(c, 'aboard');
  yield* go(c, 12.3);
  c.flag('at-mouth');
  yield* wait(c, 600);
};

// 3. Earth parks the stone on the berth from the west (the obvious side) and walks home.
const earthParksFromTheWest = function* (c) {
  yield* earthFerriesToTheMouth(c);
  yield* earthHoldsTheDais(c);
  yield* earthFerriesEast(c);
  // bring the stone all the way back west, out of the tunnel, and push it onto the berth from the west
  yield* jump(c, 1, { steerUntil: 30.3 });
  yield* until(c, () => barge(c).x <= T(10.5), IN_LEFT, 2000, 'push the stone back to canal A');
  yield* go(c, 12);
  yield* jump(c, -1, { steerUntil: 9 });               // hop over it, to its west side
  yield* until(c, () => c.ent('berth').s.on === 1, IN_RIGHT, 1200, 'park the stone on the berth from the west');
  c.flag('parked');
  // the only way east is through the tunnel, behind the stone: walking on shoves it off the berth
  yield* go(c, 29.5);
  yield* jump(c, 1, { steerUntil: 31.5 });
  yield* go(c, 33.6);
  yield* until(c, () => c.ent('home').s.open >= 150, 0, 600, 'the home door');
  yield* jump(c, 1, { steerUntil: 36.5 });
  yield* until(c, () => c.me.inDoor === 1, IN_RIGHT, 300, 'walk into the door');
};

// 4. Earth stands on the berth himself; Fire holds the home door up on his head at the sludge.
const fireHoldsTheHomeDoor = function* (c) {
  yield* fireBoards(c);
  yield* fireClimbsToTheWalkway(c);
  yield* fireIsFerriedEast(c);
  yield* go(c, 34.2);
  yield* until(c, () => c.ent('home').s.open >= 150, 0, 2000, 'the home door (Earth on the berth)');
  // creep to the very edge of the sludge, leaning into the doorway (a body may overhang a liquid by 4 px)
  yield* until(c, () => c.me.x + 22 >= T(35) + 2, IN_RIGHT, 60, 'lean into the doorway');
  c.flag('holding');
  yield* wait(c, 3000);
};
const earthStandsOnTheBerth = function* (c) {
  yield* earthFerriesToTheMouth(c);
  yield* earthHoldsTheDais(c);
  yield* earthFerriesEast(c);
  yield* go(c, 18.5);                                  // wade back into the tunnel, onto the berth
  yield* waitFlag(c, 'holding');
  yield* wait(c, 30);
  yield* go(c, 29.5);
  yield* jump(c, 1, { steerUntil: 31.5 });
  yield* go(c, 32.5);
  // try to get past Fire and under the door he is holding: hop and push for ten seconds
  let t = 0;
  yield* until(c, () => c.me.inDoor === 1, IN_RIGHT | ((t++ % 40) < 15 ? IN_JUMP : 0), 600, 'get past Fire into the door');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'earth'],
    scripts: { fire, earth },
    shortcuts: [
      { name: 'Earth pushes Fire through the tunnel on the stone', scripts: { fire: fireRidesThrough, earth: earthPushesThrough }, maxTicks: 2500 },
      { name: 'Earth is the ladder: Fire jumps for the walkway from his head', scripts: { fire: fireOnEarthsHead, earth: earthCarriesFire }, maxTicks: 2500 },
      { name: 'Earth parks the stone on the berth from the west', scripts: { fire, earth: earthParksFromTheWest } },
      { name: 'Earth stands on the berth himself while Fire holds the home door', scripts: { fire: fireHoldsTheHomeDoor, earth: earthStandsOnTheBerth } },
    ],
  }],
  roles: {
    'fire,earth': {
      fire: 'Rides the stone, climbs off it onto the walkway, lights the torch to Earth\'s home.',
      earth: 'Wades the mud and pushes the stone: holds the gate, ferries Fire, parks the stone on its berth from the east.',
    },
  },
};
