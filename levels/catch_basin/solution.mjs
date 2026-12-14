// Catch Basin: solution scripts. `node kit.mjs check catch_basin` plays them.
//
// The hill (x 15..24) holds four stones and Earth. Gates at x=14 and x=25 open for 2.5 s when Air
// touches the turbine above the middle. Each flank runs straight down to a drop into a pool of three
// sludge tiles and one post of the catcher's own liquid at the outer end (lava x=6, water x=33).
// A stone nobody stands in front of skims the pool, falls past the post and rides a belt into the
// sump; one stone floating in the sump holds the door to Water's post open; Air's second turbine
// runs the hoist that lifts it back to the hilltop.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, until, wait, waitFlag, runJump, interact } from '../../kit.mjs';

export const sx = (c, id) => c.ent(id).s.x / TILE;            // a stone's left edge, in tiles
export const sy = (c, id) => c.ent(id).s.y / TILE;
export const P = (c, el) => c.player(el);
export const gateOpen = (c, id) => c.ent(id).s.open >= 90;
export const gateShut = (c, id) => c.ent(id).s.open < 4;
const floating = (c, id) => sy(c, id) > 12.5 && sy(c, id) < 13.5;   // resting on a pool
export const parked = (c, id) => floating(c, id) && Math.abs(c.ent(id).s.vx || 0) < 0.01;
export const keyHome = (c) => sy(c, 'stoneD') < 7.5 && sx(c, 'stoneD') > 24.5 && sx(c, 'stoneD') < 25.5
  && c.ent('hoistR').s.d < 1;                           // the key is on the one-way tile and the hoist is back down

// hop-walk: walk to tile x, jumping whenever grounded (gets over a stone or a partner)
export function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0, wasUp = true;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 8 && c.me.grounded === 1) return;
    const dir = d > 0 ? IN_RIGHT : IN_LEFT;
    if (c.me.grounded === 1 && wasUp) { wasUp = false; yield dir; continue; }   // release Jump on landing
    if (c.me.grounded === 1) h = hold;
    else wasUp = true;
    yield dir | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

// Earth pushes a stone over the edge of the hill, then steps back from the gate
export function* shove(c, id, dir, max = 600) {
  yield* until(c, () => sy(c, id) > 7.4, dir < 0 ? IN_LEFT : IN_RIGHT, max, `${id} over the edge`);
  yield* until(c, () => (dir < 0 ? c.tx > 14.6 : c.tx < 24.4), dir < 0 ? IN_RIGHT : IN_LEFT, 120, 'Earth stepping back');
}

// The pools: dir -1 is the left one (post x=4, slope foot x=8), dir 1 the right one (post 34, foot 30).
const foot = (dir) => (dir < 0 ? 8 : 30), post = (dir) => (dir < 0 ? 4 : 34);
// from the slope foot, over the gap onto the two stones, then over the post onto the outer floor
export function* crossOut(c, dir) {
  yield* go(c, foot(dir));
  yield* jump(c, dir, { hold: 12, steerUntil: foot(dir) + dir * 2 });
  yield* go(c, post(dir) - dir);
  yield* jump(c, dir, { hold: 16, steerUntil: post(dir) + dir * 1.6 });
}
// from the post, up onto the stones, then over the gap up to the slope foot
export function* crossIn(c, dir) {
  yield* jump(c, -dir, { hold: 12, steerUntil: post(dir) - dir * 1.4 });
  yield* go(c, foot(dir) + dir * 2);
  yield* jump(c, -dir, { hold: 16, steerUntil: foot(dir) });
}

// The hoist lever at x=21: on lifts whatever floats in either sump to the hilltop; off brings it down
// onto the one-way mouth beside the gate
export const leverOn = (c) => c.ent('hoistLever').s.on === 1;
export function* hoistOnce(c) {
  yield* go(c, 21);
  yield* interact(c);
  yield* until(c, () => c.ent('hoistR').s.d > 400 || c.ent('hoistL').s.d > 400, 0, 120, 'the hoists up');
  yield* wait(c, 20);
  yield* interact(c);
}
// Air works the gate turbine standing on the hump (x=19), the hoist turbine from x=21
export const onHump = (c) => c.me.grounded === 1 && c.me.y < 6.5 * TILE && Math.abs(c.tx - 19.5) < 0.7;
export function* toHump(c) {
  for (let i = 0; i < 4 && !onHump(c); i++) {
    const from = c.tx < 19.5 ? 18 : 20;
    yield* go(c, from);
    yield* jump(c, from < 19 ? 1 : -1, { hold: 10, steerUntil: from < 19 ? 19.2 : 19.8 });
    yield* wait(c, 4);
  }
  if (!onHump(c)) throw new Error(`Air could not get onto the hump (at ${c.tx.toFixed(2)})`);
  for (let t = 0; t < 60 && Math.abs(c.tx - 19.5) > 0.08; t++) yield c.tx < 19.5 ? IN_RIGHT : IN_LEFT;   // stand in the middle
  yield* wait(c, 2);
}
export function* gateWindow(c, ready, done) {
  yield* until(c, ready, 0, 6000, 'ready for a gate window');
  yield* toHump(c);
  while (!done()) {
    if (c.me.grounded === 1 && gateShut(c, 'gateL')) yield* jump(c, 0);
    else yield 0;
  }
}

/** @type {import('../../kit.mjs').Script} */
export const air = function* (c) {
  yield* gateWindow(c, () => c.has('fireReady') && c.has('earthL'), () => c.has('leftDone'));   // the pair for Fire
  yield* airKey(c);
  yield* airRest(c);
};
export function* airKey(c) {
  yield* until(c, () => P(c, 'earth').x > 16.5 * TILE, 0, 600, 'Earth out of the corner');
  yield* go(c, 14);                                    // off the hump so Earth can cross it
  yield* jump(c, 0);                                   // the gem in the corner
  yield* until(c, () => c.has('earthKey'), 0, 3000, 'Earth across');
  yield* gateWindow(c, () => true, () => c.has('keySent'));                                      // the key, past everyone
}
export function* airRest(c) {
  yield* gateWindow(c, () => c.has('waterReady') && c.has('earthR'), () => c.has('rightOne'));   // one for Water
  yield* hoistOnce(c);                                 // the hoists bring the key back up
  yield* until(c, () => keyHome(c), 0, 1200, 'the key back on the hilltop');
  yield* gateWindow(c, () => c.has('earthLast'), () => c.has('rightDone'));                      // the key, for Water
  yield* airHome(c);
}
export function* airHome(c) {
  const out = () => P(c, 'water').x < 11 * TILE && P(c, 'earth').x > 31 * TILE && P(c, 'fire').x > 31 * TILE;
  while (!out()) {                                     // hold the gates while the others swap sides
    if (c.me.grounded === 1) yield* jump(c, 0); else yield 0;
  }
  yield* jump(c, 0);
  yield* go(c, 8);
  yield* crossOut(c, -1);
  yield* go(c, 1);
}

/** @type {import('../../kit.mjs').Script} */
export const earth = function* (c) {
  // the left pair, for Fire to catch
  c.flag('earthL');
  yield* until(c, () => gateOpen(c, 'gateL'), 0, 3000, 'gate L');
  yield* shove(c, 'stoneA', -1);
  yield* earthB(c);
  yield* earthKey(c);
  yield* earthC(c);
  yield* earthLast(c);
};
export function* earthB(c) {
  yield* go(c, 14.2, { tol: 3 });
  yield* jump(c, 1, { hold: 14, steerUntil: 17.4 });   // over B
  yield* go(c, 17);
  yield* shove(c, 'stoneB', -1);
  yield* until(c, () => parked(c, 'stoneA') && parked(c, 'stoneB'), 0, 600, 'both stones in pool L');
  c.flag('leftDone');
}
// across the hump and C, to send D past everyone: the key
export function* earthKey(c) {
  yield* go(c, 17.5);
  yield* until(c, () => P(c, 'air').x < 16 * TILE && gateShut(c, 'gateL'), 0, 900, 'Air off the hump');
  yield* go(c, 18);
  yield* jump(c, 1, { hold: 16, steerUntil: 20.3 });   // over the hump
  yield* go(c, 20, { tol: 3 });
  yield* jump(c, 1, { hold: 30, steerUntil: 23.6 });   // over C
  yield* go(c, 23.6, { tol: 3 });
  c.flag('earthKey');
  yield* until(c, () => gateOpen(c, 'gateR'), 0, 3000, 'gate R');
  yield* shove(c, 'stoneD', 1);
  c.flag('keySent');
}
// one for Water, once she is on her post
export function* earthC(c) {
  yield* until(c, () => gateShut(c, 'gateR'), 0, 600, 'gate R shut');
  yield* go(c, 23.4, { tol: 3 });
  yield* jump(c, -1, { hold: 30, steerUntil: 21.0 });  // back over C
  yield* go(c, 20.5, { tol: 3 });
  c.flag('earthR');
  yield* until(c, () => gateOpen(c, 'gateR'), 0, 4000, 'gate R again');
  yield* shove(c, 'stoneC', 1);
  yield* until(c, () => parked(c, 'stoneC'), 0, 600, 'stone C in pool W');
  c.flag('rightOne');
}
// the key comes back up the right hoist, beside the gate: push it out as the fourth; then home
export function* earthLast(c) {
  yield* go(c, 23);
  yield* jump(c, 0);                                  // the gem above
  yield* go(c, 23.6, { tol: 3 });
  yield* until(c, () => keyHome(c), 0, 1500, 'the key back on the hilltop');
  c.flag('earthLast');
  yield* until(c, () => gateOpen(c, 'gateR'), 0, 3000, 'gate R for the key');
  yield* shove(c, 'stoneD', 1);
  yield* until(c, () => parked(c, 'stoneD'), 0, 600, 'stone D in pool W');
  c.flag('rightDone');
  yield* earthHome(c);
}
// home: wait while Water and Fire swap sides, then down the right flank behind Fire
export function* earthHome(c) {
  yield* go(c, 23);
  yield* until(c, () => P(c, 'water').x < 12 * TILE && P(c, 'fire').x > 31 * TILE && gateOpen(c, 'gateR'), 0, 6000, 'the swap');
  yield* go(c, 30);
  yield* crossOut(c, 1);
  yield* go(c, 36);
}

/** @type {import('../../kit.mjs').Script} */
export const fire = function* (c) {
  yield* go(c, 4);                                    // drop onto the lava post
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 12 * TILE, 0, 120, 'Fire lands');
  c.flag('fireReady');
  yield* waitFlag(c, 'leftDone');
  yield* crossIn(c, -1);                              // over island L up to the slope foot
  yield* until(c, () => gateOpen(c, 'gateL') && c.has('rightDone'), 0, 6000, 'gate L for Fire');
  yield* go(c, 15);                                   // up on the hill, and wait for Water to come by
  yield* jump(c, 0);                                  // the gem above
  yield* until(c, () => P(c, 'water').x < 13 * TILE, 0, 4000, 'Water past');
  yield* until(c, () => gateOpen(c, 'gateR'), 0, 600, 'gate R for Fire');
  yield* bound(c, 29);
  yield* crossOut(c, 1);                              // over island W to the outer floor
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
export const water = function* (c) {
  yield* until(c, () => c.ent('doorW').s.open >= 60, 0, 6000, 'the door to her post');
  yield* waterPost(c);
};
export function* waterPost(c) {
  yield* go(c, 34);                                   // drop onto the water post
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 12 * TILE, 0, 120, 'Water lands');
  c.flag('waterReady');
  yield* waitFlag(c, 'rightDone');
  yield* jump(c, -1, { hold: 12, steerUntil: 32.6 }); // onto island W
  yield* jump(c, 0);                                  // the gem above it
  yield* go(c, 32);
  yield* jump(c, -1, { hold: 16, steerUntil: 30 });   // up to the slope foot
  yield* until(c, () => gateOpen(c, 'gateR') && P(c, 'fire').x > 13 * TILE && P(c, 'fire').y < 8 * TILE, 0, 6000, 'gate R for Water');
  yield* bound(c, 10);                                // over Earth, Air and Fire to the left flank
  yield* crossOut(c, -1);                             // over island L to the outer floor
  yield* go(c, 2);
}

// ---- shortcuts that must fail ----
// 1. Fire takes a running jump at the left pool from the outer floor, no islands (roof two tiles up)
const fireJumpsThePool = function* (c) {
  yield* go(c, 1);
  yield* runJump(c, 1, 3, 9);
  yield* go(c, 11);
  yield* bound(c, 29);
  yield* crossOut(c, 1);
  yield* go(c, 35);
};
// 2. Earth drops through the right hoist's one-way mouth (free once D has gone) to stand in the sump
const earthIsTheKey = function* (c) {
  c.flag('earthL');
  yield* until(c, () => gateOpen(c, 'gateL'), 0, 3000, 'gate L');
  yield* shove(c, 'stoneA', -1);
  yield* go(c, 14.2, { tol: 3 });
  yield* jump(c, 1, { hold: 14, steerUntil: 17.4 });
  yield* go(c, 17);
  yield* shove(c, 'stoneB', -1);
  yield* until(c, () => parked(c, 'stoneA') && parked(c, 'stoneB'), 0, 600, 'both stones in pool L');
  c.flag('leftDone');
  yield* go(c, 17.5);
  yield* until(c, () => P(c, 'air').x < 16 * TILE && gateShut(c, 'gateL'), 0, 900, 'Air off the hump');
  yield* go(c, 18);
  yield* jump(c, 1, { hold: 16, steerUntil: 20.3 });
  yield* go(c, 20, { tol: 3 });
  yield* jump(c, 1, { hold: 30, steerUntil: 23.6 });
  yield* go(c, 23.6, { tol: 3 });
  c.flag('earthKey');
  yield* until(c, () => gateOpen(c, 'gateR'), 0, 3000, 'gate R');
  yield* shove(c, 'stoneD', 1);
  c.flag('keySent');
  yield* go(c, 25);                                   // onto the empty mouth, and down through it
  yield* wait(c, 10, IN_DOWN);
  yield* until(c, () => c.me.y > 17 * TILE && c.me.grounded === 1, 0, 300, 'Earth standing in the sump');
  yield* wait(c, 1200);
};
// 3. Water walks to her post with nothing in the sump
const waterWalksToPost = function* (c) {
  yield* until(c, () => c.tx < 36.5, IN_LEFT, 300, 'Water past her door');
  yield* go(c, 34);
  yield* wait(c, 600);
};
// 4. Air opens the gates once, then stands in the left gateway as a doorstop for good
const airHoldsGate = function* (c) {
  yield* toHump(c);
  yield* jump(c, 0);
  yield* jump(c, -1, { hold: 14, steerUntil: 13.2 });   // over Earth and the stones, under the open gate
  yield* until(c, () => c.tx < 12.7, IN_LEFT, 120, 'Air under the gate');
  yield* wait(c, 3000);
};
const earthPushesAtAir = function* (c) {
  yield* until(c, () => P(c, 'air').x < 13 * TILE, 0, 600, 'Air in the gateway');
  yield* until(c, () => sy(c, 'stoneA') > 7.4, IN_LEFT, 2000, 'stone A past Air');
};
/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Fire jumps the left pool without islands', scripts: { fire: fireJumpsThePool, water, earth, air } },
      { name: 'Earth drops into the sump to hold the plate himself', scripts: { fire, water, earth: earthIsTheKey, air } },
      { name: 'Water walks to her post with no stone in the sump', scripts: { fire, water: waterWalksToPost, earth, air } },
      { name: 'Air stands in the left gateway instead of turning the turbine', scripts: { fire, water, earth: earthPushesAtAir, air: airHoldsGate } },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'Stands in his lava so the left stones stop as islands; crosses on the ones Water stops.',
      water: 'Stands in her water so the right stones stop as islands; crosses on the ones Fire stops.',
      earth: 'The only one who can push the stones off the hill: one past everybody, then two each side.',
      air: 'Opens the gates: the turbine above the hump is the only thing that lets a stone off the hill.',
    },
  },
};
