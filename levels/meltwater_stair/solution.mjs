// Meltwater Stair: solution scripts. See NOTES.md for the design.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, run, jump, interact, until, wait, waitFlag } from '../../kit.mjs';

const ROW = (r) => r * TILE;
const landedOn = (c, r) => c.me.grounded === 1 && c.bottom === ROW(r);

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // into the drop at the end of the top-right hall: through Fire's gem, down to the waist corridor
  yield* go(c, 37);
  yield* until(c, () => landedOn(c, 9), 0, 300, 'Fire to land in the waist corridor');
  // to the shaft, and lean on the ice: only the block beside him melts; the block above,
  // with the stone on it, stays hanging
  yield* go(c, 21, { noHop: true });
  yield* until(c, () => c.ent('ice8').s.gone === 1, IN_LEFT, 300, 'the waist of the pillar to melt');
  // onto the lower half of the pillar: it sinks under him a block at a time, all the way down
  yield* go(c, 20, { noHop: true });
  yield* until(c, () => landedOn(c, 19), 0, 900, 'the pillar to sink to the floor');
  // the clock at the far end: the gate by the shaft stays open five seconds, for all three
  yield* go(c, 37);
  yield* interact(c);
  c.flag('clock');
  yield* run(c, 16.5);
  c.flag('firePast');
  yield* go(c, 15, { noHop: true });
  // over Water on the pad, and across the ice behind Earth
  yield* until(c, () => c.has('waterOnPad') && c.has('earthHome'), 0, 1500, 'Water on the pad and Earth home');
  yield* go(c, 3);
  c.flag('fireHome');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // push the stone into the notch at the top of the shaft: it holds the wall door open
  yield* until(c, () => c.ent('stone').s.y > ROW(5) + 16, IN_RIGHT, 600, 'the stone to drop into the notch');
  yield* until(c, () => c.ent('walldoor').s.open >= 150, 0, 120, 'the wall door to open');
  yield* jump(c, 1, { steerUntil: 21.5 }); // over the stone in the notch
  c.flag('earthThrough');
  yield* go(c, 37);
  yield* until(c, () => landedOn(c, 9), 0, 300, 'Earth to land in the waist corridor');
  yield* go(c, 23, { noHop: true });
  // once Fire has ridden the ice away the shaft is open below the cut: drop when he starts the clock
  yield* waitFlag(c, 'clock');
  yield* go(c, 20, { noHop: true });
  yield* until(c, () => landedOn(c, 19), 0, 300, 'Earth to drop to the foot of the shaft');
  c.flag('earthDown');
  yield* go(c, 13);
  c.flag('earthAtLake');
  yield* until(c, () => c.ent('lake').s.on === 1 && c.ent('homegate').s.open >= 120, 0, 1200, 'the lake to freeze and the gate to open');
  yield* go(c, 1);
  c.flag('earthHome');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'earthThrough');
  yield* go(c, 18);
  yield* jump(c, 1, { steerUntil: 21.5 });
  yield* go(c, 37);
  yield* until(c, () => landedOn(c, 9), 0, 300, 'Water to land in the waist corridor');
  yield* go(c, 24, { noHop: true });
  yield* waitFlag(c, 'firePast'); // drop once Fire has run past the foot of the shaft
  yield* go(c, 20, { noHop: true });
  yield* until(c, () => landedOn(c, 19), 0, 300, 'Water to drop to the foot of the shaft');
  // the pad is on this side of the gate: hold the lake frozen while the others cross
  yield* go(c, 23, { noHop: true });
  c.flag('waterOnPad');
  yield* waitFlag(c, 'fireHome');
  // then start the clock again herself and beat it through the gate, and wade home through her gem
  yield* go(c, 37);
  yield* interact(c);
  yield* run(c, 16.5);
  yield* go(c, 5);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Cuts the ice pillar at the waist so the stone stays up, rides the lower half down as it sinks, beats the clock to the lever.',
      water: 'Freezes the lake in the bottom hall so Fire and Earth can cross to the exits.',
      earth: 'Corks the shaft with the stone, which holds the wall door and half of the gate home.',
    },
  },
};
