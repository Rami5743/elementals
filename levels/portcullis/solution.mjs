// Portcullis: every gate is a 14-tile portcullis and a 3-tile shutter in one doorway, on the same
// keys. A door moves 4 px a tick, so the portcullis takes nearly two seconds to go right up or come
// right down, while the shutter takes under half a second.
//   Gates A and B: the shutter is inverted. Holding a key shuts it and raises the portcullis;
//   letting go raises the shutter and starts the portcullis down. The way is open only in the
//   second and a half after the key is LET GO, and only if it was held until the portcullis
//   was right up.
//   Gate C: the portcullis is inverted, so it is the other way round: open only in the second and
//   a half after a key is PRESSED, and only if the keys were all free long enough before.
// Keys (each in a place only its owner reaches or presses):
//   A (west -> middle): Earth's heavy plate in the west mud cellar; Air's turbine on the exit-room
//   loft, three gates away.
//   B (middle -> vault): Fire's plate in the lava cellar (middle); a heavy plate in the vault.
//   C (vault -> exit room): Water's plate in the water cellar (vault); Air's turbine again.
// Order (eight crossings):
//   1. Earth lets go: Water, Air and Fire through A. Earth is left behind.
//   2. Fire lets go: Water and Air through B. Fire is left behind (and stays in his cellar).
//   3. Water presses: Air through C. Water is left behind.
//   4. Air spins the turbine: Water through C at once. Air keeps spinning until A's portcullis is
//      right up and lets go: Earth through A.
//   5. Fire presses and lets go again: Earth through B.
//   6. Earth, on the heavy plate in the vault, lets go: Fire through B.
//   7. Air spins the turbine again: Earth and Fire through C.
import { IN_LEFT, TILE, go, run, jump, drop, until, wait, waitFlag } from '../../kit.mjs';

const FULL = 14 * TILE;
const up = (c, id) => c.ent(id).s.open >= FULL - 2; // a portcullis is right up
// the shutter is up far enough to hop under, the portcullis is still coming down
const windowOpen = (c, gate) => c.ent('shut' + gate).s.open >= 48 && c.ent('port' + gate).s.open >= 2.5 * TILE;
const at = (c, el, x) => Math.abs(c.player(el).x / TILE + 0.4 - (x + 0.5)) < 0.45;
const past = (c, el, x) => c.player(el).x > x * TILE;
const LIP = { A: 8, B: 21, C: 30 };

// wait at x0, and when the gate opens take a running hop over the pit under it, then walk on to x
function* crossGate(c, gate, x0, x, after = () => true) {
  const lip = LIP[gate];
  yield* go(c, x0, { noHop: true });
  yield* until(c, () => windowOpen(c, gate) && after(), 0, 4000, `gate ${gate} to open`);
  yield* run(c, lip + 0.1); // a running start: from a standstill Earth falls short
  yield* jump(c, 1, { hold: 14, steerUntil: lip + 2 });
  yield* go(c, x, { noHop: true });
}

// stand still until pred() holds
function* hold(c, pred, what) {
  yield* until(c, pred, 0, 5000, what);
}

// climb out of a cellar through the grating at gx
function* climbOut(c, gx) {
  yield* go(c, gx, { noHop: true });
  yield* jump(c, 1, { steerUntil: gx + 1 });
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
}

function* earthToKey(c) {
  yield* go(c, 1, { noHop: true });
  yield* drop(c); // into the mud cellar
  yield* go(c, 4, { noHop: true }); // through the mud, gem, onto the heavy key
  yield* hold(c, () => up(c, 'portA') && at(c, 'water', 7) && at(c, 'air', 6) && at(c, 'fire', 5), 'A up, party waiting');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthToKey(c);
  yield* go(c, 2, { noHop: true }); // 1. let go: the others go through
  yield* waitFlag(c, 'firePassedA');
  yield* climbOut(c, 1);
  yield* go(c, 7, { noHop: true });
  c.flag('earthAtA');
  yield* crossGate(c, 'A', 7, 20); // 4. Air lets go of the turbine, three gates away
  yield* crossGate(c, 'B', 20, 24); // 5. Fire lets go again; onto the heavy plate in the vault
  c.flag('earthOnVaultKey');
  yield* hold(c, () => up(c, 'portB') && at(c, 'fire', 20), 'B up, Fire waiting');
  yield* go(c, 29, { noHop: true }); // 6. let go, and on to the front of the queue at C
  c.flag('earthAtC');
  yield* crossGate(c, 'C', 29, 37); // 7. Air spins the turbine again
  c.flag('earthHome');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 7, { noHop: true });
  yield* crossGate(c, 'A', 7, 20);
  yield* crossGate(c, 'B', 20, 27); // 2. Fire lets go
  yield* drop(c); // into the water cellar
  yield* go(c, 25, { noHop: true }); // gem
  // 3. press when Air waits at C and its portcullis is right up, and hold until Air is through
  yield* hold(c, () => at(c, 'air', 29) && up(c, 'portC'), 'Air at C');
  yield* go(c, 24, { noHop: true });
  yield* hold(c, () => past(c, 'air', 32), 'Air through C');
  yield* go(c, 25.5, { noHop: true }); // let go
  yield* climbOut(c, 27);
  yield* go(c, 29, { noHop: true }); // the front of the queue at C
  c.flag('waterAtC');
  yield* crossGate(c, 'C', 29, 38); // 4. Air spins the turbine
  c.flag('waterHome');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 6, { noHop: true });
  yield* crossGate(c, 'A', 6, 19);
  yield* crossGate(c, 'B', 19, 29); // 2. Fire lets go
  yield* crossGate(c, 'C', 29, 36); // 3. Water presses
  yield* go(c, 37, { noHop: true });
  yield* jump(c, -1, { steerUntil: 35.3 }); // onto the loft, gem; wait clear of the turbine
  // 4. into the turbine when Water waits at C (she goes through at once) and C's portcullis is up;
  // keep spinning until A's portcullis is right up and Earth waits at A, then let go
  yield* hold(c, () => c.has('waterAtC') && up(c, 'portC'), 'Water at C');
  yield* until(c, () => c.ent('keyAir').s.on === 1, IN_LEFT, 200, 'the turbine'); yield* wait(c, 1);
  yield* hold(c, () => up(c, 'portA') && c.has('earthAtA'), 'A up, Earth waiting');
  yield* go(c, 35, { noHop: true });
  // 7. spin again when Earth, Water and Fire wait at C and its portcullis is right up
  yield* hold(c, () => at(c, 'earth', 29) && at(c, 'fire', 28) && up(c, 'portC'), 'Earth and Fire at C');
  yield* until(c, () => c.ent('keyAir').s.on === 1, IN_LEFT, 200, 'the turbine'); yield* wait(c, 1);
  yield* hold(c, () => c.has('fireHome'), 'everyone through C');
  yield* go(c, 35, { noHop: true }); // let go
  for (let t = 0; t < 300 && c.bottom < 13 * TILE; t++) yield t % 4 === 0 ? 2 : 0; // inch off the edge
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 15 * TILE - 1, 0, 200, 'down off the loft');
  yield* go(c, 36, { noHop: true });
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 5, { noHop: true });
  yield* crossGate(c, 'A', 5, 11);
  c.flag('firePassedA');
  yield* drop(c); // into the lava cellar
  yield* go(c, 16, { noHop: true }); // through the lava, gem, onto Fire's key
  yield* hold(c, () => up(c, 'portB') && at(c, 'water', 20) && at(c, 'air', 19), 'B up, Water and Air waiting');
  yield* go(c, 15, { noHop: true }); // 2. let go
  // 5. press again when Earth waits at B (after the window has closed), hold, let go
  yield* hold(c, () => at(c, 'earth', 20) && !windowOpen(c, 'B'), 'Earth at B');
  yield* go(c, 16, { noHop: true });
  yield* hold(c, () => up(c, 'portB'), 'B up');
  yield* go(c, 15, { noHop: true });
  yield* hold(c, () => c.has('earthOnVaultKey'), 'Earth on the vault key');
  yield* climbOut(c, 11);
  yield* go(c, 20, { noHop: true });
  yield* crossGate(c, 'B', 20, 26); // 6. Earth lets go
  yield* hold(c, () => c.has('earthAtC'), 'Earth in the queue');
  yield* go(c, 28, { noHop: true });
  yield* crossGate(c, 'C', 28, 35, () => past(c, 'earth', 30.5)); // 7. behind Earth, who is slower
  c.flag('fireHome');
};

// ---- Shortcuts that must fail --------------------------------------------------------------

// Earth lets go and runs for gate A in the window he opened, so Air never has to fetch him.
/** @type {import('../../kit.mjs').Script} */
const earthRacesA = function* (c) {
  yield* earthToKey(c);
  yield* climbOut(c, 1); // let go and run at once
  yield* until(c, () => c.tx >= 8.1, 2, 300, 'the lip of A');
  yield* jump(c, 1, { hold: 14, steerUntil: 10 });
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  if (c.tx < 10) throw new Error('earth missed the window at A');
  yield* crossGate(c, 'B', 20, 24);
};

// Fire lets go and runs for gate B in his own window, so nobody has to fetch him.
/** @type {import('../../kit.mjs').Script} */
const fireRacesB = function* (c) {
  yield* go(c, 5, { noHop: true });
  yield* crossGate(c, 'A', 5, 11);
  c.flag('firePassedA');
  yield* drop(c);
  yield* go(c, 16, { noHop: true });
  yield* hold(c, () => up(c, 'portB') && at(c, 'water', 20) && at(c, 'air', 19), 'B up, Water and Air waiting');
  yield* climbOut(c, 11); // let go and run at once
  yield* until(c, () => c.tx >= 21.1, 2, 300, 'the lip of B');
  yield* jump(c, 1, { hold: 14, steerUntil: 23 });
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  if (c.tx < 23) throw new Error('fire missed the window at B');
  yield* go(c, 27, { noHop: true });
  yield* crossGate(c, 'C', 27, 36);
};

// Water taps her key (C opens on a press) and runs for C before it shuts, so she needs nobody.
/** @type {import('../../kit.mjs').Script} */
const waterTapsAndRunsC = function* (c) {
  yield* go(c, 7, { noHop: true });
  yield* crossGate(c, 'A', 7, 20);
  yield* crossGate(c, 'B', 20, 27);
  yield* drop(c);
  yield* go(c, 25, { noHop: true });
  yield* hold(c, () => up(c, 'portC'), 'C right up');
  yield* go(c, 24, { noHop: true }); // press...
  yield* climbOut(c, 27); // ...and run at once
  yield* until(c, () => c.tx >= 30.1, 2, 300, 'the lip of C');
  yield* jump(c, 1, { hold: 14, steerUntil: 32 });
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  if (c.tx < 32) throw new Error('water missed the window at C');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth lets go and runs for the window himself', scripts: { fire, water, earth: earthRacesA, air } },
        { name: 'Fire lets go and runs for the window himself', scripts: { fire: fireRacesB, water, earth, air } },
        { name: 'Water taps her key and runs for the last gate', scripts: { fire, water: waterTapsAndRunsC, earth, air } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      earth: 'Heavy: lets the others through the first gate from the mud cellar, and later, on the heavy plate in the vault, fetches Fire through the second.',
      air: 'Goes three gates ahead to the turbine on the exit-room loft: spinning it fetches Water through the last gate, letting go fetches Earth through the first, and spinning it again fetches Earth and Fire through the last.',
      fire: 'Wades the lava cellar to the middle key of the second gate: lets Water and Air through, then Earth, and is fetched last.',
      water: 'Wades the water cellar in the vault to the key of the last gate, sends Air on ahead to the turbine, and goes through on its first spin.',
    },
  },
};
