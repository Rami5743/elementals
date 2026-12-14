// Kite Bridge: the solution as one script per player (see docs/SOLUTIONS.md).
//
// The breeze (x=3, strength 0.9, lifts nobody but Air) blows while Fire sits in his lava seat
// (x=1, west) or Water sits on the wind tile of her seat (x=37, east). Air hangs at the top of it
// on the kite plate, and the kite holds the bridge (x=18-21) over the pit. The keel (x=31, a heavy
// plate over a sludge hole) holds the bridge too, and only the floating stone can ever press it.
// Water's other seat tile (x=38) is the freeze pad of the pool (x=26-29) the stone has to cross.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait } from '../../kit.mjs';

const FOREVER = 1e9;
const W2 = { fire: 11, water: 11, earth: 13, air: 10 };
const P = (c, el) => c.player(el);
const tileX = (p) => (p.x + W2[p.element]) / TILE;
const on = (c, id) => c.ent(id).s.on === 1;
const bridgeUp = (c) => c.ent('bridge').s.open === 0;
const kiteUp = (c) => on(c, 'kite');
const waterSeated = (c) => on(c, 'waterSeat') && on(c, 'pad');
const fireSeated = (c) => on(c, 'fireSeat');
const keel = (c) => on(c, 'keel');

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 6); // his gem, over the start
  yield* jump(c, 0);
  yield* go(c, 1); // down into his lava seat: the breeze starts
  yield* until(c, () => waterSeated(c), 0, FOREVER, 'Water to take over the wind');
  yield* jump(c, 1, { hold: 14, steerUntil: 3 }); // out of the seat
  yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
  yield* go(c, 28); // over the bridge, down the step, out onto the frozen pool
  yield* until(c, () => c.ent('ice').s.gone === 1, IN_RIGHT, 600, 'the ice block to melt');
  yield* go(c, 29);
  yield* leap(c, 31); // over the keel's hole, home
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 3); // into the breeze: up to the kite plate
  yield* until(c, () => keel(c) && !on(c, 'wind') && c.me.grounded === 1, 0, FOREVER, 'the wind to drop');
  yield* go(c, 28); // her gem, over the ice
  yield* jump(c, 0);
  yield* go(c, 29);
  yield* leap(c, 31);
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => bridgeUp(c) && on(c, 'scale'), 0, FOREVER, 'the bridge and the seat door');
  yield* go(c, 15); // her gem, high over the near bank
  yield* jump(c, 0);
  yield* go(c, 28); // over the bridge, past Earth and the stone, along her own pool
  yield* leap(c, 31); // over the ice block and the keel's hole
  yield* go(c, 37.5); // onto the join of her two seat tiles: wind and freeze at once
  yield* until(c, () => keel(c), 0, FOREVER, 'the stone in the keel and Fire across');
  yield* go(c, 38); // slide onto the pad alone: the wind drops, the ice stays
  yield* until(c, () => tileX(P(c, 'air')) > 30.5, 0, FOREVER, 'Air over the ice');
  yield* jump(c, -1, { hold: 14, steerUntil: 36 });
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 12); // his gem
  yield* jump(c, 0);
  yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
  yield* go(c, 24); // onto the scale: the door to Water's seat opens
  yield* until(c, () => waterSeated(c) && c.ent('ice').s.gone === 1, 0, FOREVER, 'the ice frozen and the ice block melted');
  yield* until(c, () => keel(c) || c.tx >= 29.6, IN_RIGHT, 900, 'pushing the stone into the keel');
  yield* until(c, () => keel(c), 0, 300, 'the stone to settle');
  yield* leap(c, 32);
};


// ---- Shortcuts that must fail ----

// Earth leans over the keel's hole instead of fetching the stone (a body may overhang a liquid by
// 4 px), and Water lets the kite down: the keel is below the floor, so nothing but a float reaches it.
const earthAtTheKeel = function* (c) {
  yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
  yield* go(c, 24);
  yield* until(c, () => waterSeated(c), 0, FOREVER, 'Water in her seat');
  yield* until(c, () => c.ent('ice').s.gone === 1, 0, FOREVER, 'the ice block to melt');
  yield* jump(c, 1, { hold: 14, steerUntil: 27 }); // hop the stone onto the ice
  yield* go(c, 29.22); // right edge 4 px over the hole
  c.flag('earthAtKeel');
  yield* wait(c, 3000);
};
const waterLetsGoForEarth = function* (c) {
  yield* until(c, () => bridgeUp(c) && on(c, 'scale'), 0, FOREVER, 'the bridge and the seat door');
  yield* go(c, 28);
  yield* leap(c, 31);
  yield* go(c, 37.5);
  yield* until(c, () => c.has('earthAtKeel'), 0, FOREVER, 'Earth at the keel');
  yield* go(c, 38);
  yield* wait(c, 3000);
};
const airComesDownEarly = function* (c) {
  yield* go(c, 3);
  yield* until(c, () => !on(c, 'wind') && c.me.grounded === 1 && c.state.tick > 200, 0, FOREVER, 'the wind to drop');
  yield* go(c, 29);
  yield* leap(c, 31);
  yield* go(c, 33);
};

// Fire leaves his seat while Water only freezes (she sits on the pad tile alone), hoping to cross
// before the kite falls: the bridge goes out from under him and he drops into the pit.
const waterOnlyFreezes = function* (c) {
  yield* until(c, () => bridgeUp(c) && on(c, 'scale'), 0, FOREVER, 'the bridge and the seat door');
  yield* go(c, 28);
  yield* leap(c, 31);
  yield* go(c, 38);
  yield* wait(c, 4000);
};
const fireHurries = function* (c) {
  yield* go(c, 1);
  yield* until(c, () => on(c, 'pad'), 0, FOREVER, 'Water on the pad');
  yield* jump(c, 1, { hold: 14, steerUntil: 3 });
  yield* go(c, 28);
  yield* until(c, () => c.ent('ice').s.gone === 1, IN_RIGHT, 600, 'the ice block to melt');
  yield* go(c, 29);
  yield* leap(c, 31);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth leans over the keel instead of the stone', scripts: { fire, water: waterLetsGoForEarth, earth: earthAtTheKeel, air: airComesDownEarly } },
        { name: 'Fire crosses while Water only freezes', scripts: { fire: fireHurries, water: waterOnlyFreezes, earth, air } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Keeps the wind from his lava seat until Water takes it over from the far bank.',
      water: 'Takes over the wind from her seat across the pit, which also freezes the pool, and lets the kite down at the end.',
      earth: 'Holds the door to Water\'s seat, then pushes the stone over the ice into the keel, where it holds the bridge for good.',
      air: 'Flies as the kite that holds the bridge, and crosses it last, once the stone holds it.',
    },
  },
};
