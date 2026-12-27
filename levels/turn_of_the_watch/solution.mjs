// Turn of the Watch: every home is a pit three tiles deep whose plate holds a gate, and nobody
// but Air jumps out of a pit alone. You leave a pit only by climbing onto the head of whoever
// drops in beside you, and they keep the post. So each home is first kept by the wrong player
// and handed over to its owner coming home.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const SIZE = { fire: [22, 30], water: [22, 30], air: [20, 28], earth: [26, 30] };
const tileOf = (p) => (p.x + SIZE[p.element][0] / 2) / TILE;
const inCell = (p, x) => p.y + SIZE[p.element][1] >= 17 * TILE - 1 && Math.floor(tileOf(p)) === x && Math.abs(p.vy) < 0.01;
const open = (c, id) => c.ent(id).s.open >= 120;

/** Hop a door's sludge sill (the door must be open). */
function* sill(c, x, dir) {
  yield* until(c, () => open(c, x === 13 ? 'gate_west' : 'gate_east'), 0, FOREVER, 'the door at ' + x);
  yield* go(c, x - dir * 1.2, { tol: 4 });
  yield* jump(c, dir, { hold: 14, steerUntil: x + dir * 1.6 });
}

/** Climb onto the partner in the pit and jump out towards dir, landing on the rim at x. */
function* climbOut(c, partner, dir, x) {
  const p = () => P(c, partner);
  const top = () => p().y;                       // the partner's head
  const px = () => (p().x + SIZE[p().element][0] / 2);
  yield 0; yield 0;
  // straight up, then over the head once above it
  let t = 0;
  for (; t < 90; t++) {
    const above = c.bottom < top() - 2;
    const d = px() - c.cx;
    const bits = (t < 30 ? IN_JUMP : 0) | (above && Math.abs(d) > 2 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
    yield bits;
    if (t > 5 && c.me.grounded === 1) break;
  }
  if (Math.abs(c.bottom - top()) > 3) throw new Error(`${c.me.element} did not get onto ${partner}'s head (bottom ${c.bottom}, head ${top()})`);
  yield 0; yield 0;
  yield* jump(c, dir, { steerUntil: x });
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. keep Air's home from its lava cell: it is the only cell of that pit Fire can stand in
  yield* go(c, 33);
  yield* until(c, () => inCell(c.me, 33), 0, 300, 'Fire to land in the lava cell');
  c.flag('fireKeepsAir');
  // 4. Air comes home beside him: climb out over her
  yield* until(c, () => inCell(P(c, 'air'), 34), 0, FOREVER, 'Air to come home');
  yield* climbOut(c, 'air', -1, 31.5);
  // 5. home: the east door is held by Water in his water cell, the west one by Air at home
  yield* sill(c, 25, -1);
  yield* go(c, 20);
  yield* jump(c, 0); // his gem, over the crawl's grating
  yield* sill(c, 13, -1);
  yield* go(c, 5);
  yield* until(c, () => inCell(c.me, 5), 0, 300, 'Fire to land in his exit cell');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 2. the crawl under the east door: mist is Air's own floor
  yield* go(c, 27);
  yield* until(c, () => c.me.y > 15 * TILE, IN_DOWN, 60, 'Air to drop through the grating');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Air to land on the mist');
  yield* go(c, 21);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 14 * TILE + 1, 0, 120, 'Air back on the floor');
  // 3. keep Fire's home from its exit cell (Fire is keeping hers, so the west door is open)
  yield* sill(c, 13, -1);
  yield* go(c, 8);
  yield* jump(c, 0); // her gem
  yield* go(c, 5);
  yield* until(c, () => inCell(c.me, 5), 0, 300, 'Air to land in Fire\'s exit cell');
  // Water takes the water cell beside her: then Air jumps out alone, Water keeps the post
  yield* until(c, () => inCell(P(c, 'water'), 4), 0, FOREVER, 'Water in the water cell');
  yield* wait(c, 10);
  yield* jump(c, 1, { steerUntil: 7 });
  // home, over Fire's head in the lava cell
  yield* sill(c, 13, 1);
  yield* sill(c, 25, 1);
  yield* go(c, 34);
  yield* until(c, () => inCell(c.me, 34), 0, 300, 'Air home on the mist');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 3. relieve Air in Fire's home, from the water cell, leaving the exit cell free for Fire
  yield* until(c, () => inCell(P(c, 'air'), 5), 0, FOREVER, 'Air to keep Fire\'s home');
  yield* sill(c, 25, -1);
  yield* sill(c, 13, -1);
  yield* go(c, 4);
  yield* until(c, () => inCell(c.me, 4), 0, 300, 'Water in the water cell');
  // 6. Fire comes home beside her: climb out over him and go home
  yield* until(c, () => inCell(P(c, 'fire'), 5), 0, FOREVER, 'Fire to come home');
  yield* climbOut(c, 'fire', 1, 7);
  yield* go(c, 10);
  yield* jump(c, 0); // her gem
  yield* sill(c, 13, 1);
  yield* go(c, 17);
  yield* until(c, () => inCell(c.me, 17), IN_DOWN, 300, 'Water home');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: "Keeps Air's home from its lava cell, the only cell of it anyone but Air survives in.",
      water: "Relieves Air in Fire's home from its water cell, so the exit cell stays free for Fire.",
      air: "Takes the mist crawl ahead, keeps Fire's home, and jumps out alone when Water takes over.",
    },
  },
};
