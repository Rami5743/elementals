// Low Lintel: a door that comes down onto something stays at its height, and only ever comes down.
// One plate in the first room holds both doors up. Water has to keep the lake frozen from the far
// end, so when the plate is let go the lintel rests on Earth and the inner door on the stone, and
// the crate, which is as short as Air, comes last of all with Air behind it.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, until, waitFlag } from '../../kit.mjs';

const px = (x) => x * TILE;
const opened = (c, id) => c.ent(id).s.open;
const crate = (c) => c.ent('crate').s;
const stone = (c) => c.ent('stone').s;
const gateOpen = (c) => opened(c, 'gate') >= 90;

/** Over the sludge sill under the gate and into the door at x. */
function* home(c, x) {
  if (c.bottom > 19 * TILE) yield* jump(c, 1, { steerUntil: 33.6 }); // out of the pad's pit
  yield* go(c, 34);
  yield* jump(c, 1, { steerUntil: Math.min(x, 37) });
  yield* go(c, x);
}

/** Air: lays the crate on the plate, and at the end is the only one who can follow it under a door it has lowered. */
const air = function* (c) {
  // Air starts between the doors and cannot cross the lake until Water has frozen it
  yield* until(c, () => c.ent('pad').s.on === 1 && opened(c, 'lintel') >= 96, 0, 1500, 'the lake to freeze');
  yield* go(c, 6.7);
  yield* jump(c, -1, { steerUntil: 4.5 }); // over Earth on the plate
  yield* go(c, 4.5);
  yield* jump(c, -1, { steerUntil: 1.5 }); // and over the crate
  yield* go(c, 1.5);
  c.flag('air-behind-crate');
  yield* until(c, () => c.player('earth').x > px(6.2), 0, 600, 'Earth to step off the plate');
  yield* until(c, () => crate(c).x >= px(5) + 2, IN_RIGHT, 400, 'the crate onto the plate');
  yield* waitFlag(c, 'doorstop');
  // off the plate (both doors come down: onto Earth, and onto the stone), over the ice, under both doors
  yield* until(c, () => crate(c).x >= px(28) + 2, IN_RIGHT, 3000, 'the crate onto the light plate');
  yield* until(c, () => c.player('water').inDoor === 1, 0, 3000, 'Water home');
  yield* jump(c, 1, { steerUntil: 33.5 }); // over the crate, the stone and the pit, through the gem
  yield* home(c, 36);
};

/** Earth: fetches the stone back off its plate into the inner doorway, then holds the lintel up with its head. */
const earth = function* (c) {
  yield* go(c, 5.5); // hold the plate first: nothing else on this side can
  yield* waitFlag(c, 'air-behind-crate');
  yield* go(c, 7.5); // give the plate up to the crate
  yield* until(c, () => crate(c).x >= px(5) + 2 && opened(c, 'lintel') >= 96, 0, 600, 'the crate on the plate');
  yield* go(c, 27.4);
  yield* jump(c, 1, { steerUntil: 30.4 }); // over the stone
  yield* go(c, 30.4);
  yield* until(c, () => stone(c).x <= px(24) + 1, IN_LEFT, 2000, 'the stone back into the inner doorway');
  yield* jump(c, -1, { steerUntil: 22.5 }); // over it, out of room C
  yield* go(c, 18); // under the lintel while the crate still holds it up
  c.flag('doorstop');
  yield* until(c, () => crate(c).x + 28 >= c.me.x - 3, 0, 2000, 'the crate to reach the lintel');
  yield* go(c, 23.4); // step out ahead of the crate: the lintel comes down onto the crate
  // the crate has to be right behind before the stone leaves the inner doorway, or that door drops
  yield* until(c, () => crate(c).x + 28 >= c.me.x - 3, 0, 600, 'the crate behind Earth');
  yield* until(c, () => stone(c).x >= px(29) + 1, IN_RIGHT, 2000, 'the stone onto the heavy plate');
  yield* jump(c, 1, { steerUntil: 30.4 });
  yield* go(c, 30.4);
  yield* jump(c, 1, { steerUntil: 33.5 }); // over the pit with Water in it
  yield* go(c, 33.5);
  yield* until(c, () => gateOpen(c), 0, 2000, 'the gate');
  yield* home(c, 38);
};

/** Water: wades the lake while both doors are up, and keeps it frozen from the pit at the far end. */
const water = function* (c) {
  yield* until(c, () => opened(c, 'lintel') >= 96 && opened(c, 'inner') >= 96, 0, 3000, 'the doors to open');
  yield* go(c, 27.4);
  yield* jump(c, 1, { steerUntil: 31.5 }); // over the stone, down into the pit
  yield* go(c, 31.5);
  yield* until(c, () => c.player('earth').inDoor === 1, 0, 5000, 'Earth home');
  yield* jump(c, 1, { steerUntil: 33.5 });
  yield* home(c, 37);
};

// ---- shortcuts that must fail -------------------------------------------------------------------

/** The stone is left on its plate: nobody is under the inner door when the crate leaves the plate. */
const earthLeavesTheStone = function* (c) {
  yield* go(c, 5.5);
  yield* waitFlag(c, 'air-behind-crate');
  yield* go(c, 7.5);
  yield* until(c, () => crate(c).x >= px(5) + 2 && opened(c, 'lintel') >= 96, 0, 600, 'the crate on the plate');
  yield* go(c, 18);
  c.flag('doorstop');
  yield* until(c, () => crate(c).x + 28 >= c.me.x - 3, 0, 2000, 'the crate to reach the lintel');
  yield* go(c, 33); // the inner door has dropped to the floor
};

/** Air waits under the lintel instead of Earth, and Earth brings the crate. */
const airIsTheDoorstop = function* (c) {
  // the intended opening: over the ice, round Earth and the crate, crate onto the plate
  yield* until(c, () => c.ent('pad').s.on === 1 && opened(c, 'lintel') >= 96, 0, 1500, 'the lake to freeze');
  yield* go(c, 6.7);
  yield* jump(c, -1, { steerUntil: 4.5 });
  yield* go(c, 4.5);
  yield* jump(c, -1, { steerUntil: 1.5 });
  yield* go(c, 1.5);
  c.flag('air-behind-crate');
  yield* until(c, () => c.player('earth').x > px(6.2), 0, 600, 'Earth to step off the plate');
  yield* until(c, () => crate(c).x >= px(5) + 2, IN_RIGHT, 400, 'the crate onto the plate');
  // then, instead of Earth, Air stands under the lintel
  yield* until(c, () => c.has('stone-wedged'), 0, 3000, 'the stone in the inner doorway');
  yield* jump(c, 1, { steerUntil: 7.5 });
  yield* go(c, 18);
  c.flag('air-at-lintel');
  yield* until(c, () => crate(c).x + 28 >= c.me.x - 3, 0, 3000, 'the crate');
  yield* go(c, 22.6);
  yield* waitFlag(c, 'never');
};
const earthBringsTheCrate = function* (c) {
  yield* go(c, 5.5);
  yield* waitFlag(c, 'air-behind-crate');
  yield* go(c, 7.5);
  yield* until(c, () => crate(c).x >= px(5) + 2 && opened(c, 'lintel') >= 96, 0, 600, 'the crate on the plate');
  yield* go(c, 27.4); // stone into the inner doorway, as intended
  yield* jump(c, 1, { steerUntil: 30.4 });
  yield* go(c, 30.4);
  yield* until(c, () => stone(c).x <= px(24) + 1, IN_LEFT, 2000, 'the stone back into the inner doorway');
  yield* jump(c, -1, { steerUntil: 22.5 });
  yield* go(c, 16.5);
  c.flag('stone-wedged');
  yield* until(c, () => c.has('air-at-lintel'), 0, 1500, 'Air under the lintel');
  yield* go(c, 7.5);
  yield* jump(c, -1, { steerUntil: 3.5 }); // over the crate to its far side
  yield* go(c, 3.5);
  // off the plate, over the ice and under the lintel, which Air lets down onto the crate
  yield* until(c, () => c.tx >= 19.5, IN_RIGHT, 3000, 'Earth through the lintel behind the crate');
  yield* go(c, 33);
};

/** Water stands under the lintel instead of on the pad: the lake thaws and nobody else can cross it. */
const waterIsTheDoorstop = function* (c) {
  yield* until(c, () => opened(c, 'lintel') >= 96, 0, 600, 'the doors to open');
  yield* go(c, 18);
  c.flag('doorstop');
  yield* waitFlag(c, 'never');
};
const earthWithoutIce = function* (c) {
  yield* go(c, 5.5);
  yield* until(c, () => c.has('doorstop'), 0, 1500, 'Water under the lintel');
  yield* go(c, 27.4); // over the thawed lake
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth', 'air'],
      scripts: { water, earth, air },
      shortcuts: [
        { name: 'the stone stays on its plate, so nothing holds the inner door', scripts: { water, earth: earthLeavesTheStone, air }, maxTicks: 4000 },
        { name: 'Air holds the lintel and Earth brings the crate under it', scripts: { water, earth: earthBringsTheCrate, air: airIsTheDoorstop }, maxTicks: 5000 },
        { name: 'Water holds the lintel instead of freezing the lake', scripts: { water: waterIsTheDoorstop, earth: earthWithoutIce, air }, maxTicks: 2000 },
      ],
    },
  ],
  roles: {
    'water,earth,air': {
      water: 'Keeps the lake frozen from the pit beyond both doors, so she can never be the one under a door.',
      earth: 'Fetches the stone back off its plate into the inner doorway, then holds the lintel up with its own head while the crate leaves the plate.',
      air: 'Lays the crate on the plate, and brings it last: nobody taller can follow the crate under a door.',
    },
  },
};
