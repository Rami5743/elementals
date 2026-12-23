// Generator for levels/homeward/level.json (v2: east hall floor level with the tunnel)
import fs from 'node:fs';
const OUT = new URL('./level.json', import.meta.url);
const W = 40, H = 22;
const g = Array.from({ length: H }, () => Array(W).fill('#'));
const set = (x, y, c) => { if (x < 1 || x > 38 || y < 1 || y > 20) throw new Error(`out ${x},${y}`); g[y][x] = c; };
const box = (x0, y0, x1, y1, c = '.') => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };

// West hall: floor row 20, open rows 9..19, x 2..11
box(2, 9, 11, 19);
// Fire's seat: a booth two tiles up the west wall, its floor a tile of lava
set(1, 17, '.'); set(1, 18, 'L'); set(2, 18, '#'); set(2, 19, '#');
// reverse gate's west ledge (floor 17); the way to gate K runs under it
set(10, 17, '#'); set(11, 17, '#');
// K: near door x=12, cell x=13, far door x=14, rows 18..19 (floor 20)
box(12, 18, 14, 19);
// reverse gate: west door x=12, cell x=13, east door x=14, rows 15..16 (floor 17)
box(12, 15, 14, 16);
// tunnel behind K: x 15..19 rows 18..19, roof row 17, mud floor x 15..18
box(15, 18, 19, 19);
for (let x = 15; x <= 18; x++) set(x, 20, 'M'); // Earth wades it with a rider; nobody follows on foot
// tunnel mouth x=20 (open above), bridged at row 17 by a one-way ledge
box(20, 9, 20, 19);
// landing for the reverse gate (floor 17) x 15..19, open above
box(15, 9, 19, 16);
// step x=21 (floor 18)
box(21, 9, 21, 17);
// east hall: floor 20, open rows 9..19, x 22..37 (x 37 rows 18-19 is the step to Water's booth)
box(22, 9, 37, 17); box(22, 18, 36, 19);
// Water's seat: a booth two tiles up the east wall, its floor a tile of water
set(38, 17, '.'); set(38, 18, 'W');
// loft: rows 3..4, floor row 5, x 4..29
box(6, 3, 33, 4);
box(6, 5, 6, 8);   // west drop shaft
box(26, 5, 27, 8); // thermal shaft
box(33, 5, 33, 8); // east drop shaft

const tiles = g.map((r) => r.join(''));
tiles.forEach((r, i) => { if (r.length !== W) throw new Error(`row ${i} len ${r.length}`); });

const E = [];
const ent = (o) => E.push(o);
// K: the gate east, for Earth with one rider
ent({ id: 'kH', type: 'plate', x: 13, y: 19, weight: 'heavy', targets: ['kIn', 'kOut'] });
ent({ id: 'kR', type: 'plate', x: 13, y: 18, targets: ['kIn', 'kOut'] });
ent({ id: 'kIn', type: 'door', x: 12, y: 18, h: 2, required: 2, invert: true });
ent({ id: 'kOut', type: 'door', x: 14, y: 18, h: 2, required: 2 });
// the same gate, westward, one storey up
ent({ id: 'bH', type: 'plate', x: 13, y: 16, weight: 'heavy', targets: ['bIn', 'bOut'] });
for (const k of ['bR', 'bR2', 'bR3']) ent({ id: k, type: 'plate', x: 13, y: 15, targets: ['bIn', 'bOut'] }); // a rider counts three
// rescue: with Fire in his seat and somebody on each of these, the gate takes Earth home alone
ent({ id: 'callA', type: 'plate', x: 4, y: 19, targets: ['bIn', 'bOut'] });
ent({ id: 'callB', type: 'plate', x: 7, y: 19, targets: ['bIn', 'bOut'] });
ent({ id: 'bIn', type: 'door', x: 14, y: 15, h: 2, required: 4, invert: true });
ent({ id: 'bOut', type: 'door', x: 12, y: 15, h: 2, required: 4 });
// loft doors and seats
ent({ id: 'fireSeat', type: 'plate', x: 1, y: 17, targets: ['loftWest', 'bIn', 'bOut'] });
ent({ id: 'loftWest', type: 'door', x: 7, y: 3, h: 2 });
ent({ id: 'waterSeat', type: 'plate', x: 38, y: 17, targets: ['loftEast'] });
ent({ id: 'loftEast', type: 'door', x: 32, y: 3, h: 2 });
// thermal (starts two rows above the floor: you jump into it)
ent({ id: 'thermal', type: 'fan', x: 26, y: 3, w: 2, h: 15, strength: 1.54 });
// gems: each a small detour
ent({ id: 'gemFire', type: 'gem', element: 'fire', x: 28, y: 16 });
ent({ id: 'gemWater', type: 'gem', element: 'water', x: 30, y: 16 });
ent({ id: 'gemEarth', type: 'gem', element: 'earth', x: 21, y: 15 });
ent({ id: 'gemAir', type: 'gem', element: 'air', x: 35, y: 11 });
// signs
ent({ type: 'sign', x: 2, y: 11, text: 'Only Earth, with a rider, opens the gate.' });
ent({ type: 'sign', x: 15, y: 10, text: 'Back west: Earth with a rider,' });
ent({ type: 'sign', x: 15, y: 11, text: 'or alone if the other three wait west.' });
// exits on the east floor (row 20)
ent({ type: 'exit', element: 'fire', x: 31, y: 18 });
ent({ type: 'exit', element: 'earth', x: 23, y: 18 });
ent({ type: 'exit', element: 'air', x: 33, y: 18 });
ent({ type: 'exit', element: 'water', x: 35, y: 18 });

const level = {
  id: 'homeward',
  name: 'Homeward',
  order: 473,
  description: 'The gate east only takes Earth with one of you on his head. Getting him home again takes two of you, one on each side.',
  supports: [['fire', 'water', 'earth', 'air']],
  parTicks: 5400,
  hints: [
    'Earth has to come home twice, and his only way home is the loft. Who has to be on which side for that?',
    "Only Air rises in the thermal with Earth on her head, and she is shut in the loft until Water sits in her booth. Only Fire can sit in the booth that opens the loft's west door.",
    'Air crosses first, Water second, and Fire, who lets Earth home, last. If Earth is ever stuck across with nobody, the upper gate takes him back alone while Fire sits in his booth and the other two stand on the two plates in the west hall.',
  ],
  tiles,
  spawns: { fire: [3, 19], water: [5, 19], earth: [8, 19], air: [7, 19] },
  entities: E,
};
fs.writeFileSync(OUT, JSON.stringify(level, null, 2) + '\n');
console.log(tiles.map((r, i) => String(i).padStart(2) + ' ' + r).join('\n'));
