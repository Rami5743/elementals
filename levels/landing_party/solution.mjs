// Landing Party: each flight's launch gate and its landing hang on one key, in opposite senses.
// Held, the gate is open and the landing is drawn in; let go, the gate shuts and the landing slides
// out. So the keyholder lets go while the glider is already in the air. Earth keys the first flight
// (Air carries Fire to the tower), Fire runs out Earth's drawbridge from a lava seat, then keys the
// second flight from another (Air carries Earth down to the far room), and Earth's heavy plate runs
// out the last drawbridge for Fire.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

export const P = (c, el) => c.player(el);
export const open = (c, id) => c.ent(id).s.open;
export const onHead = (c, rider, carrier) => {
  const r = P(c, rider), k = P(c, carrier);
  return Math.abs(r.y + 30 - k.y) < 3 && Math.abs(r.x - k.x) < 20;
};

/** Drop through the one-way ledge underfoot (a fresh Down press), and wait to land. */
export function* dropThrough(c) {
  yield 0;
  for (let t = 0; t < 6; t++) yield IN_DOWN;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing after the drop');
}

/** Jump straight up at column x for a gem overhead, and land again. */
export function* gemHop(c, x, id) {
  if (x !== null) yield* go(c, x, { tol: 3 });
  yield 0; yield 0;
  yield* until(c, () => c.me.grounded === 0, IN_JUMP, 20, 'gem hop');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 120, 'gem hop landing');
  if (!c.ent(id).s.gone) throw new Error(`${c.me.element} missed ${id}`);
}

/** Air's flight: run toward `dir`, jump, hold Jump to glide, steer until grounded. */
export function* fly(c, dir, steerWhile = () => true) {
  const d = dir > 0 ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.grounded === 0, d | IN_JUMP, 30, 'take-off');
  for (let t = 0; t < 600; t++) {
    if (c.me.grounded === 1) return;
    yield IN_JUMP | (steerWhile() ? d : 0);
  }
  throw new Error(`${c.me.element} never landed`);
}

/** Jump straight up and steer onto a ledge above at column x (for the climbs in the tower). */
export function* hopUp(c, x) {
  yield* go(c, x, { tol: 3 });
  const y0 = c.bottom;
  yield 0; yield 0; // release Jump first: a jump starts only on a fresh press
  yield* until(c, () => c.me.grounded === 0, IN_JUMP, 20, 'hop');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 120, 'hop landing');
  if (c.bottom >= y0) throw new Error(`${c.me.element} did not get up at x=${x}`);
}


/** Climb onto the carrier's head: stand beside her, jump straight up, steer over her once above her
 *  head, and land on it. */
export function* mount(c, carrier, side) {
  const k = () => P(c, carrier);
  yield* go(c, (k().x + 10 + side * 30 - 16) / TILE, { tol: 3 });
  yield* until(c, () => c.me.grounded === 0, IN_JUMP, 20, 'jump to mount');
  for (let t = 0; t < 120; t++) {
    if (c.me.grounded === 1) break;
    const above = c.bottom < k().y - 2;
    const dx = (k().x + 10) - c.cx;
    yield IN_JUMP | (above && Math.abs(dx) > 2 ? (dx > 0 ? IN_RIGHT : IN_LEFT) : 0);
  }
  if (!onHead(c, c.me.element, carrier)) throw new Error(`${c.me.element} missed ${carrier}'s head`);
}

// ---------------------------------------------------------------- Earth
/** @type {import('../../kit.mjs').Script} */
export function* earthScript(c, release1 = () => P(c, 'air').x > 12.5 * TILE && P(c, 'air').grounded === 0, slip1 = null,
  release3 = () => c.has('fireOnAir3') && P(c, 'air').x < 24.5 * TILE && P(c, 'air').grounded === 0, slip3 = null) {
  // 1. the key of the first flight: the heavy plate in the launch room
  yield* go(c, 3, { tol: 3 });
  if (slip1) yield* slip1(c); // (recovery.mjs plays mistakes here)
  // 2. let go while the glider is over the chasm: the gate shuts, the landing slides out
  yield* until(c, release1, 0, FOREVER, 'the flight to clear the gate');
  c.flag('released1');
  yield* until(c, () => c.me.y > 5 * TILE && c.me.grounded === 1, IN_LEFT, 200, 'down to the ledge');
  yield* dropThrough(c);
  // 3. wait at the corridor door for Fire to run out the drawbridge, then walk it to the tower
  yield* go(c, 9);
  yield* until(c, () => open(c, 'b1') <= 8, 0, FOREVER, 'the drawbridge');
  yield* go(c, 30);
  c.flag('earthInTower');
  // 4. down the shaft into the second launch room
  yield* go(c, 35, { tol: 3 });
  while (c.me.y < 13 * TILE) yield* dropThrough(c);
  yield* gemHop(c, 30, 'gem_earth');                 // Earth's gem, up under the roof
  yield* go(c, 32, { tol: 3 });
  // 5. onto Air's head for the second flight
  yield* until(c, () => c.has('airReady2'), 0, FOREVER, 'Air in place');
  yield* mount(c, 'air', -1);
  c.flag('earthOnAir');
  // 6. ride the flight down to the far room
  yield* until(c, () => P(c, 'air').grounded === 1 && P(c, 'air').y > 17 * TILE, 0, FOREVER, 'landing');
  yield* until(c, () => c.has('airInFar'), 0, FOREVER, 'into the far room');
  // 7. off Air's head onto the heavy plate here: from this side it is the key of the second gate
  //    and the landing, so Earth keys the third flight, the one that brings Fire
  yield* until(c, () => c.me.grounded === 1 && !onHead(c, 'earth', 'air'), IN_LEFT, 60, 'off Air');
  yield* go(c, 5, { tol: 3 });
  if (slip3) yield* slip3(c); // (recovery.mjs plays mistakes here)
  // 8. let go while Air and Fire are over the lower chasm, coming this way
  yield* until(c, release3, 0, FOREVER, 'the third flight to clear the gate');
  c.flag('released3');
  yield* go(c, 1, { tol: 3 });
}
/** @type {import('../../kit.mjs').Script} */
export const earth = (c) => earthScript(c);

// ---------------------------------------------------------------- Fire
/** @type {import('../../kit.mjs').Script} */
export function* fireScript(c, release2 = () => P(c, 'air').x < 24.5 * TILE && P(c, 'air').grounded === 0, wrongSeat = null, slip2 = null) {
  // 1. onto Air's head once she is in place
  yield* until(c, () => c.has('airReady1'), 0, FOREVER, 'Air in place');
  yield* mount(c, 'air', -1);
  c.flag('fireOnAir');
  // 2. ride the first flight; off Air's head once she has walked into the tower
  yield* until(c, () => c.has('airInTower'), 0, FOREVER, 'into the tower');
  yield* until(c, () => c.me.grounded === 1 && !onHead(c, 'fire', 'air'), IN_RIGHT, 60, 'off Air');
  if (wrongSeat) yield* wrongSeat(c); // (recovery.mjs plays mistakes here)
  // 3. the lava seat that runs out Earth's drawbridge
  yield* go(c, 37, { tol: 4 });
  yield* waitFlag(c, 'earthInTower');
  // 4. down to the second launch room, into the second lava seat: the gate opens, the landing goes in
  yield* go(c, 35, { tol: 3 });
  while (c.me.y < 13 * TILE) yield* dropThrough(c);
  yield* go(c, 37, { tol: 4 });
  if (slip2) yield* slip2(c); // (recovery.mjs plays mistakes here)
  // 5. let go while the glider is over the lower chasm
  yield* until(c, release2, 0, FOREVER, 'the flight to clear the gate');
  c.flag('released2');
  // 6. up out of the seat (his gem is overhead), and wait for Air to come back for him
  yield* gemHop(c, 36, 'gem_fire');
  yield* until(c, () => c.has('airBack'), 0, FOREVER, 'Air back');
  yield* mount(c, 'air', 1);
  c.flag('fireOnAir3');
  // 7. ride the third flight; off Air's head in the far room, into his door
  yield* until(c, () => c.has('airHome'), 0, FOREVER, 'into the far room');
  yield* until(c, () => c.me.grounded === 1 && !onHead(c, 'fire', 'air'), IN_LEFT, 60, 'off Air');
  yield* go(c, 2, { tol: 3 });
}
/** @type {import('../../kit.mjs').Script} */
export const fire = (c) => fireScript(c);

// ---------------------------------------------------------------- Air
/** The intended launches: wait for the gate to be right up, then jump out of it and glide. */
export function* jumpOut1(c) {
  yield* until(c, () => open(c, 'g1') >= 96, 0, FOREVER, 'the launch gate');
  yield* fly(c, 1);
}
export function* jumpOut2(c) {
  yield* until(c, () => open(c, 'g2') >= 96, 0, FOREVER, 'the second gate');
  yield* until(c, () => c.tx <= 28.8, IN_LEFT, 120, 'run-up');
  yield* fly(c, -1);
}

/** Air's part, with the two launches as parameters (the shortcut scripts swap in their own). */
export function* airScript(c, launch1 = jumpOut1, launch2 = jumpOut2, launch3 = jumpOut2) {
  // 1. stand under the high part of the roof for Fire to climb on
  yield* go(c, 8, { tol: 3 });
  yield* gemHop(c, null, 'gem_air');                 // Air's gem, up under the high roof
  c.flag('airReady1');
  yield* until(c, () => c.has('fireOnAir') && onHead(c, 'fire', 'air'), 0, FOREVER, 'Fire on my head');
  // 2. the first flight: out of the gate, over the chasm, onto the landing as it shuts
  yield* launch1(c);
  // 3. into the tower
  yield* go(c, 28, { tol: 3 });
  c.flag('airInTower');
  yield* waitFlag(c, 'earthInTower');
  // 4. down the shaft, wait in the second launch room for Earth
  yield* until(c, () => P(c, 'fire').y > 12 * TILE || c.me.x > 36 * TILE, 0, FOREVER, 'Fire ahead');
  yield* go(c, 35, { tol: 3 });
  while (c.me.y < 13 * TILE) yield* dropThrough(c);
  yield* airFromLaunchRoom2(c, launch2, launch3);
}
/** From the second launch room on: take Earth aboard, the second flight, the far room. */
export function* airFromLaunchRoom2(c, launch2 = jumpOut2, launch3 = jumpOut2) {
  yield* go(c, 33, { tol: 3 });
  c.flag('airReady2');
  yield* until(c, () => c.has('earthOnAir') && onHead(c, 'earth', 'air'), 0, FOREVER, 'Earth on my head');
  // 5. the second flight, leftward and down to the far room
  yield* launch2(c);
  yield* go(c, 6, { tol: 3 });
  c.flag('airInFar');
  yield* until(c, () => !onHead(c, 'earth', 'air'), 0, FOREVER, 'Earth off');
  // 6. back for Fire: up the shaft to the high opening and glide home to the tower's bottom room
  yield* airBackToTower(c);
  yield* airFromBottomRoom(c, launch3);
}
/** From the far room: up the two ledges to the high opening, jump off its sill and glide east,
 *  into the tower's bottom room (the low breeze by its door catches a short glide). */
export function* airBackToTower(c) {
  yield* hopUp(c, 8);
  yield* hopUp(c, 8);
  yield* until(c, () => c.me.x >= 9.95 * TILE, IN_RIGHT, 120, 'to the sill');
  for (let t = 0; t < 600; t++) {
    if (t > 5 && c.me.grounded === 1) break;
    yield IN_RIGHT | IN_JUMP;
  }
  if (c.me.x < 26 * TILE) throw new Error('Air did not make it back to the tower');
}
/** From the tower's bottom room: up to the launch room, Fire aboard, the third flight. */
export function* airFromBottomRoom(c, launch3 = jumpOut2) {
  yield* go(c, 31, { tol: 3 });
  yield* hopUp(c, 31);
  yield* hopUp(c, 31);
  yield* go(c, 33, { tol: 3 });
  c.flag('airBack');
  yield* until(c, () => c.has('fireOnAir3') && onHead(c, 'fire', 'air'), 0, FOREVER, 'Fire on my head');
  yield* launch3(c);
  yield* go(c, 3, { tol: 3 });
  c.flag('airHome');
  yield* until(c, () => !onHead(c, 'fire', 'air'), 0, FOREVER, 'Fire off');
}
/** @type {import('../../kit.mjs').Script} */
export const air = (c) => airScript(c);

// ---------------------------------------------------------------- shortcuts that must fail
/** Hold the gate with the stack's own heads: walk into the gateway, let the key go (the gate comes
 *  down onto the rider and the landing shuts), then walk off the sill and glide for it. With the
 *  gate resting on the rider there is no jump, and a glide from the sill falls short. */
const parkThenWalkOff = (lip, dir, flag, gate) => function* (c) {
  const d = dir > 0 ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => open(c, gate) >= 96, 0, FOREVER, 'the gate');
  // creep up to the lip of the sludge sill, overhanging it by a pixel or two
  const edge = () => (dir > 0 ? c.me.x + 20 - lip * TILE : lip * TILE - c.me.x);
  yield* go(c, lip - dir * 1.5, { tol: 3 });
  for (let t = 0; t < 200 && edge() < -6; t++) yield d;
  for (let t = 0; t < 200 && edge() < 1; t++) yield t % 3 === 0 ? d : 0;
  yield* wait(c, 10);
  c.flag(flag);
  yield* until(c, () => open(c, gate) < 90, 0, 300, 'the gate to come down on us');
  yield* wait(c, 40);
  // off the lip with Jump held all the way (a coyote jump if there is any headroom)
  for (let t = 0; t < 20 && c.me.grounded === 1; t++) yield d | (t > 1 ? IN_JUMP : 0);
  for (let t = 0; t < 600 && c.me.grounded === 0; t++) yield IN_JUMP | d;
};
const doorstop1 = {
  name: 'The stack holds the first gate on its head while Earth lets go, then glides off the sill',
  scripts: {
    earth: (c) => earthScript(c, () => c.has('parked1')),
    fire: (c) => fireScript(c),
    air: (c) => airScript(c, parkThenWalkOff(10, 1, 'parked1', 'g1')),
  },
};
/** Get Fire over without the flight: Air carries him down to Earth's corridor and out of its
 *  doorway into the low breeze over the upper chasm (the way a stranded Air comes home), hoping
 *  to glide from there to the landing. The doorway is one tile high and scrapes Fire off. */
const corridorRide = {
  name: "Air carries Fire down the stairwell and out through Earth's corridor to the breeze instead of flying him",
  maxTicks: 1500,
  scripts: {
    earth: function* (c) { yield* go(c, 9, { tol: 6 }); for (;;) yield 0; }, // out of the way, by the gate
    air: function* (c) {
      yield* until(c, () => P(c, 'earth').x > 8.4 * TILE, 0, 400, 'Earth by the gate');
      yield* go(c, 7, { tol: 3 });
      c.flag('airReady1');
      yield* until(c, () => onHead(c, 'fire', 'air'), 0, 400, 'Fire on my head');
      // the stack walks into the stairwell, drops to the corridor, and makes for the doorway
      yield* until(c, () => c.me.y > 5 * TILE && c.me.grounded === 1, IN_LEFT, 300, 'down the stairwell');
      yield* dropThrough(c);
      c.flag('stackLow');
      yield* until(c, () => c.me.x > 11 * TILE, IN_RIGHT, 300, 'out of the doorway');
      for (let t = 0; t < 600 && !(c.me.grounded === 1 && c.me.x > 19 * TILE); t++) yield IN_RIGHT | IN_JUMP;
      yield* go(c, 30);
    },
    fire: function* (c) {
      yield* until(c, () => c.has('airReady1'), 0, 400, 'Air in place');
      yield* mount(c, 'air', -1);
      yield* until(c, () => c.me.x > 26 * TILE, 0, 1200, 'the tower');
    },
  },
};
const doorstop3 = {
  name: 'The stack holds the second gate on its head while Earth lets go from the far room, then glides off the sill',
  scripts: {
    earth: (c) => earthScript(c, undefined, null, () => c.has('parked3')),
    fire: (c) => fireScript(c),
    air: (c) => airScript(c, undefined, undefined, parkThenWalkOff(27, -1, 'parked3', 'g2')),
  },
};
const doorstop2 = {
  name: 'The stack holds the second gate on its head while Fire lets go, then glides off the sill',
  scripts: {
    earth: (c) => earthScript(c),
    fire: (c) => fireScript(c, () => c.has('parked2')),
    air: (c) => airScript(c, undefined, parkThenWalkOff(27, -1, 'parked2', 'g2')),
  },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth', 'air'],
      scripts: { fire, earth, air },
      shortcuts: [doorstop1, doorstop2, doorstop3, corridorRide],
    },
  ],
  roles: {
    'fire,earth,air': {
      earth: 'Keys the first flight from the heavy plate and lets go in mid-air, then flies the second and holds the last drawbridge.',
      fire: 'Rides the first flight, runs out Earth\'s drawbridge from a lava seat, then keys the second flight from another and lets go in mid-air.',
      air: 'Flies both crossings, Fire on her head the first time and Earth the second.',
    },
  },
};
