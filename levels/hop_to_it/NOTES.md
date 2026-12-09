# Hop to It — notes

**Introduces:** a breeze that Air can carry Earth up only while he keeps jumping on her head, and
that only Earth, sitting still on her head, can take her down.

Four players (Fire, Water, Earth, Air), motor challenge **off**: nothing is timed, no gap is wider
than one tile, every gate latches, and nobody has to jump anything whose miss kills (the only
liquids anyone stands beside are their own, or a strip of mist that only Air walks on).

Measured before building (probe in the session scratchpad): in a one-tile breeze shaft (0.9) Air
with Earth standing on her head does not leave the floor; with Earth hopping on her head the pair
climbs as fast as Air alone; with Earth sitting still in mid-air they sink. Fire or Water sitting on
her rise with her. That is the whole idea, used both ways.

## The map

- **Hall** (bottom, middle): everyone starts here. West of it, two crawls one tile high lead to the
  foot of **breeze A**: a mud crawl only Earth can walk and a mist crawl (reached from a ledge only
  Air can jump onto) only Air can walk. Breeze A is a one-tile shaft up to the gallery.
- **Gallery** (top): the **scale** (heavy plate, x14) blows the **gale** (2.0) in a one-tile shaft
  (x18) between the hall and the gallery; with nobody on the scale that shaft is a plain drop.
  Water's **sump** is under a grating at x21: her own water with her plate just above it. East of
  that, five tiles of **mist** (x28–32), a rock tile, and the **turbine well** (breeze, x34) down to
  the **well foot**, where the **rotor** turns and Fire's **lava sump** with his plate lies under a
  grating (x36).
- The **trapdoor** (a wide door in the gallery floor, x9–12) over the **exit vault** and the
  **well door** (x32, from the well foot to a passage back to the hall) both latch open only when
  Fire's plate, Water's plate and the rotor are all on at once.
- Under the well foot, a grating at x33 drops into a **mud crawl** that runs under the passage and
  comes up through a grating in the hall at x26: the way out of the well for Earth alone.

## The intended solution

1. Air jumps onto the ledge and crawls over the mist; Earth walks the mud. They meet at the foot of
   breeze A. Earth climbs onto Air; Air steps into the breeze. Nothing happens until **Earth starts
   hopping**: then they climb, and Earth steps off onto the gallery.
2. Earth stands on the **scale**. The gale blows: Water rides it up and drops into her sump onto her
   plate; Fire rides it up after her.
3. Fire climbs onto Air at the edge of the mist. Air walks the mist (Fire is safe on her head),
   stops on the rock beside the well, and Fire steps off into the well: the breeze cannot hold him,
   he falls to the foot, takes his gem over the rotor and drops into his lava sump.
4. Air walks back over the mist. Earth steps off the scale (the gale dies; Fire and Water are
   already where they need to be), hops the drop and climbs onto Air.
5. Air walks the mist and steps into the well with Earth on her head. **Earth sits still**, and
   they sink to the foot. Air spins the rotor with Earth still on her head: Fire and Water are on
   their plates, so the trapdoor and the well door latch open.
6. Back under the well, **Earth hops again** and they climb out; Air steps onto the rock and walks
   the mist back. Earth gets off and goes back to the scale.
7. Fire climbs out of his sump, walks out through the well door and the passage to the gale shaft
   and rides the gale up. Water has already climbed out and dropped through the trapdoor.
   Everyone drops through the trapdoor to their door; Earth, on the scale until Fire is up, last.

About 33 seconds; par 70 s (twice the solution, rounded up to 5 s).

## Why each player is needed

- **Air** is the only one any breeze lifts, the only one who can walk the mist, and the only one
  who turns the rotor. She carries Earth up, Fire over, Earth down and Earth up again.
- **Earth** is the only weight that sinks Air down the well, and the only heavy body for the scale
  that blows the gale. He is also the passenger who has to work: sitting, he weighs her down;
  hopping, he rides her up.
- **Fire** is the only one who can hold the plate in the lava at the well foot, and the only way to
  get him there is on Air's head over the mist and a drop down the well.
- **Water** is the only one who can hold the plate in the water sump under the gallery.
- `check` confirms none of them can be left idle in their door.

## The insight

The obvious reading of the first shaft is "Air can carry Earth", and it fails at once: standing on
her head, Earth is too heavy. The fix, jumping, is something Earth does himself. The second shaft
reverses it: Air cannot get down the well at all, and the thing that takes her down is the same
rider *not* jumping. The one passenger who was dead weight on the way up is the only ballast on
the way down; the light ones who ride her for free (Fire over the mist) are useless as ballast.

## Likely failures and how players recover

All three are played to a win by `levels/hop_to_it/recovery.mjs`
(`node levels/hop_to_it/recovery.mjs`: 3 of 3 won).

- **Air goes up breeze A alone** (or Earth sits instead of hopping and she rides off without him).
  She cannot come back down that shaft, but with nobody on the scale the gale shaft is a plain
  drop: she drops into the hall and goes round through the mist crawl again.
- **Earth steps off Air into the well on his own.** Nobody can bring him up from the foot, and Air
  cannot come down without him. He leaves through the grating at x33 and the mud crawl, which only
  Earth can walk, comes up in the hall, and the two of them climb breeze A again.
- **Air and Earth go down the well before Fire has been ferried.** The rotor turns and nothing
  opens (and the well door, which opens only with the gate, does not let Fire walk in from the
  hall). Earth hops them back up, Air ferries Fire, and they go down again.
- **Earth leaves the scale before Fire and Water are up.** The gale dies; he walks back to it.
- **Fire or Water rides Air over the mist and drops down the well by mistake** (Water, or Fire
  before he is needed). Whoever it is waits at the foot; Air comes down with Earth, and a light
  rider rides Air back up the well sitting still (Fire and Water rise with her), while Earth leaves
  by the mud crawl. (Reasoned from the measured rules, not scripted in recovery.mjs.)
- Missing the hop over the one-tile gale hole in the gallery drops you into the hall: Fire and
  Water ride back up when Earth is on the scale; Earth and Air go round breeze A again.

## Shortcuts that were closed

Each is a script in `shortcuts` in `solution.mjs`, and `check` reports each one fails:

- **Air dives down the well alone while Earth stays on the scale** (so the gale could blow for
  Fire at the end without Earth ever leaving it): the breeze throws her back up; she never reaches
  the foot (`air timed out waiting for the foot of the well, alone`).
- **Fire, not Earth, sits on Air down the well**: a light rider rises with her
  (`air timed out waiting for the foot of the well under Fire`). Only Earth's weight sinks her, so
  Earth's sitting role cannot be handed to anyone.
- **Earth jumps the mist to the well on his own**: five tiles of mist; he dies in it
  (`earth died`). The mist also keeps him from ever reaching the well without Air.
- **Fire or Water reaching breeze A** to ride Air up it and skip the scale: both crawls to its foot
  are liquids that kill them (mud, mist), one tile high, so nobody rides through on a head.
- **Climbing the gale shaft without the gale**: fourteen tiles from the hall floor to the gallery
  floor, beyond any boost.
- **Gates held open with a head**: none. The trapdoor and the well door latch and never close on
  anyone; `check` prints no `?` note for this level.
- **Plates pressed from below**: the sump plates hang under gratings, over the owner's liquid, with
  rock on every other side: only the owner, standing in the sump, ever overlaps one. The scale
  stands on rock.
- **A rider where only the carrier should go**: Air's riders are the point of the level. The mud
  crawl and both sumps are one tile high, so nobody rides through on Earth's, Fire's or Water's
  head. Fire or Water in the 2.0 gale cannot carry Earth (that needs 2.6), and a hopping Earth on a
  light carrier in the gale would need the gale on while Earth is off the scale, which nothing
  allows.
- The `!` warning "air can jump over door wellDoor from the right" is the false positive
  `references/engine-facts.md` describes: above the door, rows 6–15 are solid rock; the open tiles
  further up are the gallery and the mist, another room nobody reaches from the door.

## Kinship with the campaign

Nearest is **Flue** (`l44_flue`): a gale strong enough for Fire with Earth on his head, kept
blowing by a weight on a heavy plate. There Earth is carried passively. Here the carrier is Air in a
breeze too weak to lift Earth at all, and Earth has to do the carrying himself by hopping; and the
same pair is used the other way, down a breeze Air cannot descend alone, where Earth's job is to
stop jumping. **Airship** (`l27_airship`) also stacks passengers on Air, for a glide; nobody there
has to work to be carried, and there is no way down. The scale blowing a gale for the others is a
familiar ingredient (Flue, Foot of the Gale here); it is the frame, not the idea.

Novelty: `node tools/novelty.mjs hop_to_it` — PASS (invented), new key
`rider-hops-to-climb-and-sits-to-sink`.
