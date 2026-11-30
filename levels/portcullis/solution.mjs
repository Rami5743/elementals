// Portcullis: each gate is a 14-tile portcullis and a 3-tile shutter in one doorway, on one key.
// The shutter is inverted, so while the key is held the shutter is down and while it is free the
// portcullis is. The portcullis is slow (4 px a tick), so for about a second and a half after the
// key is let go both are up: that is the only time anyone gets through, and only if the key was
// held until the portcullis had gone all the way up. Whoever holds a key is too far away to use it.
//   Gate A (west -> middle): Earth's heavy plate (west), Air's turbine (middle loft).
//   Gate B (middle -> vault): Fire's plate in the lava crawl (middle), Water's plate in the
//   water crawl (vault).
// Order: Earth lets Water, Air and Fire through A; Air fetches Earth through A; Fire lets Water,
// Air and Earth through B; Water fetches Fire through B.
import { IN_LEFT, IN_RIGHT, TILE, go, run, jump, drop, until, wait, waitFlag } from '../../kit.mjs';

const FULL = 14 * TILE;
const charged = (c, id) => c.ent(id).s.open >= FULL - 2;
// the shutter is up far enough to hop under, the portcullis is still coming down
const windowOpen = (c, gate) => c.ent("shut" + gate).s.open >= 48 && c.ent("port" + gate).s.open >= 2.5 * TILE;
const at = (c, el, x) => Math.abs(c.player(el).x / TILE + 0.4 - (x + 0.5)) < 0.45;

// wait at the lip of a gate, hop across the pit when the window opens, walk on to x
function* crossGate(c, gate, waitX, x, lip = gate === 'A' ? 11 : 26) {
  yield* go(c, waitX, { noHop: true });
  yield* until(c, () => windowOpen(c, gate), 0, 3000, `gate ${gate} to open`);
  yield* run(c, lip + 0.1); // a running start: from a standstill Earth falls short
  yield* jump(c, 1, { hold: 14, steerUntil: lip + 2 });
  yield* go(c, x, { noHop: true });
}

// hold a key until the portcullis is right up and everyone named is waiting, then let go
function* holdKey(c, port, ready) {
  yield* until(c, () => charged(c, port) && ready(), 0, 4000, `${port} to charge and the party to wait`);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 2); // gem
  yield* go(c, 1); // on the heavy key
  yield* holdKey(c, 'portA', () => at(c, 'water', 10) && at(c, 'air', 9) && at(c, 'fire', 8));
  yield* go(c, 3); // let go: the shutter rises, the portcullis starts down
  c.flag('earthLetGo');
  yield* waitFlag(c, 'firePassedA');
  yield* go(c, 10, { noHop: true });
  c.flag('earthAtA');
  yield* crossGate(c, 'A', 10, 15);
  c.flag('earthInMiddle');
  yield* waitFlag(c, 'airAtB');
  yield* go(c, 23, { noHop: true });
  yield* crossGate(c, 'B', 23, 30);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 10, { noHop: true });
  yield* crossGate(c, 'A', 10, 25);
  c.flag('waterAtB');
  yield* crossGate(c, 'B', 25, 33);
  yield* go(c, 38, { noHop: true }); // through the water crawl, gem on the way, onto the key
  yield* holdKey(c, 'portB', () => at(c, 'fire', 25));
  yield* go(c, 32, { noHop: true }); // let go and go home
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 9, { noHop: true });
  yield* crossGate(c, 'A', 9, 13.2);
  yield* go(c, 19, { noHop: true });
  yield* jump(c, 1, { steerUntil: 20 }); // onto the loft, gem
  yield* go(c, 22, { noHop: true }); // into the turbine: Air's key to gate A
  yield* holdKey(c, 'portA', () => c.has('earthAtA'));
  yield* go(c, 20.4, { noHop: true }); // let go
  yield* waitFlag(c, 'earthInMiddle');
  yield* go(c, 19.4, { noHop: true });
  yield* jump(c, -1, { hold: 4, steerUntil: 18.9 });
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  yield* go(c, 24, { noHop: true });
  c.flag('airAtB');
  yield* crossGate(c, 'B', 24, 31);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 8, { noHop: true });
  yield* crossGate(c, 'A', 8, 15);
  c.flag('firePassedA');
  yield* go(c, 18, { noHop: true });
  yield* drop(c); // down through the grating into the lava crawl
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 17 * TILE - 1, 0, 200, 'the crawl floor');
  yield* go(c, 14, { noHop: true }); // through the lava, gem, onto Fire's key
  yield* holdKey(c, 'portB', () => at(c, 'water', 25) && at(c, 'air', 24) && at(c, 'earth', 23));
  yield* go(c, 18, { noHop: true }); // let go
  yield* jump(c, 1, { steerUntil: 19.2 }); // out of the hole
  yield* go(c, 25, { noHop: true });
  yield* until(c, () => !windowOpen(c, 'B'), 0, 600, 'the window to pass');
  yield* crossGate(c, 'B', 25, 29);
};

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
      earth: 'The only one heavy enough for the west key: lets the other three through the first portcullis and is left behind.',
      air: 'Spins the turbine in the loft, the far-side key to the first portcullis, to fetch Earth through.',
      fire: 'Wades the lava crawl to the key of the vault portcullis, lets the others in and is left behind.',
      water: 'Wades the water crawl inside the vault to its key and fetches Fire in.',
    },
  },
};
void IN_LEFT; void IN_RIGHT; void wait;
