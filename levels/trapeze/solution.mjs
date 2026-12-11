import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait } from '../../kit.mjs';

const RANGE = 7 * TILE; // the rope's travel, px
const ropeDown = (c) => c.ent('rope').s.d >= RANGE - 1; // Fire's pan at the bottom, Air's at the top

// Is `who` standing on the other one's head?
const onHead = (top, bottom) => Math.abs(top.y + 30 - bottom.y) < 3 && top.grounded === 1 &&
  Math.abs(top.x + (top.element === 'fire' ? 11 : 10) - (bottom.x + (bottom.element === 'fire' ? 11 : 10))) < 22;

/** Fire: wait for Air to board, ride the rope down, step off onto her as she glides under. */
const fire = function* (c) {
  yield* until(c, () => c.has('air-aboard'), 0, 3000, 'Air to board her pan');
  yield* go(c, 16, { noHop: true }); // onto his pan: it sinks into the open sky, Air's rises
  yield* until(c, () => ropeDown(c), 0, 600, 'the rope to bottom out');
  // wait until Air is gliding in under the pan, then walk off it and steer onto her head
  yield* until(c, () => c.has('air-under'), 0, 1200, 'Air to come under the pan');
  for (let t = 0; t < 200; t++) {
    const a = c.player('air');
    if (onHead(c.me, a)) break;
    const d = (a.x + 10) - (c.me.x + 11);
    yield c.me.grounded ? IN_RIGHT : d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
    if (c.me.dead) throw new Error('fire fell');
  }
  c.flag('fire-aboard');
  yield* until(c, () => c.player('air').grounded === 1, 0, 400, 'the pair to land');
  // jump down off Air's head onto the bank, and stand still for her to climb on
  yield* go(c, 25, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - 20 * TILE) < 2, 0, 100, 'the floor');
  c.flag('fire-down');
  yield* until(c, () => c.has('air-on-fire'), 0, 600, 'Air to climb on');
  yield* go(c, 36, { noHop: true }); // wade the lava with Air on his head
  yield* until(c, () => c.has('air-home'), 0, 600, 'Air to get off');
};

/** Air: board her pan, wait to be lifted, glide in under Fire, carry him over. */
const air = function* (c) {
  yield* go(c, 6, { noHop: true });
  c.flag('air-aboard');
  yield* until(c, () => ropeDown(c), 0, 600, 'the rope to lift her');
  yield* wait(c, 5);
  // launch: jump and glide right
  let t = 0;
  while (c.tx < 17.4) { yield IN_RIGHT | IN_JUMP; if (++t > 400) throw new Error('air glide stalled'); }
  c.flag('air-under');
  // sink straight down under the pan until Fire lands on her
  for (t = 0; !c.has('fire-aboard'); t++) { yield IN_JUMP; if (t > 300) throw new Error('fire never landed'); }
  // carry him over to the far bank
  yield* until(c, () => c.tx >= 23, IN_RIGHT | IN_JUMP, 400, 'over the far bank');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 400, 'the far bank');
  yield* until(c, () => c.has('fire-down'), 0, 200, 'Fire to step down');
  yield* go(c, 23.8, { noHop: true });
  // climb onto Fire
  yield* climbOn(c);
  c.flag('air-on-fire');
  yield* until(c, () => c.player('fire').x > 35.4 * TILE, 0, 900, 'Fire to wade her over');
  yield* until(c, () => c.tx >= 36.9 && c.me.grounded === 1, IN_RIGHT, 200, 'her door');
  c.flag('air-home');
};

function* climbOn(c) {
  const f = c.player('fire');
  // stand beside Fire, jump straight up, steer over him
  yield* until(c, () => c.me.grounded === 1, 0, 100, 'ground');
  let t = 0;
  yield IN_JUMP;
  for (t = 0; t < 80; t++) {
    const fx = c.player('fire').x + 11;
    const d = fx - (c.me.x + 10);
    if (c.me.vy > 0 && c.me.grounded && onHead(c.me, c.player('fire'))) return;
    yield IN_JUMP | (c.me.y + 28 < c.player('fire').y ? (d > 2 ? IN_RIGHT : d < -2 ? IN_LEFT : 0) : 0);
    if (onHead(c.me, c.player('fire'))) return;
  }
  throw new Error('air could not climb onto fire');
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'air'], scripts: { fire, air } },
  ],
  roles: {
    'fire,air': {
      fire: 'The counterweight that sends Air up, then the passenger she catches; then the boat over the lava.',
      air: 'Rides the rope up and catches Fire in mid-glide; then rides his head over the lava.',
    },
  },
};
