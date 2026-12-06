# Underpin

**Introduces:** an ice pillar is one block however tall, and Fire melts all of it by touching it
anywhere, so whatever stands on top comes down with it: the partner Fire let through can take the
ground from under Earth's post from a storey below, and Earth rides his post down onto the next one.

Fire + Earth, motor on. One shaft, column 22, holds three ice pillars stacked one above another
(A: 3 tall, B: 2, C: 4). On top of each stands a heavy plate, Earth's post. Post A opens trapdoor d1
in the start room's floor, post B opens d2 in the floor of the gallery below, post C opens d3 in the
floor of the gallery below that. Each trapdoor drops Fire into the gallery that runs along to the foot
of the pillar *whose post opened it*. Only Earth can reach post A (a mud crawl one tile high, so Fire
cannot follow or ride along); only Fire can take a pillar away. The trapdoors are plugs in a floor:
an upright door opens from the bottom with its top edge fixed, so its top is a floor until it has
gone completely, and nobody can hold one part-way to slip a partner through.

Measured while building: a 1x7 ice pillar goes in one piece 20 ticks after Fire leans on its foot,
and Earth standing on top falls the full height and lands on whatever is below.

## The intended solution

1. **The lesson.** Earth starts in a sealed cell on top of a short ice pillar that stands in the start
   room. The sign says it: touch a pillar anywhere and all of it melts. Fire leans on its foot and
   Earth comes down with it, which shows the whole rule before anything depends on it.
2. **Post A.** Earth wades the mud crawl to post A, on top of pillar A. Trapdoor d1 opens under Fire,
   who drops into gallery 1 and walks along it to pillar A's foot.
3. **Fell A.** Fire leans on it; the whole pillar goes and Earth rides down the shaft onto post B, on
   top of pillar B. Post A is now hanging in the air and d1 shuts for good; d2, at the far end of
   gallery 1, opens. Fire walks back and drops through d2 into gallery 2.
4. **Fell B.** Same again: Earth lands on post C and d3 opens. Fire walks back and drops into the
   hall, where pillar C stands as a wall across it, and fells it from the hall floor. Earth lands in
   the hall.
5. **The bell (motor).** Earth walks back west onto the scale (a heavy plate), which opens the door
   of the bell room at the east end of the hall. Fire goes in and rings the bell: a timed button that
   opens d5 at the far end of Earth's crawl, under the hall, for 470 ticks. Earth has to stay on the
   scale until Fire is out of the bell room (or Fire is shut in), then run: down the hatch beside the
   scale and 23 tiles east along the mud crawl, through d5 before it shuts. Measured slack: the
   scripted Earth can stand still about 90 to 100 ticks longer at 420; at 470 that is a little over
   two seconds. Fire goes home just outside the bell room.

Gems, one each, both built on the idea:
- **Earth's** is in a niche beside post B. Taking it means stepping off the post, which shuts d2 under
  Fire's feet; done while Fire is still walking back along gallery 1 it costs nothing, done at the
  wrong moment it costs a wait.
- **Fire's** hangs in the alcove where the top of pillar C stood, four tiles above the hall floor and
  out of Fire's reach from the floor. It can only be taken once the pillar is gone and Earth has
  landed under it: Fire climbs onto Earth's head and jumps.

## Why each player is needed

- **Earth** is the only one who can hold a post (heavy plates), the only one who can reach post A
  (mud crawl), and the only one who can hold the scale. Without him no trapdoor ever opens.
- **Fire** is the only one who can take a pillar away, and so the only way Earth ever gets down
  from a post. He also has to ring the bell, since Earth must be standing on the scale while
  anyone is in the bell room.
- The two roles cannot swap: the posts sit in mud and on ice that only Earth's weight and feet
  suit, and ice answers only to Fire.

## The insight

The one holding the door never has to let go of it to follow. A door holder is normally stranded
behind his own door; here he stays on his post and the partner he let through cuts the ground from
under it, from below, and the post comes down with him onto the next post. Every step is an
interlock: felling a pillar shuts the trapdoor Fire came through for good and opens the next one, and
in the bell room Earth's leaving the scale shuts the door behind Fire, so he has to be out first and
Earth's run starts only then.

## Likely failures and how players recover

- **Fire goes looking for a way to hold d1 open for Earth.** It cannot be done: the trapdoor's top
  stays put until it has gone. The way down for Earth is the pillar he is standing on.
- **Earth steps off a post before Fire has dropped.** The trapdoor shuts again; he steps back on.
  If Fire has already fallen through and Earth steps off, nothing is lost: when the pillar goes,
  Earth walks into the shaft and falls onto the next post himself.
- **Earth drops down the hatch before the bell.** He is in the crawl with d5 shut and nobody on the
  scale. Nothing is lost: the crawl is two tiles high under the hatch and he jumps back up through
  it (one-way ledge), measured.
- **Fire stays in the bell room ringing the bell over and over so Earth can stroll.** As soon as
  Earth leaves the scale the door shuts with Fire inside; Earth has to come back up the hatch and
  stand on the scale to let him out. Shortcut script below.
- **Earth is too slow and d5 shuts in front of him.** He jumps back up through the hatch, stands on
  the scale, and Fire rings again: the run costs time, never the level.
- **Fire falls into the hatch** lands in mud: a death, so a restart in the default mode, as with any
  wrong liquid.

## Shortcuts that were closed

- **Holding a trapdoor with a head.** The three trapdoors are plugs in a floor; `check` raises no
  note for them, and the start-room plug cannot be passed by Earth while Earth is on post A anyway.
  Script: *Fire waits on the first plug without Earth on post A* (fails: it never opens).
- **? note on d4 (the bell-room door).** A body can hold it, but holding it skips nothing: the only
  one who could hold it for Fire is Earth, the scale is 18 tiles from the door so it is shut long
  before he gets there, and he would then be further from his hatch than on the scale. Script:
  *Earth leaves the scale to hold the pocket door on his head* (fails: the door shuts before he reaches
  it). Fire holding it from under himself cannot reach the bell, two tiles further in.
- **? note on d5 (Earth's door at the end of the mud crawl).** Only Earth can be in the crawl (the
  floor is mud), so nobody can hold it for him; holding it himself is just standing in it.
- **Keeping the bell alive from inside the bell room.** Script: *Fire keeps the bell ringing from
  inside the pocket while Earth strolls home* (fails: Fire is shut in).
- **Dawdling.** Script: *Earth dawdles on the scale after the bell* (fails: d5 shuts at 34.6).
- **Felling a pillar early.** Each pillar's foot is reachable only from the gallery that its own post
  opens, so Fire can never reach a foot before Earth is standing on that pillar.
- `tools/audit.mjs` counts the four ice entities as four element barriers. They are not barriers:
  three are the stacked pillars that carry Earth's posts and one is the lesson pillar Earth starts on;
  only pillar C also walls the hall, and it comes down as part of the same move.

## Kinship with the campaign

Nearest is **Portcullis** (each plate is far from its gate; somebody has to keep the gate from
shutting), and in this repo **Trapdoor Keeper** (a 4-player level built on post-on-the-trapdoor),
where Earth's posts stand on cracked floors and Earth pounds through his own post to come down. Here the holder does nothing to come down: the
partner he let through fells the pillar from a storey below, wherever its foot is, so the order is
the holder holding and the passer cutting. The bell run at the end is an ordinary timed window,
made fair by being retryable. Novelty's core-tag warnings (shared words "fire", "under" with Curtain
Call and Burning Bridges) are wording only: neither has a pillar or a post.
