# Manhole: design notes

**Introduces:** a lid. A wide door laid flush over a pit is a bridge for everyone walking over it and a roof for whoever is in the pit underneath, and it is shut only while somebody stands on the plate at the bottom of the pit. The one person who can build a bridge is the one person who cannot use it.

Fire + Water + Earth. Motor challenge off: no jump is wider than a step, nothing is timed, every lid and lever waits for the players.

## The map

- **The street**: one hall along row 12, four tiles of headroom, crossed by three **pits** at `x` 9–12, 18–21 and 27–30. Each pit is four tiles wide (Fire and Water clear three, Earth two) and four deep, with a two-tall **step** against its near (left) wall and nothing on the far wall. So anyone can climb out of a pit, but only back the way they came.
- **The lids** `lid1`–`lid3`: four-tile wide doors in row 12, flush with the street, wired **inverted** to the plate on their pit's floor. A lid is shut (a bridge, and a roof over the pit) exactly while something holds its plate or a lever holds it. Plate 1 is light; **plates 2 and 3 are heavy**, so only Earth holds those lids.
- **Lever A** lies on the **floor of the last pit**, off its plate. It shuts lids 1 and 2.
- **Lever B** on the far bank shuts lid 3.
- **The bar** in front of the three doors is wired inverted to both levers: it stands open only while **both levers are off**.
- Gems: Fire's on the floor of pit 1, Earth's on the floor of pit 2, Water's on the street by pit 3.

## The intended solution

1. **Fire goes down the first manhole** and stands on its plate: lid 1 shuts over Fire. Earth and Water walk across it.
2. **Earth goes down the second manhole** (heavy plate): lid 2 shuts. Water walks across.
3. Both piers step off their plates. Each lid opens and each pier **climbs out on the near side**: Fire back onto the start bank, Earth back onto the bank between pits 1 and 2. Every crossing has left its pier behind.
4. **Water drops into the last pit** (still open: nobody is on its plate), throws **lever A** (lids 1 and 2 shut for good, the bar comes down), and **climbs straight back out** onto the near bank.
5. Fire and Earth walk over the two shut lids. **Earth goes down the last manhole** onto its heavy plate: lid 3 shuts. Water and Fire walk across to the far bank.
6. Earth steps off the plate and, while it is down there, **throws lever A back off**. Lid 3 opens and Earth climbs out on the near side.
7. Fire throws **lever B**: lid 3 shuts with nobody under it, and Earth walks across.
8. Fire throws **lever B back off**. With both levers off, the bar lifts and everyone goes home.

About 21 seconds when scripted, and about a minute for people talking it through. Par is 60 s.

## Why each player is needed

- **Earth** is the only weight for plates 2 and 3, and it has to be under both lids at different times, so it must be stranded behind pit 2, fetched by lever A, and sent down pit 3.
- **One light player (Fire here)** is the pier of pit 1. Earth cannot be: Earth is needed beyond it, and nobody comes back to fetch a pier until lever A is thrown, which is two pits further on.
- **The other light player (Water)** is the runner. It is the only one free to cross both lids and reach lever A at the bottom of pit 3 while both piers are still stranded. Fire and Water can swap these two jobs.
- Without the third player, the second pier never has anyone to cross on it. `check` confirms that the level cannot be finished while any one of them waits at the door.

## The insight

Whoever holds a lid shut is standing under it. So a bridge always strands its builder, the builder can only ever climb out backwards, and the only rescue is a lever, which shuts the lid on anyone still down there. Get every pier **out first, then** throw the lever. The second half of the puzzle is that Earth is wanted under two lids, so the lever that frees Earth has to come before Earth's second job.

## Likely failures and how players recover

- **"Earth is heavy, Earth goes first."** Earth holds pit 1 (its plate takes anyone), Fire and Water cross, and then nobody can hold the heavy middle lid. Recovery: Fire and Water drop into the open pit 1 from the far side and climb out on the near side (the pits are free to cross *backwards*), and the party starts again with a light pier.
- **Throwing lever A while a pier is still in its pit.** The lid shuts on them, and the pit is four deep with a one-tile roof over the step: they are sealed in. Recovery: Water, still in pit 3, throws A back off, the pier climbs out, and Water throws it again.
- **Water dawdles in pit 3 after lever A.** If Earth steps onto the plate, lid 3 shuts over Water too. Recovery: Earth steps off, Water climbs out, Earth steps back on.
- **Forgetting to throw the levers back.** The bar stays down while either lever is on. Lever A is on the floor of pit 3, and pit 3 is sealed while lever B is on, so if Earth leaves the pit without throwing A back, Fire must throw B off, someone goes down pit 3 to throw A, climbs out, and B goes on again to fetch them. It costs time, never the level.
- **Someone falls off a lid when its pier steps off.** They land in the pit and climb out on the near side. Every pit can be climbed out of, every lever can be thrown back, and nothing is ever used up, so no state is unwinnable.

## Shortcuts that were closed

Each of these is a script in `shortcuts` in `solution.mjs`, and `check` confirms it fails:

- **Jumping a pit**: four tiles is wider than Fire or Water can clear (three) and Earth (two). *Water jumps the four-tile middle pit* falls short into the pit.
- **A light player on a heavy plate**: plates 2 and 3 read Earth or nothing. *Fire holds the heavy middle plate instead of Earth* leaves the middle lid open for good.
- **A ladder out of the far side of a pit**: the far walls are four tiles, and a jump from a partner's head reaches about 3.7. *Water climbs out of the middle pit off Fire's head* ends against the far wall. (A three-high tower would reach, but it leaves two of the three in the pit, so it gains nothing.)
- **Holding a lid with a body**: a wide door shuts sideways, so nobody can stand in its way and prop it open.
- **Lever A from the street**: it lies on the floor of pit 3, so whoever throws it is in the pit, and has to climb out before Earth can hold that pit's lid.

## Kinship with the campaign

The nearest campaign level is **Relay** (`l60_relay`), where each player's plate holds a bridge out for someone else and the holder then runs. In Relay the holder stands safely beside the bridge. Here the holder stands *under* it: the same door is the bridge and the holder's roof. A bridge can never be held by anyone who is going to use it, and the holder can only leave backwards. So Manhole is about getting piers back out of their holes and fetching them, not about running a window. It has no timer at all.
