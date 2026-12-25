# Shortstop

**Introduces:** a stone that only Earth can push and only Air can carry, and a wind that will not carry Air while she wears it. She takes the stone by stopping it on the slope and jumping. After that, no wind lifts her, so the ride she needs has to be called *before* the catch, and the catch has to happen inside the clock she started.

Earth + Air, motor challenge on: one clocked run with a partner's tip inside it.

## The map

- **Left, high:** the crest, with Earth's door behind a short ramp. Below it the catch slope runs down to the right, nine tiles, into the valley.
- **The valley:** a flat floor with a **lintel**, a rock beam a tile above the floor that leaves a one-tile passage under it. Next to the lintel, a one-wide **breeze** rises from the valley floor to the sky. It lifts only Air. The valley ends in a one-tile ramp into the wall under the lift.
- **Right, high:** the far ledge, nine rows above the valley. On it are the **turbine** (Air only, a 680-tick run-down after she leaves it) and a one-way **shelf** carrying the heavy **plate**. Under the shelf is Air's pocket with her door. A two-wide **lift** stands at the ledge's edge. It comes down to three tiles above the valley floor while the turbine runs, and goes back up when the turbine stops.
- The plate opens **both** doors, Earth's on the crest and Air's in the pocket.

## The intended solution

1. Earth pushes the stone out of the valley, through the passage under the lintel and **up** the slope, onto the crest. That is away from the lift where it will be needed. He hops back over it and waits behind it on the crest. (On the way he jumps up the little ramp for his gem.)
2. Meanwhile Air hops onto the lintel, steps into the breeze, rides it to the sky and lands on the far ledge.
3. **Air spins the turbine.** The lift starts down and her clock starts. She has to do this bareheaded, because a stone on her head keeps every wind from lifting her (step 2 would be impossible).
4. Air glides back across to the slope and stands on it.
5. **Earth tips the stone** over the crest. It rolls down the slope and stops against Air. She is short (28 px), so it comes to rest partly over her head.
6. Air jumps: the stone comes away on her head.
7. Air hops onto the lintel, then jumps onto the lift, which waits at the bottom while the clock runs.
8. The clock runs out and the lift carries Air and the stone up to the far ledge. (She jumps for her gem there, stone and all.)
9. On the shelf Air presses Down. She drops through into her pocket, and the stone stays on the shelf, on the plate. Both doors open.
10. Earth walks up the ramp into his door. Air walks into hers.

## Why each player is needed

- **Earth** is the only one who can push the stone, and the stone has to get uphill before it can come down to Air. Nothing else ever moves it upward on the ground.
- **Air** is the only one who can carry it. She is the only body short enough for a stone stopped on a slope to rest on her head; Earth or anyone else just parks it. She is also the only one the breeze lifts, so she alone reaches the turbine. And only she can spin it.
- Each door waits on the stone being on the plate, so neither player can go home while the other idles (`check`'s co-op test passes both ways).

## The insight

The stone has to be *given* to Air, and the giving costs her the wind. So everything she needs the wind for (the turbine that calls her ride) comes first, bareheaded, and the stone is loaded onto her inside that turbine's run-down. That needs the partner on the crest to tip it at the right moment.

Two smaller turns sit inside that:
- Earth sends the stone the wrong way, uphill and away from the lift, so that it can roll down to her.
- Air has to wait on the slope itself. On the flat at its foot the stone stops beside her and stays on the floor.

## The timed window and the precision moments

Measured against the recorded solution (tick numbers from it):

- **Air's run** (the one precision moment that is hers): she leaves the turbine at tick 432 and the lift leaves at 1112 (680 ticks later). On the direct route she boards at 962, so the run has **150 ticks (2.5 s)** of slack. If she first wanders three tiles from the turbine before setting off, 140 ticks are left (`airDawdleAfterSpin`, measured).
- **Earth's tip** (the partners' synchronisation, the second precision moment): Air lands on the slope at tick 678. Earth may tip from 573 (the stone then reaches her spot just after she does) to 828 (the latest that still makes the lift). That is **255 ticks (4.2 s)** in all. Measured from the worst natural place to wait, Air standing on the slope and Earth waiting to see her there, it is **150 ticks (2.5 s)**.
- Neither is a jump or a timing trick. The landings are the nine-tile slope, the two-tile lintel top and the two-tile lift. The hard bit is in plain view: the lift and the turbine's ring.
- **Retried in place, in the default mode:** there is no liquid and no sludge anywhere, so nobody can die. If the lift leaves without her, the turbine can be spun again, and the stone comes back by the routes in "Likely failures". `recovery.mjs` plays four such mistakes to a win.

## Likely failures and how players recover

All four are scripted in `recovery.mjs` and win with nobody dead (37.0 s, 43.1 s, 41.0 s and 48.0 s).

1. **Earth tips too soon**, before Air is on the slope. The stone runs into the valley and stops half under the lintel. Earth walks down, jumps onto the lintel's top (it is a bridge over the passage), drops on the far side of the stone and pushes it back up. Air spins again once it is ready. Cost: about 13 s.
2. **Air waits at the foot of the slope.** The stone stops beside her and stays on the floor when she jumps. Earth fetches it back up the same way, and Air spins again. Cost: about 19 s.
3. **Air catches the stone first** and then tries the breeze. She sinks through it (measured: 70 ticks of gliding in the column without rising, where bareheaded she climbs at once). She walks under the lintel to knock the stone off, Earth pushes it back up, and they go in the right order. Cost: about 17 s.
4. **Air catches it but dawdles**, and the lift goes up without her. Same: the lintel takes the stone off her head, Earth fetches it, and Air rides the breeze up to spin again. Cost: about 24 s.

**No soft-lock.** The stone can lie only on the crest, the slope, the valley floor, the lintel's top, Air's head or the shelf, and every one of those is recoverable:
- Earth can always get behind it: the lintel's top lets him drop onto either side of a stone lying under or beside it.
- The two places where a stone could have been wedged against a wall with no room behind it (before Earth's door, and under the lift) are one-tile ramps, so a stone pushed there rolls back when let go.
- An earlier draft had a tunnel with a one-tile step up from the valley. A stone left against that step could never be pushed again, so the tunnel was removed and the breeze moved into the valley.
- A stone left on the lintel's top (Air stepping off its end in the hat leaves it there) is pushed off by Earth standing on the lintel.

## Shortcuts that were closed (each is a script in `shortcuts`)

- **Air takes the stone first, then flies up to the turbine with it.** The breeze never lifts her with it on her head: gliding into the column from above, she sinks through 70 ticks of wind. `check` reports exactly that.
- **Earth rides the lift up and holds the plate himself.** He can get onto the lift from the lintel's top while Air's clock runs, ride up and stand on the plate, and both doors open. But one body cannot hold the plate and stand in its own door: when he leaves, his door shuts and he is stranded.
- **The lift carrying the stone on its own.** The stone can never get onto it. The lift's bottom stop is three tiles above the valley floor, nothing slopes up to it, and a stone stopped under it leaves two tiles of clearance, so it never jams it.
- **Boosting a hatted Air to the far ledge.** The crest is three rows below the far ledge and fifteen tiles from it. A two-player boost tops out about seven tiles up, and the glide drops half a tile per tile, so it lands around x = 14. Not scripted, because the geometry is not close.
- **Gates held open with a head (the two `?` notes).** Both doors open only while the stone sits on the plate, and then stay open, so holding one skips nothing.
- **Riders.** Earth on Air's head in the breeze (a hopping rider) can reach the far ledge, but nothing he can do there helps: the stone only ever gets up there on Air.

## Length

The recorded solution is **24.4 s**, under the 30 s mark. Further phases tried, none of them real puzzle:
- **The stone starts up a breeze chimney, and Air fetches it down first.** This would have taught the "a hat grounds you" rule early. Measured, it does not work. With rock right above the stone, a body pushing up under its shelf never takes it. With room above it, a full jump leaves Air standing on the shelf wearing the stone. So the stone either never leaves the chimney, or she walks it straight across to the plate.
- **Earth has to make the same lift**, with his door upstairs too. He would tip and then chase his own stone down the slope, over the lintel and onto the lift inside the same clock. That is a third precision moment, and the same thought again. The jump onto the lintel from the floor also leaves Earth only 0.38 tile of margin.
- **The stone starts on the lift.** Earth could then ride beside it and push it onto the shelf himself, unless the lift were one tile wide. Then nobody could take it off at the top.

## Novelty

`tools/novelty.mjs`: **PASS (recycled)**. The ideas are `brake-is-the-pickup`, `hat-grounds-the-wearer`, `turbine-self-timer` and `twist-order`, and no 2-player level has any of the three pairs (pickup + hat in the wind, pickup + run-down, hat in the wind + run-down) together.

What I tried to invent first: I built the level around Air lifting a stone by braking it on a slope, measured it, and coined `short-brake-hops-the-stone-aboard` for it. Before publishing I found that **Porter** (2p, Fire + Air) is built on exactly that pickup (`brake-is-the-pickup`). So I withdrew the coined key, rather than claim an invention it isn't.

What is different from Porter:
- There, without Earth, the stone is never pushed by anyone. Here Earth pushes it up the slope so that it can roll down to Air.
- There a gate forces the order. Here the hat itself does: the stone takes the wind away from the one player who needs it.
- There the clock is a gate's. Here it is the ride's, and it is loaded by the partner's tip.

Porter's core is "Fire parks the stone, Air picks it up"; this one's is "spin bareheaded, then catch inside the clock".

## Kinship with the campaign

- **Stepping Stone** (l68) is the nearest: uphill with a boulder so that it can roll down. Earth's half of this level is that move. Here it rolls down onto a partner's head, not into a lake.
- **Long Haul** (l48) and **Hod Carrier** (l35) have Air carrying a weight on its head. Here the carry has to be won on a slope, and it costs her the wind.
- **Keep It Spinning** (l88) runs a lift from turbines. Here the run-down is the time to load her, not the time to ride.

## Review checklist

1. The campaign's action? Air carrying a stone is campaign. Getting it by braking it is Porter's, said above. The order forced by the hat in the wind, with the partner's tip inside the clock, is not in either.
2. One barrier per element? There are no element barriers at all.
3. Order forced? Yes. Spinning after the catch is impossible (shortcut 1), catching at the foot fails, and Earth cannot stand in for the stone on the plate (shortcut 2). The stone is the only thing that rides up, and only on Air.
4. A rule nobody can see? The pickup on the slope is named by the sign. The hat-in-the-wind rule shows itself the moment she tries it, and the lintel undoes it.
5. A quirk as the whole level? The pickup is a quirk, but the level is about when to use it.
6. Interchangeable roles? No. Only Earth pushes, and only Air carries, flies and spins.
7. Bookkeeping? One plate, one turbine, one lift.
8. Padding? The longest wait is Air on the lift for the rest of her slack (up to 2.5 s), which is the window itself.
9. Demanding ending with no retry? The clocked run is in the middle and can be repeated: spin again.
10. A gem each: yes. Earth's is up the ramp while he waits; Air's is a jump on the far ledge, wearing the stone.
11. Name: no campaign level is called Shortstop.
12. Gates held by a head: both open only with the stone on the plate.
13. Riders: Earth riding Air reaches nothing useful.
14. A plate on a one-way ledge pressed from below? It is heavy, and Air's head cannot press it.
15. Length and abstraction: 24 s, every phase is the puzzle, and the mechanisms are all campaign ones.
16. A wrong plan to form? Yes, three: catch first, catch at the foot, tip too soon.
