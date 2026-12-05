// Kissing Gate: the gate passes only something heavy, one way; a partner goes through only
// riding on Earth's head. Earth's own door is back on the start side, so Earth comes home each
// time the long way, through the moat tunnel, over ice that Water holds.
import { IN_DOWN, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const onHead = (c, who) => {
  const me = c.me, p = c.player(who);
  return me.grounded === 1 && Math.abs(me.y + 30 - p.y) < 3 && Math.abs(me.x + 11 - (p.x + 13)) < 16;
};
const frozen = (c) => c.ent('moat').s.on === 1;

// Earth drops through the one-way cover at x=34 into the moat tunnel and walks home west.
function* earthHome(c, stop) {
  yield* go(c, 34);
  yield* until(c, () => c.bottom >= 17 * TILE - 1 && c.me.grounded === 1, IN_DOWN, 300, 'earth to drop into the tunnel');
  yield* until(c, () => frozen(c), 0, 3000, 'the moat to freeze');
  yield* go(c, 2);
  if (stop > 2) { yield* hopEast(c); yield* go(c, stop); }
}

// From the west landing (x=2) back up onto the hall floor: hop the dip at x=3 onto the grating.
function* hopEast(c) {
  yield* go(c, 2);
  yield* jump(c, 1, { steerUntil: 5.5 });
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'iceGone');
  // trip 1: Fire rides
  yield* go(c, 17);
  c.flag('earthReady');
  yield* waitFlag(c, 'fireAboard');
  yield* go(c, 20, { noHop: true });
  yield* until(c, () => c.ent('kout').s.open >= 64, 0, 300, 'the far door');
  yield* go(c, 30, { noHop: true });
  c.flag('fireOff');
  yield* waitFlag(c, 'fireClear');
  // Earth's gem, up in the R hall
  yield* go(c, 31);
  yield* jump(c, 0);
  // home the long way, over Water's ice
  yield* earthHome(c, 16);
  c.flag('earthHomeOnce');
  // trip 2: Water rides
  yield* go(c, 17);
  c.flag('earthReady2');
  yield* waitFlag(c, 'waterAboard');
  yield* go(c, 20, { noHop: true });
  yield* until(c, () => c.ent('kout').s.open >= 64, 0, 300, 'the far door');
  yield* go(c, 27, { noHop: true });
  c.flag('waterOff');
  yield* waitFlag(c, 'waterOnPad');
  yield* earthHome(c, 2);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // Water's gem, out over her own moat
  yield* go(c, 2);
  yield* go(c, 7);
  yield* go(c, 22);
  // hold the ice while Fire melts the wall
  yield* go(c, 1);
  c.flag('waterOnPadL');
  yield* waitFlag(c, 'earthHomeOnce');
  // ride through the gate
  yield* waitFlag(c, 'earthReady2');
  yield* hopEast(c);
  yield* climbOnto(c, 'earth', -1);
  c.flag('waterAboard');
  yield* waitFlag(c, 'waterOff');
  yield* jump(c, 1, { steerUntil: 28.5 });
  yield* go(c, 29);
  c.flag('waterOnPad');
  yield* until(c, () => c.player('earth').x < 16 * TILE, 0, 3000, 'earth to get home');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'waterOnPadL');
  yield* go(c, 2);
  yield* go(c, 7);
  yield* go(c, 26);
  yield* until(c, () => c.ent('tice').s.gone, IN_RIGHT, 300, 'the tunnel ice to melt');
  yield* go(c, 30);
  yield* hopEast(c);
  yield* go(c, 14);
  c.flag('iceGone');
  yield* waitFlag(c, 'earthReady');
  yield* climbOnto(c, 'earth', -1);
  c.flag('fireAboard');
  yield* waitFlag(c, 'fireOff');
  // Fire's gem is in the roof niche: only a jump from Earth's head reaches it
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing');
  yield* jump(c, 1, { steerUntil: 33 });
  yield* go(c, 38);
  c.flag('fireClear');
};

// ---- shortcuts that must fail ----
const idle = function* (c) { yield* wait(c, 10); };

// Fire walks into the gate on its own: the plate is heavy, so the far door never opens.
const fireAlone = function* (c) {
  yield* go(c, 20);
  yield* go(c, 27, { max: 600 });
};

// Earth stands in the gate to "hold it" and Water follows close behind.
const earthHolds = function* (c) {
  yield* go(c, 20, { noHop: true });
  yield* wait(c, 240);
  yield* go(c, 30, { noHop: true });
};
const waterFollows = function* (c) {
  yield* go(c, 18);
  yield* until(c, () => c.ent('kplate').s.on === 1, IN_RIGHT, 600, 'earth on the plate');
  yield* go(c, 30, { max: 900 });
};

// Water holds the start-side pad; Fire crosses the ice and tries to climb the drop shaft.
const waterPads = function* (c) {
  yield* go(c, 2);
  yield* hopEast(c);
  yield* go(c, 3);
  yield* go(c, 1);
  yield* wait(c, 3000);
};
const fireClimbs = function* (c) {
  yield* until(c, () => c.ent('moat').s.on === 1, 0, 1200, 'the ice');
  yield* go(c, 2);
  yield* go(c, 7);
  yield* go(c, 26);
  yield* until(c, () => c.ent('tice').s.gone, IN_RIGHT, 300, 'the tunnel ice to melt');
  yield* go(c, 34);
  for (let i = 0; i < 8; i++) yield* jump(c, 0);
  yield* go(c, 38, { max: 600 });
};

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Fire walks through the gate alone', scripts: { fire: fireAlone, water: idle, earth: idle } },
        { name: 'Earth holds the gate and Water follows behind', scripts: { fire: idle, water: waterFollows, earth: earthHolds } },
        { name: 'Fire climbs out of the moat by the drop shaft', scripts: { fire: fireClimbs, water: waterPads, earth: idle } },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      earth: 'The only body heavy enough to open the gate: carries each partner through on its head and walks home through the moat each time.',
      water: 'Holds the moat frozen for Earth, from the start side the first time and from the far side the second.',
      fire: 'Melts the ice wall in the moat tunnel, the only road home for Earth.',
    },
  },
};
