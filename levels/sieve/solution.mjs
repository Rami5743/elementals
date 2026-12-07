// Sieve: the stone has to go up past the shaft door and come back down onto it.
import { IN_LEFT, IN_RIGHT, TILE, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';

const FOREVER = 20000;
const stone = (c) => c.ent('stone').s;
const lift = (c) => c.ent('lift').s;
const shutter = (c) => c.ent('shutter').s;
const gate = (c) => c.ent('gate').s;
const ROW = (r) => r * TILE;
const stoneOnDoor = (c) => Math.abs(stone(c).y + 32 - ROW(10)) < 3;      // resting on the shaft door
const liftDown = (c) => lift(c).y >= ROW(19) - 1;
const liftUp = (c) => lift(c).y <= ROW(4) + 1;

/** Earth: tips the stone down the shaft, drops after it, later rides up and walks home. */
function* earth(c) {
  // push the stone off the edge of the middle room into the shaft
  yield* until(c, () => stone(c).y > ROW(12), IN_LEFT, 600, 'the stone to fall into the shaft');
  yield* until(c, () => stone(c).y >= ROW(17) - 1 && Math.abs(stone(c).vy ?? 0) < 0.01, 0, 400, 'the stone to land');
  // drop down the shaft after it, onto its back, and off into the bottom hall
  yield* until(c, () => c.bottom > ROW(16), IN_LEFT, 400, 'Earth to drop into the shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'Earth to land on the stone');
  yield* go(c, 17);
  c.flag('loaded');
  // wait for the stone to be set down on the door, and the lift to come back
  yield* until(c, () => stoneOnDoor(c) && liftDown(c), 0, FOREVER, 'the stone on the door');
  yield* go(c, 20, { tol: 3 });
  yield* wait(c, 10);
  c.flag('earthAboard');
  // ride up until the door stops us level with the middle room, then walk off
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= ROW(12) && c.bottom > ROW(11), 0, 900, 'Earth to stop under the door');
  c.flag('earthUp');
  yield* go(c, 24);
  yield* jump(c, 0); // the gem
  // run the lift for Fire from the middle room's lever
  yield* go(c, 25);
  yield* waitFlag(c, 'fireAboard');
  yield* interact(c);
  yield* until(c, () => c.player('fire').x > ROW(21), 0, 900, 'Fire off the lift');
  yield* interact(c); // and off again, before the lift lifts the stone off the door
  yield* until(c, () => stoneOnDoor(c) && gate(c).open >= 120, 0, 1200, 'the gate to open');
  yield* go(c, 30);
}

/** Fire: works the lift from the lava nook. */
function* fire(c) {
  yield* go(c, 23); // the gem at the back of the nook
  yield* go(c, 24);
  yield* waitFlag(c, 'loaded');
  yield* waitFlag(c, 'airHolding');
  yield* interact(c); // up: the stone rides through the open door to the top
  yield* until(c, () => liftUp(c), 0, 900, 'the lift at the top');
  c.flag('stoneUp');
  yield* waitFlag(c, 'airOnStone');
  yield* interact(c); // down: the door keeps the stone, the lift goes on
  yield* waitFlag(c, 'earthAboard');
  yield* interact(c); // up: Earth stops under the door
  yield* until(c, () => c.player('earth').x > ROW(21), 0, 900, 'Earth off the lift');
  yield* interact(c); // down again before the lift lifts the stone off the door
  // through the nook to the foot of the shaft, and ride up on Earth's lever
  yield* until(c, () => liftDown(c), 0, 900, 'the lift back down');
  yield* go(c, 20, { tol: 3 });
  yield* wait(c, 10);
  c.flag('fireAboard');
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= ROW(12) && c.bottom > ROW(11), 0, 900, 'Fire to stop under the door');
  yield* go(c, 26);
  yield* until(c, () => stoneOnDoor(c) && gate(c).open >= 120, 0, 1200, 'the gate to open');
  yield* go(c, 29);
}

/** Air: up the breeze, holds the shaft door open from the turbine, then lets it shut. */
function* air(c) {
  yield* go(c, 35);
  yield* until(c, () => c.me.y < ROW(3), 0, 600, 'Air to rise');
  yield* until(c, () => c.tx <= 29 && c.me.grounded === 1, IN_LEFT, 600, 'Air into the top hall');
  yield* go(c, 28);
  yield* jump(c, 0); // the gem under the roof
  yield* go(c, 23);
  c.flag('airHolding');
  yield* waitFlag(c, 'stoneUp');
  yield* go(c, 21.5); // off the turbine: the shaft door shuts
  yield* until(c, () => shutter(c).open === 0, 0, 200, 'the door shut');
  yield* jump(c, -1, { hold: 8, steerUntil: 20.1 }); // onto the stone on the lift
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'Air on the stone');
  c.flag('airOnStone');
  // ride the stone down; it is set down on the door, and Air walks off into the middle room
  yield* until(c, () => stoneOnDoor(c) && c.me.grounded === 1, 0, 900, 'the stone on the door');
  yield* until(c, () => c.tx >= 22, IN_RIGHT, 300, 'Air into the middle room');
  yield* until(c, () => gate(c).open >= 120, 0, 1200, 'the gate to open');
  yield* go(c, 32);
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'earth', 'air'],
    scripts: { fire, earth, air },
    shortcuts: [],
  }],
  roles: {
    'fire,earth,air': {
      fire: 'Works the lift from the lava nook.',
      earth: 'Tips the stone down the shaft, loads it, and rides up last.',
      air: 'Flies to the top and holds the shaft door open while the stone goes past.',
    },
  },
};
