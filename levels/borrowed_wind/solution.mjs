import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, jump, until, wait } from '../../kit.mjs';

const X = (p) => (p.x + 11) / TILE;        // rough centre column of a player
const on = (c, id) => c.ent(id).s.on === 1;
const grounded = (p) => p.grounded === 1;

/** Air's centre column. */
const airX = (c) => X(c.player('air'));

/** Up the stairs at the west end of the chasm floor, onto the west bank. */
export function* climbWest(c) {
  let hold = 0;
  for (let t = 0; t < 600; t++) {
    if (grounded(c.me) && c.me.y < 15 * TILE && X(c.me) < 10.6) return;
    if (grounded(c.me) && hold <= -4) hold = 14;      // a full jump, after a short release
    yield IN_LEFT | (hold-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not climb out of the chasm (at ${X(c.me).toFixed(2)})`);
}

/** Earth: make the wind, give it up for the turbine door, then ride Air over on the turbine. */
export const earth = function* (c) {
  yield* go(c, 10.3);                                         // past Fire, to the lip
  yield* until(c, () => grounded(c.me) && c.me.y > 18 * TILE && X(c.me) > 13.5, IN_RIGHT, 600, 'Earth down the stairs');
  yield* go(c, 15);                                           // his gem on the chasm floor
  yield* climbWest(c);                                        // back up the stairs
  yield* go(c, 9);                                            // onto the heavy plate: the gale blows
  yield* until(c, () => c.has('fireHolds') && c.has('airAtDoor'), 0, 3000, 'Fire on the hold and Air at the turbine door');
  yield* go(c, 7.6);                                          // let go: the gale dies, the turbine door opens
  yield* until(c, () => c.has('airBack'), 0, 3000, 'Air to come back for him');
  yield* climbOnto(c, 'air');
  c.flag('aboard');
  yield* until(c, () => c.has('landed'), 0, 1200, 'Air to land on the east bank');
  yield* go(c, 28);                                           // off her head and into his door
};

/** Fire: cross on Earth's wind and hold the nook's inner door while Air is in there. */
export const fire = function* (c) {
  yield* until(c, () => X(c.player('earth')) > 6.5, 0, 600, 'Earth past');
  yield* go(c, 3);
  yield* jump(c, 0);                                          // his gem over the start
  yield* until(c, () => on(c, 'gale') && c.has('airOver'), 0, 3000, 'the gale and Air ahead');
  yield* go(c, 10.4);                                         // hop over Earth on his plate
  yield* until(c, () => grounded(c.me) && X(c.me) > 27.3, IN_RIGHT, 900, 'Fire across the chasm');
  yield* go(c, 29);                                           // the hold plate
  c.flag('fireHolds');
  yield* until(c, () => c.has('airOut'), 0, 3000, 'Air out of the nook');
  yield* go(c, 30);
};

/** Air: over on Earth's wind, wind the far turbine, fly back on it and carry Earth over. */
export const air = function* (c) {
  yield* until(c, () => on(c, 'gale'), 0, 900, 'the gale');
  yield* go(c, 10.4);                                         // hop over Earth on his plate
  yield* until(c, () => grounded(c.me) && X(c.me) > 27.3, IN_RIGHT, 900, 'Air across the chasm');
  c.flag('airOver');
  yield* go(c, 32);
  c.flag('airAtDoor');
  yield* until(c, () => c.ent('door_out').s.open >= 90 && c.ent('door_in').s.open >= 90, 0, 1200, 'both nook doors');
  yield* go(c, 36);
  yield* jump(c, 0, { hold: 12 });                            // her gem over the turbine
  yield* go(c, 37);                                           // the turbine
  yield* go(c, 32.5);
  c.flag('airOut');
  yield* go(c, 27.3);                                         // hop over Fire
  yield* until(c, () => X(c.me) < 10.35, IN_LEFT, 900, 'Air back over the west bank');
  yield* until(c, () => grounded(c.me) && c.me.y > 13 * TILE, 0, 300, 'Air to land beside the plate');
  c.flag('airBack');
  yield* until(c, () => c.has('aboard'), 0, 600, 'Earth aboard');
  yield* until(c, () => X(c.me) > 27.6, IN_RIGHT, 900, 'Air and Earth over the chasm');
  yield* until(c, () => grounded(c.me), 0, 200, 'Air to land');
  c.flag('landed');
  yield* until(c, () => X(c.player('earth')) > 27.9 && grounded(c.player('earth')), 0, 300, 'Earth off her head');
  yield* go(c, 27);
};

// --- Shortcuts that must fail -------------------------------------------------------------------

const idle = function* (c) { yield* wait(c, 10); };

/** Earth climbs on Air beside his plate and they set off on his own wind: it dies as he leaves it. */
const earthRidesOwnWind = function* (c) {
  yield* go(c, 9);
  yield* until(c, () => c.has('airReady'), 0, 600, 'Air beside the plate');
  yield* climbOnto(c, 'air');
  c.flag('aboard');
  yield* wait(c, 900);
};
const airFerriesOnPlateWind = function* (c) {
  yield* until(c, () => on(c, 'gale'), 0, 600, 'the gale');
  yield* go(c, 10.3);
  c.flag('airReady');
  yield* until(c, () => c.has('aboard'), 0, 600, 'Earth aboard');
  yield* go(c, 27.5, { max: 900 });
};

/** Earth keeps the wind; Fire holds the inner door; Air tries for the turbine through the outer one. */
const earthNeverLetsGo = function* (c) { yield* go(c, 9); yield* wait(c, 3000); };
const fireHoldsInner = function* (c) {
  yield* until(c, () => on(c, 'gale') && c.has('airOver'), 0, 900, 'the gale');
  yield* go(c, 10.4);
  yield* until(c, () => grounded(c.me) && X(c.me) > 27.3, IN_RIGHT, 900, 'Fire across');
  yield* go(c, 29);
  yield* wait(c, 3000);
};
const airTriesTurbine = function* (c) {
  yield* until(c, () => on(c, 'gale'), 0, 900, 'the gale');
  yield* go(c, 10.4);
  yield* until(c, () => grounded(c.me) && X(c.me) > 27.3, IN_RIGHT, 900, 'Air across');
  c.flag('airOver');
  yield* until(c, () => c.player('fire').x > 28.5 * TILE, 0, 900, 'Fire on the hold');
  yield* go(c, 37, { max: 600 });
};

/** All three down on the chasm floor under the east wall; Earth climbs a stack of Air and Fire. */
const stackBase = function* (c) {
  yield* go(c, 10.3);
  yield* until(c, () => grounded(c.me) && c.me.y > 18 * TILE && X(c.me) > 24, IN_RIGHT, 900, 'Air to the east wall');
  yield* go(c, 26);
  c.flag('baseReady');
  yield* wait(c, 1500);
};
const stackMiddle = function* (c) {
  yield* until(c, () => c.has('baseReady'), 0, 1200, 'the base');
  yield* until(c, () => grounded(c.me) && c.me.y > 18 * TILE && X(c.me) > 23, IN_RIGHT, 900, 'Fire down');
  yield* go(c, 24.6);
  yield* climbOnto(c, 'air');
  c.flag('middleReady');
  yield* wait(c, 1500);
};
const stackTop = function* (c) {
  yield* until(c, () => c.has('middleReady'), 0, 1500, 'the middle');
  yield* until(c, () => grounded(c.me) && c.me.y > 18 * TILE && X(c.me) > 22, IN_RIGHT, 900, 'Earth down');
  yield* go(c, 24.4);
  yield* climbOnto(c, 'fire');
  yield* jump(c, 1, { steerUntil: 29 });
  yield* go(c, 28, { max: 300 });
};

/** After Air has wound the turbine, Fire flies back on its wind and carries Earth instead. */
const earthRidesFire = function* (c) {
  yield* go(c, 9);
  yield* until(c, () => c.has('fireHolds') && c.has('airAtDoor'), 0, 3000, 'Fire and Air ready');
  yield* go(c, 7.6);
  yield* until(c, () => c.has('fireBack'), 0, 3000, 'Fire back for him');
  yield* climbOnto(c, 'fire');
  c.flag('aboard');
  yield* wait(c, 900);
};
const fireFerries = function* (c) {
  yield* until(c, () => on(c, 'gale') && c.has('airOver'), 0, 3000, 'the gale');
  yield* go(c, 10.4);
  yield* until(c, () => grounded(c.me) && X(c.me) > 27.3, IN_RIGHT, 900, 'Fire across');
  yield* go(c, 29);
  c.flag('fireHolds');
  yield* until(c, () => c.has('airOut'), 0, 3000, 'Air out of the nook');
  yield* until(c, () => X(c.me) < 10.35, IN_LEFT, 900, 'Fire back over the west bank');
  yield* until(c, () => grounded(c.me) && c.me.y > 13 * TILE, 0, 300, 'Fire to land');
  c.flag('fireBack');
  yield* until(c, () => c.has('aboard'), 0, 600, 'Earth aboard');
  yield* go(c, 30, { max: 900 });
};
const airWindsOnly = function* (c) {
  yield* until(c, () => on(c, 'gale'), 0, 900, 'the gale');
  yield* go(c, 10.4);
  yield* until(c, () => grounded(c.me) && X(c.me) > 27.3, IN_RIGHT, 900, 'Air across');
  c.flag('airOver');
  yield* go(c, 32);
  c.flag('airAtDoor');
  yield* until(c, () => c.ent('door_out').s.open >= 90 && c.ent('door_in').s.open >= 90, 0, 1200, 'both nook doors');
  yield* go(c, 37);
  yield* go(c, 32.5);
  c.flag('airOut');
  yield* go(c, 27);
};

/** Air takes a run at the chasm with no wind at all. */
const airGlides = function* (c) {
  yield* go(c, 6);                                            // Fire stands behind her at x=5
  for (let t = 0; t < 200 && c.me.x + 10 < 10.85 * TILE; t++) yield IN_RIGHT;  // full speed to the lip
  for (let t = 0; t < 600; t++) yield IN_RIGHT | (t < 30 ? IN_JUMP : 0);
  yield* go(c, 27, { max: 300 });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'earth', 'air'],
    scripts: { fire, earth, air },
    shortcuts: [
      { name: 'Earth climbs on Air beside his plate and they ride his own wind over', scripts: { earth: earthRidesOwnWind, air: airFerriesOnPlateWind, fire: idle } },
      { name: 'Air goes for the turbine while Earth still holds the wind', scripts: { earth: earthNeverLetsGo, fire: fireHoldsInner, air: airTriesTurbine } },
      { name: 'Earth climbs the east wall of the chasm off Fire on Air', scripts: { air: stackBase, fire: stackMiddle, earth: stackTop } },
      { name: 'Fire flies back on the turbine wind and ferries Earth himself', scripts: { earth: earthRidesFire, fire: fireFerries, air: airWindsOnly } },
      { name: 'Air takes a running glide at the chasm with no wind', scripts: { air: airGlides, earth: idle, fire: idle } },
    ],
  }],
  roles: {
    'fire,earth,air': {
      earth: 'Makes the wind on his plate, lets go of it to open the turbine door, rides over on Air.',
      fire: 'Crosses on the wind and holds the inner turbine door for Air.',
      air: 'Crosses, winds the far turbine, flies back on it and carries Earth over before it runs down.',
    },
  },
};
