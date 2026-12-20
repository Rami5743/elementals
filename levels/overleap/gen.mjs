import fs from 'node:fs';
const OUT=new URL('./level.json', import.meta.url);
const g=[]; for(let y=0;y<22;y++) g.push(Array(40).fill('#'));
const open=(x0,x1,y0,y1,c='.')=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y][x]=c;};
// near hall x1..8 rows 8..11, floor row 12
open(1,8,8,11);
g[12][1]='W'; g[10][1]='#'; g[9][1]='#'; g[8][1]='#';          // water notch alcove (1 tall)
// breeze column x9..10 rows 2..11
open(9,10,2,11);
// passage over the wall x11..12 rows 2..3 (wall rows 4..11)
open(11,12,2,3);
// downshaft x13..14 rows 2..7
open(13,14,2,7);
// low tunnel x13..29 rows 8..11
open(13,29,8,11);
// shuttle path row 12 x10..29
open(10,29,12,12);
// pit x13..28 rows 13..19 (floor row 20)
open(13,28,13,19);
// return tunnel rows 18..19 x5..12, shaft x5..6 rows 12..19 with gratings
open(5,12,18,19);
open(5,6,13,17);
for(const y of [12,14,16,18]) { g[y][5]='='; g[y][6]='='; }
// far bank x30..38 rows 8..11 floor row 12
open(30,38,8,11);
g[12][38]='L';                                                   // lava notch (Fire's far station)
// shelf rows 9 x36..38, its floor; under it rows 10..11 open; water notch on the shelf at x38
open(36,38,9,9,'#'); g[9][38]='W';
open(36,38,8,8); g[7][36]='#';
g[10][35]='=';                                                   // step up to the shelf
const tiles=g.map(r=>r.join(''));
tiles.forEach((r,i)=>{ if(r.length!==40) throw new Error('row '+i); });
const ent=[
  { id:'shuttle', type:'elevator', x:10, y:12, w:1, path:[[10,12],[29,12]], speed:2, required:2 },
  { id:'near_heavy', type:'plate', x:3, y:11, weight:'heavy', targets:['shuttle'] },
  { id:'near_water', type:'plate', x:1, y:11, targets:['shuttle'] },
  { id:'far_lava', type:'plate', x:38, y:11, targets:['shuttle'] },
  { id:'far_water', type:'plate', x:38, y:8, targets:['shuttle'] },
  { id:'breeze', type:'fan', x:9, y:2, w:2, h:10, strength:0.9 },
  { type:'exit', element:'air', x:31, y:10 },
  { type:'exit', element:'earth', x:32, y:10 },
  { type:'exit', element:'water', x:33, y:10 },
  { type:'exit', element:'fire', x:34, y:10 },
];
const level={ id:'overleap', name:'Overleap', order:446,
  description:'The shuttle fits through the slit. You do not.',
  supports:[['fire','water','earth','air']], parTicks:7200,
  hints:[],
  tiles,
  spawns:{ water:[2,11], earth:[4,11], fire:[7,11], air:[8,11] },
  entities:ent };
fs.writeFileSync(OUT, JSON.stringify(level,null,2)+'\n');
console.log(tiles.map((r,i)=>String(i).padStart(2)+' '+r).join('\n'));
