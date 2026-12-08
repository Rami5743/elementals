// Head-On: each end of the crawl opens only while BOTH timed buttons on the far bank run, so all
// four press together and the two pairs run at each other down the crawl. They pass where the
// crawl rises into a column with a loft on each side: one pair jumps up into a loft, the other
// walks under. Out and back: each pair throws the lever on the far bank (it unlocks the other
// pair's home), then all four press again and swap home.
import { FOREVER, TILE, go, interact, jump, until, waitFlag } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const tx = (c, el) => (P(c, el).x + 11) / TILE;
const up = (c, el) => P(c, el).y + 30 <= 15 * TILE + 1; // standing in a loft (floor row 15)
const on = (c, id) => c.ent(id).s.on === 1;
const all = (c, f) => ['fire', 'water', 'earth', 'air'].every((el) => c.has(`${f}:${el}`));

function* press(c, el, x, round) {
  yield* go(c, x);
  c.flag(`at${round}:${el}`);
  yield* until(c, () => all(c, `at${round}`), 0, FOREVER, 'everyone at a button');
  yield* interact(c);
}

// Up into a loft from the column at x19 and along it to x.
function* intoLoft(c, x) {
  yield* go(c, 19, { noHop: true });
  yield* jump(c, x > 19 ? 1 : -1, { steerUntil: x });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the loft');
  yield* go(c, x, { noHop: true });
}
// Down from the loft into the column.
function* outOfLoft(c) {
  yield* go(c, 19, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 17 * TILE - 1, 0, 120, 'back in the crawl');
}

/** @type {import('../../kit.mjs').Script} */
function* fire(c) {
  // Round 1: out east. Fire is first into the crawl, and furthest into the east loft.
  yield* press(c, 'fire', 10, 1);
  yield* until(c, () => on(c, 'gw'), 0, 120, 'the west mouth');
  yield* intoLoft(c, 22);
  c.flag('fire:up1');
  yield* until(c, () => c.has('air:down1'), 0, FOREVER, 'Air down out of the loft');
  yield* outOfLoft(c);
  yield* go(c, 31, { noHop: true });
  c.flag('fire:east');
  // Round 2: home. Fire presses the far button, follows Air in and takes the near end of the west loft.
  yield* until(c, () => c.has('air:lever'), 0, FOREVER, 'Air at the lever');
  yield* press(c, 'fire', 34, 2);
  yield* until(c, () => on(c, 'ge'), 0, 120, 'the east mouth');
  yield* go(c, 20.5, { noHop: true });
  yield* until(c, () => c.has('air:up2'), 0, FOREVER, 'Air in the west loft');
  yield* intoLoft(c, 18);
  c.flag('fire:up2');
  yield* until(c, () => tx(c, 'water') > 20.5 && tx(c, 'earth') > 20.5, 0, FOREVER, 'Earth and Water past');
  yield* outOfLoft(c);
  c.flag('fire:down2');
  yield* go(c, 1);
  yield* until(c, () => false, 0, FOREVER, 'the others');
}

/** @type {import('../../kit.mjs').Script} */
function* air(c) {
  yield* press(c, 'air', 5, 1);
  yield* until(c, () => on(c, 'gw'), 0, 120, 'the west mouth');
  yield* go(c, 17.5, { noHop: true });
  yield* until(c, () => c.has('fire:up1'), 0, FOREVER, 'Fire up in the loft');
  yield* intoLoft(c, 20.5);
  c.flag('air:up1');
  yield* until(c, () => tx(c, 'water') < 17.5 && tx(c, 'earth') < 17.5, 0, FOREVER, 'Earth and Water past');
  yield* outOfLoft(c);
  c.flag('air:down1');
  yield* go(c, 32, { noHop: true });
  yield* interact(c); // the lever on this bank opens the west homes
  c.flag('air:lever');
  // Round 2: Air presses the near button, is first into the crawl, and furthest into the west loft.
  yield* press(c, 'air', 29, 2);
  yield* until(c, () => on(c, 'ge'), 0, 120, 'the east mouth');
  yield* intoLoft(c, 16.5);
  c.flag('air:up2');
  yield* until(c, () => c.has('fire:down2') && tx(c, 'fire') < 18, 0, FOREVER, 'Fire down and on his way home');
  yield* outOfLoft(c);
  yield* go(c, 2);
  yield* until(c, () => false, 0, FOREVER, 'the others');
}

/** @type {import('../../kit.mjs').Script} */
function* earth(c) {
  yield* press(c, 'earth', 29, 1);
  yield* until(c, () => on(c, 'ge'), 0, 120, 'the east mouth');
  yield* go(c, 23.6, { noHop: true });
  yield* until(c, () => c.has('air:up1'), 0, FOREVER, 'both of them up in the loft');
  yield* go(c, 9, { noHop: true });
  yield* go(c, 8);
  yield* jump(c, 0); // my gem
  yield* go(c, 5);
  c.flag('earth:west');
  // Round 2: Earth presses the far west button and follows Water east.
  yield* until(c, () => c.has('water:lever'), 0, FOREVER, 'Water at the lever');
  yield* press(c, 'earth', 5, 2);
  yield* until(c, () => on(c, 'gw') && tx(c, 'water') > 12, 0, FOREVER, 'Water into the crawl');
  yield* go(c, 14.4, { noHop: true });
  yield* until(c, () => c.has('fire:up2'), 0, FOREVER, 'both of them up in the loft');
  yield* go(c, 37, { noHop: true });
  yield* until(c, () => false, 0, FOREVER, 'the others');
}

/** @type {import('../../kit.mjs').Script} */
function* water(c) {
  yield* go(c, 31);
  yield* jump(c, 0); // my gem
  yield* press(c, 'water', 34, 1);
  yield* until(c, () => on(c, 'ge') && tx(c, 'earth') < 27, 0, FOREVER, 'Earth into the crawl');
  yield* go(c, 24.6, { noHop: true });
  yield* until(c, () => c.has('air:up1'), 0, FOREVER, 'both of them up in the loft');
  yield* go(c, 12, { noHop: true });
  yield* until(c, () => c.has('earth:west'), 0, FOREVER, 'Earth out of the way');
  yield* go(c, 7);
  yield* interact(c); // the lever on this bank opens the east homes
  c.flag('water:lever');
  yield* press(c, 'water', 10, 2);
  yield* until(c, () => on(c, 'gw'), 0, 120, 'the west mouth');
  yield* go(c, 15.4, { noHop: true });
  yield* until(c, () => c.has('fire:up2'), 0, FOREVER, 'both of them up in the loft');
  yield* go(c, 38, { noHop: true });
  yield* until(c, () => false, 0, FOREVER, 'the others');
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
};
