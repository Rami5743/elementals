// Night Shift: the hush gate (x24) opens only while no key anywhere is held: not the lever in the
// first room, not Earth's plate, not Water's seat, not Fire's seat. Plain scripts, sequenced with flags.
import { TILE, IN_RIGHT, IN_LEFT, go, drop, interact, jump, until, waitFlag } from '../../kit.mjs';

export const G = { g1: 8, g2: 16, hush: 24, g4: 30 }; // the hole under each gate; the gate hangs one column east of it
export const isOpen = (c, id) => c.ent(id).s.open >= 92;

/** Wait for the gate to be open, then hop the hole under it. */
export function* cross(c, id, dir = 1, what = id) {
  const gx = G[id];
  if (dir > 0 ? c.tx > gx + 1 : c.tx < gx) return; // already through (lets a script resume mid-level)
  yield* go(c, gx - dir);
  yield* until(c, () => isOpen(c, id), 0, 3000, `${what} to open`);
  yield* jump(c, dir, { hold: 12, steerUntil: gx + dir });
  yield* go(c, gx + 2 * dir);
}
/** Into a seat: stand on its grating and drop. */
export function* sit(c, x) {
  yield* go(c, x);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, 0, 120, 'to land in the seat');
}
/** Out of a seat: jump up through the grating. */
export function* stand(c) {
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 17 * TILE + 1, 0, 120, 'to stand on the grating');
}

/** @type {import('../../kit.mjs').Script} */
export function* water(c) {
  yield* cross(c, 'g1', 1, 'the lever gate');
  yield* go(c, 15);
  c.flag('w_r1');
  yield* waitFlag(c, 'e_on');
  yield* cross(c, 'g2');
  yield* sit(c, 20); // G1 opens again for whoever threw the lever off
  c.flag('w_seat');
  yield* waitFlag(c, 'f_r2');
  yield* stand(c);
  c.flag('w_up');
  yield* waitFlag(c, 'f_r3'); // Fire goes through the hush first
  yield* cross(c, 'hush', 1, 'the hush');
  yield* go(c, 28);
  c.flag('w_r3');
  yield* jump(c, 0); // the gem in the room past the hush
  yield* go(c, 27);
  yield* waitFlag(c, 'f_r4');
  yield* cross(c, 'g4');
  yield* go(c, 33);
  c.flag('w_home');
  yield* until(c, () => false, 0, 6000, 'the end');
}

/** @type {import('../../kit.mjs').Script} */
export function* earth(c) {
  yield* waitFlag(c, 'w_r1');
  yield* cross(c, 'g1', 1, 'the lever gate');
  yield* go(c, 14);
  c.flag('e_r1');
  yield* jump(c, 0); // the gem beside the plate
  yield* waitFlag(c, 'lever_off');
  yield* go(c, 12); // on the plate: G2 and G4 open
  c.flag('e_on');
  yield* waitFlag(c, 'w_up');
  yield* go(c, 14); // off: nothing is held anywhere, the hush opens
  c.flag('e_off');
  yield* waitFlag(c, 'w_r3');
  yield* go(c, 12); // on again: G4 opens for Fire and Water
  yield* waitFlag(c, 'f_seat');
  yield* waitFlag(c, 'w_home');
  yield* go(c, 14); // Fire's seat holds G2 now
  yield* cross(c, 'g2');
  yield* go(c, 22);
  c.flag('e_r2');
  yield* cross(c, 'hush', 1, 'the hush'); // Fire stands up for it
  yield* go(c, 28);
  c.flag('e_r3');
  yield* cross(c, 'g4'); // Fire sits down again for it
  yield* go(c, 32);
  c.flag('e_home');
  yield* until(c, () => false, 0, 6000, 'the end');
}

/** @type {import('../../kit.mjs').Script} */
export function* fire(c) {
  yield* waitFlag(c, 'e_r1');
  yield* go(c, 5);
  yield* jump(c, 0); // the gem over the first room
  yield* go(c, 4);
  yield* interact(c); // the lever off: G1 shuts with Fire inside
  c.flag('lever_off');
  yield* waitFlag(c, 'w_seat');
  yield* cross(c, 'g1', 1, "Water's seat to open G1");
  yield* cross(c, 'g2');
  yield* go(c, 22);
  c.flag('f_r2');
  yield* cross(c, 'hush', 1, 'the hush');
  yield* go(c, 29);
  c.flag('f_r3');
  yield* cross(c, 'g4', 1, "Earth's plate to open G4");
  yield* sit(c, 36); // holds G2 and G4 from the far side
  c.flag('f_r4');
  c.flag('f_seat');
  yield* waitFlag(c, 'e_r2');
  yield* stand(c); // silence again, for Earth
  yield* waitFlag(c, 'e_r3');
  yield* sit(c, 36); // G4 once more
  yield* waitFlag(c, 'e_home');
  yield* stand(c);
  yield* go(c, 38);
  yield* until(c, () => false, 0, 6000, 'the end');
}


// ---- Shortcuts that must fail ----------------------------------------------------------------
const forever = (c) => until(c, () => false, 0, 6000, 'the end');

// A. Nobody throws the lever: it holds G1 open, so everyone walks east, and waits at the hush.
const leverOn = {
  water: function* (c) { yield* cross(c, 'g1'); yield* go(c, 15); c.flag('a_w'); yield* waitFlag(c, 'a_on'); yield* cross(c, 'g2'); yield* go(c, 21); yield* cross(c, 'hush'); yield* go(c, 28); yield* cross(c, 'g4'); yield* go(c, 33); yield* forever(c); },
  earth: function* (c) { yield* waitFlag(c, 'a_w'); yield* cross(c, 'g1'); yield* go(c, 12); c.flag('a_on'); yield* waitFlag(c, 'a_f'); yield* go(c, 14); yield* cross(c, 'g2'); yield* go(c, 22); yield* cross(c, 'hush'); yield* cross(c, 'g4'); yield* go(c, 32); yield* forever(c); },
  fire: function* (c) { yield* waitFlag(c, 'a_on'); yield* cross(c, 'g1'); yield* cross(c, 'g2'); yield* go(c, 23); c.flag('a_f'); yield* cross(c, 'hush'); yield* cross(c, 'g4'); yield* go(c, 38); yield* forever(c); },
};

// B. Fire throws the lever off while Water stands under G1 (beyond its hole) to take the falling gate
//    on her head; then she walks on, and Fire tries to follow her through without her seat.
const holdG1 = {
  water: function* (c) { yield* cross(c, 'g1'); yield* go(c, 9); c.flag('b_w'); yield* waitFlag(c, 'b_f'); yield* go(c, 11); yield* forever(c); },
  earth: function* (c) { yield* waitFlag(c, 'b_w'); yield* go(c, 7); yield* jump(c, 1, { hold: 12, steerUntil: 10 }); yield* go(c, 14); c.flag('b_e'); yield* forever(c); },
  fire: function* (c) {
    yield* waitFlag(c, 'b_e'); yield* go(c, 4); yield* interact(c);
    yield* go(c, 7); yield* until(c, () => c.ent('g1').s.open < 90, 0, 300, 'G1 to fall on Water');
    c.flag('b_f'); yield* jump(c, 1, { hold: 12, steerUntil: 10 }); yield* go(c, 13); yield* forever(c);
  },
};

// C. The first silence is reached the right way; then Water stands under the hush (beyond its hole)
//    and Earth steps back on his plate, so the hush rests on her head while G2 and G4 are open, and
//    Fire tries to follow her through.
const holdHush = {
  water: function* (c) {
    yield* cross(c, 'g1'); yield* go(c, 15); c.flag('w_r1'); yield* waitFlag(c, 'e_on');
    yield* cross(c, 'g2'); yield* sit(c, 20); c.flag('w_seat'); yield* waitFlag(c, 'f_r2'); yield* stand(c); c.flag('c_up');
    yield* go(c, 23); yield* until(c, () => isOpen(c, 'hush'), 0, 600, 'silence');
    yield* jump(c, 1, { hold: 12, steerUntil: 25 }); yield* go(c, 25); c.flag('c_hold');
    yield* waitFlag(c, 'c_f'); yield* go(c, 28); yield* forever(c);
  },
  earth: function* (c) {
    yield* waitFlag(c, 'w_r1'); yield* cross(c, 'g1'); yield* go(c, 14); c.flag('e_r1'); yield* waitFlag(c, 'lever_off');
    yield* go(c, 12); c.flag('e_on'); yield* waitFlag(c, 'c_up');
    yield* go(c, 14); yield* waitFlag(c, 'c_hold'); yield* go(c, 12); yield* forever(c);
  },
  fire: function* (c) {
    yield* waitFlag(c, 'e_r1'); yield* go(c, 4); yield* interact(c); c.flag('lever_off'); yield* waitFlag(c, 'w_seat');
    yield* cross(c, 'g1'); yield* cross(c, 'g2'); yield* go(c, 22); c.flag('f_r2');
    yield* waitFlag(c, 'c_hold'); yield* until(c, () => c.ent('hush').s.open < 90, 0, 300, 'the hush to fall on Water');
    yield* go(c, 23); c.flag('c_f'); yield* jump(c, 1, { hold: 12, steerUntil: 26 }); yield* go(c, 28); yield* forever(c);
  },
};

// D. Earth opens G2 from his plate, Water steps under it (beyond its hole), Earth steps off so it
//    settles on her head, and she walks on while Fire tries to follow her through (walking, then
//    jumping): the gate hangs over the floor past the hole, so nobody can stand under it behind her.
const holdG2 = {
  earth: function* (c) { yield* cross(c, 'g1'); yield* go(c, 12); c.flag('d_on'); yield* waitFlag(c, 'd_wu'); yield* go(c, 14); c.flag('d_off'); yield* forever(c); },
  water: function* (c) {
    yield* waitFlag(c, 'd_on'); yield* cross(c, 'g1'); yield* go(c, 15); yield* until(c, () => isOpen(c, 'g2'), 0, 300, 'G2');
    yield* jump(c, 1, { hold: 12, steerUntil: 17 }); yield* go(c, 17); c.flag('d_wu');
    yield* waitFlag(c, 'd_off'); yield* until(c, () => c.ent('g2').s.open < 60, 0, 200, 'G2 to settle on her');
    c.flag('d_rest'); yield* go(c, 21); yield* forever(c);
  },
  fire: function* (c) {
    yield* waitFlag(c, 'd_on'); yield* go(c, 7); yield* jump(c, 1, { hold: 12, steerUntil: 10 }); yield* go(c, 15);
    yield* waitFlag(c, 'd_rest'); yield* until(c, () => c.tx > 18, IN_RIGHT, 30, 'to walk through');
  },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'nobody throws the lever off: everyone walks east and waits at the hush', scripts: leverOn, maxTicks: 3000 },
        { name: 'Water takes G1 on her head so Fire walks out without her seat', scripts: holdG1, maxTicks: 3000 },
        { name: 'Water takes the hush on her head while Earth keeps G2 and G4 open', scripts: holdHush, maxTicks: 3000 },
        { name: 'Water takes G2 on her head and Fire follows her through', scripts: holdG2, maxTicks: 2000 },
      ],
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
