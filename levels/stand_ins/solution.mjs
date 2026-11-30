// Stand-Ins: solution scripts. One generator per player, yielding input bits once a tick.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, drop, go, jump, interact, until, wait, waitFlag } from '../../kit.mjs';

const ent = (c, id) => c.ent(id).s;
const rockX = (c) => ent(c, 'rock').x / TILE;
const crateX = (c) => ent(c, 'crate').x / TILE;

// Up the right slope, onto the landing and up its two wooden ledges to the store level.
function* climbToStore(c) {
  yield* go(c, 17);
  yield* jump(c, 1, { steerUntil: 19 });
  yield* go(c, 19);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 9 * TILE + 1, 0, 120, 'landing on the lower ledge');
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 7 * TILE + 1, 0, 120, 'landing on the upper ledge');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // melt the ice that walls the boulder in on the landing
  yield* go(c, 16.2);
  yield* until(c, () => ent(c, 'ice').gone === 1, IN_RIGHT, 400, 'the ice to melt');
  // onto the landing and up to the lower ledge, out of the boulder's way
  yield* go(c, 17);
  yield* jump(c, 1, { steerUntil: 18 });
  yield* go(c, 18);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 9 * TILE + 1, 0, 120, 'landing on the lower ledge');
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 7 * TILE + 1, 0, 120, 'landing on the upper ledge');
  yield* go(c, 18.4);
  c.flag('fireOnLedge');
  yield* waitFlag(c, 'rockIn');
  yield* waitFlag(c, 'earthUp');
  // into the store, past Earth on the crate key
  yield* waitFlag(c, 'onKey');
  yield* go(c, 12);
  yield* until(c, () => ent(c, 'cratedoor').open >= 150, 0, 300, 'the crate door to open');
  // over the hole and the crate, up the slope to the gem
  yield* jump(c, -1, { steerUntil: 8 });
  yield* go(c, 6.3);
  yield* go(c, 8);
  // push the crate through the door and down the hole
  yield* until(c, () => ent(c, 'crate').y / TILE > 6.4, IN_RIGHT, 300, 'pushing the crate into the hole');
  yield* until(c, () => ent(c, 'crate').y / TILE > 9, 0, 120, 'the crate to fall');
  c.flag('crateDropped');
  yield* wait(c, 60);
  // drop down the hole after it, and out of the well to the lever
  yield* go(c, 11);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 12 * TILE, 0, 200, 'falling down the hole');
  yield* jump(c, 1, { steerUntil: 13 });
  yield* go(c, 13.2);
  c.flag('fireDown');
  yield* waitFlag(c, 'earthDown');
  // the stack is the wrong way up: raise the floor of the well
  yield* interact(c);
  yield* until(c, () => ent(c, 'lift').y >= 0 && c.ent('lift').s.d >= 63, 0, 200, 'the lift to rise');
  c.flag('raised');
  yield* waitFlag(c, 'rockOut');
  yield* until(c, () => ent(c, 'crate').y / TILE > 13, 0, 200, 'the crate to land on the lift');
  yield* interact(c);
  yield* until(c, () => c.ent('lift').s.d <= 0.5 && ent(c, 'crate').y / TILE > 15, 0, 200, 'the lift to sink with the crate');
  c.flag('lowered');
  yield* waitFlag(c, 'rockOnTop');
  yield* climbToStore(c);
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // once the ice is gone: up onto the landing, over the boulder, and push it off the step
  yield* waitFlag(c, 'fireOnLedge');
  yield* go(c, 17);
  yield* jump(c, 1, { steerUntil: 18 });
  yield* go(c, 19);
  yield* jump(c, 0); // up through the lower ledge, along it and down behind the boulder
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 9 * TILE + 1, 0, 120, 'landing on the lower ledge');
  yield* go(c, 19.2);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 11 * TILE - 1, 0, 60, 'dropping behind the boulder');
  yield* until(c, () => ent(c, 'rock').y / TILE > 10.3, IN_LEFT, 300, 'pushing the boulder off the step');
  yield* until(c, () => ent(c, 'rock').vx === 0 && ent(c, 'rock').y / TILE > 12.9, 0, 300, 'the boulder to roll down');
  // the boulder into the well: it is the key that opens the store
  yield* go(c, 16);
  yield* until(c, () => ent(c, 'rock').y / TILE > 14.5, IN_LEFT, 400, 'pushing the boulder into the well');
  c.flag('rockIn');
  yield* climbToStore(c);
  c.flag('earthUp');
  yield* go(c, 15);
  c.flag('onKey');
  yield* waitFlag(c, 'crateDropped');
  yield* waitFlag(c, 'fireDown');
  yield* go(c, 11);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 12 * TILE, 0, 200, 'falling down the hole');
  yield* jump(c, 1, { steerUntil: 12 });
  yield* go(c, 12.3);
  c.flag('earthDown');
  yield* waitFlag(c, 'raised');
  // push the boulder out under the lintel: the crate is scraped off onto the lift
  yield* until(c, () => rockX(c) < 7.4, IN_LEFT, 400, 'pushing the stack under the lintel and up the slope');
  c.flag('rockOut');
  yield* waitFlag(c, 'lowered');
  // let go: hop up onto the perch (the gem is up there) and the boulder rolls back under it
  yield* jump(c, 0);
  yield* until(c, () => rockX(c) > 8.5 && ent(c, 'rock').vx === 0 && c.me.grounded === 1, 0, 200, 'the boulder to roll back');
  yield* go(c, 6.9); // off the left end of the perch, behind the boulder
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 12.8 * TILE, 0, 60, 'stepping off the perch');
  yield* until(c, () => rockX(c) >= 11.0, IN_RIGHT, 300, 'pushing the boulder into the well');
  yield* until(c, () => ent(c, 'rock').y / TILE > 14, 0, 60, 'the boulder to drop on the crate');
  c.flag('rockOnTop');
  // the filled well sits a few pixels low: hop across it
  yield* until(c, () => c.tx >= 11.45, IN_RIGHT, 60, 'stepping into the dip');
  yield* jump(c, 1, { steerUntil: 13 });
  yield* climbToStore(c);
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Fetches the crate from behind the inner door and works the lever.',
      earth: 'Pushes the boulder, holds the crate key, and turns the stack over.',
    },
  },
};
