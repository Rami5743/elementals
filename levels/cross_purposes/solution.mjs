// Cross Purposes: plain scripts, sequenced with flags.
import {
  IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, until, wait, waitFlag, climbOnto, pound,
} from '../../kit.mjs';

const on = (c, who) => {
  const p = c.player(who), me = c.me;
  return Math.abs((p.y) - (me.y + 0)) >= 0 && Math.abs(me.y + (me.element === 'air' ? 28 : 30) - p.y) < 3
    && Math.abs((me.x + (me.element === 'earth' ? 13 : me.element === 'air' ? 10 : 11)) - (p.x + (p.element === 'earth' ? 13 : p.element === 'air' ? 10 : 11))) < 20;
};
const rides = (c, rider, carrier) => {
  const r = c.player(rider), k = c.player(carrier);
  const rh = rider === 'air' ? 28 : 30;
  return Math.abs(r.y + rh - k.y) < 3 && Math.abs(r.x - k.x) < 22;
};
const clockOn = (c) => c.ent('clock').s.on === 1;
const doorOpen = (c) => c.ent('lipdoor').s.open >= 60;

// Air: standing on Fire in the niche, jump up the chimney into the clock.
function* press(c, flagName) {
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
function* fly(c, rider, gemHop = false) {
  yield* until(c, () => doorOpen(c), 0, 300, 'the lip door');
  yield* until(c, () => c.tx >= 12.5, IN_RIGHT, 300, 'the lip');
  // jump off the lip and glide right
  let t = 0;
  yield* until(c, () => (t++ > 10 && c.me.grounded === 1), IN_RIGHT | IN_JUMP, 400, 'the landing');
  if (gemHop) yield* jump(c, 1, { hold: 15, steerUntil: 29.5 });
  // walk off the pool into the far hall
  yield* until(c, () => c.tx >= 33, IN_RIGHT, 300, 'the far hall');
}

const air = function* (c) {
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

const fire = function* (c) {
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

const earth = function* (c) {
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

const water = function* (c) {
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

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [],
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
