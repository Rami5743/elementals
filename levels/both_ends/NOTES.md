# Both Ends

**Introduces:** one stone and Earth, the only two heavy things, shared between two machines at opposite ends of a lift. The lift runs only while something heavy holds its key at the foot; the gate to the homes upstairs is open only while something heavy holds its key at the head. The stone starts at the head, so Earth covers the foot; then the stone is sent to the foot, the gate it was holding shuts, and Earth rides up to cover the head in its place (`earth-covers-the-end-the-stone-left`, coined here; novelty: PASS, invented).

All four, motor challenge off. Nothing is timed that a player has to race: the lift loops for as long as its key is held, the stone's descent is latched, and the pool stays frozen for 30 s after Water steps off its pad (she can step back on). Every jump is a one-tile step onto the lift, a hop onto Fire's head, or a one-tile hop over the sludge under the gate. Solve 34.6 s (par 70 s). One gem each.

## The map

Two storeys joined only by a lift, with rock between them.

- **The hall** (rows 15-18, floor row 19). Everyone starts at its west end. The **lift** (x 3-4, two wide, loop mode) stands in its shaft at the west end; it starts parked at the top, and its bottom stop is one tile above the hall floor (a step up to board, and no gap under it to be caught in). East of the start, a three-tile strip of **lava** (x 12-14) lies under a roof two tiles high, so nobody can jump it and only Fire can wade it, with one rider on his head. Beyond it is the **pocket** (x 16-20) with the **lift key**, a heavy plate at x 18.
- **The loft** (rows 2-5, floor row 6). The lift arrives at its west end. East of the landing a three-tile **pool** (x 12-14) lies under a two-tile roof: only Water wades it, and her **freeze pad** (x 16) on the far side freezes it for everyone (30 s after she leaves). Beyond the pool are the **gate key**, a heavy plate at x 18, and Earth's home at x 19. The **gate** (x 23, four tall, to the ceiling, with a tile of sludge under it) shuts off the east loft: Air's **turbine** (x 28) and the homes of Fire, Water and Air.
- **The stone** sits in a sealed freight shaft at the far east (x 37), on a freight lift, pressing a second heavy plate wired to the gate. At the bottom of the shaft a third heavy plate is wired to the lift. The turbine sends the freight lift down, and it latches there: the stone leaves the gate's plate and lands on the lift's plate, for good. Nobody can touch the stone, ever: it is the one thing in the level that can be in only one of two places.

A sign in the east loft says: "One stone: it holds this gate, or the lift."

## The intended solution

1. Earth climbs onto Fire's head; Fire wades the lava and Earth hops off onto the **lift key**. The lift starts looping.
2. Water and Air ride the lift up together. Fire stays in the pocket with Earth (his gem hangs over his head there).
3. Water wades the pool and stands on her freeze pad (her gem hangs over the landing on the way). The pool freezes; Air walks over it, through the gate (still held by the stone), and spins the **turbine** (her gem is beside it).
4. The stone rides the freight shaft down. The **gate shuts** behind Air, and the stone now holds the lift key from below: the lift runs for good.
5. Earth steps off the lift key and back onto Fire's head; Fire wades her back over the lava.
6. Earth and Fire ride the lift up (Earth's gem hangs over the landing). They cross the frozen pool; Water steps off her pad and waits by the gate.
7. Earth stands on the **gate key**. The gate opens; Water, then Fire, hop the sludge into the east loft and go home. Earth steps into her home beside the key.

## Why each player is needed

- **Earth** is the only heavy player. Before the stone comes down, nothing else can hold the lift key, so nobody but her can start the lift; after it has gone down, nothing else can hold the gate.
- **Fire** is the only one who can wade the lava, so he carries Earth to the lift key and back. Without him Earth never reaches the key and the lift never runs.
- **Water** is the only one who can wade the pool and the only one who can freeze it. Without her nobody reaches the turbine or the gate key.
- **Air** is the only one who can spin the turbine, so only she can send the stone down. Without her the stone holds the gate for ever, and Earth can never leave the lift key.

`check` confirms each of these: with any one player idling in their own home, the level cannot be finished.

## The insight

Each machine needs a heavy thing and there are only two, so whichever end the stone is not at, Earth has to be. That forces the order: Earth holds the foot while the light ones go up, the stone goes to the foot so Earth can ride, and Earth takes the head. The counter-intuitive step is 4: the move that frees Earth is taking the stone off the gate everyone needs, and the gate shuts in front of the party. The second thing to see is who stays below: once the stone is down Earth is stranded beyond the lava, so Fire must not ride up with the others.

The design answers the bar in `references/difficulty.md`:

- **Steps that depend on each other**: ferry, hold the lift, ride, freeze, spin, stone down, ferry back, ride, hold the gate, go home: ten, each impossible earlier.
- **Three states of the map**: stone on the gate and the lift dead; Earth on the lift key and the lift running; stone on the lift and the gate shut (then Earth on the gate key).
- **Two mechanisms that interact**: the lift and the gate share one stone, and the freight lift moves it from one to the other.
- **An interlock**: sending the stone down shuts the gate (and Air in behind it).
- **One resource, several claims**: the stone, wanted at both ends; and Fire, wanted below as a ferry while everyone wants to go up.
- **The order is forced and not on the wall**: the map shows a lift and a gate, not that the gate's key is about to be spent on the lift.

## Likely failures and how players recover

`recovery.mjs` plays each of these to a win with nobody dead (`node levels/both_ends/recovery.mjs`).

1. **Everyone but Earth rides up.** It is the natural first plan: Earth holds the lift, the other three go up. Once the stone is down Earth is stuck in the pocket beyond the lava. Recovery: the lift now runs for good, so Fire rides it back down, wades over and fetches her (about 7 s).
2. **Earth leaves the key to come along.** The lift stops dead wherever it is, riders and all. She steps back on and it carries on. Riders stopped in the shaft are never in danger.
3. **Air rides up alone.** She cannot cross the pool. Earth is still holding the lift, so Water rides up on a later trip and freezes it.

Nothing in the level is spent: the stone only ever goes down, and once it is down the lift runs for good, so anyone can ride either way; before that, Earth can always step back onto the lift key, because the only way out of the pocket is on Fire's head. A loft checkpoint (x 7) serves the checkpoint mode. The only deaths are walking into a liquid that is visibly someone else's, or into the sludge under the gate.

## Shortcuts that were closed

Each of these is a script in `solution.mjs`'s `shortcuts`, and `check` reports it failing for the reason given.

- **Earth jumps the lava.** The roof over it is two tiles high: Earth cannot jump at all under it, and nobody clears three tiles. She dies in the lava.
- **A tower up the lift shaft.** A tower of four, Earth at the bottom and Air on top, reaches 14-15 tiles (measured by `tower-probe.mjs`, which places a perfect tower and tries every jump timing), more than the 13 between the floors. Two things close it: there is no open shaft from hall to loft except the lift's, and the lift starts parked at the top, so its platform caps the shaft until Earth first holds the key: the best tower stops with Air's head against the platform, her feet 11.6 tiles up. (An earlier draft had a drop chute from the loft for recovery; the tower climbed it, so it was removed. The lift, which keeps running once the stone is down, is the way back.) In the scripted attempt, Air cannot even climb onto the top of the tower under the hall ceiling.
- **Holding the gate on a head.** Someone standing under the gate as the stone leaves would keep it open for Earth's arrival and make the gate key pointless. One tile of sludge under the gate leaves nowhere to stand: Fire walks in and dies. Someone at its edge can take the gate on their head, but then nobody gets past them.
- **Riding beside the stone.** Not possible: the stone's freight shaft is sealed and one tile wide.
- **The stone through the lift.** The stone never meets the passenger lift, so it cannot jam it.
- `check` lists no gate that can be held open (no `?` notes), and no barrier jumpable from the floor.

## Kinship with the campaign

The nearest campaign levels are **Lend a Hand** (an elevator for whoever stayed below) and **Elementarium** (carrying a friend through your own liquid). Here the lift is not a rescue for the last player: it is one of two machines competing for the same two weights, and the ferrying over the lava is there to strand Earth on the wrong side of it, not to open a wing. **Eclipse** has a crate that is "a stone and then a key"; here the stone is a key at both ends in turn, and the player who has to stand in for it switches ends with it. **Counterpoise** and **Weighbridge** weigh players; this level never weighs anyone, it only asks who is heavy.

## Length

34.6 s. The level was designed for 30 s with a phase beyond the core idea (the return ferry over the lava, which decides who must stay below), and it lands above the mark without walking padding: the time is two lift round trips, the two ferries and the turbine errand.

## Review checklist

1. Campaign idea: no campaign level shares one weight between two machines and makes a player swap ends with it (see Kinship).
2. One barrier per element: `tools/audit.mjs` counts one element barrier (the limit). The lava and the pool are fords that one player carries or freezes for the heavy one, not obstacles each player clears for themselves; the level has no ice, flames or cracked floor.
3. Order forced: the lift cannot run before Earth holds it (shaft capped, no other way up); the turbine is out of reach until Water has frozen the pool; Earth cannot ride until the stone is down; the gate cannot open after that without Earth. Riding beside the stone is impossible.
4. Visible rules: both heavy plates of each machine are in view and the sign names the choice.
5. Not a quirk: the level is an allocation of two weights, not a physics trick.
6. Roles: Fire (lava), Water (pool and pad), Earth (weight), Air (turbine): no two are interchangeable.
7. Bookkeeping: two machines and one stone; no lever rows.
8. Padding: the lift is fast (3 px a tick) and two-wide so riders pair up.
9. Ending: holding the gate and walking home; nothing timed.
10. Gems: one per player, each a short jump off the path.
11. Name: no campaign level is called Both Ends.
12. Gates held with a head: the one gate has sludge under it (scripted).
13. Riders: Fire carries Earth over the lava on purpose; a rider on Water in the pool reaches nothing the frozen pool does not.
14. Plates on one-way ledges: none.
15. Length: 34.6 s, every phase a step of the idea.
16. Wrong plans: everyone-but-Earth rides up, and Earth leaves the key; both are natural and both cost time.
