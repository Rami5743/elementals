// Head-On: each end of the crawl opens only while BOTH timed buttons on the far bank run, so every
// opening takes all four presses, and the one who goes east and the one who goes west run at each
// other down the crawl. They pass at the loft in the middle: the one going east jumps up into it,
// the other walks under. Air and Earth each have a key on the far bank (Air's turbine opens Air's
// home in the west, Earth's heavy plate opens Earth's home in the east), so they go out and come
// back; Fire and Water each cross once. Three windows: Air/Earth out, Fire/Water, Air/Earth home.
import { FOREVER, TILE, go, holdAt, interact, jump, run, until } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const tx = (c, el) => (P(c, el).x + 11) / TILE;
const on = (c, id) => c.ent(id).s.on === 1;
const all = (c, f) => ['fire', 'water', 'earth', 'air'].every((el) => c.has(`${f}:${el}`));
const idle = (c) => until(c, () => false, 0, FOREVER, 'the others');

/** Go to a button, wait until all four stand at theirs, then press together. */
function* press(c, el, x, round) {
  const out = (r) => [...c.dir.flags].filter((f) => f.startsWith(`out${r}:`)).length;
  if (round > 1) yield* until(c, () => out(round - 1) >= 2, 0, FOREVER, 'the last two through');
  yield* go(c, x);
  c.flag(`at${round}:${el}`);
  yield* until(c, () => all(c, `at${round}`), 0, FOREVER, 'everyone at a button');
  yield* interact(c);
}

/** East-bound: in at the west mouth, up into the loft, wait for the other to pass under, on east. */
function* eastbound(c, round, other, x) {
  yield* until(c, () => on(c, 'gw'), 0, 120, 'the west mouth');
  yield* go(c, 19, { noHop: true });
  yield* jump(c, 1, { steerUntil: 20 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the loft');
  c.flag(`up${round}`);
  yield* until(c, () => tx(c, other) < 18.3, 0, FOREVER, `${other} past`);
  yield* go(c, 19, { noHop: true }); // off the loft, down the column
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 17 * TILE - 1, 0, 120, 'back in the crawl');
  yield* run(c, x);
  c.flag(`out${round}:${c.slot}`);
}

/** West-bound: in at the east mouth, wait beside the loft until the other is up, on west. */
function* westbound(c, round, x) {
  yield* until(c, () => on(c, 'ge'), 0, 120, 'the east mouth');
  yield* holdAt(c, 21.6, () => c.has(`up${round}`), FOREVER, 'the other up in the loft');
  yield* run(c, x);
  c.flag(`out${round}:${c.slot}`);
}

/** @type {import('../../kit.mjs').Script} */
function* air(c) {
  yield* press(c, 'air', 8, 1);
  yield* eastbound(c, 1, 'earth', 31.5);
  yield* go(c, 38); // the turbine in the nook: my home in the west is open now
  yield* until(c, () => on(c, 'home_air'), 0, 60, 'my home to open');
  yield* go(c, 34);
  yield* jump(c, 0); // my gem
  yield* press(c, 'air', 35, 2);
  yield* press(c, 'air', 31, 3);
  yield* westbound(c, 3, 8.5);
  yield* go(c, 4);
  yield* jump(c, -1, { steerUntil: 1.5 }); // up onto my ledge, home
  yield* go(c, 1);
  yield* idle(c);
}

/** @type {import('../../kit.mjs').Script} */
function* earth(c) {
  yield* press(c, 'earth', 31, 1);
  yield* westbound(c, 1, 7);
  yield* jump(c, 0); // my gem
  yield* go(c, 1); // the heavy plate in the nook: my home in the east is open now
  yield* until(c, () => on(c, 'home_earth'), 0, 60, 'my home to open');
  yield* press(c, 'earth', 5, 2);
  yield* press(c, 'earth', 8, 3);
  yield* eastbound(c, 3, 'air', 31.5);
  yield* until(c, () => c.has('fire:aside'), 0, FOREVER, 'Fire out of the way');
  yield* go(c, 35);
  yield* jump(c, 1, { steerUntil: 38 }); // up onto my ledge, home
  yield* go(c, 38);
  yield* idle(c);
}

/** @type {import('../../kit.mjs').Script} */
function* fire(c) {
  yield* press(c, 'fire', 5, 1);
  yield* press(c, 'fire', 8, 2);
  yield* eastbound(c, 2, 'water', 31.5);
  yield* go(c, 32);
  yield* jump(c, 0); // my gem
  yield* press(c, 'fire', 35, 3);
  yield* until(c, () => P(c, 'earth').x / TILE > 30, 0, FOREVER, 'Earth on the way');
  yield* go(c, 33);
  c.flag('fire:aside');
  yield* idle(c);
}

/** @type {import('../../kit.mjs').Script} */
function* water(c) {
  yield* press(c, 'water', 35, 1);
  yield* press(c, 'water', 31, 2);
  yield* westbound(c, 2, 8.5);
  yield* go(c, 6);
  yield* jump(c, 0); // my gem
  yield* press(c, 'water', 5, 3);
  yield* until(c, () => P(c, 'air').y + 30 <= 15 * TILE + 1 && tx(c, 'air') < 3, 0, FOREVER, 'Air home');
  yield* go(c, 3);
  yield* idle(c);
}

// Shortcuts that must fail.
// 1. A light player holds Earth's heavy key, so Earth never has to go west: Fire stands in the
//    nook on the plate and Earth climbs straight to his ledge. The plate wants mass 2; the door
//    stays shut.
const lightKey = {
  fire: function* (c) { yield* go(c, 1); yield* idle(c); },
  earth: function* (c) { yield* go(c, 35); yield* jump(c, 1, { steerUntil: 38 }); yield* go(c, 38); yield* idle(c); },
  water: function* (c) { yield* idle(c); },
  air: function* (c) { yield* idle(c); },
};
// 2. The two crossers ignore the loft and run straight at each other down the crawl.
const noLoft = {
  fire: function* (c) { yield* press(c, 'fire', 5, 1); yield* idle(c); },
  water: function* (c) { yield* press(c, 'water', 35, 1); yield* idle(c); },
  air: function* (c) { yield* press(c, 'air', 8, 1); yield* go(c, 31.5); yield* go(c, 38); yield* idle(c); },
  earth: function* (c) { yield* press(c, 'earth', 31, 1); yield* go(c, 7); yield* go(c, 1); yield* idle(c); },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Fire holds Earth\'s heavy key for him', scripts: lightKey, maxTicks: 1500 },
        { name: 'Air and Earth pass each other in the crawl without the loft', scripts: noLoft, maxTicks: 2000 },
      ],
    },
  ],
};
