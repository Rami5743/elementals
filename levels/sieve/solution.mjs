// Sieve: a shut door in the lift shaft lets the platform through but not its load. The stone has
// to go up past the door and be brought back down onto it, so that it holds the gate from above
// and leaves the lift free for the two who still have to ride.
import { IN_LEFT, IN_RIGHT, TILE, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';

const FOREVER = 20000;
const ROW = (r) => r * TILE;
const stone = (c) => c.ent('stone').s;
const lift = (c) => c.ent('lift').s;
const shutter = (c) => c.ent('shutter').s;
const gate = (c) => c.ent('gate').s;
const stoneOnDoor = (c) => Math.abs(stone(c).y + 32 - ROW(10)) < 3; // resting on the shaft door
const liftDown = (c) => lift(c).y >= ROW(19) - 1;
const liftUp = (c) => lift(c).y <= ROW(5) + 1;
/** Over the sludge sill under the gate. */
function* hopSill(c) {
  yield* go(c, 26);
  yield* jump(c, 1, { hold: 12, steerUntil: 28.2 });
}
const stoppedUnderDoor = (c) => c.me.grounded === 1 && c.bottom <= ROW(12) && c.bottom > ROW(11);

/** Air: up the breeze, holds the shaft door open from the turbine while the stone goes by. */
function* air(c) {
  yield* go(c, 35);
  yield* until(c, () => c.me.y < ROW(3), 0, 600, 'Air to rise');
  yield* until(c, () => c.tx <= 29 && c.me.grounded === 1, IN_LEFT, 600, 'Air into the top hall');
  yield* go(c, 28);
  yield* jump(c, 0); // the gem under the roof
  yield* go(c, 23);
  c.flag('airHolding');
  yield* waitFlag(c, 'stoneUp');
  yield* go(c, 26); // off the turbine: the shaft door shuts behind the stone
  yield* until(c, () => shutter(c).open === 0, 0, 200, 'the door shut');
  c.flag('doorShut');
  yield* go(c, 31);
}

/** Fire: works the lift from the lava nook, then walks round to the shaft and rides up last. */
function* fire(c) {
  yield* go(c, 28);
  yield* jump(c, 0); // the gem
  yield* go(c, 24);
  yield* waitFlag(c, 'airHolding');
  yield* interact(c); // up: the stone rides through the open door to the top
  yield* until(c, () => liftUp(c), 0, 900, 'the lift at the top');
  c.flag('stoneUp');
  yield* waitFlag(c, 'doorShut');
  yield* interact(c); // down: the shut door keeps the stone, the lift goes on to the bottom
  yield* until(c, () => stoneOnDoor(c) && liftDown(c), 0, 900, 'the stone on the door');
  c.flag('stoneSet');
  yield* waitFlag(c, 'earthAboard');
  yield* interact(c); // up: Earth stops under the door, level with the middle room
  yield* until(c, () => c.player('earth').x > ROW(21), 0, 900, 'Earth off the lift');
  yield* interact(c); // down again, before the empty lift lifts the stone off the door
  yield* until(c, () => liftDown(c) && stoneOnDoor(c), 0, 900, 'the lift back down');
  // through the nook to the shaft, and down onto the lift
  yield* until(c, () => c.tx <= 20.2 && c.me.grounded === 1, IN_LEFT, 400, 'Fire onto the lift');
  yield* go(c, 20, { tol: 3 });
  c.flag('fireAboard');
  yield* until(c, () => stoppedUnderDoor(c), 0, 900, 'Fire to stop under the door');
  yield* go(c, 25.5);
  c.flag('fireUp');
  yield* until(c, () => stoneOnDoor(c) && gate(c).open >= 120, 0, 1200, 'the gate to open');
  yield* hopSill(c);
  yield* go(c, 29);
}

/** Earth: rides up once the stone is on the door, then works the lift for Fire. */
function* earth(c) {
  yield* waitFlag(c, 'stoneSet');
  yield* go(c, 20, { tol: 3 });
  yield* wait(c, 10);
  c.flag('earthAboard');
  yield* until(c, () => stoppedUnderDoor(c), 0, 900, 'Earth to stop under the door');
  yield* go(c, 22);
  yield* jump(c, 0); // the gem
  yield* waitFlag(c, 'fireAboard');
  yield* go(c, 24); // onto the heavy plate that works the lift: up, and Fire stops under the door
  yield* until(c, () => c.player('fire').x > ROW(21), 0, 900, 'Fire off the lift');
  yield* go(c, 22.5); // and off it again, before the lift lifts the stone off the door
  yield* waitFlag(c, 'fireUp');
  yield* until(c, () => stoneOnDoor(c) && gate(c).open >= 120, 0, 1200, 'the gate to open');
  yield* until(c, () => c.player('fire').x > ROW(28), 0, 600, 'Fire through the gate');
  yield* hopSill(c);
  yield* go(c, 31);
}

// --- shortcuts that must fail ------------------------------------------------------------------

/** Air goes up and stays away from the turbine: the shaft door stays shut. */
function* airIdlesAtTop(c) {
  yield* go(c, 35);
  yield* until(c, () => c.me.y < ROW(3), 0, 600, 'Air to rise');
  yield* until(c, () => c.tx <= 29 && c.me.grounded === 1, IN_LEFT, 600, 'Air into the top hall');
  yield* go(c, 30);
}

/** The stone sent up against the shut door holds the gate from below (the plate under the door)... */
function* fireHoldsStoneUnder(c) {
  yield* go(c, 24);
  yield* interact(c);
  yield* until(c, () => Math.abs(stone(c).y - ROW(11)) < 3, 0, 900, 'the stone to stop under the door');
  c.flag('heldUnder');
  yield* until(c, () => false, 0, FOREVER, 'nothing');
}

/** ...but then the lift is stuck under it, and Earth can never ride up. */
function* earthWantsARide(c) {
  yield* waitFlag(c, 'heldUnder');
  yield* until(c, () => gate(c).open >= 120, 0, 600, 'the gate open from below');
  yield* go(c, 20, { tol: 3 });
  yield* until(c, () => stoppedUnderDoor(c), 0, 3000, 'Earth to ride up to the middle room');
  yield* go(c, 31);
}

/** Fire rides up first and props the gate on his head at the edge of the sludge sill. */
function* firePropsTheGate(c) {
  yield* go(c, 24);
  yield* waitFlag(c, 'earthAboard');
  yield* interact(c);
  yield* until(c, () => c.player('earth').x > ROW(21), 0, 900, 'Earth off the lift');
  yield* interact(c);
  yield* until(c, () => liftDown(c), 0, 900, 'the lift back down');
  yield* until(c, () => c.tx <= 20.2 && c.me.grounded === 1, IN_LEFT, 400, 'Fire onto the lift');
  yield* go(c, 20, { tol: 3 });
  c.flag('fireAboard');
  yield* until(c, () => stoppedUnderDoor(c), 0, 900, 'Fire to stop under the door');
  yield* go(c, 25.5);
  c.flag('fireReady');
  yield* until(c, () => gate(c).open >= 120, 0, 900, 'the gate open under Earth');
  // inch right until 2 px of Fire hang over the sludge, under the open gate
  for (let i = 0; i < 200 && c.me.x + 22 < ROW(27) + 2; i++) yield i % 4 === 0 ? IN_RIGHT : 0;
  c.flag('propping');
  yield* until(c, () => c.me.inDoor === 1, 0, FOREVER, 'never');
}

/** Earth stands in for the stone on the shaft door, then tries to follow Fire through. */
function* earthOnTheDoor(c) {
  yield* go(c, 20, { tol: 3 });
  yield* wait(c, 10);
  c.flag('earthAboard');
  yield* until(c, () => stoppedUnderDoor(c), 0, 900, 'Earth to stop under the door');
  yield* go(c, 22.5);
  yield* waitFlag(c, 'fireAboard');
  yield* go(c, 24);
  yield* until(c, () => c.player('fire').x > ROW(21), 0, 900, 'Fire off the lift');
  yield* go(c, 22.5);
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 21.5);
  yield* jump(c, -1, { hold: 14, steerUntil: 20 }); // up onto the shaft door: the plate over it
  yield* until(c, () => gate(c).open >= 120, 0, 300, 'the gate open under Earth');
  yield* waitFlag(c, 'propping');
  yield* wait(c, 30);
  yield* go(c, 31, { noHop: true, max: 900 });
}

/** Air does her part, then comes down the shaft to work the middle room's plate for Fire. */
function* airRunsTheLift(c) {
  yield* air(c);
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 24.8);
  yield* jump(c, -1, { hold: 14, steerUntil: 21.4 }); // over the turbine, so the door stays shut
  yield* until(c, () => c.me.grounded === 1 && c.me.y > ROW(7), IN_LEFT, 300, 'Air down onto the stone');
  yield* until(c, () => c.tx >= 22 && c.me.grounded === 1, IN_RIGHT, 300, 'Air into the middle room');
  yield* go(c, 24); // the heavy plate: she is too light for it
  yield* wait(c, 600);
}

/** Earth rides up and goes straight home, leaving the plate to Air. */
function* earthGoesHome(c) {
  yield* waitFlag(c, 'stoneSet');
  yield* go(c, 20, { tol: 3 });
  yield* wait(c, 10);
  c.flag('earthAboard');
  yield* until(c, () => stoppedUnderDoor(c), 0, 900, 'Earth to stop under the door');
  yield* until(c, () => gate(c).open >= 120, 0, 1200, 'the gate to open');
  yield* hopSill(c);
  yield* go(c, 31);
  c.flag('earthHome');
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'earth', 'air'],
    scripts: { fire, earth, air },
    shortcuts: [
      { name: 'The stone holds the gate from under the shut door', scripts: { air: airIdlesAtTop, fire: fireHoldsStoneUnder, earth: earthWantsARide } },
      { name: 'Air comes down and works the lift for Fire', scripts: { air: airRunsTheLift, fire, earth: earthGoesHome } },
      { name: 'Earth stands on the shaft door while Fire props the gate', scripts: { air: airIdlesAtTop, fire: firePropsTheGate, earth: earthOnTheDoor } },
    ],
  }],
  roles: {
    'fire,earth,air': {
      fire: 'Works the lift from the lava nook, then rides up last.',
      earth: 'Rides up once the stone is on the door, and runs the lift for Fire from the middle room.',
      air: 'Flies to the top and holds the shaft door open while the stone goes by.',
    },
  },
};
