// Cross Purposes: plain scripts, sequenced with flags.
import {
  IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, until, wait, waitFlag, climbOnto, pound,
} from '../../kit.mjs';

const on = (c, who) => {
  const p = c.player(who), me = c.me;
  return Math.abs((p.y) - (me.y + 0)) >= 0 && Math.abs(me.y + (me.element === 'air' ? 28 : 30) - p.y) < 3
    && Math.abs((me.x + (me.element === 'earth' ? 13 : me.element === 'air' ? 10 : 11)) - (p.x + (p.element === 'earth' ? 13 : p.element === 'air' ? 10 : 11))) < 20;
};
export const rides = (c, rider, carrier) => {
  const r = c.player(rider), k = c.player(carrier);
  const rh = rider === 'air' ? 28 : 30;
  return Math.abs(r.y + rh - k.y) < 3 && Math.abs(r.x - k.x) < 22;
};
export const clockOn = (c) => c.ent('clock').s.on === 1;
export const doorOpen = (c) => c.ent('lipdoor').s.open >= 60;

// Air: standing on Fire in the niche, jump up the chimney into the clock.
export function* press(c, flagName) {
  yield* until(c, () => c.player('fire').grounded === 1 && Math.abs(c.player('fire').x / TILE - 6.2) < 0.5, 0, 600, 'fire in the pocket');
  yield* climbOnto(c, 'fire', 1);
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'settle on fire');
  c.flag(flagName);
  yield* until(c, () => c.player('fire').x / TILE < 4.4, 0, 300, 'fire in the niche');
  for (let i = 0; i < 60 && Math.abs(c.cx - 4.5 * TILE) > 1.5; i++) yield (c.cx < 4.5 * TILE ? IN_RIGHT : IN_LEFT);
  yield* until(c, () => c.me.grounded === 1, 0, 30, 'settle');
  let t = 0;
  yield* until(c, () => clockOn(c) || ++t > 40, IN_JUMP, 60, 'the clock');
  if (!clockOn(c)) throw new Error('air missed the clock');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'land after the clock');
  yield* until(c, () => c.tx >= 5.2 && c.me.grounded === 1, IN_RIGHT, 60, 'off fire');
}

// Air with a rider: walk out through the door onto the lip and glide to the landing.
export function* fly(c, rider, gemHop = false) {
  yield* until(c, () => doorOpen(c), 0, 300, 'the lip door');
  // out from under the tunnel roof, rider included, before the jump
  const clear = () => c.me.x >= 12 * TILE + 1 && (!c.playing(rider) || !rides(c, rider, 'air') || c.player(rider).x >= 12 * TILE + 1);
  yield* until(c, () => (clear() && c.tx >= 12.5) || c.cx > 13 * TILE - 4, IN_RIGHT, 300, 'the lip');
  // jump off the lip and glide right
  let t = 0;
  yield* until(c, () => (t++ > 10 && c.me.grounded === 1), IN_RIGHT | IN_JUMP, 400, 'the landing');
  if (gemHop) yield* jump(c, 1, { hold: 15, steerUntil: 29.5 });
  // walk off the pool into the far hall
  yield* until(c, () => c.tx >= 33, IN_RIGHT, 300, 'the far hall');
}

export const air = function* (c) {
  // trip 1: Earth
  yield* press(c, 'carry1');
  yield* go(c, 7.5);
  c.flag('airMount1');
  yield* until(c, () => rides(c, 'earth', 'air'), 0, 400, 'earth aboard');
  yield* fly(c, 'earth', true);
  yield* until(c, () => !rides(c, 'earth', 'air') && c.player('earth').grounded === 1, 0, 200, 'earth off');
  c.flag('trip1');
  yield* go(c, 37);
  // home by the breeze, once Water steps off her pad
  yield* until(c, () => c.me.y < 1.5 * TILE, 0, 600, 'the breeze');
  yield* until(c, () => c.tx <= 7.5, IN_LEFT, 600, 'the corridor');
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 8 * TILE, 0, 200, 'the drop');
  c.flag('airBack');
  // trip 2: Fire
  yield* go(c, 7.5);
  yield* press(c, 'carry2');
  c.flag('pressed2');
  yield* go(c, 7.5);
  yield* until(c, () => rides(c, 'fire', 'air'), 0, 400, 'fire aboard');
  yield* fly(c, 'fire');
  yield* until(c, () => !rides(c, 'fire', 'air') && c.player('fire').grounded === 1, 0, 200, 'fire off');
  c.flag('trip2');
  yield* go(c, 36);
  yield* waitFlag(c, 'smashed');
  yield* go(c, 33);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 12 * TILE, 0, 200, 'into the vault');
  yield* go(c, 36);
};

export const fire = function* (c) {
  yield* go(c, 6.2);
  yield* waitFlag(c, 'carry1');
  yield* go(c, 4);
  yield* until(c, () => c.player('air').x > 6 * TILE, 0, 400, 'air gone');
  yield* jump(c, 0);
  yield* waitFlag(c, 'airBack');
  yield* go(c, 6.2);
  yield* waitFlag(c, 'carry2');
  yield* go(c, 4);
  yield* waitFlag(c, 'pressed2');
  yield* until(c, () => c.player('air').x > 5 * TILE, 0, 200, 'air off my head');
  yield* go(c, 6.2);
  yield* until(c, () => c.player('air').grounded === 1 && Math.abs(c.player('air').x / TILE - 7.2) < 0.6, 0, 300, 'air in the pocket');
  yield* climbOnto(c, 'air', -1);
  yield* until(c, () => c.player('air').x / TILE >= 32.6 && c.player('air').grounded === 1, 0, 600, 'the far hall');
  yield* jump(c, 1, { hold: 12, steerUntil: 35 });
  yield* go(c, 35);
  yield* waitFlag(c, 'smashed');
  yield* until(c, () => c.player('air').y > 12 * TILE && c.player('air').x / TILE > 35.5, 0, 300, 'air in the vault');
  yield* go(c, 33);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 12 * TILE, 0, 200, 'into the vault');
  yield* go(c, 34);
};

export const earth = function* (c) {
  yield* waitFlag(c, 'airMount1');
  yield* until(c, () => c.player('air').grounded === 1 && Math.abs(c.player('air').x / TILE - 7.2) < 0.6, 0, 300, 'air ready');
  yield* climbOnto(c, 'air', 1);
  yield* until(c, () => c.player('air').x / TILE >= 32.6 && c.player('air').grounded === 1, 0, 600, 'the far hall');
  yield* jump(c, -1, { hold: 12, steerUntil: 32 });
  yield* go(c, 32);
  yield* waitFlag(c, 'airBack');
  yield* go(c, 38);
  yield* jump(c, 0);
  yield* waitFlag(c, 'trip2');
  yield* go(c, 33);
  yield* wait(c, 14, IN_JUMP);
  yield* pound(c);
  yield* until(c, () => c.ent('floor1').s.gone, 0, 120, 'the floor to break');
  c.flag('smashed');
  yield* go(c, 32);
};

export const water = function* (c) {
  // on the pad from the start: the landing is frozen, the breeze is still
  yield* jump(c, 0);
  yield* waitFlag(c, 'trip1');
  yield* until(c, () => c.player('earth').x > 31 * TILE && c.player('air').x > 31 * TILE, 0, 400, 'off the ice');
  yield* go(c, 3);
  yield* waitFlag(c, 'airBack');
  yield* go(c, 2);
  yield* waitFlag(c, 'trip2');
  yield* go(c, 1);
};


// ---------------------------------------------------------------- shortcuts that must fail
const inVault = (c) => c.me.grounded === 1 && c.me.y > 12 * TILE;
function* earthPoundsWhenAllIn(c, who) {
  yield* until(c, () => who.every((e) => c.player(e).x > 31 * TILE && c.player(e).grounded === 1), 0, 3000, 'everyone in the far hall');
  yield* go(c, 33);
  yield* wait(c, 14, IN_JUMP);
  yield* pound(c);
  yield* until(c, () => c.ent('floor1').s.gone, 0, 120, 'the floor to break');
  c.flag('smashed');
  yield* go(c, 32);
}
function* dropHome(c, x) {
  yield* waitFlag(c, 'smashed');
  yield* go(c, 33);
  yield* until(c, () => inVault(c), 0, 300, 'into the vault');
  yield* go(c, x);
}
const waterHolds = function* (c) {
  yield* until(c, () => c.has('smashed'), 0, 6000, 'the end');
  yield* go(c, 1);
};

// 1. Both riders on one flight: Fire climbs onto Earth on Air after the press. The tunnel to the
//    lip is two tiles high, so the top rider is scraped off and the flight leaves without him.
const s1 = {
  air: function* (c) {
    yield* press(c, 'carry1');
    yield* go(c, 7.5);
    c.flag('airMount1');
    yield* until(c, () => rides(c, 'earth', 'air') && rides(c, 'fire', 'earth'), 0, 600, 'both aboard');
    yield* fly(c, 'earth');
    yield* go(c, 36.2);
    yield* dropHome(c, 36);
  },
  fire: function* (c) {
    yield* go(c, 6.2);
    yield* waitFlag(c, 'carry1');
    yield* go(c, 4);
    yield* until(c, () => rides(c, 'earth', 'air'), 0, 600, 'earth aboard');
    yield* go(c, 6.0);
    yield* climbOnto(c, 'earth', -1);
    yield* until(c, () => c.player('air').x / TILE >= 32.6 && c.player('air').grounded === 1, 0, 900, 'the far hall');
    yield* jump(c, 1, { hold: 12, steerUntil: 35 });
    yield* go(c, 35);
    yield* dropHome(c, 34);
  },
  earth: function* (c) {
    yield* waitFlag(c, 'airMount1');
    yield* until(c, () => c.player('air').grounded === 1 && Math.abs(c.player('air').x / TILE - 7.2) < 0.6, 0, 300, 'air ready');
    yield* climbOnto(c, 'air', 1);
    yield* until(c, () => c.player('air').x / TILE >= 32.6 && c.player('air').grounded === 1, 0, 900, 'the far hall');
    yield* jump(c, -1, { hold: 12, steerUntil: 32 });
    yield* earthPoundsWhenAllIn(c, ['fire', 'air']);
  },
  water: waterHolds,
};

// 2. Earth as the ladder: Earth carries Air as far west as he can go (the tile beside the niche) and
//    she tries to jump into the chimney from his head. The hall is two tiles high there: no jump.
const s2 = {
  air: function* (c) {
    yield* until(c, () => Math.abs(c.player('earth').x / TILE - 6.3) < 0.5 && c.player('earth').grounded === 1, 0, 600, 'earth in the pocket');
    yield* climbOnto(c, 'earth', 1);
    c.flag('onEarth');
    yield* until(c, () => c.player('earth').x / TILE < 5.3, 0, 300, 'earth beside the niche');
    for (let i = 0; i < 90 && !clockOn(c); i++) yield (i % 20 < 12 ? IN_JUMP : 0) | IN_LEFT;
    if (!clockOn(c)) throw new Error('air could not reach the clock from Earth');
    yield* until(c, () => c.tx >= 5.6 && c.me.grounded === 1, IN_RIGHT, 120, 'off earth');
    yield* go(c, 7.5);
    yield* until(c, () => rides(c, 'fire', 'air'), 0, 400, 'fire aboard');
    yield* fly(c, 'fire');
    yield* go(c, 36.2);
    yield* dropHome(c, 36);
  },
  earth: function* (c) {
    yield* go(c, 6.3);
    yield* waitFlag(c, 'onEarth');
    yield* go(c, 5.0);
    yield* until(c, () => c.has('smashed'), 0, 6000, 'never');
  },
  fire: function* (c) {
    yield* until(c, () => clockOn(c), 0, 3000, 'the clock');
    yield* go(c, 8.2);
    yield* until(c, () => c.player('air').grounded === 1 && Math.abs(c.player('air').x / TILE - 7.2) < 0.6, 0, 300, 'air in the pocket');
    yield* climbOnto(c, 'air', 1);
    yield* until(c, () => c.player('air').x / TILE >= 32.6 && c.player('air').grounded === 1, 0, 900, 'the far hall');
    yield* jump(c, 1, { hold: 12, steerUntil: 35 });
    yield* go(c, 35);
    yield* dropHome(c, 34);
  },
  water: waterHolds,
};

// 3. The lip door held open by a head: after the first press Earth stands in the doorway as it
//    shuts, so Air should be able to fly any time without a ladder. Nobody can get past him in the
//    two-tile tunnel, and the lip beyond him is a single tile with the chasm under it.
const s3 = {
  air: function* (c) {
    yield* press(c, 'carry1');
    yield* go(c, 8.0);
    yield* until(c, () => !clockOn(c) && c.ent('lipdoor').s.open < 64, 0, 900, 'the clock to run out');
    c.flag('late');
    yield* until(c, () => rides(c, 'fire', 'air'), 0, 600, 'fire aboard');
    yield* until(c, () => c.tx >= 12.5, IN_RIGHT, 400, 'the lip past Earth');
    let t = 0;
    yield* until(c, () => (t++ > 10 && c.me.grounded === 1), IN_RIGHT | IN_JUMP, 400, 'the landing');
    yield* until(c, () => c.tx >= 33, IN_RIGHT, 300, 'the far hall');
  },
  earth: function* (c) {
    yield* waitFlag(c, 'carry1');
    yield* until(c, () => clockOn(c), 0, 600, 'the clock');
    yield* go(c, 11);
    yield* until(c, () => c.has('smashed'), 0, 6000, 'never');
  },
  fire: function* (c) {
    yield* go(c, 6.2);
    yield* waitFlag(c, 'carry1');
    yield* go(c, 4);
    yield* waitFlag(c, 'late');
    yield* go(c, 6.5);
    yield* climbOnto(c, 'air', -1);
    yield* until(c, () => c.has('smashed'), 0, 6000, 'never');
  },
  water: waterHolds,
};

// 4. Earth rides Fire down into the chasm to be thrown up onto the landing from Fire's head (a
//    boost, or a three-high throw with Air in the middle, which would reach). The chasm floor is
//    sludge, so nobody can stand down there to throw anyone; Fire's own way back is a separate
//    one-tile lava tunnel, where nobody stands on anybody.
const s4 = {
  air: function* (c) {
    yield* press(c, 'carry1');
    yield* go(c, 9);
    yield* until(c, () => c.has('smashed'), 0, 6000, 'never');
  },
  fire: function* (c) {
    yield* go(c, 6.2);
    yield* waitFlag(c, 'carry1');
    yield* go(c, 4);
    yield* until(c, () => c.player('air').x > 6 * TILE, 0, 400, 'air off');
    yield* go(c, 7.2);
    c.flag('fireReady');
    yield* until(c, () => rides(c, 'earth', 'fire'), 0, 600, 'earth aboard');
    yield* until(c, () => c.tx >= 12.5, IN_RIGHT, 300, 'the lip');
    yield* until(c, () => c.me.grounded === 1 && c.me.y > 15 * TILE, IN_RIGHT, 300, 'down in the chasm');
    yield* go(c, 23.5);
    c.flag('boost');
    yield* wait(c, 30, IN_JUMP);
    yield* until(c, () => c.has('smashed'), 0, 6000, 'never');
  },
  earth: function* (c) {
    yield* waitFlag(c, 'fireReady');
    yield* climbOnto(c, 'fire', 1);
    yield* waitFlag(c, 'boost');
    yield* wait(c, 14);
    yield* wait(c, 30, IN_JUMP | IN_RIGHT);
    yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'a landing');
    if (c.tx < 25) throw new Error('earth did not reach the landing');
    yield* until(c, () => c.has('smashed'), 0, 6000, 'never');
  },
  water: waterHolds,
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Both riders on one flight', scripts: s1 },
      { name: 'Earth is the ladder for the clock', scripts: s2 },
      { name: 'Earth holds the lip door open with his head', scripts: s3 },
      { name: 'Earth rides Fire into the chasm and is thrown up to the landing', scripts: s4 },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'The only one who can stand in the lava niche under the clock: the ladder for both presses, so he flies last.',
      water: 'Freezes the far landing from her pad, and steps off it to let the breeze carry Air home.',
      earth: 'Flies first, and breaks the floor into the exit vault.',
      air: 'Starts the clock from Fire\'s head and ferries one rider at a time.',
    },
  },
};
