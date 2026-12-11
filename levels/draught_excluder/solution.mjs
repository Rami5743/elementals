// Draught Excluder: the solution (see docs/SOLUTIONS.md and NOTES.md).
//
// The curtain (a plate in the one-tile door tunnel, room side) shuts the door in front of it, runs
// the wind outside and opens the door to Water's exit. Water keeps the wind while Air drops the
// crate down the chute into the canal; Air comes in over the wall and lifts Water out through the
// window; Water floats the crate through the doorway into the curtain from outside; Air flies
// Water back up to the window, and rides on to the loft.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag, steerTo } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

const T = TILE;
export const windOn = (c) => c.ent('wind').s.on === 1;
export const crate = (c) => c.ent('crate').s;
/** The crate has dropped down the shaft from the loft onto the window sill (or further). */
export const crateDown = (c) => crate(c).y > 12 * T;
/** The crate is floating in the canal. */
export const crateAfloat = (c) => crate(c).y > 17 * T;
/** The crate is in the curtain (its left edge inside x12). */
export const crateIn = (c) => crate(c).x < 13 * T - 20 && crate(c).y > 17 * T;
export const inLoft = (p) => p.y < 5 * T;
const feet = (p) => p.y + (p.element === 'air' ? 28 : 30);
/** Standing on the window sill (row 16 top, three tiles above the room floor). */
export const onSill = (p) => feet(p) === 16 * T;
/** Standing on the ledge outside the window (row 15 top, four tiles above the hall floor). */
export const onLedge = (p) => feet(p) === 15 * T;
export const inRoom = (p) => p.x + 11 < 12 * T && p.y > 13 * T;

/** Air: walk east off a ledge and glide to tile x. */
export function* glideOff(c, x) {
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'the edge');
  yield* steerTo(c, x, true);
}

/** Air: jump into the wind from beside the shaft (dir +1 from the west side, -1 from the east). */
export function* intoWind(c, dir) {
  yield* until(c, () => windOn(c), 0, 3000, 'the wind');
  const side = dir > 0 ? IN_RIGHT : IN_LEFT;
  for (let t = 0; t < 14; t++) yield side | IN_JUMP;
  yield* until(c, () => c.tx >= 20.3 && c.tx <= 21.7, side, 60, 'the shaft');
}

/** Off the sill eastward at a run: over the canal tile below it (or the crate floating there) onto
 * the dry floor under the ledge. */
export function* offTheSill(c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T && c.tx > 15.2, IN_RIGHT | (c.me.grounded && c.bottom > 18 * T && c.tx < 15.2 ? IN_JUMP : 0), 200, 'the floor under the ledge');
}

/** Air: from the sill up onto the ledge, up onto the low roof, east along it and down beside the wind. */
export function* overTheRoof(c) {
  yield* jump(c, 1, { hold: 12, steerUntil: 15.3 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  if (!onLedge(c.me)) throw new Error('air missed the ledge');
  yield* jump(c, 1, { hold: 12, steerUntil: 17.6 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  if (c.bottom !== 14 * T) throw new Error('air missed the low roof');
  // east off the roof and down the shaft, while the wind is still
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'the end of the roof');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, 0, 400, 'the hall floor');
}

/** From the ledge outside the window, over the gap above the canal onto the sill. */
export function* ledgeToSill(c) {
  yield* jump(c, -1, { hold: 12, steerUntil: 12.8 });
  yield* until(c, () => c.me.grounded === 1 && onSill(c.me), IN_LEFT, 120, 'the window sill');
}

/** Air: rise in the wind until well above the ledge, then glide west onto it. */
export function* windToWindow(c, x = 15.6) {
  yield* until(c, () => c.me.y < 9 * T, 0, 300, 'well above the ledge');
  yield* steerTo(c, x, true);
}

// ---- Water's phases ----
/** 1. Through the door tunnel and the curtain into the room for her gem, then back to stand in the
 * curtain: the wind blows, the door shuts behind her and her own door opens. */
export function* waterKeeps(c) {
  yield* go(c, 6, { noHop: true });
  yield* jump(c, 0, { hold: 30 });
  yield* go(c, 12, { noHop: true, tol: 3 });
  yield* until(c, () => windOn(c), 0, 120, 'the wind to start');
  c.flag('keeping');
}
/** 2-3. When Air is in, step off the curtain, climb Air, out through the window and down onto the
 * floating crate, and over it onto the canal east of it. */
export function* waterGetsOut(c) {
  yield* waitFlag(c, 'airIn');
  yield* go(c, 10.8, { noHop: true, tol: 3 });
  yield* waitFlag(c, 'boost');
  yield* climbOnto(c, 'air');
  yield* jump(c, 1, { hold: 30, steerUntil: 12.2 });
  yield* until(c, () => c.me.grounded === 1 && onSill(c.me), IN_RIGHT, 120, 'the window sill');
  // tip the crate off the sill into the canal, and follow it down and over it
  yield* until(c, () => crateAfloat(c) && c.tx > 15.3 && c.me.grounded === 1, IN_RIGHT | (c.tx > 14.4 && c.tx < 15 ? IN_JUMP : 0), 300, 'the floor east of the crate');
  c.flag('waterOut');
}
/** 4. Float the crate west through the doorway into the curtain: the door shuts for good, the wind
 * blows for good and her own door stands open. Then out of the way while Air comes out, and back. */
export function* waterFloats(c) {
  yield* until(c, () => crateIn(c), IN_LEFT, 600, 'the crate into the curtain');
  yield* until(c, () => windOn(c), 0, 60, 'the wind');
  yield* go(c, 18, { noHop: true });
  yield* waitFlag(c, 'airDown');
  yield* go(c, 17, { noHop: true });
  c.flag('ready');
}
/** 5. Onto Air beside the shaft and up the wind into the loft; off her there, west into the
 * crate's shaft, down onto the window sill, and home. */
export function* waterRidesHome(c) {
  yield* waitFlag(c, 'carry');
  yield* climbOnto(c, 'air');
  c.flag('aboard');
  yield* rideAlong(c, 'air', () => inLoft(c.player('air')) && c.player('air').grounded === 1, 1200);
  yield* until(c, () => c.tx < 13.7 && c.me.grounded === 0, IN_LEFT, 300, 'the shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'the sill');
  if (!onSill(c.me)) throw new Error('water did not land on the sill');
  c.flag('waterIn');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_LEFT, 200, 'the room floor');
  yield* go(c, 2, { noHop: true });
}

// ---- Air's phases ----
/** 1-2. Up the wind Water keeps, onto the loft floor, the crate west down the chute into the canal. */
export function* airDropsTheCrate(c) {
  yield* go(c, 18.4, { noHop: true });
  yield* waitFlag(c, 'keeping');
  yield* intoWind(c, 1);
  yield* until(c, () => c.me.y < 2 * T, 0, 600, 'the top of the shaft');
  yield* until(c, () => c.tx < 19.2, IN_LEFT, 120, 'out of the wind over the loft floor');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the loft floor');
  yield* until(c, () => crateDown(c) || c.tx < 14.1, IN_LEFT, 300, 'the crate down the shaft');
  yield* until(c, () => crateDown(c), 0, 120, 'the crate to land');
  c.flag('crateDown');
}
/** 3. Down the shaft after the crate, onto it on the sill, and in through the window. */
export function* airGoesIn(c) {
  yield* until(c, () => c.me.grounded === 0, IN_LEFT, 60, 'the shaft');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'the crate on the sill');
  yield* until(c, () => c.tx < 11.6, IN_LEFT, 120, 'into the room');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the room floor');
  c.flag('airIn');
}
/** 4. Lift Water out through the window. */
export function* airLiftsWaterOut(c) {
  yield* go(c, 9.6, { noHop: true });
  yield* until(c, () => !windOn(c) && c.player('water').grounded === 1, 0, 600, 'Water off the curtain');
  c.flag('boost');
  yield* until(c, () => onSill(c.player('water')), 0, 600, 'Water up on the sill');
  yield* waitFlag(c, 'waterOut');
  // 5. Once the crate is in (the door shut for good), up onto the sill and off it at a run, over
  // the canal tile onto the dry floor under the ledge.
  yield* until(c, () => crateIn(c), 0, 900, 'the crate in the curtain');
  yield* jump(c, 1, { hold: 30, steerUntil: 12.6 });
  yield* until(c, () => c.me.grounded === 1 && onSill(c.me), IN_RIGHT, 120, 'the window sill');
  yield* offTheSill(c);
  yield* go(c, 15.4, { noHop: true });
  c.flag('airDown');
}
/** 5-6. When the crate keeps the wind: carry Water up into the loft, then her gem in the loft's
 * east corner, and home. */
export function* airCarriesThenRides(c) {
  yield* waitFlag(c, 'ready');
  c.flag('carry');
  yield* waitFlag(c, 'aboard');
  yield* wait(c, 10);
  yield* until(c, () => c.tx >= 19, IN_RIGHT, 200, 'beside the wind'); // under the low roof, Water aboard
  yield* intoWind(c, 1);
  yield* until(c, () => c.me.y < 2 * T, 0, 900, 'the top of the shaft');
  yield* until(c, () => c.tx < 19.2, IN_LEFT, 120, 'over the loft floor');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'the loft floor');
  yield* airRidesHome(c);
}
/** 6. Once Water is off and down the shaft: her gem and home. */
export function* airRidesHome(c) {
  yield* waitFlag(c, 'waterIn');
  yield* airGemAndHome(c);
}
/** In the loft: east over the wind's mouth, her gem up in the corner, back to her exit. */
export function* airGemAndHome(c) {
  yield* until(c, () => c.tx > 22.3 && c.me.grounded === 1, IN_RIGHT | (c.tx > 19.3 && c.tx < 22 ? IN_JUMP : 0), 300, 'across the wind');
  yield* go(c, 26.6, { noHop: true });
  yield* jump(c, 0, { hold: 30 });
  if (c.ent('gem_air').s.gone !== 1 && !c.has('gemOptional')) throw new Error('air missed her gem');
  yield* go(c, 24, { noHop: true });
}

const water = function* (c) {
  yield* waterKeeps(c);
  yield* waterGetsOut(c);
  yield* waterFloats(c);
  yield* waterRidesHome(c);
};

const air = function* (c) {
  yield* airDropsTheCrate(c);
  yield* airGoesIn(c);
  yield* airLiftsWaterOut(c);
  yield* airCarriesThenRides(c);
};

// ---- Shortcuts that must fail ----
/** Air pushes the floating crate to the door herself: she cannot stand on the canal. */
const airPushesTheCrate = {
  water: function* (c) {
    yield* waterKeeps(c);
    yield* waitFlag(c, 'airIn');
    yield* go(c, 9, { noHop: true }); // off the curtain (and shut in), so the wind drops
  },
  air: function* (c) {
    yield* airDropsTheCrate(c);
    yield* airGoesIn(c);
    // up onto the sill, tip the crate off it into the canal, glide out over it, and push it from the bank
    yield* go(c, 10.6, { noHop: true });
    yield* jump(c, 1, { hold: 30, steerUntil: 12.2 });
    yield* until(c, () => c.me.grounded === 1 && onSill(c.me), IN_RIGHT, 120, 'the window sill');
    yield* until(c, () => crateAfloat(c), IN_RIGHT, 200, 'the crate into the canal');
    yield* offTheSill(c);
    yield* go(c, 15.4, { noHop: true });
    for (;;) yield IN_LEFT; // push it west from the dry floor, and follow it onto the canal
  },
};

/** After the seal, Water climbs back in from Air's head beside the canal instead of riding the
 * wind: a jump, and a boost (she jumps a moment after Air does), tried at every timing. The low
 * roof over the hall floor keeps both under the ledge. */
function* boostTries(c, who) {
  const spots = [17.3, 22.2]; // under the low roof beside the canal, and east of the wind
  if (who === 'water') yield* go(c, 24.5, { noHop: true }); // out of Air's way first
  for (let i = 0; i < spots.length; i++) {
    const ax = spots[i];
    if (who === 'air') {
      yield* waitFlag(c, `clear${i}`);
      yield* go(c, ax, { noHop: true, tol: 3 });
      c.flag(`placed${i}`);
    } else {
      c.flag(`clear${i}`);
      yield* waitFlag(c, `placed${i}`);
      yield* go(c, ax + 1.6, { noHop: true, tol: 4 });
    }
    for (let delay = 0; delay <= 20; delay += 2) {
      if (who === 'air') {
        yield* until(c, () => c.player('water').y + 30 === c.me.y, 0, 400, 'Water aboard');
        yield* wait(c, 20);
        for (let t = 0; t < 20; t++) yield IN_JUMP;
        yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
        yield* until(c, () => c.player('water').grounded === 1, 0, 200, 'Water landing');
        yield* wait(c, 10);
      } else {
        yield* climbOnto(c, 'air');
        yield* until(c, () => c.player('air').grounded === 0, 0, 100, 'Air to jump');
        yield* wait(c, delay);
        for (let t = 0; t < 90; t++) yield (t < 20 ? IN_JUMP : 0) | IN_LEFT;
        if (c.me.grounded === 1 && onLedge(c.me)) { yield* ledgeToSill(c); yield* go(c, 2, { noHop: true }); return; }
        yield* until(c, () => c.me.grounded === 1, IN_LEFT, 200, 'landing');
        yield* go(c, ax + 1.6, { tol: 4 }); // hops back over Air if she came down west of her
      }
    }
    if (who === 'water') yield* go(c, 24.5, { noHop: true });
  }
}
const waterClimbsBackIn = {
  water: function* (c) {
    yield* waterKeeps(c);
    yield* waterGetsOut(c);
    yield* waterFloats(c);
    yield* boostTries(c, 'water');
  },
  air: function* (c) {
    yield* airDropsTheCrate(c);
    yield* airGoesIn(c);
    yield* airLiftsWaterOut(c);
    yield* waitFlag(c, 'ready');
    yield* boostTries(c, 'air');
    yield* airCarriesThenRidesAlone(c);
  },
};
/** Air rides to the loft without Water (the end of a failed shortcut). */
function* airCarriesThenRidesAlone(c) {
  yield* go(c, 18.4, { noHop: true });
  yield* intoWind(c, 1);
  yield* until(c, () => c.me.y < 2 * T, 0, 600, 'the top of the shaft');
  yield* steerTo(c, 24, false);
  yield* go(c, 24, { noHop: true });
}

/** Water holds her own door up with her head while Air stands in the curtain, and walks home:
 * then nobody is left to float the crate in, so the wind is gone for Air. */
const waterPropsHerDoor = {
  water: function* (c) {
    yield* waterKeeps(c);
    yield* waitFlag(c, 'airIn');
    yield* go(c, 4); // over Air and under her door as it starts to shut
    yield* until(c, () => c.has('airKeeps'), 0, 600, 'Air in the curtain');
    yield* go(c, 2, { noHop: true });
  },
  air: function* (c) {
    yield* airDropsTheCrate(c);
    yield* airGoesIn(c);
    yield* until(c, () => c.player('water').x < 6 * T, 0, 300, 'Water under her door');
    yield* go(c, 12, { noHop: true, tol: 3 });
    c.flag('airKeeps');
    yield* until(c, () => c.player('water').inDoor === 1, 0, 300, 'Water home');
    // now try every way up: out of the window and into the wind
    yield* go(c, 9.6, { noHop: true });
    yield* jump(c, 1, { hold: 30, steerUntil: 12.6 });
    yield* until(c, () => c.me.grounded === 1 && onSill(c.me), IN_RIGHT, 120, 'the window sill');
    yield* glideOff(c, 18.4);
    yield* airCarriesThenRidesAlone(c);
  },
};

export const solutions = {
  sets: [
    {
      elements: ['water', 'air'],
      scripts: { water, air },
      shortcuts: [
        { name: 'Air pushes the floating crate to the door herself', scripts: airPushesTheCrate, maxTicks: 3000 },
        { name: "After the seal, Water climbs back in from Air's head (jump or boost) instead of riding the wind", scripts: waterClimbsBackIn, maxTicks: 12000 },
        { name: 'Water props her own door with her head while Air stands in the curtain', scripts: waterPropsHerDoor, maxTicks: 4000 },
      ],
    },
  ],
  roles: {
    'water,air': {
      water: 'Keeps the wind from inside the room, floats the crate into the curtain from outside, and rides back in over the wall.',
      air: 'Drops the crate from the loft, lifts Water out over the wall, and flies her back in before riding up.',
    },
  },
};
