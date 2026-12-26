// Stowaway: Fire rides Earth down through the hatch, flies back up the gale to throw the lever
// that opens the gate below, and is let down again when Earth stands on the plate that stills it.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, until, wait, waitFlag } from '../../kit.mjs';

const T = TILE;
const galeOn = (c) => c.ent('gale').s.on === 1;
const gateOpen = (c) => c.ent('gate').s.open >= 3 * T - 2;

/** Climb onto a partner from their right: jump straight up, steer left once above their head. */
function* climbFromRight(c, who) {
  const p = () => c.player(who);
  yield* go(c, (p().x + 26) / T + 0.45, { tol: 3 });
  for (let t = 0; t < 120; t++) {
    const above = c.bottom < p().y - 2;
    const onHead = c.me.grounded === 1 && Math.abs(c.bottom - p().y) < 3;
    if (t > 5 && onHead) break;
    const cx = p().x + 13;
    let bits = t < 14 ? IN_JUMP : 0;
    if (above && c.cx > cx + 2) bits |= IN_LEFT;
    yield bits;
  }
  if (!(Math.abs(c.bottom - p().y) < 3)) throw new Error(`${c.me.element} failed to climb onto ${who}`);
  for (let t = 0; t < 20 && Math.abs(c.cx - (p().x + 13)) > 2; t++) yield c.cx > p().x + 13 ? IN_LEFT : IN_RIGHT;
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 13);
  yield* interact(c); // lever ON: the hatch can open, the gate below shuts
  c.flag('armed');
  yield* waitFlag(c, 'earthReady');
  yield* climbFromRight(c, 'earth');
  c.flag('aboard');
  // ride Earth into the chamber and down the hatch
  yield* until(c, () => c.me.y > 16 * T && c.me.grounded === 1, 0, 900, 'Fire to land below');
  yield* wait(c, 10);
  // off Earth's head, along the hall and the crawl into the gale
  yield* go(c, 20, { max: 900 });
  yield* until(c, () => c.me.y < 7 * T, 0, 600, 'the gale to lift Fire');
  yield* until(c, () => c.me.grounded === 1 && c.me.y < 10 * T, IN_LEFT, 300, 'Fire to step out at the top');
  yield* go(c, 13);
  yield* interact(c); // lever OFF: the gate below opens
  yield* go(c, 19);
  c.flag('atMouth');
  yield* until(c, () => !galeOn(c), 0, 1200, 'Earth to still the gale');
  yield* until(c, () => c.me.y > 17 * T && c.me.grounded === 1, IN_RIGHT, 600, 'Fire to drop down the shaft');
  yield* go(c, 18);
  c.flag('fireOut');
  yield* go(c, 3, { max: 1200 });
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'armed');
  yield* go(c, 10);
  c.flag('earthReady');
  yield* waitFlag(c, 'aboard');
  yield* wait(c, 10);
  yield* until(c, () => c.me.y > 16 * T, IN_LEFT, 900, 'Earth to go through the hatch');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'Earth to land');
  yield* waitFlag(c, 'atMouth');
  yield* go(c, 10); // the plate: the gale stops
  yield* waitFlag(c, 'fireOut');
  yield* until(c, () => gateOpen(c), 0, 300, 'the gate');
  yield* go(c, 1, { max: 900 });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Rides Earth down as the key to the hatch, flies back up the gale to throw the lever.',
      earth: 'The only heavy body: opens the hatch with Fire on his head, and stills the gale to let Fire down.',
    },
  },
};
