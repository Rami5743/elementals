import { IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait, waitFlag, climbOnto } from '../../kit.mjs';

// Every gate here is a seesaw: its crawl half fills the crawl whenever the pan on the other side
// (the toll) is heavier than whatever stands on the crawl half. d === 0 means the plank is level.
export const d = (c, id) => c.ent(id).s.d;
export const stoneX = (c) => c.ent('stone').s.x / TILE;
export const px = (c, el) => c.player(el).x / TILE;
export const settled = (c) => stoneX(c) >= 20 && Math.abs(c.ent('stone').s.vx ?? 0) < 0.01;

// ---------------------------------------------------------------- Earth, phase by phase
/** Gem, then gate A: the stone on the far pan weighs 3, so Earth (2) goes in with Air (1) on his head. */
export function* earthGateA(c) {
  yield* go(c, 1);                                     // gem: a jump into the corner of the start room
  yield* jump(c, 0);
  yield* go(c, 8);
  yield* leap(c, 9);                                   // up onto the raised near end of the pan
  c.flag('earthOnPan');
  yield* until(c, () => d(c, 'gateA') === 0, 0, 900, 'gate A to level with Air aboard');
  yield* go(c, 12, { noHop: true });                   // the roof scrapes Air off; she stays on the pan
  yield* go(c, 14.5, { noHop: true });
}
/** The toll has to come off (Air is behind it) and it is wanted at gate B: down the slope with it. */
export function* earthMovesTheToll(c) {
  yield* until(c, () => stoneX(c) > 18.2, IN_RIGHT, 900, 'stone pushed onto the slope');
  yield* go(c, 17.5);                                  // off toll A, or Air still cannot pass
  c.flag('tollAClear');
}
/** The breeze blows only while something heavy is on toll A: back onto it once Air is past. */
export function* earthPowersTheBreeze(c) {
  yield* until(c, () => px(c, 'air') > 17.6, 0, 1500, 'Air through gate A and off toll A');
  yield* leap(c, 15);
  c.flag('breezeOn');
  yield* until(c, () => c.player('air').y < 3.6 * TILE && px(c, 'air') > 20.5, 0, 900, 'Air along the corridor');
  yield* go(c, 17.5);
}
/** Gate B: the stone is its toll and its key. Earth crosses only with Air on the far end. */
export function* earthGateB(c) {
  yield* until(c, () => settled(c), 0, 900, 'stone to settle on toll B');
  yield* go(c, 21);
  yield* leap(c, 23);                                  // up onto the step beside gate B
  yield* go(c, 24, { noHop: true });                   // onto the raised near end (a one-body nook)
  c.flag('earthAtB');
  yield* until(c, () => d(c, 'gateB') === 0, 0, 3000, 'gate B to level with Air on its far end');
  yield* go(c, 26, { noHop: true });
  c.flag('earthInCrawlB');
  yield* until(c, () => c.has('airLeftB'), 0, 600, 'Air off the far end');
  yield* go(c, 28, { noHop: true });
}
/** Down into the hall and onto the near end of gate C (two crates: exactly Earth's weight). */
export function* earthToGateC(c) {
  yield* go(c, 29.4);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 18 * TILE, 0, 200, 'Earth down in the hall');
  yield* leap(c, 30);
  yield* leap(c, 31);
  yield* go(c, 34);
  yield* until(c, () => d(c, 'gateC') === 0, 0, 300, 'gate C to level under Earth');
}
/** Into Air's cell first, hold the far end while she comes through, then back out and home. */
export function* earthHoldsGateC(c) {
  yield* go(c, 36, { noHop: true });
  c.flag('earthAtFarC');
  yield* until(c, () => px(c, 'air') > 34.8, 0, 3000, 'Air into crawl C');
  yield* go(c, 38);                                    // step off into the corner of her cell
  yield* until(c, () => c.has('airHome'), 0, 900, 'Air in her door');
  yield* leap(c, 36);                                  // hop back over her onto the pan
  yield* until(c, () => d(c, 'gateC') === 0, 0, 300, 'gate C to level under Earth again');
  yield* go(c, 34, { noHop: true });
  yield* leap(c, 33);
  yield* go(c, 32);
}

// ---------------------------------------------------------------- Air, phase by phase
export function* airGateA(c) {
  yield* go(c, 6);
  yield* waitFlag(c, 'earthOnPan');
  yield* climbOnto(c, 'earth');
  yield* until(c, () => px(c, 'earth') > 10.5, 0, 900, 'Earth into the crawl');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Air landing on the pan');
  yield* go(c, 3);                                     // gem: high over the start room, while Earth works
  yield* jump(c, 0);
  yield* waitFlag(c, 'tollAClear');
  yield* go(c, 18);
}
/** Up the breeze, along the corridor, and a glide over the gap to the column above gate B. */
export function* airFlies(c) {
  yield* until(c, () => c.ent('breezeM').s.on === 1, 0, 3000, 'the breeze to start');
  yield* go(c, 19);
  yield* until(c, () => c.me.y < 3.6 * TILE, 0, 600, 'the breeze to lift Air to the corridor');
  yield* go(c, 22);
  yield* until(c, () => c.me.grounded === 1 && c.tx > 23.5, IN_RIGHT | IN_JUMP, 600, 'the glide over the gap');
  yield* go(c, 27);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 13 * TILE, 0, 600, 'Air landing on gate B');
}
export function* airPaysGateB(c) {
  yield* waitFlag(c, 'earthInCrawlB');
  yield* go(c, 28.5);
  c.flag('airLeftB');
}
export function* airGateC(c) {
  yield* go(c, 33);
  yield* waitFlag(c, 'earthAtFarC');
  yield* go(c, 34);
  yield* go(c, 35, { noHop: true });
  yield* until(c, () => px(c, 'earth') > 37.5, 0, 600, 'Earth off the far end');
  yield* go(c, 37, { noHop: true });
  c.flag('airHome');
}

/** @type {import('../../kit.mjs').Script} */
export const earth = function* (c) {
  yield* earthGateA(c);
  yield* earthMovesTheToll(c);
  yield* earthPowersTheBreeze(c);
  yield* earthGateB(c);
  yield* earthToGateC(c);
  yield* earthHoldsGateC(c);
};
/** @type {import('../../kit.mjs').Script} */
export const air = function* (c) {
  yield* airGateA(c);
  yield* airFlies(c);
  yield* airPaysGateB(c);
  yield* airGateC(c);
};

// ---------------------------------------------------------------- shortcuts that must fail
const idle = function* (c) { yield* wait(c, 6000); };

/** Earth alone at gate A: 2 against the stone's 3, the crawl stays full. */
const earthAloneAtA = function* (c) {
  yield* go(c, 8);
  yield* leap(c, 9);
  yield* go(c, 14, { max: 900 });
};

/** Earth leaves the stone short of toll B, so gate B's toll is nothing: the key door stays shut. */
const earthLeavesTheStoneShort = function* (c) {
  yield* earthGateA(c);
  yield* until(c, () => stoneX(c) > 17.1, IN_RIGHT, 900, 'stone just off toll A');
  yield* go(c, 15.5);
  yield* go(c, 17.6);                                  // off toll A (the stone sits on the flat at 17)
  c.flag('tollAClear');
  yield* earthPowersTheBreeze(c);
  yield* leap(c, 20);
  yield* go(c, 21);
  yield* leap(c, 23);
  yield* go(c, 24, { noHop: true });
  c.flag('earthAtB');
  yield* go(c, 27, { noHop: true, max: 1200 });        // the key door at 25 is shut
};
const airFliesForAShortStone = function* (c) {
  yield* airGateA(c);
  yield* airFlies(c);
  yield* wait(c, 3000);
};

/** At gate B, Air climbs onto Earth's head in the nook so the two of them weigh 3 from the near end. */
const earthWaitsForARider = function* (c) {
  yield* earthGateA(c);
  yield* earthMovesTheToll(c);
  yield* until(c, () => settled(c) && px(c, 'air') > 17.6, 0, 1500, 'the stone settled and Air through');
  yield* go(c, 21);
  yield* leap(c, 23);
  yield* go(c, 24, { noHop: true });
  c.flag('earthAtB');
  yield* until(c, () => d(c, 'gateB') === 0, 0, 1500, 'gate B to level with Air on his head');
  yield* go(c, 28, { noHop: true });
};
const airTriesToRide = function* (c) {
  yield* airGateA(c);
  yield* waitFlag(c, 'earthAtB');
  yield* go(c, 22);
  yield* leap(c, 23);
  yield* climbOnto(c, 'earth');
  yield* wait(c, 1500);
};

/** Air walks into her own cell alone: 1 against two crates. */
const earthGoesHome = function* (c) {
  yield* earthGateA(c);
  yield* earthMovesTheToll(c);
  yield* earthPowersTheBreeze(c);
  yield* earthGateB(c);
  yield* go(c, 29.4);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 18 * TILE, 0, 200, 'Earth down in the hall');
  yield* leap(c, 30);
  yield* leap(c, 31);
  yield* go(c, 32);
};
const airAloneIntoHerCell = function* (c) {
  yield* airGateA(c);
  yield* airFlies(c);
  yield* airPaysGateB(c);
  yield* go(c, 34);
  yield* go(c, 37, { noHop: true, max: 1500 });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['earth', 'air'],
    scripts: { earth, air },
    shortcuts: [
      { name: 'Earth goes through gate A alone', scripts: { earth: earthAloneAtA, air: idle } },
      { name: 'Earth crosses gate B before the stone is on its pan', scripts: { earth: earthLeavesTheStoneShort, air: airFliesForAShortStone } },
      { name: 'Air rides on Earth into gate B instead of flying round', scripts: { earth: earthWaitsForARider, air: airTriesToRide } },
      { name: 'Air walks into her cell without Earth holding the far end', scripts: { earth: earthGoesHome, air: airAloneIntoHerCell } },
    ],
  }],
  roles: { 'earth,air': {
    earth: 'Moves the stone from the first toll pan to the second, weighs down the first pan to power the breeze, and holds the far end of the last gate for Air.',
    air: 'Makes up the weight Earth lacks: on his head at the first gate, and at the far end of the second, which only her breeze and glide reach.',
  } },
};
