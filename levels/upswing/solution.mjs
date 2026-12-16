// Upswing: Earth + Fire. Plain scripts (docs/SOLUTIONS.md), split into phases so that the
// shortcut scripts and recovery.mjs can reuse them.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, drop, until, wait, waitFlag } from '../../kit.mjs';

const FOREVER = 1e9;
export const ent = (c, id) => c.ent(id).s;
export const stoneX = (c) => ent(c, 'stone').x / TILE; // the stone's left edge, in tiles
const stoneStill = (c) => Math.abs(ent(c, 'stone').vx) < 0.01 && Math.abs(ent(c, 'stone').vy) < 0.01;
export const resting = (c) => ent(c, 'rest').on === 1 && stoneStill(c);
/** Earth on the ground just to the left of the stone (not standing on it). */
export const besideStone = (c) => c.me.grounded === 1 && c.me.x + 26 <= ent(c, 'stone').x + 1;

/** A hopping walk: jump whenever grounded, steer to tile x. */
export function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && h <= 0) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(2)})`);
}
/** Jump up through the wooden ledge overhead (row `rowTop`) and stand on it. */
export function* upThrough(c, rowTop) {
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'ground');
  for (let t = 0; t < 16; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= rowTop * TILE + 1, 0, 120, 'landing on the ledge');
}

// ---------------------------------------------------------------- Earth

/** From the start room, over the kerb and down into the trough, to the right of the resting stone. */
export function* earthIntoTrough(c) {
  yield* go(c, 2);
  yield* jump(c, 1, { hold: 7, steerUntil: 4.4 });
  yield* go(c, 11.8);
  yield* bound(c, 14.7);
}
/** Wind: push the stone back up the left bank into the pocket, go round it by the ledge, tip it off. */
export function* earthWindAndRelease(c) {
  yield* until(c, () => stoneX(c) <= 7.5, IN_LEFT, 900, 'the stone up into the pocket');
  yield* upThrough(c, 14);
  yield* go(c, 6, { tol: 3 });
  yield* wait(c, 4);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 16 * TILE - 1, 0, 120, 'landing in the pocket');
  yield* until(c, () => stoneX(c) >= 9.1, IN_RIGHT, 300, 'the stone off the shelf');
  c.flag('released');
}
/** The race: up onto the walkway, the gem over it, through the fuse door to the key. */
export function* earthRace(c, { gem = true } = {}) {
  yield* upThrough(c, 14);
  if (gem) {
    yield* go(c, 9, { tol: 5 });
    yield* jump(c, 1, { hold: 30, steerUntil: 10 });
  }
  yield* go(c, 13, { tol: 4 });
  yield* until(c, () => ent(c, 'cell').open > 0, 0, 60, 'the cell to open');
}
/** After the swing: down the drop onto the right bank, back over the stone to its left. */
export function* earthDownToStone(c) {
  yield* until(c, () => resting(c), 0, 900, 'the stone to settle');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'stepping off');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* bound(c, 11.6);
  // make sure he is down beside it, not standing on it
  yield* until(c, () => besideStone(c), IN_LEFT, 90, 'down to the left of the stone');
}
/** Hold: push it a little way up the right bank and stand under it, so it stays off its plates. */
export function* earthHold(c) {
  yield* until(c, () => stoneX(c) >= 14.5, IN_RIGHT, 300, 'the stone up the bank');
  c.flag('holding');
  yield* waitFlag(c, 'fire-through');
  yield* go(c, 11.6, { tol: 3 });
  yield* until(c, () => resting(c), 0, 600, 'the stone to settle on its plate');
}
/** Haul it up the right bank into Fire in the gateway, and on through to the wall. */
export function* earthHaul(c) {
  yield* waitFlag(c, 'fire-in-gate');
  yield* until(c, () => ent(c, 'stone').x + 30 >= c.player('fire').x - 1 && stoneX(c) > 17, IN_RIGHT, 1200, 'the stone up to Fire');
  c.flag('stone-at-fire');
  yield* until(c, () => stoneX(c) >= 24.95, IN_RIGHT, 900, 'the stone to the wall');
  c.flag('stone-at-wall');
}
/** Up the stone onto the ledge, home. */
export function* earthClimb(c) {
  yield* until(c, () => c.has('fire-up'), 0, 600, 'Fire up');
  yield* jump(c, 1, { hold: 30, steerUntil: 25.4 });
  yield* jump(c, 1, { hold: 30, steerUntil: 27 });
  yield* go(c, 27);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthIntoTrough(c);
  yield* earthWindAndRelease(c);
  yield* earthRace(c);
  yield* earthDownToStone(c);
  yield* earthHold(c);
  yield* earthHaul(c);
  yield* earthClimb(c);
};

// ---------------------------------------------------------------- Fire

/** Out of the cell, over the lava, through the wicket (open only while the stone is off its plates). */
export function* fireOut(c, { max = FOREVER } = {}) {
  yield* until(c, () => ent(c, 'cell').open >= 40, 0, FOREVER, 'the cell to open');
  yield* go(c, 27);
  yield* until(c, () => ent(c, 'wicket').open >= 40, 0, max, 'the wicket');
  yield* go(c, 25.5);
  c.flag('fire-through');
}
/** Into the gateway while the stone rests (the gate is open). */
export function* fireIntoGate(c) {
  yield* go(c, 20.6);
  yield* until(c, () => resting(c) && ent(c, 'gate').open >= 90, 0, 1500, 'the gate to open');
  yield* go(c, 19.75, { tol: 2 });
  c.flag('fire-in-gate');
}
/** Step out ahead of the stone once it is under the gate's edge; take the gem; ride the stone to the wall; up. */
export function* fireHandOffAndClimb(c, { gem = true } = {}) {
  yield* waitFlag(c, 'stone-at-fire');
  if (gem) yield* go(c, 25, { tol: 4 });
  yield* go(c, 21.5, { tol: 4 });
  yield* until(c, () => ent(c, 'stone').x + 30 >= c.me.x - 2, 0, 900, 'the stone to reach Fire');
  yield* jump(c, -1, { hold: 12, steerUntil: 21.2 });
  yield* waitFlag(c, 'stone-at-wall');
  yield* jump(c, 1, { hold: 30, steerUntil: 27 });
  c.flag('fire-up');
  yield* go(c, 28);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireOut(c);
  yield* fireIntoGate(c);
  yield* fireHandOffAndClimb(c);
};

// ---------------------------------------------------------------- shortcuts that must fail

/** Fire waits pressed against his cell door and sprints for the wicket in Earth's swing. */
const fireRunsTheFirstSwing = function* (c) {
  yield* go(c, 37.6, { tol: 3 });
  yield* until(c, () => ent(c, 'cell').open >= 30, 0, FOREVER, 'the cell to open');
  yield* go(c, 25.5, { max: 400 });
  if (ent(c, 'wicket').open < 30 && c.tx > 26) throw new Error('fire reached the wicket after it shut');
  c.flag('fire-through');
  yield* fireIntoGate(c);
  yield* fireHandOffAndClimb(c, { gem: false });
};
const earthSkipsTheHold = function* (c) {
  yield* earthIntoTrough(c);
  yield* earthWindAndRelease(c);
  yield* earthRace(c, { gem: false });
  yield* earthDownToStone(c);
  yield* earthHaul(c);
  yield* earthClimb(c);
};

/** Nobody in the gateway: Earth simply pushes the stone up to the gate. */
const fireWaitsBeyondTheGate = function* (c) {
  yield* fireOut(c);
  yield* go(c, 21.5);
  c.flag('fire-in-gate'); // (he is not: he waits beyond it)
  yield* waitFlag(c, 'stone-at-wall');
  yield* jump(c, 1, { hold: 30, steerUntil: 27 });
  c.flag('fire-up');
  yield* go(c, 28);
};
const earthPushesAtTheGate = function* (c) {
  yield* earthIntoTrough(c);
  yield* earthWindAndRelease(c);
  yield* earthRace(c, { gem: false });
  yield* earthDownToStone(c);
  yield* earthHold(c);
  yield* until(c, () => stoneX(c) >= 20.2, IN_RIGHT, 900, 'the stone through the gate without a doorstop');
  yield* until(c, () => stoneX(c) >= 24.95, IN_RIGHT, 900, 'the stone to the wall');
  c.flag('stone-at-wall');
  yield* earthClimb(c);
};

/** Leave the stone behind: both through the open gate, then up the wall off each other's heads. */
const earthLadder = function* (c) {
  yield* earthIntoTrough(c);
  yield* earthWindAndRelease(c);
  yield* earthRace(c, { gem: false });
  yield* earthDownToStone(c);
  yield* earthHold(c);
  // the stone is back on its plate and the gate is open: walk through it
  yield* bound(c, 13.6);
  yield* go(c, 25, { max: 900 });
  c.flag('ladder');
  yield* waitFlag(c, 'fire-up');
  for (let i = 0; i < 6 && c.bottom > 11 * TILE; i++) yield* jump(c, 1, { hold: 30, steerUntil: 27 });
  if (c.bottom > 11 * TILE) throw new Error('earth could not get up the wall without the stone');
  yield* go(c, 27);
};
const fireClimbsEarth = function* (c) {
  yield* fireOut(c);
  yield* go(c, 23);
  yield* waitFlag(c, 'ladder');
  yield* go(c, 24.2, { tol: 3 });
  yield* jump(c, 1, { hold: 30, steerUntil: 25 });   // onto Earth's head
  yield* jump(c, 1, { hold: 30, steerUntil: 27 });   // and up
  c.flag('fire-up');
  yield* go(c, 28);
};

/** Skip the race: from the right bank, jump up the drop to the key behind the walkway door. */
const earthClimbsToTheKey = function* (c) {
  yield* earthIntoTrough(c);
  for (const from of [17, 16.6, 17.4, 15.6]) {
    yield* go(c, from, { tol: 4, max: 300 });
    yield* jump(c, -1, { hold: 30, steerUntil: 12.5 });
    if (c.bottom <= 14 * TILE && c.tx < 14) break;
  }
  if (!(c.bottom <= 14 * TILE && c.tx < 14)) throw new Error('earth could not get up to the key from the trough');
  yield* go(c, 13, { tol: 4 });
  yield* earthDownToStone(c);
  yield* earthHold(c);
  yield* earthHaul(c);
  yield* earthClimb(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'earth'],
    scripts: { fire, earth },
    shortcuts: [
      { name: 'Fire runs out in the first swing, so nobody has to hold the stone', scripts: { fire: fireRunsTheFirstSwing, earth: earthSkipsTheHold } },
      { name: 'Earth pushes the stone at the gate with nobody standing in it', scripts: { fire: fireWaitsBeyondTheGate, earth: earthPushesAtTheGate } },
      { name: 'The stone stays behind and they climb the wall off each other', scripts: { fire: fireClimbsEarth, earth: earthLadder } },
      { name: 'Earth skips the race by jumping up the drop to the key', scripts: { fire, earth: earthClimbsToTheKey } },
    ],
  }],
  roles: {
    'earth,fire': {
      earth: 'The only one who can move the stone: winds it, lets it go and races its swing to the key that frees Fire, holds it up the bank with his body so Fire can come through, then hauls it up through the gate Fire holds.',
      fire: 'Crosses the lava out of his cell, and stands in the gateway so that the gate falls onto his head instead of shutting, then hands it over to the stone.',
    },
  },
};
