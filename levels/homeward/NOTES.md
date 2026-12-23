# Homeward

**Introduces:** a crossing where the carrier's way home needs a hand on each bank: somebody already across to lift him, and somebody still waiting to hold the door, so who can be which decides the order everybody crosses in.

Four players, motor off. Solved in 44.0 s (par 90 s).

## The intended solution

The gate east (in the wall between the halls) is a cell with a heavy plate on its floor and a plate at head height above it. Its far door opens only while both are pressed: Earth standing in it with somebody on his head. Its near door is shut while the far one is open, so it only ever works one way, and behind it Earth wades four tiles of mud, which carries the rider safely and kills anybody walking. **Earth carries exactly one passenger across each time, and has to come home between crossings.**

His only road home is the loft. A thermal rises out of the east hall up a shaft into it. Only Air rises in it, and she lifts Earth if he stands on her head. The loft runs west over the gate to a door, and behind it is a shaft down into the west hall. That door opens while **Fire sits in his booth** (a plate over a tile of lava two tiles up the west wall). Air, having lifted Earth, is then **shut in the loft**: the thermal won't let her down the shaft, and the loft's east door opens only while **Water sits in her booth** (a plate over a tile of water up the east wall).

1. Air climbs onto Earth; Earth carries her through the gate and up out of the tunnel.
2. Air stands under the thermal, Earth climbs onto her, and she jumps into it. They rise into the loft.
3. Fire sits in his booth. Earth walks the loft west, through the open door, and drops into the west hall. Air stays shut in the loft.
4. Water climbs onto Earth; he carries her across. She sits in her booth: the loft's east door opens and Air drops down into the east hall.
5. Air lifts Earth into the loft again. Fire, still west, sits in his booth again, and Earth drops home.
6. Fire climbs onto Earth; Earth carries him across. Water sits once more, Air comes down, and everybody goes home.

## Why each player is needed

- **Earth** is the only one who opens the gate east (its floor plate is heavy, and a stack is not heavy: the plate reads the bottom of a stack), and the only one who wades the mud behind it.
- **Air** is the only one a 1.54 thermal raises, and the only one who rises in it with Earth on her head. Fire and Water just hang in it. Without her Earth never comes home.
- **Fire** is the only one who can sit in a booth floored with lava, so only he can hold the loft's west door open. He has to be on the west side every time Earth comes home.
- **Water** is the only one who can sit in a booth floored with water, so only she lets Air out of the loft. Air has to be let out before she can lift Earth a second time.

`check` confirms each: the level cannot be finished with any one player standing in their door from the start.

## The insight

The gate looks as if anybody can be carried at any time, and all three passengers look alike to it. The order comes from the road home, not the gate. Earth needs **Air across** (the lifter) and **Fire behind** (the keyholder) every time he goes home. So Air crosses first and Fire last, and Water, the one who frees Air after her first lift, crosses in between. Nothing on the map says "Air, Water, Fire". It falls out of asking who has to be on which side for Earth to come back.

## The plausible wrong plans

1. **Fire first** (his booth does nothing for him once he is across, so sending him ahead looks harmless). Across, nobody can lift Earth: no Air. Earth climbs to the landing above the tunnel, takes Fire on his head and goes back west through the upper gate (Earth with a rider, westward). That costs about 12 s.
2. **Air first, then Fire** (forgetting that the loft door is held from the west). Earth is across again with Fire, Air is shut in the loft (Water is west), and nobody is in Fire's booth anyway. Back west through the upper gate with Fire, then Water second.
3. **Water first.** As in 1: back through the upper gate with her.

## Likely failures and how players recover

No mistake strands the level, and nothing on the route can kill anyone who isn't deliberately stepping into the wrong liquid. `recovery.mjs` plays six mistakes and wins every one with nobody dead:

1. Fire rides through first: back through the upper gate with Fire on Earth's head, then Air first.
2. Water rides through first: the same with Water.
3. Fire rides through second, after Air: back with Fire, Water second, Fire last.
4. Air steps back off Earth's head as he leaves the gate and walks home, leaving Earth across alone, with nobody to lift him and nobody to ride the upper gate. The upper gate also takes Earth **alone**, but only while all three others are west: Fire in his booth, and somebody on each of the two plates in the west hall (spaced three tiles apart, so one body can't press both). With everybody home, Earth comes back alone.
5. Air tries the thermal alone straight after crossing and is shut in the loft, with Earth across and nobody to lift him. Fire sits, Air walks home through the loft's west door (it lets anyone through), and Earth comes home alone as in 4.
6. Air follows Earth west out of the loft. Everybody is west again: Earth carries Air across a second time.

The rule in 4 is the safety net for every "Earth is across with nobody" state (a rider who stepped off, a lifter shut in the loft, Earth dropping back down the shaft). It can never be used to cheat: going home alone is only possible when nobody is across, and from there it gains nothing. `check` has a shortcut that tries it with Air still across (Fire seated, Water on one plate); it stays shut.

## Shortcuts that were closed

Each is a script in `solution.mjs`'s `shortcuts`, and `check` reports each one failing for the reason given:

- **Earth goes through the gate alone.** Without the head-height plate pressed, the far door never opens (Earth stays at x=13.6).
- **Tailgating:** somebody hugs Earth's back as he carries a rider out. The far door does come down on the follower's head and let them through, but the next four tiles are mud. Measured: Water dies at x=14.5. Only a rider on Earth's head crosses.
- **Earth comes home alone through the upper gate while somebody is across.** It needs Fire's booth and both west plates; with one of the others east there are at most three of its four counts, so it stays shut.
- **Fire or Water lifts Earth.** At 1.54 neither rises, with or without him (Water hangs at the foot).
- **? notes, every gate a body can hold:**
  - The gate east's doors: holding them is the tailgate above, and the mud kills.
  - The upper gate's doors: they only ever lead west, and from the west the far door never opens without somebody inside the cell, which can only be entered from the east.
  - The loft's west door: anybody following Earth through it goes west, which is backwards.
  - The loft's east door: anybody following Air down goes into the east hall, where everybody ends anyway.
- **A second rider.** The gate cell and the tunnel are two tiles high: Earth and one rider fit, never two.
- **Over the wall.** The wall between the halls is solid rock to the ceiling except the two gates. The loft is fourteen tiles above the west floor, and its west door is shut unless Fire sits; from the east it is reached only by the thermal.

## Kinship with the campaign

Nearest is **Ferryman** (l33): a one-seat gondola that crosses while enough switches are held, with people on the wrong side. There the ferry is a machine and the puzzle is keeping its switches held. Here the ferry is a player: Earth carries one rider through a one-way gate, so it never comes back empty by itself. The puzzle is the road home, which needs one particular player across (the lifter) and another still waiting (the keyholder), plus a third to free the lifter. Ferryman never makes the order of passengers matter. Here the order is all there is.

The thermal ride (Air lifting Earth) is the campaign's **Grand Works** / fan-passenger ingredient, used here as the carrier's road home rather than as an obstacle. The gate is the vocabulary's kissing gate (`kissing-gate-passes-only-what-earth-carries`), never used at four players until now. The mud behind it is what makes it tailgate-proof.

**Why the core is not its neighbours'.** `novelty.mjs` notes that the core tag shares words with three other levels:

- **Back Room:** an airlock inside Earth's home, where Fire carries both in.
- **Wrong Floor:** Earth rides a counterweight down to send a stone up.
- **Cargo:** a stone has to come home before the driver leaves.

None of them is a passenger crossing scheduled by who has to be on which side for the carrier's return.

## Length

44.0 s, all of it crossings and the two returns. The only walking that isn't puzzle is the loft walk west (about 4 s, twice).
