// Upper Hand: the plates hang over the rope's RAISED platform positions, so each is held by
// the lighter side; on a rope Air weighs half; and a rope with equal sides stays where it is.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, drop, until, wait } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;

/** Push the crate in front of us until `done()`, never stepping past `guard`. */
function* push(c, id, dir, done, guard) {
  const bits = dir > 0 ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => done() || (dir > 0 ? c.tx >= guard : c.tx <= guard), bits, 2400, `pushing ${id}`);
  if (!done()) throw new Error(`${id} did not reach its place (at ${(c.ent(id).s.x / TILE).toFixed(2)})`);
}
const crateAOnLeft = (c) => c.ent('crateA').s.x >= 19 * TILE + 2;
const crateBOnRight = (c) => c.ent('crateB').s.x <= 24 * TILE - 2 - 28 + 32 && c.ent('crateB').s.x < 24 * TILE;

/** From the west floor, up the steps and on to the bridge over the rope. */
function* westUpToBridge(c) {
  yield* go(c, 14.3);
  yield* jump(c, 1, { steerUntil: 15.6 });
  yield* jump(c, 1, { steerUntil: 17.6 });
}
/** Along the bridge and down the east step to the floor. */
function* bridgeToEastFloor(c) {
  yield* go(c, 25.4);
  yield* go(c, 26.6);
  yield* go(c, 28.4);
}

// ---------------------------------------------------------------- the intended solution
const water = function* (c) {
  // 1. Water is the counterweight: on to the raised left platform, which sinks; the right rises
  yield* wait(c, 10);
  yield* jump(c, 1, { steerUntil: 21.4 });
  c.flag('waterOn');
  // 5. Earth has dropped on the right platform and tipped the rope back: Water is aloft now
  yield* until(c, () => c.has('flipped'), 0, 8000, 'Earth to tip the rope back');
  yield* jump(c, 0); // up through the bridge
  c.flag('waterOff');
  yield* bridgeToEastFloor(c);
  yield* until(c, () => c.ent('eastDoor').s.open >= 150, 0, 600, 'the east door');
  yield* go(c, 36.2);
  yield* jump(c, 1, { steerUntil: 38.4 }); // over crate B into the water (gem)
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing in the water');
  // 6. float crate B out and on to the right platform beside Earth
  yield* push(c, 'crateB', -1, () => c.ent('crateB').s.x < 24 * TILE, 24.4);
  c.flag('crateB');
  yield* until(c, () => c.player('fire').x > 30 * TILE, 0, 900, 'Fire to go ahead');
  yield* go(c, 34);
};

const air = function* (c) {
  // 2. Air is the only one a single partner can hold aloft: half a weight on a rope
  yield* until(c, () => c.has('waterOn') && c.ent('beam').s.d > 30, 0, 600, 'the right platform to rise');
  yield* go(c, 25.5);
  yield* jump(c, -1, { hold: 6, steerUntil: 24.2 });
  yield* until(c, () => on(c, 'westKey'), 0, 120, 'the west key');
  c.flag('airOn');
  // stays aloft until Earth drops beside it and the rope tips the other way
  yield* until(c, () => c.has('flipped') && c.has('waterOff'), 0, 8000, 'the tip');
  yield* go(c, 25.6);
  c.flag('airOff');
  // the gem over the rope, then through the east door to the far end
  yield* jump(c, 0); // straight up on to the end of the bridge
  yield* go(c, 21.2);
  yield* jump(c, 0);
  yield* until(c, () => c.has('crateB'), 0, 4000, 'crate B');
  yield* bridgeToEastFloor(c);
  yield* go(c, 36);
};

const earth = function* (c) {
  // 3. into the west closet, up on the shelf: the heavy plate opens the inner door
  yield* until(c, () => on(c, 'westKey') && c.ent('westDoor').s.open >= 150, 0, 900, 'the west door');
  yield* go(c, 11.5);
  yield* jump(c, -1, { steerUntil: 9.5 });
  c.flag('shelf');
  yield* until(c, () => c.has('crateA'), 0, 4000, 'Fire to bring crate A out');
  // 4. out, over the bridge, down on to the right platform beside Air: 2.5 against 2
  yield* go(c, 11.6);
  yield* go(c, 13.6);
  yield* westUpToBridge(c);
  yield* go(c, 22.6);
  yield* drop(c);
  yield* until(c, () => on(c, 'eastKey'), 0, 300, 'the east key');
  c.flag('flipped');
  // 7. crate B beside him, then hop off over it: crate against crate, and the rope stays put
  yield* until(c, () => c.has('crateB'), 0, 6000, 'crate B on the right platform');
  yield* until(c, () => c.player('water').x > 28 * TILE, 0, 900, 'Water out of the way');
  yield* go(c, 22.4);
  yield* jump(c, 1, { steerUntil: 25.6 });
  c.flag('earthOff');
  yield* go(c, 33);
};

const fire = function* (c) {
  yield* until(c, () => c.has('shelf') && c.ent('innerDoor').s.open >= 150, 0, 3000, 'the inner door');
  yield* go(c, 4.4);
  yield* jump(c, -1, { steerUntil: 1.2 }); // over crate A into the lava (gem)
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing in the lava');
  yield* push(c, 'crateA', 1, () => crateAOnLeft(c), 18.7);
  c.flag('crateA');
  yield* go(c, 16.5);
  yield* until(c, () => c.has('flipped'), 0, 6000, 'Earth over the bridge');
  yield* westUpToBridge(c);
  yield* go(c, 25.4);
  yield* go(c, 26.6); // wait on the east step: crate B passes underneath
  yield* until(c, () => c.has('crateB') && c.player('air').x > 30 * TILE, 0, 4000, 'crate B and Air');
  yield* go(c, 35);
};


// ---------------------------------------------------------------- shortcuts that must fail
// 1. At the end Earth hops off without waiting for crate B: crate A alone is heavier than an
//    empty platform, so the left side sinks, the east key drops and the east door shuts.
const earthNoCrateB = function* (c) {
  yield* until(c, () => on(c, 'westKey') && c.ent('westDoor').s.open >= 150, 0, 900, 'the west door');
  yield* go(c, 11.5);
  yield* jump(c, -1, { steerUntil: 9.5 });
  c.flag('shelf');
  yield* until(c, () => c.has('crateA'), 0, 4000, 'crate A');
  yield* go(c, 11.6);
  yield* go(c, 13.6);
  yield* westUpToBridge(c);
  yield* go(c, 22.6);
  yield* drop(c);
  c.flag('flipped');
  yield* until(c, () => c.has('waterOff') && c.has('airOff'), 0, 4000, 'the others off the rope');
  yield* wait(c, 30);
  yield* jump(c, 1, { steerUntil: 25.6 });
  c.flag('crateB'); // nobody fetched it: Earth just leaves
  yield* go(c, 33);
};
const waterNoCrateB = function* (c) {
  yield* wait(c, 10);
  yield* jump(c, 1, { steerUntil: 21.4 });
  c.flag('waterOn');
  yield* until(c, () => c.has('flipped'), 0, 8000, 'flip');
  yield* jump(c, 0);
  c.flag('waterOff');
  yield* go(c, 25.4);
  yield* go(c, 26.6);
  yield* until(c, () => c.player('fire').x > 30 * TILE, 0, 2000, 'Fire ahead');
  yield* go(c, 34);
};
const airNoCrateB = function* (c) {
  yield* until(c, () => c.has('waterOn') && c.ent('beam').s.d > 30, 0, 600, 'the right platform to rise');
  yield* go(c, 25.5);
  yield* jump(c, -1, { hold: 6, steerUntil: 24.2 });
  c.flag('airOn');
  yield* until(c, () => c.has('flipped') && c.has('waterOff'), 0, 8000, 'the tip');
  yield* go(c, 25.6);
  c.flag('airOff');
  yield* until(c, () => c.has('crateB'), 0, 4000, 'Earth to leave');
  yield* go(c, 36);
};
const fireNoCrateB = function* (c) {
  yield* until(c, () => c.has('shelf') && c.ent('innerDoor').s.open >= 150, 0, 3000, 'the inner door');
  yield* go(c, 4.4);
  yield* jump(c, -1, { steerUntil: 1.2 });
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'lava');
  yield* push(c, 'crateA', 1, () => crateAOnLeft(c), 18.7);
  c.flag('crateA');
  yield* go(c, 16.5);
  yield* until(c, () => c.has('flipped'), 0, 6000, 'the tip');
  yield* westUpToBridge(c);
  yield* go(c, 25.4);
  yield* go(c, 26.6);
  yield* until(c, () => c.has('crateB') && c.player('air').x > 30 * TILE, 0, 4000, 'Air ahead');
  yield* go(c, 35);
};

// 2. Water and Air hold the west door properly, but Earth never goes up on the shelf: Fire goes
//    for crate A alone, and with nothing heavy on the shelf the inner door stays shut.
const earthStaysOut = function* (c) {
  yield* wait(c, 3000);
};
const fireAlone = function* (c) {
  yield* until(c, () => on(c, 'westKey') && c.ent('westDoor').s.open >= 150, 0, 900, 'the west door');
  yield* go(c, 4.4);
  yield* jump(c, -1, { steerUntil: 1.2 });
  yield* push(c, 'crateA', 1, () => crateAOnLeft(c), 18.7);
};

// 3. Water rides up and Air is the counterweight: half a weight cannot hold one up, so the right
//    platform sinks under Water, the west key never stays pressed and the west door stays shut.
const airCounterweight = function* (c) {
  yield* go(c, 23.0);
  yield* jump(c, -1, { hold: 6, steerUntil: 20.4 });
  c.flag('airDown');
  yield* wait(c, 3000);
};
const waterAloft = function* (c) {
  yield* until(c, () => c.has('airDown') && c.ent('beam').s.d > 30, 0, 600, 'the right platform to rise');
  yield* westUpToBridge(c);
  yield* go(c, 23.5);
  yield* drop(c); // down on to the raised right platform: 1 against Air's half
  yield* wait(c, 3000);
};
// Earth and Fire need the west door held open for the whole errand (crate A has to come back
// out through it), so they wait for it to stay open for two seconds.
const earthWaits = function* (c) {
  yield* go(c, 13.6);
  let held = 0;
  const heldOpen = () => (held = c.ent('westDoor').s.open >= 150 ? held + 1 : 0) >= 120;
  yield* until(c, heldOpen, 0, 2400, 'the west door to stay open');
  yield* go(c, 11.5);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        {
          name: 'Earth hops off at the end with no crate B to take his place',
          scripts: { fire: fireNoCrateB, air: airNoCrateB, water: waterNoCrateB, earth: earthNoCrateB },
          maxTicks: 6000,
        },
        {
          name: 'Fire goes for crate A while Earth stays out of the closet',
          scripts: { earth: earthStaysOut, air, water, fire: fireAlone },
          maxTicks: 3000,
        },
        {
          name: 'Water rides up into the west key with Air as her counterweight',
          scripts: { air: airCounterweight, water: waterAloft, earth: earthWaits },
          maxTicks: 3000,
        },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      earth: 'The heavy one: holds the heavy plate on the shelf that lets Fire reach crate A, then tips the rope back and is the weight crate B replaces.',
      fire: 'Wades the lava behind the inner door and floats crate A out on to the left platform.',
      water: 'The counterweight that holds Air aloft, then wades the water at the far end and floats crate B out on to the right platform.',
      air: 'Half a weight on a rope: the only one a single partner can hold up in the west key.',
    },
  },
};
