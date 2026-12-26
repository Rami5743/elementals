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

/** Ride the gale from the yard to the loft and step off on side `dir` (-1 left, 1 right). */
function* fly(c, dir) {
  const fromLeft = c.tx < 16.5;
  yield* until(c, () => (fromLeft ? c.tx >= 16.35 : c.tx <= 16.65), fromLeft ? IN_RIGHT : IN_LEFT, 900, 'into the gale');
  yield* until(c, () => c.bottom <= 10.6 * TILE, 0, 600, 'rise up the gale');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= LOFT - 2 && c.bottom <= LOFT + 40 && (dir < 0 ? c.tx < 15.9 : c.tx > 17.1), dir < 0 ? IN_LEFT : IN_RIGHT, 300, 'step off the gale');
}

const gateLatched = (c) => c.ent('gate').s.open >= 3 * TILE;
const bUp = (c) => c.ent('rope_e').s && pbot(c, 'earth') !== undefined && c.has('b_up');

function* water(c) {
  yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 600, 'the flames to go out');
  yield* until(c, () => c.ent('lamp').s.on === 1, 0, 900, 'Fire to light the lamp');
  yield* fly(c, -1);
  yield* go(c, 12); // far end of the counterweight pan
  // ride 1 takes us down; step off the pan so it can come back up empty
  yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
  yield* until(c, () => ptx(c, 'air') > 15 && pbot(c, 'air') < 17 * TILE, 0, 900, 'Air to leave');
  yield* go(c, 9);
  // wait until Earth has crossed back over the bridge pan, then fly home
  yield* until(c, () => c.has('earth_home_side') && pbot(c, 'fire') <= LOFT && ptx(c, 'fire') < 9, 0, 4000, 'Fire home');
  yield* fly(c, -1);
  yield* go(c, 6);
}

function* fire(c) {
  yield* go(c, 6); // the lamp starts the gale
  yield* until(c, () => gone(c, 'flames') && pbot(c, 'water') < 12 * TILE, 0, 900, 'Water up the gale');
  yield* fly(c, -1);
  yield* go(c, 13);
  yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
  yield* until(c, () => pbot(c, 'air') < 12 * TILE, 0, 900, 'Air up the gale');
  yield* fly(c, 1);
  yield* go(c, 18); // onto the stone rope's pan beside Air and Earth
  yield* until(c, () => c.bottom === YARD && gateLatched(c), 0, 900, 'ride down and the gate');
  // step off: the stone takes Earth and Air back up
  yield* go(c, 22); // off to the right, out of everyone's way
  yield* until(c, () => c.has('earth_home_side') && ptx(c, 'earth') < 5, 0, 3000, 'Earth across the bridge pan');
  yield* fly(c, -1);
  yield* go(c, 4);
}

function* air(c) {
  yield* until(c, () => pbot(c, 'fire') < 12 * TILE && ptx(c, 'fire') < 16, 0, 1200, 'Fire up the gale');
  yield* fly(c, -1);
  yield* go(c, 14);
  yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
  yield* fly(c, 1);
  yield* go(c, 19);
  yield* until(c, () => gateLatched(c), 0, 1200, 'the gate');
  yield* until(c, () => c.bottom < 14 * TILE, 0, 1200, 'the pan to start back up');
  yield* until(c, () => c.bottom === LOFT && P(c, 'earth').y + 30 === LOFT, 0, 600, 'back at the loft');
  // ride Earth's empty pan down alone: the bridge pan comes up
  yield* go(c, 24);
  yield* until(c, () => c.bottom === YARD, 0, 900, 'ride down');
  c.flag('b_up');
  yield* until(c, () => c.has('earth_home_side') && pbot(c, 'water') <= LOFT && ptx(c, 'water') < 8, 0, 4000, 'Water home');
  yield* fly(c, -1);
  yield* go(c, 8);
}

function* earth(c) {
  yield* go(c, 24); // onto his pan in the yard
  yield* until(c, () => c.bottom === LOFT, 0, 1500, 'the lights to pull me up');
  yield* go(c, 20); // onto the stone rope's pan, far end
  yield* until(c, () => c.bottom === YARD, 0, 1500, 'ride down with the stone going up');
  yield* until(c, () => c.bottom === LOFT, 0, 1500, 'the stone to bring me back');
  yield* until(c, () => c.has('b_up'), 0, 2000, 'the bridge pan');
  yield* go(c, 17);
  yield* jump(c, -1, { steerUntil: 15.5 });
  c.flag('earth_home_side');
  yield* go(c, 2);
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
