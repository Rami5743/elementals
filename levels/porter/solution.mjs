// Porter: Fire + Air. Nobody can push the stone; it rolls downhill, and Air carries it.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, drop, go, jump, until, wait, waitFlag, interact, steerTo } from '../../kit.mjs';

const stone = (c) => c.ent('stone').s;
const stoneStill = (c) => Math.abs(stone(c).vx) < 0.05 && Math.abs(stone(c).vy) < 0.05;
const onHead = (c) => {
  const s = stone(c), a = c.me;
  return s.y + 32 <= a.y + 6 && s.y + 32 >= a.y - 8 && s.x + 32 > a.x - 4 && s.x < a.x + 24;
};

// Drop off the end of the hall into the pocket at the foot of the slope.
function* intoPocket(c) {
  yield* go(c, 14.4);
  yield* until(c, () => c.me.grounded === 0, IN_LEFT, 60, 'step off the hall');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'land on the ledge over the pocket');
  if (c.me.y < 13.5 * TILE) yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 14.5 * TILE, IN_RIGHT, 120, 'fall into the pocket');
  if (c.tx < 12.9) throw new Error(`air missed the pocket (at ${c.tx.toFixed(2)})`);
}
// In the pocket with the stone resting on Air's shoulder: jump straight up and out with it.
function* jumpOut(c) {
  yield* until(c, () => stone(c).x > 12 * TILE && stoneStill(c), 0, 400, 'the stone to come down to the pocket');
  yield* wait(c, 4);
  for (let t = 0; t < 22; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'land on the hall');
  if (!onHead(c)) throw new Error('air came out of the pocket without the stone');
}
// A hop with the jump bit released first, steering to tile x.
function* hop(c, dir, x, hold = 16) {
  yield 0;
  for (let t = 0; t < hold; t++) yield IN_JUMP | (dir > 0 ? IN_RIGHT : IN_LEFT);
  yield* until(c, () => c.me.grounded === 1, (dir > 0 ? IN_RIGHT : IN_LEFT) * ((dir > 0 ? c.tx < x : c.tx > x) ? 1 : 0), 200, `land near ${x}`);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. Take the stone from its berth against the stop door.
  yield* intoPocket(c);
  yield* jumpOut(c);
  // 2. Carry it up the slope to the wall at the top, ahead of Fire (the wall squares it on Air's head).
  yield* hop(c, -1, 11);
  yield* until(c, () => c.tx < 5.5, IN_LEFT, 200, 'walk up to the wall');
  yield* wait(c, 15, IN_LEFT);
  c.flag('air-above');
  yield* waitFlag(c, 'braking');
  // 3. Walk back down under the lintel: Air passes, the stone stays, falls and rolls down to Fire.
  yield* until(c, () => stone(c).x < c.me.x - 6, IN_RIGHT, 120, 'the lintel to take the stone');
  // 4. Jump clear over Fire before the stone arrives, and go up the fan.
  for (let t = 0; t < 22; t++) yield IN_JUMP | IN_RIGHT;
  yield* steerTo(c, 15.5, true);
  if (c.tx < 14.2) throw new Error(`air did not clear the pocket (at ${c.tx.toFixed(2)})`);
  yield* until(c, () => c.ent('brake').s.on === 1 && stoneStill(c), 0, 300, 'the stone to stop on the plate');
  yield* go(c, 19.6);
  yield* until(c, () => c.me.y < 1.5 * TILE, 0, 400, 'the fan to lift Air');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 200, 'step off onto the loft');
  yield* go(c, 17);
  yield* go(c, 16.4);
  yield* interact(c);
  // 5. Against the clock: down the hole, into the pocket, out with the stone, through the gate.
  yield* until(c, () => c.me.grounded === 0, IN_LEFT, 120, 'step into the hole');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'fall to the hall');
  yield* intoPocket(c);
  c.flag('in-pocket');
  yield* jumpOut(c);
  yield* go(c, 25);
  // 6. Up the steps with the stone.
  yield* hop(c, 1, 27.2, 22);
  yield* hop(c, 1, 30.2, 22);
  yield* hop(c, 1, 32.8, 22);
  yield* until(c, () => !onHead(c), IN_RIGHT, 120, 'the low roof to take the stone');
  yield* go(c, 37.5);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 16 * TILE, 0, 300, 'down the chute');
  yield* go(c, 34.5);
  yield* until(c, () => c.ent('gem_fire').s.gone === 1, 0, 1200, 'Fire to pass with the gem');
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'air-above');
  yield* go(c, 14.4);
  yield* hop(c, -1, 11, 16);
  yield* go(c, 10.5);
  c.flag('braking');
  // Hold the stone on the plate until Air is in the pocket, then hop back over it, uphill.
  yield* waitFlag(c, 'in-pocket');
  yield* hop(c, -1, 7.5, 18);
  yield* until(c, () => stone(c).x > 12 * TILE, 0, 300, 'the stone to roll past');
  yield* until(c, () => c.ent('hatch').s.open >= 60, 0, 2400, 'the hatch');
  yield* go(c, 10.2);
  yield* hop(c, 1, 11.5, 12);
  yield* hop(c, 1, 15.2, 16);
  yield* go(c, 17.5);
  yield* until(c, () => c.me.y > 16 * TILE && c.me.grounded === 1, 0, 200, 'drop into the exit hall');
  yield* go(c, 38);
  yield* go(c, 30);
};

// --- Shortcuts that must fail ------------------------------------------------------------------

// Air takes the stone from the pocket and walks straight to the stairs: the gate is shut.
/** @type {import('../../kit.mjs').Script} */
const airStraightUp = function* (c) {
  yield* intoPocket(c);
  yield* jumpOut(c);
  yield* go(c, 25);
};
/** @type {import('../../kit.mjs').Script} */
const fireIdle = function* (c) { yield* wait(c, 10); };

// Beat the clock with a doorstop: Air presses the button and waits; Fire lets the stone down to the
// stop door and runs to stand under the stair gate before it shuts. A closing gate rests on Fire's
// head, 30 px up, and Air with the stone on its head is 60 px tall.
/** @type {import('../../kit.mjs').Script} */
const airLate = function* (c) {
  yield* intoPocket(c);
  yield* jumpOut(c);
  yield* hop(c, -1, 11);
  yield* until(c, () => c.tx < 5.5, IN_LEFT, 200, 'walk up to the wall');
  yield* wait(c, 15, IN_LEFT);
  c.flag('air-above');
  yield* waitFlag(c, 'braking');
  yield* until(c, () => stone(c).x < c.me.x - 6, IN_RIGHT, 120, 'the lintel to take the stone');
  for (let t = 0; t < 22; t++) yield IN_JUMP | IN_RIGHT;
  yield* steerTo(c, 15.5, true);
  yield* until(c, () => c.ent('brake').s.on === 1 && stoneStill(c), 0, 300, 'the stone to stop on the plate');
  yield* go(c, 19.6);
  yield* until(c, () => c.me.y < 1.5 * TILE, 0, 400, 'the fan to lift Air');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 200, 'step off onto the loft');
  yield* go(c, 16.4);
  yield* interact(c);
  c.flag('pressed');
  yield* waitFlag(c, 'propped');
  yield* until(c, () => c.ent('call').s.on === 0, 0, 900, 'the button to run out');
  yield* until(c, () => c.me.grounded === 0, IN_LEFT, 120, 'step into the hole');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'fall to the hall');
  yield* intoPocket(c);
  yield* jumpOut(c);
  yield* go(c, 25);
};
/** @type {import('../../kit.mjs').Script} */
const fireProps = function* (c) {
  yield* waitFlag(c, 'air-above');
  yield* go(c, 14.4);
  yield* hop(c, -1, 11, 16);
  yield* go(c, 10.5);
  c.flag('braking');
  yield* waitFlag(c, 'pressed');
  yield* hop(c, -1, 7.5, 18);
  yield* until(c, () => stoneStill(c) && stone(c).x > 9.8 * TILE, 0, 300, 'the stone to settle at the stop door');
  yield* go(c, 9.0, { tol: 6 });
  yield* hop(c, 1, 11.6, 18);
  yield* hop(c, 1, 15.2, 16);
  yield* go(c, 22);
  c.flag('propped');
  yield* wait(c, 3000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [
        { name: 'Air carries the stone straight to the stairs', scripts: { fire: fireIdle, air: airStraightUp }, maxTicks: 2400 },
        { name: 'Fire props the stair gate open so the clock does not matter', scripts: { fire: fireProps, air: airLate }, maxTicks: 6000 },
      ],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'The brake: stands on the slope so the stone stops on the fan\'s plate, and steps out of its way when Air is ready.',
      air: 'The porter: catches the stone at the foot of the slope, carries it up, and rides the fan to the stair gate.',
    },
  },
};
