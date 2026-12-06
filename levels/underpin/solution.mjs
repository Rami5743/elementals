// Underpin: Earth holds Fire's way open from the top of an ice pillar; Fire fells it from its foot.
import { TILE, go, until, leap, jump, interact, drop, wait, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

const open = (c, id, px = 64) => c.ent(id).s.open >= px;
const gone = (c, id) => c.ent(id).s.gone === 1;
const landed = (c, row) => c.bottom === row * TILE;
const partnerLanded = (c, who, row) => c.player(who).y + 30 === row * TILE;
const fireInPocket = (c) => c.player('fire').x >= 31 * TILE;

/** Earth: down the lesson pillar, through the crawl, and down the three pillars one storey at a time. */
function* earthToHall(c) {
  yield* until(c, () => gone(c, 'lesson') && landed(c, 7), 0, 1200, 'Fire to melt my little pillar');
  yield* go(c, 22); // through the mud crawl onto post A, on top of pillar A
  yield* until(c, () => gone(c, 'pillarA') && landed(c, 11), 0, 3000, 'to ride pillar A down onto post B');
  yield* go(c, 23); // my gem, in the niche beside post B (d2 shuts while I am off the post)
  yield* go(c, 22);
  yield* until(c, () => gone(c, 'pillarB') && landed(c, 14), 0, 3000, 'to ride pillar B down onto post C');
  yield* until(c, () => gone(c, 'pillarC') && landed(c, 18), 0, 3000, 'to ride pillar C down to the hall');
  yield* until(c, () => c.player('fire').x >= 24 * TILE, 0, 1200, 'Fire to take the gem off my head and go');
  yield* go(c, 12); // onto the scale: d4 opens for Fire
}

/** @type {import('../../kit.mjs').Script} */
function* earth(c) {
  yield* earthToHall(c);
  yield* until(c, () => c.has('fire-out'), 0, 3000, 'Fire to come out of the pocket');
  yield* go(c, 13);
  yield* drop(c); // through the hatch into the lower crawl
  yield* go(c, 36); // dash through d5 before the bell runs out
}

/** Stand on the plug, ride it open into the storey below, then lean on the pillar until it goes. */
function* storey(c, plug, row, pillar) {
  yield* go(c, 3);
  yield* until(c, () => open(c, plug, 60) && landed(c, row), 0, 3000, `${plug} to open`);
  yield* until(c, () => gone(c, pillar), IN_RIGHT, 1200, `${pillar} to melt`);
}

/** Fire: the lesson pillar, then each storey's plug and pillar foot, the gem off Earth's head, into the pocket. */
function* fireToPocket(c) {
  yield* until(c, () => gone(c, 'lesson'), IN_RIGHT, 600, 'the little pillar to melt');
  yield* go(c, 3); // onto the plug d1
  yield* until(c, () => c.player('earth').x > 13 * TILE, 0, 600, 'Earth to reach the crawl');
  yield* storey(c, 'd1', 10, 'pillarA');
  yield* storey(c, 'd2', 13, 'pillarB');
  yield* storey(c, 'd3', 18, 'pillarC');
  yield* until(c, () => partnerLanded(c, 'earth', 18), 0, 300, 'Earth to land');
  yield* climbAboard(c, 'earth'); // the gem hangs where pillar C stood: only Earth's head reaches it
  yield* jump(c, 0, { hold: 30 });
  yield* until(c, () => c.me.grounded, 0, 120, 'to land back on Earth');
  yield* leap(c, 25);
  yield* go(c, 29);
  yield* until(c, () => open(c, 'd4', 90), 0, 1200, 'Earth on the scale');
  yield* go(c, 32);
}

/** @type {import('../../kit.mjs').Script} */
function* fire(c) {
  yield* fireToPocket(c);
  yield* interact(c); // the bell: d5 opens on Earth's crawl for a little under eight seconds
  yield* go(c, 29);
  c.flag('fire-out');
  yield* go(c, 28);
  yield* until(c, () => false, 0, 3000, 'home');
}

// --- Shortcuts that must fail -------------------------------------------------------------

/** Fire stays in the pocket and keeps the bell ringing, so Earth can stroll: Fire is shut in. */
function* fireRingsForever(c) {
  yield* fireToPocket(c);
  for (;;) {
    yield* interact(c);
    yield* wait(c, 200);
  }
}
function* earthStrolls(c) {
  yield* earthToHall(c);
  yield* until(c, () => fireInPocket(c), 0, 1200, 'Fire to reach the pocket');
  yield* go(c, 13);
  yield* drop(c);
  yield* go(c, 36);
  yield* until(c, () => false, 0, 6000, 'Fire to get out');
}

/** Earth leaves the scale for the pocket door, to hold it on his head for Fire: it shuts long before he gets there. */
function* earthHoldsPocketDoor(c) {
  yield* earthToHall(c);
  yield* until(c, () => fireInPocket(c), 0, 1200, 'Fire to reach the pocket');
  yield* go(c, 30);
  yield* until(c, () => c.has('fire-out'), 0, 3000, 'Fire to come out');
  yield* go(c, 13);
  yield* drop(c);
  yield* go(c, 36);
}
function* fireRingsAndLeaves(c) {
  yield* fireToPocket(c);
  yield* interact(c);
  yield* go(c, 29);
  c.flag('fire-out');
  yield* go(c, 28);
  yield* until(c, () => false, 0, 6000, 'home');
}

/** Earth dawdles two and a half seconds on the scale after Fire is out: d5 shuts in his face. */
function* earthDawdles(c) {
  yield* earthToHall(c);
  yield* until(c, () => c.has('fire-out'), 0, 3000, 'Fire to come out of the pocket');
  yield* wait(c, 150);
  yield* go(c, 13);
  yield* drop(c);
  yield* go(c, 36);
}

/** Fire stands on the first plug without Earth on post A: the plug's top never moves, so it never lets him down. */
function* firePlugAlone(c) {
  yield* until(c, () => gone(c, 'lesson'), IN_RIGHT, 600, 'the little pillar to melt');
  yield* go(c, 3);
  yield* until(c, () => landed(c, 10), 0, 3000, 'd1 to drop me');
}
function* earthStaysHome(c) {
  yield* until(c, () => false, 0, 6000, 'nothing');
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [
        { name: 'Fire keeps the bell ringing from inside the pocket while Earth strolls home', scripts: { fire: fireRingsForever, earth: earthStrolls }, maxTicks: 6000 },
        { name: 'Earth leaves the scale to hold the pocket door on his head', scripts: { fire: fireRingsAndLeaves, earth: earthHoldsPocketDoor }, maxTicks: 6000 },
        { name: 'Earth dawdles on the scale after the bell', scripts: { fire: fireRingsAndLeaves, earth: earthDawdles }, maxTicks: 6000 },
        { name: 'Fire waits on the first plug without Earth on post A', scripts: { fire: firePlugAlone, earth: earthStaysHome }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Fells each ice pillar from its foot, so Earth rides his post down to the next one, and rings the bell that opens Earth\'s way home.',
      earth: 'Holds every way open from heavy plates on top of the pillars, rides them down, holds the scale, and dashes home before the bell runs out.',
    },
  },
};
