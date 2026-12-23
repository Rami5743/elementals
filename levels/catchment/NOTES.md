# Catchment

**Introduces:** a flame floor that falls on whoever opens it. Water puts flames out by touch, and from the room underneath she can only touch them from below, so the stone standing on them always lands on her head, and she cannot let it fall for anybody else.

Four players, motor challenge off: no timed windows, no jump wider than two tiles, nothing that opens and shuts again on a clock.

## The intended solution

1. **Air ferries Fire up.** Fire climbs onto Air beside the thermal (x=6); a thermal of 1.54 lifts Air with one rider, never anyone alone, so the yard at the top is out of reach for everyone else. Air steps off into the yard and goes back down the drop shaft (x=10).
2. **Fire lights the lamp** under the yard's roof (x=9). It stays lit, and it opens the one-tile door at the mouth of the crawl (x=12). The stone sits right behind that door, in a crawl one tile high.
3. **Air ferries Earth up**, and drops back down again.
4. **Earth pushes the stone** east along the crawl until it drops one tile down a shaft onto the flame floor (x=16). Its weight on the plate in the shaft latches Water's door (x=22) open.
5. **Water** has meanwhile climbed the stack of ledges in the east and gone in through the water-floored slot (x=31–32) to wait at her door. Now she wades to x=16, stands under the flame floor and jumps: her head puts the flames out and the stone comes down on it.
6. **Water wades the stone east** along her duct. The lintel at the slot scrapes it off her head onto the hatch at x=30.
7. **Air** has taken the breeze (x=13) up into the loft and gone through the mist-floored slot (x=16) and along her mist corridor to the pocket under the hatch. The hatch needs two keys at once, the stone on top (heavy plate) and Air underneath (light plate), so it opens now, and the stone drops onto her head.
8. **Air carries the stone back west over her mist.** The lintel at the loft's slot scrapes it off onto the key plate (x=17), and the gate to the exits opens.
9. Everyone goes home: Fire and Earth down the drop shaft, Air from the loft down the same shaft, Water out through her slot and down the ledges. One tile of sludge lies under the gate; hop it.

The recorded solution takes 33.8 s; par is 70 s (twice the solution, rounded up to 300 ticks).

## Why each player is needed

- **Fire**: the door holding the stone opens only for the lamp, and only Fire lights a lamp.
- **Earth**: only Earth moves a boulder, and the stone has to travel four tiles down the crawl to the shaft.
- **Water**: only Water puts out the flame floor, and only Water can walk her duct (it is floored with water, two tiles high, fourteen long), so she is the only one who can carry the stone from the flame floor to the hatch.
- **Air**: the only one a thermal lifts, so nobody else gets Fire and Earth into the yard; and the only one who walks on mist, so the only one who can take the stone from under the hatch to the key plate.

`check` confirms that the level cannot be finished while any one player waits in their door.

## The insight

The obvious plan is "Water puts out the flames and the stone drops to whoever needs it". But Water can only reach the flames from underneath, so whatever stood on them always lands on her. The opener is the catcher, and the stone goes wherever Water can walk. Getting it off her head again takes a low ceiling, and a low ceiling only sets it down on the floor behind her, where nobody but Earth could move it and Earth cannot get there. So the second hand-over has to be a fall as well: the hatch that opens only with the stone on it and Air underneath.

One sentence: *the stone only ever moves from head to head by falling, and the flames make Water the first head.*

Order that is not written on the map: Fire before Earth (the lamp); the stone onto the flame floor before Water can get in (her door); Air under the hatch before it can open, though she may wait there early; and the ferry runs three times (up, down, up) before anyone touches the stone.

## Likely failures and how players recover

Each of these is played in `recovery.mjs`, and each still wins with nobody dead:

1. **Air takes Earth up first.** The stone's door is still shut, so Earth can do nothing. He drops back down the shaft, Air takes Fire up, then Earth again. It costs about ten seconds.
2. **Fire drops back down before lighting the lamp.** Air takes him up again.
3. **Air waits under the hatch before the stone is on it.** The hatch needs the stone on top as well, so it stays shut, and Water walks over it safely. The stone drops on Air the moment Water sets it down.
4. **Air walks off before the stone falls.** The hatch shuts behind her and opens again when she comes back.
5. **Water rides Air up into the yard to put the flames out from above.** By then the stone has dropped a tile down the shaft onto the flames, so from the crawl she can only stand on the stone: the flames are out of her reach. She hops back out (the crawl's last two tiles have two tiles of headroom for exactly this) and goes round to her door.

Also, by design:

- **Water at her door too early** just waits: the door opens only when the stone is on the flame floor, so she can never put the flames out before the stone is there (if she could, the stone would fall into her empty room and float there for good). This is the first shortcut script.
- **Earth tries the key plate himself.** He can get up the breeze by hopping on Air's head, but the slot to the key plate is floored with Air's mist. Second shortcut script.
- After the flames are out, the shaft at the crawl's end is open down into Water's room. Anyone but Water who walks off the end of the crawl falls into her water. That is a visible drop into the wrong liquid, like every liquid in the game, not a hidden trap. Nobody needs to go back into the crawl once the stone has dropped.

## Shortcuts that were closed

- **Putting the flames out early.** The door to Water's room latches open only when the stone presses the plate in the shaft, and nobody but the stone ever gets there: the crawl is one tile high, so nobody can hop over the stone to get ahead of it. Shortcut script: *Water opens the flame floor before the stone is on it* (fails with Water stopped at her shut door).
- **Putting the flames out from above.** Found while testing: a player standing on the crawl's floor next to the stone touches the flame floor at its corner, and that counts as touching (measured: it went out). So the stone now drops a full tile down a shaft onto the flames, and nobody in the crawl is anywhere near them. Recovery case 5.
- **A player on the stone in the shaft is stuck.** Found while testing: a stone resting in the shaft sits 2 px below the crawl floor, and in a crawl one tile high nobody can jump out of a 2 px pit. The crawl's last two tiles now have two tiles of headroom.
- **Earth on the key plate.** The key slot is floored with mist. Shortcut script: *Earth rides Air up the breeze to stand on the key plate himself* (fails with Earth dead in the mist). Even before that fix, a partner holding the gate at the edge of the sludge under it did not let Earth past.
- **A rider in Air's pocket.** If Earth could reach the pocket on Air's head, the stone would land on him and be scraped off onto the pocket floor, where nobody can ever lift it again (probed). The only ways into the mist corridor are the mist slot by the key, which a rider is scraped off at and Earth cannot walk, and the hatch.
- **The hatch dropping Water.** Its second key is a heavy plate on top. Water wearing the stone weighs only her own mass, so it never opens under her.
- **Anyone else catching the stone.** Water's room is reached only along the water-floored duct, and the slot into it is one tile high, so no rider gets in on Water's head. Water is the only body that can ever stand under the flame floor.
- **Gate held with a head.** One tile of sludge under the gate (check lists no `?` gate notes).
- **Air gliding over the water duct**: it is two tiles high, and measured, Air glides about two tiles under a two-tile roof.

Warnings left in `check`:

- *fire/water/earth can jump over door "cage" from the left*: a false positive. The kit's test stands the jumper four tiles left of the door in the yard, they fall down the drop shaft at x=10, and walking along the hall underneath counts as "past" the door. The tile above the door is rock, and the crawl is one tile high.
- *door "cage" can be held open* (the `?` note): holding it skips nothing. The lamp that opens it stays lit, so once it has opened it never shuts again, and nobody can light the lamp but Fire.

The first draft held the stone with an ice block. It became a lamp and a door because `tools/audit.mjs` counts ice and flames as two element barriers, and the flame floor is the level's idea.

## Kinship with the campaign

Nearest is **Bucket Brigade** (l29): one crate passed through four liquids, each element pushing it through their own. Here nobody pushes the cargo through a liquid. It rides on heads, and it changes hands only by falling: down a shaft, through the flames onto Water, and through the hatch onto Air. The puzzle is who has to be underneath and when, not whose tunnel it is. **Lend a Hand** (t03) also has a lift for whoever stayed below; the thermal ferry here is only the opening.

Novelty: `node tools/novelty.mjs catchment` says **PASS (invented)**, with two keys coined for this level: `flame-floor-falls-on-its-opener` and `hatch-opens-only-under-a-catcher`. It warns that the core tag shares the words "water" and "stone" with Moorings. Moorings is about a stone floating on Water's lake, which the lake moves only while it is frozen and the thaw moors in place as a key. That is a different action: here nothing floats, and the stone never touches a liquid.

Length: the recorded solution is 33.8 s, over the 30 s mark. The design planned the hatch and mist phase from the second draft on. The first draft ended at Water setting the stone on the key herself (26 s), and the second hand-over was added so the springer rule has a consequence: Water can only ever be the first head.
