// Long and Short — Earth + Fire.
// One rolling stone, one chute, two throws. The clock that sends the stone down the chute stands
// on Fire's lava, and the only place the stone can be held at the chute's foot is the lava lip, so
// Fire has to start the stone himself and then beat it round to the foot. The first throw has to
// go long: it opens the hatch that is Fire's short way down, and the return belt and lift bring
// the stone back to Earth. The second has to stop short, on the ledge under the lip.
import { IN_DOWN, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag, drop } from '../../kit.mjs';

const stone = (c) => c.ent('stone').s;
const hatchOpen = (c) => c.ent('hatch').s.open >= 32;
const stoneUp = (c) => stone(c).y < 6 * TILE - 20 && stone(c).x >= 30.5 * TILE;

/** Earth pushes the stone left from the bay into the mouth of the feed, and steps back out. */
function* load(c) {
  // on the bay floor, to the right of the stone, then walk it left into the mouth
  yield* until(c, () => c.me.grounded && c.bottom === 6 * TILE && c.me.x > stone(c).x + 30, IN_RIGHT, 300, 'behind the stone');
  yield* until(c, () => stone(c).x <= 28 * TILE + 1, IN_LEFT, 900, 'the stone into the feed');
  yield* go(c, 32);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => c.player('fire').y < 4 * TILE, 0, 600, 'Fire up on his road');
  yield* load(c);
  c.flag('loaded');
  // while the long throw goes round, the chute is empty: down it for the gem at its foot, and back
  yield* until(c, () => c.ent('clock').s.on === 0 && stone(c).y > 12 * TILE, 0, 1200, 'the chute to empty');
  yield* go(c, 19.3);
  yield* go(c, 29.6);
  yield* until(c, () => stoneUp(c) && c.ent('lift').s.y <= 6 * TILE, 0, 1500, 'the stone back up the lift');
  yield* go(c, 33);
  // the long throw: the stone comes back up the lift into the bay
  yield* until(c, () => hatchOpen(c) && stoneUp(c) && c.ent('lift').s.y <= 6 * TILE, 0, 3000, 'the stone back in the bay');
  yield* wait(c, 10);
  yield* load(c);
  c.flag('loaded2');
  yield* until(c, () => c.ent('home').s.open >= 60, 0, 3000, 'the home hatch');
  yield* go(c, 34);
  yield* until(c, () => c.me.grounded && c.bottom === 10 * TILE, 0, 120, 'down into home');
  yield* go(c, 37);
};

/** Fire: from the bay floor up into the slot of his road (29,3). */
function* upToRoad(c) {
  yield* go(c, 30);
  for (let t = 0; t < 80; t++) {
    yield (t < 20 ? IN_JUMP : 0) | (t > 10 ? IN_LEFT : 0);
    if (t > 20 && c.me.grounded) break;
  }
  if (c.bottom !== 4 * TILE) throw new Error(`fire did not reach the road (bottom ${c.bottom})`);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* upToRoad(c);
  yield* go(c, 27);
  yield* waitFlag(c, 'loaded');
  yield* wait(c, 2);
  yield IN_INTERACT;
  // the long throw: wait for the hatch, then for Earth to load again
  yield* until(c, () => hatchOpen(c), 0, 1200, 'the hatch to open');
  yield* waitFlag(c, 'loaded2');
  yield* wait(c, 2);
  yield IN_INTERACT;
  c.flag('race');
  // the race: along the road, down the hatch onto the ledge, through it onto the lava lip
  yield* go(c, 18);
  yield* until(c, () => c.me.grounded && c.bottom === 8 * TILE, IN_LEFT, 200, 'onto the ledge in the shaft');
  yield* drop(c);
  yield* until(c, () => c.me.grounded && c.bottom === 10 * TILE, 0, 120, 'down onto the lip');
  c.flag('braking');
  yield* until(c, () => stone(c).x < 18.5 * TILE && stone(c).vx === 0 && stone(c).y < 9 * TILE, 0, 900, 'the stone to stop against Fire');
  yield* wait(c, 20);
  // let it go: up onto the ledge, out of its way
  yield* jump(c, 0);
  yield* until(c, () => c.ent('short').s.on === 1, 0, 300, 'the stone on the short ledge');
  yield* drop(c);
  yield* until(c, () => c.me.grounded && c.bottom === 10 * TILE, 0, 120, 'back on the lip');
  // home the long way, the stone's way: off the edge into the cave for the gem, down the chute,
  // along the return belt and up the lift
  yield* until(c, () => c.tx < 11.6 && c.bottom > 15 * TILE, IN_LEFT, 600, 'down into the cave');
  yield* until(c, () => c.bottom >= 19 * TILE && c.me.grounded, IN_LEFT, 300, 'down the chute');
  yield* until(c, () => c.bottom <= 6 * TILE && c.me.grounded, 0, 900, 'round the return belt and up the lift');
  yield* go(c, 33.5);
  yield* until(c, () => c.me.grounded && c.bottom === 10 * TILE, 0, 120, 'down into home');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'fire'],
      scripts: { earth, fire },
      shortcuts: [],
    },
  ],
  roles: {
    'earth,fire': {
      earth: 'The only one who can move the stone: loads it into the feed twice and takes it off the lift in between.',
      fire: 'The only one who can start the feed (its clock stands on lava) and the only one who can stand on the lava lip at the chute\'s foot to stop the stone there.',
    },
  },
};
