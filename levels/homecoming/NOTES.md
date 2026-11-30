# Homecoming

**Introduces:** every exit stands on a plate that fills its bay, so being home is a switch. The doors into the four bays are wired to each other's home plates, and getting all four of you home at once means nearly everyone has to leave home first.

## The map

A hall with four bays, one per element: Fire's bottom left, Earth's top left (on a shelf), Water's bottom right, Air's top right (on a shelf, reached by a one-way ledge). Each bay is a one-tile-high tunnel over its owner's liquid (lava, mud, water, mist), with a one-tile door half-way along it and the exit at the far end. Each bay's plate covers the exit, the tunnel, the door and the moat tile just outside the door. So a plate is held exactly while its owner is anywhere inside their own door line, and nobody else can ever stand there. In the middle of the hall a weak updraft (0.9, which lifts only Air) rises to a plate under the roof: the **doorman's plate**.

The wiring:

| door | opens |
|---|---|
| Fire's | only while Air is up in the draught, on the doorman's plate |
| Water's | unless Fire is home |
| Earth's | only while Fire **and** Air are both home |
| Air's | unless Water **and** Earth are both home |

Water and Earth start at home; Fire and Air start in the hall.

## The intended solution

Fourteen moves, each one opened or forced by the move before it:

1. **Water comes out.** With Water and Earth both home, Air's door is shut. Earth cannot come out yet (Fire and Air are not home), so Water has to.
2. **Air rides the draught up** to the doorman's plate. Fire's door opens.
3. **Fire goes home**, through his lava. Water's door shuts behind him.
4. **Air drops out of the draught** and **goes home** (Water is out, so Air's door is open). With Fire and Air both home, Earth's door opens.
5. **Earth comes out** onto its shelf. Earth must be out before Water gets back, or Air will be shut in.
6. **Air comes out again** and **rides the draught up a second time**: Fire cannot leave without the doorman either.
7. **Fire comes out.** Water's door opens.
8. **Water goes home.**
9. **Fire goes home again**, while Air is still up.
10. **Air drops out and goes home** (Earth is out, so its door is open even with Water home).
11. **Earth goes home** last: Fire and Air are both home, so its door is open.

The recorded solution takes 23.9 s; par is 100 s.

## Why each player is needed

- **Air** is the doorman. The doorman's plate is nine tiles above the floor, in a draught that lifts nobody else, and it is the only input to Fire's door: Fire goes neither in nor out without Air up there. Air is also one of the two keys to Earth's door.
- **Fire** is the other key to Earth's door, and while he is home Water's door is shut. He has to go home, come out to let Water in, and go home again.
- **Water** starts at home. While she and Earth are both home Air is shut out of its own bay, and she cannot get back in while Fire is home. Water is the one who has to make room first.
- **Earth** starts at home and can only come out while Fire and Air are both home. If Earth stays home when Water returns, Air's door shuts for good. Its heavy plate is one nobody else could stand in for even if they could reach it.

`check` confirms that the level cannot be finished with any one player standing in their own exit from the start. An abstract model of the four doors (each player hall/home, Air also up the draught) has 24 reachable states. Every one of them can still reach the finish, and freezing any one player at home makes the finish unreachable.

## The insight

Going home is not the end of your job: it is a switch, and it holds or shuts somebody else's door. The order is a chain of permissions written in other people's doorsteps. Everybody's instinct is to go home and stay there, and the solution needs three of the four players to give up a place they are already standing in: Water and Earth at the very start, Air half-way through, and Fire once.

## Likely failures and how players recover

- **Earth tries to leave first** (it looks stuck, so it pushes at its door). Earth's door needs Fire and Air home. Recovery: there is nothing to undo; Water comes out instead.
- **Air goes home and stays** once Fire is in. Fire is then shut in and Water shut out. Recovery: Air walks out again (its door is open while Earth is out) and goes back up the draught.
- **Fire goes home for good straight away**, waiting for "everyone else". Water can never get in. Recovery: Fire waits for Air to come back up and walks out.
- **Earth stays home** after Fire and Air arrive. Once Water gets back, Air is shut out of its bay. Recovery: Water comes out again (Fire must be out for her to get in later, so that costs another doorman trip). No state is ever a dead end: every state the doors can reach can still reach the finish.
- **Someone walks into another element's moat** and dies. They respawn at the checkpoint in the hall, and nothing about the doors has changed except that player is no longer home.

## Shortcuts that were closed

- **A tower to the doorman's plate.** It is nine tiles above the hall floor, and Fire jumping from Water's head gets nowhere near it. Script: *no doorman: Fire jumps at the roof plate from Water's head* (fails: Fire's door never opens).
- **Propping a door with your body.** A closing door rests on whoever is under it, so a player in a doorway could hold their own door open and later pass without the doorman or the plates. Each door therefore stands in the middle of its owner's moat, and the plate runs a tile past it toward the hall: nobody else can touch the door, and the owner cannot touch it without standing on their own plate, so propping your door is being home. Script: *Fire props his own door open and lets Water in* (fails: Water's door stays shut).
- **A stand-in at someone's home.** Every bay is behind its owner's liquid in a tunnel one tile high, where nobody can jump. Only Air's hover plate stands in for anybody, and only for Fire's door. Script: *Air stands in on Water's plate* (fails: Air dies in the water).
- **Pressing the heavy plate from outside.** Earth's plate is heavy and lies behind mud; nothing but Earth can hold it.

## Kinship with the campaign

The nearest campaign level is **Interlock** (`l30_interlock`): four quarters, and each airlock's switch is in someone else's hands. In Interlock the switches are levers and plates you visit and leave behind. Here there are no switches apart from the exits themselves and Air's hover plate: the circuit is made of where everybody's home is. The order comes from giving those homes up, not from fetching keys. Nearest in this repo is **Living Register** (`living_register`, positions as volatile keys). There, standing on a key is an errand. Here the key is the finish line itself, so the tension is between finishing and letting someone else finish.
