# Mud and Moat

**Introduces:** the only ladder upstairs is the only ride home. Fire needs somebody under him to reach the torch, the only partner who can be sent up first is Water, and Water's moat is the one way up for Earth and Air, so she has to go up as the ladder and come back down to be the ride.

Four players (Fire, Water, Earth, Air), mind (no timing, no precision). Solution 42.7 s, par 90 s.

## The map

- **Ground floor**, under a two-tile roof wherever it crosses a liquid. In the middle the start bank (three tiles of headroom), with Air's **turbine**. To the right a strip of **mud** with a 2.7 gale (the *mud wind*) rising out of its far end; to the left a **moat** of water with a 2.7 gale (the *moat wind*) rising out of its far end. Both rise up shafts into the loft.
- **The mud wind** blows while Air turns the turbine, and runs on for 3 s after she lets go. It lifts Fire, Water and Air off Earth's head; it never lifts Earth. A one-way cap and a short top draught take a rider through to the loft; a one-way ledge just above the tunnel catches anyone who falls back.
- **The moat wind** blows while the heavy *wind plate* in the loft is pressed. It lifts Water together with whoever is on her head, Earth included. A hatch over its shaft is floor while it is still, and a rock pillar fences its top so nobody walks into it.
- **The loft**: the **torch** in a notch in the roof, a body too high for Fire's own jump; a **stone** hung over a one-tile **trench** on a hatch the torch opens. In the trench lie the *wind plate* (under the stone) and, three tiles on, the *gate plate*, which opens the **trapdoor** over the exit pocket. A **drop** (one-way floor) leads from the loft back down to the bank by the moat, left of the pocket.

## The intended solution

1. Air stands on the turbine: the mud wind blows.
2. Water climbs onto Earth; Earth wades her through the mud to the wind, which lifts her off his head and up to the loft. She waits under the torch's notch.
3. Earth comes back; Fire climbs on; Earth wades him to the wind the same way.
4. Fire climbs onto Water's head and jumps into the notch: the torch lights, its hatch opens, and the stone drops into the trench onto the wind plate. The moat wind blows. (Air can leave the turbine now.)
5. Water walks back along the loft and goes down the drop to the bank.
6. Earth climbs onto Water; she wades into the moat and its wind lifts them both to the loft.
7. Water goes down the drop again; Air climbs onto her; the moat wind takes them up.
8. Earth steps down into the trench behind the stone and pushes it along until it stops against the trench's end, on the gate plate. The moat wind stops; the trapdoor opens; everybody drops into their door.

## Why each player is needed

- **Earth** is the only one who can stand in mud, so the only one who can carry anybody into the mud wind; and the gale never lifts him, so he can never be thrown. Later he is the only one who can push the stone.
- **Water** is the only one who can stand in the moat, so the only carrier into the moat wind, and the 2.7 wind lifts her with Earth on her head. She is Earth's only way up and Air's only way up, and (step 2) the only possible ladder for Fire.
- **Fire** is the only one who can light the torch, and nothing reaches the moat wind's plate until the torch drops the stone.
- **Air** is the only one who can turn the turbine. The mud wind's run-down (180 ticks) is shorter than her fastest dash from the turbine onto Earth's head and through the mud (about 250 ticks), so the one player who keeps that wind blowing can never ride it, and has to be carried up the moat last.

Swap any two elements and the plan breaks: Fire can't carry in the moat, Water can't light the torch, Air can't stand in either liquid, and nobody else turns the turbine.

## The insight

Nobody can be the ladder upstairs except Water. Earth weighs too much for any wind and Air is tied to the turbine, so of the two light players who can be thrown, the one under Fire has to be Water. But Water is the moat's only carrier and Earth and Air can only go up on her, so she must be thrown first, be the ladder, and come back down the drop. The player who looks least needed upstairs is the first one who must go.

## Likely failures and how players recover

- **Throwing Fire first and expecting him to reach the torch.** He jumps and falls a body short. Recovery: Earth throws Water too; Fire climbs onto her.
- **Earth tries to ride up a wind on his own.** He hops in the mud wind and nothing happens; the sign says *No wind lifts Earth*. Recovery: wait for the moat wind and ride Water.
- **Air lets go of the turbine to be thrown herself.** The wind runs out before Earth can carry her to it. If somebody is already in the shaft when it runs out, they fall onto the ledge above the tunnel (or onto Earth's head), and go up when Air turns the turbine again (`recovery.mjs`, case 1).
- **Earth pushes the stone onto the gate plate before Air is up.** The moat wind dies and the trapdoor opens, but the drop is left of the pocket, so Water still gets back down. Earth stands on the empty wind plate himself while Water brings Air up (case 2).
- **Somebody takes the drop by mistake** (Earth, after his ride): Water fetches him again, one more trip (case 3).
- **Water rides the moat wind alone**, forgetting her rider: she goes down the drop and fetches him (case 4).

No mistake strands anybody or loses the stone. The stone can only lie in its trench: it drops in on the wind plate, can only be pushed one way, and stops against the trench's end on the gate plate, so it can never be pushed out of reach. Anyone in the wrong place on the ground floor can be carried up again.

## Shortcuts that were closed

Each is a script in `solution.mjs` (`shortcuts`), and `check` reports why it fails.

- **Air races to be thrown on the run-down**: she leaves the turbine and climbs onto Earth at the edge of the mud, but the wind has died before he reaches it (*air timed out waiting for the wind to lift her*).
- **Earth hops up the mud wind**: 2.7 never lifts Earth (*earth timed out waiting for the loft*).
- **Earth holds the gate plate himself** while the others drop into their doors, then runs for the trapdoor: it shuts in about 64 ticks and he needs about 120 (*earth timed out waiting for into the pocket*). So the stone has to end on the gate plate.
- **A tower of three** (Water, Earth, Air) for one moat ride: the low roof over the moat scrapes the top rider off. An earlier draft had a rock island at the moat wind's foot where the tower could be built; it was removed, and the foot is water, where only Water stands. The mud wind's foot is mud for the same reason: with an island there, Fire could stand on it and carry Earth up on his head.
- **Fire lights the torch alone**: the torch's notch is 12 px above his best jump from the loft floor (*Fire alone cannot reach the torch*). The stone's hatch is the only higher perch on the loft and it is six tiles from the torch.
- **Gates held with a head**: none. The trapdoor and the moat hatch are horizontal doors, so nobody stands under them; `check` reports no ? notes.
- **Earth walks into the moat shaft**: the three-tile pillar at its top is higher than anyone jumps from the floor (96 px against 76 for Earth and 86 for Fire and Water). Air can hop it, but she lands either on the shut hatch or in the wind.
- **Climbing the drop from below**: twelve tiles; a full tower of four standing on the bank reaches row 12 at best.

## Length

42.7 s. The core alone (Earth throws Fire, the torch lights, Water ferries Earth and Air) ran 29 s; the extra phase is the torch's height, which makes Water the ladder and costs her a trip down. It is a step of the puzzle, not a walk.

## Novelty

`node tools/novelty.mjs mud_and_moat`: **PASS (invented)** on `only-ladder-is-the-ride-home`, coined for this level. The other two ideas are `launch-pad-in-the-mud` (unused at four players) and `moat-picks-the-carrier`.

- Nearest at another count is **Ground Crew** (3 players, Fire + Water + Earth), which has the same two pads. There Earth rides up as cargo at the end. Here the whole puzzle is who can be sent up first: Air's turbine rules her out, and the torch's height spends Water upstairs before her job downstairs. Different counts may share ideas.
- The core tag sits near **Foot of the Gale** (4p, motor: Earth keeps a gale he cannot ride with a foot plate and goes up last) and **Ballast Band** (climbing up to ride down as ballast). Here the wind keeper is Air with a turbine, Earth goes up in the middle on the other wind, and nothing is about weight on the way down. What is new is the ladder: the one partner who can be the ladder is the one partner who must be the ride.

## Kinship with the campaign

- **Lend a Hand** (`t03_lend_a_hand`): a human ladder up the cliff, then an elevator for whoever stayed below. Here the ladder is needed *upstairs*, and the only one who can be up there to be it is the ride for those below, so the ladder must come back down.
- **Elementarium** (`l32_elementarium`): carry a friend through your own liquid. Here the two liquids are launch pads that do opposite things with the same wind: the mud keeps its wader and throws the rider; the moat takes its wader and the rider together.

## Design notes

- I tried to invent first: a four-element *ring* of carriers (each key hung over a liquid not its owner's), whose point was that four players can only work opposite keys at the same time. It needed four hold-type keys and Fire has none (his torch stays lit), so the "at once" never bit. Then Fire carried over ice so as not to melt it, which made nobody's role element-specific. The ladder idea came out of building this level.
- Every value sits off its threshold: 2.7 lifts Fire, Water and Air (and Water carrying Earth) comfortably and Earth not at all; the torch is 12 px out of Fire's reach; the run-down is 70 ticks short of Air's fastest dash.
