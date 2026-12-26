// Heavy Return: the stone (3 on the rope) outweighs all three light players (2 1/2), and the gale
// lifts everyone but Earth, so Earth must ride up on the lights' weight and then ride back down as
// the stone's counterweight. Plain scripts, sequenced by watching the game.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, gone, until, wait, jump } from '../../kit.mjs';

const LOFT = 11 * TILE; // feet on the loft
const YARD = 19 * TILE; // feet in the yard
const P = (c, el) => c.player(el);
const ptx = (c, el) => {
  const p = P(c, el);
  const w = { fire: 22, water: 22, earth: 26, air: 20 }[el];
  return (p.x + w / 2) / TILE;
};
const pbot = (c, el) => P(c, el).y + (el === 'air' ? 28 : 30);

const G = 5.5; // centre of the gale shaft
/** Ride the gale from the yard to the loft and step off on side `dir` (-1 left, 1 right),
 *  hovering at the top until `ready()` says the landing is clear. */
function* fly(c, dir, ready = () => true) {
  const fromLeft = c.tx < G;
  yield* until(c, () => (fromLeft ? c.tx >= G - 0.15 : c.tx <= G + 0.15), fromLeft ? IN_RIGHT : IN_LEFT, 900, 'into the gale');
  yield* until(c, () => c.bottom <= 10.6 * TILE, 0, 600, 'rise up the gale');
  yield* until(c, ready, 0, 4000, 'the landing to clear');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= LOFT - 2 && c.bottom <= LOFT + 40 && (dir < 0 ? c.tx < G - 0.6 : c.tx > G + 0.6), dir < 0 ? IN_LEFT : IN_RIGHT, 300, 'step off the gale');
}

const hatchOpen = (c) => c.ent('hatch').s.open >= 8 * TILE - 8;
const inPit = (c, el) => pbot(c, el) === 14 * TILE && ptx(c, el) > 11 && ptx(c, el) < 19;

function* water(c) {
  yield* until(c, () => gone(c, 'flames'), IN_LEFT, 600, 'the flames to go out');
  yield* until(c, () => c.ent('lamp').s.on === 1, 0, 900, 'Fire to light the lamp');
  yield* fly(c, -1);
  yield* go(c, 1); // far end of Earth's counterweight pan
  yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
  yield* until(c, () => inPit(c, 'fire'), 0, 5000, 'Fire home');
  yield* fly(c, 1);
  yield* go(c, 12);
}

function* fire(c) {
  yield* go(c, 13); // the lamp starts the gale
  yield* until(c, () => gone(c, 'flames') && pbot(c, 'water') < 12 * TILE, 0, 900, 'Water up the gale');
  yield* fly(c, -1);
  yield* go(c, 2);
  yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
  yield* until(c, () => pbot(c, 'air') < 12 * TILE, 0, 900, 'Air up the gale');
  yield* fly(c, 1);
  yield* go(c, 7); // onto the stone rope's pan beside Air and Earth
  yield* until(c, () => c.bottom === YARD && hatchOpen(c), 0, 900, 'ride down and the hatch');
  // step off into the gale: without me the stone takes Earth and Air back up
  yield* fly(c, 1, () => inPit(c, 'air') && inPit(c, 'earth'));
  yield* go(c, 14);
}

function* air(c) {
  yield* until(c, () => pbot(c, 'fire') < 12 * TILE && ptx(c, 'fire') < 6, 0, 1200, 'Fire up the gale');
  yield* fly(c, -1);
  yield* go(c, 3);
  yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
  yield* fly(c, 1);
  yield* go(c, 8);
  yield* until(c, () => hatchOpen(c), 0, 1200, 'the hatch');
  yield* until(c, () => c.bottom < 14 * TILE, 0, 1200, 'the pan to start back up');
  yield* until(c, () => c.bottom === LOFT && c.me.grounded === 1, 0, 600, 'back at the loft');
  yield* until(c, () => inPit(c, 'earth') && ptx(c, 'earth') > 17, 0, 900, 'Earth ahead');
  yield* go(c, 16);
}

function* earth(c) {
  yield* go(c, 22); // onto his pan in the yard
  yield* until(c, () => c.bottom === LOFT, 0, 1500, 'the lights to pull me up');
  yield* go(c, 9); // over the shut hatch onto the stone rope's pan, far end
  yield* until(c, () => c.bottom === YARD, 0, 1500, 'ride down with the stone going up');
  yield* until(c, () => c.bottom === LOFT, 0, 1500, 'the stone to bring me back');
  yield* go(c, 18);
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
  roles: {
    'fire,water,earth,air': {
      fire: 'Lights the lamp that starts the gale, and is one of the weights on both ropes.',
      water: 'Puts out the flames in the gale\'s tunnel, and is one of the three lights that pull Earth up.',
      earth: 'Rides up on the lights\' weight, then back down as the stone\'s counterweight: the only weight that can send it up.',
      air: 'Her half casts the vote that lifts Earth, and she rides the empty pan down to raise the bridge home.',
    },
  },
};
