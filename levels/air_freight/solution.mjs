// Air Freight: Air is the only way down (a glide from the launch tunnel) and the draught is the
// only way up, for Air alone. The launch door opens for heavy weight on the helm (Earth) or the
// berth (the boulder); the draught blows while someone stands on the call plate; the boulder's
// alcove opens for good once three bodies stand on the keys below — and only Fire, Water and Air
// can ever be below before Earth flies.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, holdAt, waitFlag } from '../../kit.mjs';
import { climbOnto, rideAlong, pushUntilStuck, glideTo } from '../_lib.mjs';

const PLATEAU = 13 * TILE;
const FLOOR = 20 * TILE;

/** Walk out of the launch tunnel, step off the lip and glide down to tile x on the lower floor. */
function* fly(c, x) {
  yield* until(c, () => c.ent('launch').s.open >= 60, 0, 1200, 'the launch door to open');
  yield* until(c, () => !c.me.grounded, IN_RIGHT, 600, 'Air to leave the lip');
  yield* glideTo(c, x, 900);
  if (c.bottom !== FLOOR) throw new Error(`air landed at bottom=${c.bottom}`);
}

/** Ride the draught up, crawl home along the roof, drop down the shaft and walk to tile x. */
function* homeward(c, x) {
  yield* go(c, 37);
  yield* holdAt(c, 37, () => c.bottom <= 2 * TILE);
  yield* go(c, 10);
  yield* until(c, () => c.me.grounded && c.bottom === PLATEAU, 0, 600, 'Air to land in the corridor');
  yield* go(c, x);
}

/** A passenger: board Air in the right room, ride the flight, step off and walk to tile x. */
function* passenger(c, x) {
  yield* climbOnto(c, 'air');
  c.flag(`${c.me.element}_aboard`);
  const air = () => c.player('air');
  yield* rideAlong(c, 'air', () => air().grounded === 1 && air().y + 28 === FLOOR, 2400);
  yield* go(c, x);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 4);                                  // the helm: the launch door opens
  c.flag('helm');
  yield* waitFlag(c, 'water_landed');
  yield* go(c, 7);                                  // the call plate: the draught blows
  yield* waitFlag(c, 'air_home1');
  yield* go(c, 4);                                  // back on the helm for Fire's flight
  yield* waitFlag(c, 'keys_held');                  // the alcove is open; Air is stuck below
  yield* go(c, 7);                                  // call Air home once more
  yield* waitFlag(c, 'air_home2');
  yield* go(c, 3);                                  // into the open alcove
  yield* pushUntilStuck(c, 'boulder', IN_LEFT);     // onto the berth: the launch door opens for good
  yield* go(c, 12);
  yield* passenger(c, 36);                          // the earth gem
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 14);                                 // the water gem
  yield* waitFlag(c, 'helm');
  yield* passenger(c, 30);                          // key 1
  c.flag('water_landed');
  yield* waitFlag(c, 'keys_held');
  yield* waitFlag(c, 'earth_aboard');
  yield* go(c, 29);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 8);
  yield* waitFlag(c, 'air_home1');
  yield* until(c, () => c.player('earth').x < 5 * TILE, 0, 600, 'Earth back on the helm');
  yield* go(c, 12);                                 // the fire gem, beside Air
  yield* passenger(c, 32);                          // key 2
  c.flag('fire_landed');
  yield* waitFlag(c, 'earth_aboard');
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'water_aboard');
  yield* fly(c, 31);
  yield* until(c, () => c.player('water').x < 31 * TILE - 4, 0, 600, 'Water to step off');
  yield* homeward(c, 13);                           // the air gem is in the crawl
  c.flag('air_home1');
  yield* waitFlag(c, 'fire_aboard');
  yield* fly(c, 33);
  yield* until(c, () => c.player('fire').x < 33 * TILE - 4, 0, 600, 'Fire to step off');
  yield* go(c, 34);                                 // key 3: the alcove opens
  yield* until(c, () => c.ent('alcove').s.open >= 60, 0, 600, 'the alcove to open');
  c.flag('keys_held');
  yield* homeward(c, 13);
  c.flag('air_home2');
  yield* waitFlag(c, 'earth_aboard');
  yield* fly(c, 35);
  yield* until(c, () => c.player('earth').grounded === 1 && c.player('earth').y + 30 === FLOOR, 0, 600, 'Earth to step off');
  yield* go(c, 35);
};

// ---- Shortcuts that must fail ----

/** (a) Fire stands on the helm so that Earth can fly first: the helm is heavy, the door stays shut. */
const aFire = function* (c) { yield* go(c, 4); };
const aEarth = function* (c) {
  yield* go(c, 12);
  yield* climbOnto(c, 'air');
  c.flag('earth_aboard');
  yield* rideAlong(c, 'air', () => false, 3000);
};
const aAir = function* (c) {
  yield* waitFlag(c, 'earth_aboard');
  yield* fly(c, 33);
};
const idle = function* (c) { yield* until(c, () => false, 0, 6000, 'nothing'); };
const aside = function* (c) { yield* go(c, 14); yield* idle(c); };               // out of everyone's way

/** (b) Water climbs onto Fire on the helm to make a heavy stack: the nook is one tile high. */
const bEarth = function* (c) { yield* go(c, 7); c.flag('earth_aside'); yield* idle(c); };
const bFire = function* (c) {
  yield* waitFlag(c, 'earth_aside');
  yield* go(c, 4);
  c.flag('fire_helm');
  yield* idle(c);
};
const bWater = function* (c) {
  yield* waitFlag(c, 'fire_helm');
  yield* go(c, 5);
  yield* climbOnto(c, 'fire');
  c.flag('stacked');
  yield* idle(c);
};
const bAir = function* (c) { yield* waitFlag(c, 'stacked'); yield* fly(c, 33); };

/** (c) Air takes Water and Fire down in one flight, Fire riding on Water: the tunnel is two tiles high. */
const cAir = function* (c) {
  yield* waitFlag(c, 'fire_aboard');
  yield* fly(c, 31);
  yield* until(c, () => c.player('water').x < 31 * TILE - 4, 0, 600, 'Water to step off');
  yield* go(c, 34);
  yield* until(c, () => c.ent('alcove').s.open >= 60, 0, 600, 'the alcove to open');
  c.flag('keys_held');
  yield* homeward(c, 13);
  c.flag('air_home2');
  yield* waitFlag(c, 'earth_aboard');
  yield* fly(c, 35);
  yield* until(c, () => c.player('earth').grounded === 1 && c.player('earth').y + 30 === FLOOR, 0, 600, 'Earth to step off');
  yield* go(c, 35);
};
const cWater = function* (c) {
  yield* go(c, 14);
  yield* waitFlag(c, 'helm');
  yield* climbOnto(c, 'air');
  c.flag('water_aboard');
  const air = () => c.player('air');
  yield* rideAlong(c, 'air', () => air().grounded === 1 && air().y + 28 === FLOOR, 2400);
  yield* go(c, 30);
  yield* waitFlag(c, 'earth_aboard');
  yield* go(c, 29);
};
const cFire = function* (c) {
  yield* waitFlag(c, 'water_aboard');
  yield* go(c, 12);
  yield* climbOnto(c, 'water');
  c.flag('fire_aboard');
  yield* rideAlong(c, 'water', () => c.player('air').x > 17 * TILE || c.player('water').x > 17 * TILE, 2400);
  if (c.bottom !== c.player('water').y) throw new Error('fire was scraped off Water in the launch tunnel');
  yield* rideAlong(c, 'water', () => c.player('water').grounded === 1 && c.player('water').y + 30 === FLOOR, 2400);
  yield* go(c, 32);
  yield* waitFlag(c, 'earth_aboard');
  yield* go(c, 31);
};
const cEarth = function* (c) {
  yield* go(c, 4);
  c.flag('helm');
  yield* waitFlag(c, 'keys_held');
  yield* go(c, 7);
  yield* waitFlag(c, 'air_home2');
  yield* go(c, 3);
  yield* pushUntilStuck(c, 'boulder', IN_LEFT);
  yield* go(c, 12);
  yield* passenger(c, 36);
  yield* go(c, 33);
};

/** (d) Fire jumps the chasm from the lip while Earth holds the launch door open. */
const dEarth = function* (c) { yield* go(c, 4); c.flag('helm'); yield* idle(c); };
const dAir = function* (c) { yield* waitFlag(c, 'helm'); yield* fly(c, 33); c.flag('air_gone'); yield* idle(c); };
const dWater = function* (c) { yield* go(c, 7); c.flag('water_aside'); yield* idle(c); };
const dFire = function* (c) {
  yield* waitFlag(c, 'water_aside');
  yield* waitFlag(c, 'air_gone');
  yield* go(c, 12);
  for (let t = 0; t < 400; t++) {                   // a running jump off the lip, steering right all the way
    yield IN_RIGHT | (c.tx > 16.3 ? IN_JUMP : 0);
    if (c.me.dead) throw new Error('fire fell into the sludge');
    if (t > 30 && c.me.grounded && c.tx > 17) break;
  }
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Fire holds the helm so Earth can fly first', scripts: { fire: aFire, water: aside, earth: aEarth, air: aAir }, maxTicks: 1500 },
        { name: 'Water stands on Fire on the helm to make it heavy', scripts: { fire: bFire, water: bWater, earth: bEarth, air: bAir }, maxTicks: 1500 },
        { name: 'Air flies Water and Fire down together, stacked', scripts: { fire: cFire, water: cWater, earth: cEarth, air: cAir } },
        { name: 'Fire jumps the chasm from the lip', scripts: { fire: dFire, water: dWater, earth: dEarth, air: dAir }, maxTicks: 1500 },
      ],
    },
  ],
  roles: {
    'air,earth,fire,water': {
      air: 'The only vehicle: flies each passenger down from the launch tunnel and rides the draught home, and has to stand on the third key below itself.',
      earth: 'The only weight that opens the launch door, so it cannot fly until the boulder takes its place on the berth; calls Air home from the call plate.',
      fire: 'Flies down second and holds a key below.',
      water: 'Flies down first and holds a key below.',
    },
  },
};
