// Long Drop: Fire + Water + Air. Nobody can push the stone: it rolls downhill, and only Air carries it.
// Where the stone lands in the vault depends on where it is let go on the launch slope: from the top
// it flies far (onto the far plate), held at the lip by Water and let go there it drops short (near).
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, drop, go, until, wait, waitFlag, steerTo } from '../../kit.mjs';

const stone = (c) => c.ent('stone').s;
const stoneStill = (c) => Math.abs(stone(c).vx) < 0.05 && Math.abs(stone(c).vy) < 0.05;
const onHead = (c) => {
  const s = stone(c), a = c.me;
  return s.y + 32 <= a.y + 6 && s.y + 32 >= a.y - 8 && s.x + 32 > a.x - 4 && s.x < a.x + 24;
};
const on = (c, id) => c.ent(id).s.on === 1;
const open = (c, id, px) => c.ent(id).s.open >= px;

// A hop with the jump bit released first, steering to tile x.
function* hop(c, dir, x, hold = 16) {
  yield 0;
  for (let t = 0; t < hold; t++) yield IN_JUMP | (dir > 0 ? IN_RIGHT : IN_LEFT);
  yield* until(c, () => c.me.grounded === 1, (dir > 0 ? (c.tx < x ? IN_RIGHT : 0) : (c.tx > x ? IN_LEFT : 0)), 200, `land near ${x}`);
}

// From the hall, jump into the gale over the hall and ride it up to the gallery; step off left
// (over the drop hole) or right (onto the ledge in front of the lava gate).
function* upTheGale(c, side) {
  yield* go(c, 29.9, { noHop: true });
  yield 0;
  for (let t = 0; t < 14; t++) yield IN_JUMP;
  yield* until(c, () => c.me.y < 2.2 * TILE, 0, 400, 'the gale to lift');
  const glide = c.me.element === 'air' ? IN_JUMP : 0;
  if (side < 0) {
    yield* until(c, () => c.tx < 27.6, IN_LEFT | glide, 120, 'steer off the gale to the left');
    yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'land on the gallery');
  } else {
    yield* until(c, () => c.tx > 31.3, IN_RIGHT, 120, 'steer off the gale to the right');
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'land in front of the lava gate');
  }
}

// From the top of the vault gale: out through the slot, along the crawl and down the shaft to the hall.
function* outOfTheVault(c) {
  yield* until(c, () => c.me.y < 5.6 * TILE, IN_RIGHT, 400, 'rise to the top of the vault');
  yield* until(c, () => c.tx > 28.2, IN_RIGHT, 400, 'crawl to the shaft');
  for (let t = 0; t < 200 && !(c.me.grounded === 1 && c.me.y > 15 * TILE); t++) {
    yield c.tx > 28.55 ? IN_LEFT : c.tx < 28.4 ? IN_RIGHT : 0;
  }
  if (!(c.me.grounded === 1 && c.me.y > 15 * TILE)) throw new Error(`${c.me.element} did not fall to the hall (at ${c.tx.toFixed(2)})`);
}

// Drop into the pocket past the belt's turbine (which starts the belt) onto the stop door's turbine.
function* intoPocket(c) {
  yield* go(c, 28.4);
  yield* until(c, () => c.me.grounded === 0, IN_LEFT, 60, 'step off the hall');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'land on the ledge over the pocket');
  if (c.me.y < 17.5 * TILE) yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 18.5 * TILE, IN_RIGHT, 120, 'fall into the pocket');
  if (c.tx < 26.9) throw new Error(`air missed the pocket (at ${c.tx.toFixed(2)})`);
}
function* jumpOut(c) {
  yield* until(c, () => stone(c).x > 26 * TILE && stoneStill(c), 0, 900, 'the stone to come down to the pocket');
  yield* wait(c, 4);
  for (let t = 0; t < 22; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'land on the hall');
  if (!onHead(c)) throw new Error('air came out of the pocket without the stone');
}
// Carry the stone from the hall to the top of the launch slope and square it against the wall.
function* carryToTheTop(c) {
  yield* upTheGale(c, -1);
  if (!onHead(c)) throw new Error('air lost the stone in the gale');
  // The stone rides a little ahead of Air: drop in from the right edge of the hole, without drifting,
  // so that it falls clear of the gallery floor on the far side.
  yield* go(c, 6.0);
  yield* until(c, () => c.me.grounded === 0, IN_LEFT, 60, 'step into the hole');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'land on the slope');
  yield* until(c, () => c.tx < 4.5, IN_LEFT, 200, 'walk up to the wall');
  yield* wait(c, 15, IN_LEFT);
  if (!onHead(c)) throw new Error('air lost the stone on the way to the top');
}
// Walk down under the lintel, which keeps the stone; jump clear over the lip into the vault gale.
function* letGo(c) {
  yield* until(c, () => stone(c).x < c.me.x - 6, IN_RIGHT, 120, 'the lintel to take the stone');
  yield 0;
  for (let t = 0; t < 22; t++) yield IN_JUMP | IN_RIGHT;
  yield* until(c, () => c.tx > 11, IN_RIGHT | IN_JUMP, 120, 'jump clear into the vault gale');
}

// Water's brake: stand on the lip, clear of the wind over its edge, and wait for the stone.
function* toTheLip(c) {
  yield* upTheGale(c, -1);
  yield* go(c, 5.5);
  yield* until(c, () => c.me.grounded === 0, IN_LEFT, 60, 'step into the hole');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'land on the slope');
  yield* until(c, () => c.me.x > 8.4 * TILE, IN_RIGHT, 300, 'walk down to the lip');
  yield* wait(c, 20);
  for (let n = 0; n < 20 && c.me.x < 8.85 * TILE; n++) { yield IN_RIGHT; yield* wait(c, 12); }
  if (c.me.x > 9.06 * TILE || c.me.x < 8.8 * TILE) throw new Error(`water is not standing on the lip (x=${(c.me.x / TILE).toFixed(2)})`);
}

// Through the inner gate (Fire's key plate) and down the hatch (the near plate) to the exits.
function* goHome(c, x) {
  yield* until(c, () => open(c, 'innergate', 100) && c.ent('hatch').s.open >= 60, 0, 900, 'the inner gate and the hatch');
  yield* until(c, () => c.me.y > 17.5 * TILE, IN_RIGHT, 300, 'drop through the hatch');
  yield* go(c, x);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. Take the stone from its berth against the stop door.
  yield* intoPocket(c);
  yield* jumpOut(c);
  // 2. First throw, with nobody on the lip: it flies far, onto the plate of Fire's lava gate.
  yield* carryToTheTop(c);
  yield* letGo(c);
  yield* outOfTheVault(c);
  // 3. Fire must be in its room before the stone leaves the far plate.
  yield* waitFlag(c, 'fire-in');
  yield* intoPocket(c);
  yield* jumpOut(c);
  c.flag('stone-back');
  // 4. Second throw: Water brakes it on the lip and lets it go from there; it drops short.
  yield* waitFlag(c, 'braking');
  yield* carryToTheTop(c);
  yield* letGo(c);
  yield* outOfTheVault(c);
  yield* until(c, () => on(c, 'near') && stoneStill(c), 0, 900, 'the stone on the near plate');
  yield* goHome(c, 38);
  c.flag('air-home');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'stone-back');
  yield* toTheLip(c);
  c.flag('braking');
  // The stone comes to rest against Water. Hop back uphill over it: it starts from the last cell.
  yield* until(c, () => stone(c).x > 7.5 * TILE && stone(c).x < 9 * TILE && stone(c).y > 9.5 * TILE && stoneStill(c), 0, 3000, 'the stone to stop against water');
  yield* wait(c, 10);
  yield* hop(c, -1, 7, 18);
  yield* until(c, () => on(c, 'near') && stoneStill(c), 0, 300, 'the stone on the near plate');
  // Out over the lip into the vault's wind, and down to the hall.
  yield* until(c, () => c.me.y < 9 * TILE, IN_RIGHT, 300, 'step off the lip into the wind');
  yield* outOfTheVault(c);
  yield* go(c, 32);
  yield* waitFlag(c, 'air-home');
  yield* goHome(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => open(c, 'lavagate', 90), 0, 6000, 'the lava gate');
  yield* upTheGale(c, 1);
  yield* go(c, 36);
  c.flag('fire-in');
  yield* until(c, () => on(c, 'near'), 0, 9000, 'the stone on the near plate');
  yield* go(c, 35);
  yield* until(c, () => c.player('air').inDoor === 1 && c.player('water').inDoor === 1, 0, 2000, 'the others home');
  yield* go(c, 37);
};

// --- Shortcuts that must fail ------------------------------------------------------------------

// Air brakes its own throw: after the lintel takes the stone, Air runs on down to the lip, stands in
// the stone's way there and hops back over it. Water stays in the hall. The stone lands on Air's
// shoulder as it catches up (Air is short), so Air can only carry it off again, never drop it short.
/** @type {import('../../kit.mjs').Script} */
const airSelfBrake = function* (c) {
  yield* intoPocket(c);
  yield* jumpOut(c);
  yield* carryToTheTop(c);
  yield* letGo(c);
  yield* outOfTheVault(c);
  yield* waitFlag(c, 'fire-in');
  yield* intoPocket(c);
  yield* jumpOut(c);
  yield* carryToTheTop(c);
  yield* until(c, () => stone(c).x < c.me.x - 6, IN_RIGHT, 120, 'the lintel to take the stone');
  yield* until(c, () => c.me.x > 8.85 * TILE, IN_RIGHT, 200, 'run down to the lip ahead of the stone');
  yield* wait(c, 60);
  yield* hop(c, -1, 7, 18);
  yield* wait(c, 120);
  yield* until(c, () => c.me.y < 9 * TILE, IN_RIGHT, 300, 'step off into the wind');
  yield* outOfTheVault(c);
  yield* goHome(c, 38);
  c.flag('air-home');
};
/** @type {import('../../kit.mjs').Script} */
const waterWaits = function* (c) {
  yield* waitFlag(c, 'air-home');
  yield* goHome(c, 37);
};

// The same, but Air steps forward off the lip into the wind instead of hopping back.
/** @type {import('../../kit.mjs').Script} */
const airSelfBrakeForward = function* (c) {
  yield* intoPocket(c);
  yield* jumpOut(c);
  yield* carryToTheTop(c);
  yield* letGo(c);
  yield* outOfTheVault(c);
  yield* waitFlag(c, 'fire-in');
  yield* intoPocket(c);
  yield* jumpOut(c);
  yield* carryToTheTop(c);
  yield* until(c, () => stone(c).x < c.me.x - 6, IN_RIGHT, 120, 'the lintel to take the stone');
  yield* until(c, () => c.me.x > 8.85 * TILE, IN_RIGHT, 200, 'run down to the lip ahead of the stone');
  yield* wait(c, 60);
  yield* until(c, () => c.me.y < 9 * TILE, IN_RIGHT, 300, 'step off into the wind');
  yield* outOfTheVault(c);
  yield* goHome(c, 38);
  c.flag('air-home');
};

// Fire is the brake for the last throw. It went into its room on the far throw and tries to come
// back out once the stone is on its way back: the lava gate shut when the stone left the far plate.
/** @type {import('../../kit.mjs').Script} */
const fireComesOut = function* (c) {
  yield* until(c, () => open(c, 'lavagate', 90), 0, 6000, 'the lava gate');
  yield* upTheGale(c, 1);
  yield* go(c, 36);
  c.flag('fire-in');
  yield* waitFlag(c, 'stone-back');
  yield* go(c, 31.5);
  yield* toTheLip(c);
  c.flag('braking');
  yield* until(c, () => stone(c).x > 7.5 * TILE && stone(c).x < 9 * TILE && stone(c).y > 9.5 * TILE && stoneStill(c), 0, 3000, 'the stone to stop against fire');
  yield* hop(c, -1, 7, 18);
};
/** @type {import('../../kit.mjs').Script} */
const waterHome = function* (c) {
  yield* waitFlag(c, 'air-home');
  yield* goHome(c, 37);
};

// Only the far throw: Fire gets into its room and onto the key plate, but the hatch stays shut.
/** @type {import('../../kit.mjs').Script} */
const airOneThrow = function* (c) {
  yield* intoPocket(c);
  yield* jumpOut(c);
  yield* carryToTheTop(c);
  yield* letGo(c);
  yield* outOfTheVault(c);
  yield* goHome(c, 38);
  c.flag('air-home');
};
/** @type {import('../../kit.mjs').Script} */
const fireOnKey = function* (c) {
  yield* until(c, () => open(c, 'lavagate', 90), 0, 6000, 'the lava gate');
  yield* upTheGale(c, 1);
  yield* go(c, 35);
  yield* wait(c, 3000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [
        { name: 'Air brakes its own throw on the lip', scripts: { fire, water: waterWaits, air: airSelfBrake } },
        { name: 'Air brakes its own throw and steps off forward', scripts: { fire, water: waterWaits, air: airSelfBrakeForward } },
        { name: 'Fire leaves its room to brake the last throw', scripts: { fire: fireComesOut, water: waterHome, air } },
        { name: 'Only the far throw', scripts: { fire: fireOnKey, water: waterHome, air: airOneThrow } },
      ],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Wades the lava into its room while the stone is on the far plate, and holds the inner gate open from the key plate at the end.',
      water: 'Brakes the last throw: stands on the lip, stops the stone and hops back over it, so it drops short onto the near plate.',
      air: 'Catches the stone in the pocket, runs the belt and carries the stone up to the launch slope for both throws.',
    },
  },
};
