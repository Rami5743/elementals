// Night Shift: the hush gate (x24) opens only while no key anywhere is held: not the lever in the
// first room, not Earth's plate, not Water's seat, not Fire's seat. Plain scripts, sequenced with flags.
import { TILE, go, drop, interact, jump, until, waitFlag } from '../../kit.mjs';

const G = { g1: 8, g2: 16, hush: 24, g4: 30 };
const isOpen = (c, id) => c.ent(id).s.open >= 92;

/** Wait for the gate to be open, then hop the hole under it. */
function* cross(c, id, dir = 1, what = id) {
  const gx = G[id];
  yield* go(c, gx - dir);
  yield* until(c, () => isOpen(c, id), 0, 3000, `${what} to open`);
  yield* jump(c, dir, { hold: 12, steerUntil: gx + dir });
  yield* go(c, gx + dir);
}
/** Into a seat: stand on its grating and drop. */
function* sit(c, x) {
  yield* go(c, x);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, 0, 120, 'to land in the seat');
}
/** Out of a seat: jump up through the grating. */
function* stand(c) {
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 17 * TILE + 1, 0, 120, 'to stand on the grating');
}

/** @type {import('../../kit.mjs').Script} */
function* water(c) {
  yield* cross(c, 'g1', 1, 'the lever gate');
  yield* go(c, 14);
  c.flag('w_r1');
  yield* waitFlag(c, 'e_on');
  yield* cross(c, 'g2');
  yield* sit(c, 19); // G1 opens again for whoever threw the lever off
  c.flag('w_seat');
  yield* waitFlag(c, 'f_r2');
  yield* stand(c);
  c.flag('w_up');
  yield* waitFlag(c, 'f_r3'); // Fire goes through the hush first
  yield* cross(c, 'hush', 1, 'the hush');
  yield* go(c, 26);
  c.flag('w_r3');
  yield* waitFlag(c, 'f_r4');
  yield* cross(c, 'g4');
  yield* go(c, 32);
  c.flag('w_home');
  yield* until(c, () => false, 0, 6000, 'the end');
}

/** @type {import('../../kit.mjs').Script} */
function* earth(c) {
  yield* waitFlag(c, 'w_r1');
  yield* cross(c, 'g1', 1, 'the lever gate');
  yield* go(c, 11);
  c.flag('e_r1');
  yield* waitFlag(c, 'lever_off');
  yield* go(c, 10); // on the plate: G2 and G4 open
  c.flag('e_on');
  yield* waitFlag(c, 'w_up');
  yield* go(c, 12); // off: nothing is held anywhere, the hush opens
  c.flag('e_off');
  yield* waitFlag(c, 'w_r3');
  yield* go(c, 10); // on again: G4 opens for Fire and Water
  yield* waitFlag(c, 'f_seat');
  yield* waitFlag(c, 'w_home');
  yield* go(c, 12); // Fire's seat holds G2 now
  yield* cross(c, 'g2');
  yield* go(c, 22);
  c.flag('e_r2');
  yield* cross(c, 'hush', 1, 'the hush'); // Fire stands up for it
  yield* go(c, 27);
  c.flag('e_r3');
  yield* cross(c, 'g4'); // Fire sits down again for it
  yield* go(c, 31);
  c.flag('e_home');
  yield* until(c, () => false, 0, 6000, 'the end');
}

/** @type {import('../../kit.mjs').Script} */
function* fire(c) {
  yield* waitFlag(c, 'e_r1');
  yield* go(c, 3);
  yield* interact(c); // the lever off: G1 shuts with Fire inside
  c.flag('lever_off');
  yield* waitFlag(c, 'w_seat');
  yield* cross(c, 'g1', 1, "Water's seat to open G1");
  yield* cross(c, 'g2');
  yield* go(c, 22);
  c.flag('f_r2');
  yield* cross(c, 'hush', 1, 'the hush');
  yield* go(c, 27);
  c.flag('f_r3');
  yield* cross(c, 'g4', 1, "Earth's plate to open G4");
  yield* sit(c, 35); // holds G2 and G4 from the far side
  c.flag('f_r4');
  c.flag('f_seat');
  yield* waitFlag(c, 'e_r2');
  yield* stand(c); // silence again, for Earth
  yield* waitFlag(c, 'e_r3');
  yield* sit(c, 35); // G4 once more
  yield* waitFlag(c, 'e_home');
  yield* stand(c);
  yield* go(c, 38);
  yield* until(c, () => false, 0, 6000, 'the end');
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Throws the lever off and is shut in by it; slips through the hush alone and keeps the far gate from his lava seat.',
      water: 'Sits in her water seat to let out whoever threw the lever.',
      earth: 'Holds the heavy plate that opens the gates on both sides of the hush.',
    },
  },
};
