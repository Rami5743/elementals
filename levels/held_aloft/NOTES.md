# Held Aloft

**Introduces:** a freeze pad nobody can stand on. Both pads hang under the roof of a sealed one-wide
shaft, and a freeze pad works in mid-air (measured: it holds its pool frozen for as long as Water is
pinned against it). Water can never get up there by herself, so the ice is hers but somebody else
has to hold her up: on the left the wind of Air's turbine, on the right Air herself, standing under
her in an updraft that lifts only Air and whoever rides her. Whoever holds Water up is the one the
ice is hardest for.

Group: Fire + Water + Earth + Air. Motor challenge: on (one moment: Air's run for the gate, a window
of 110 ticks, 1.8 s; a miss costs a turbine spin, never a life). Solve 37.3 s, par 75 s.

## The intended solution

1. **The wind.** Air spins the turbine in the west room (her gem is a jump on the way). The gale in
   the one-wide shaft at the west wall blows only while it spins, for 200 ticks after she lets go.
2. **Water rides it** to the top of the shaft and is pinned under the roof against the pad: the
   lake (eight tiles under a one-tile roof) freezes. The gate at the lake's mouth opens only while
   the turbine spins *and* somebody is held up at the pad (a plate hangs there too, `required: 2`),
   so it never opens onto open water, and anyone who passes it has the whole thaw (300 ticks) to
   cross.
3. Fire (gem: up the step by the canal, and a jump) crosses. Earth pushes the stone through the
   one-tile tunnel and over the ice onto the heavy plate in the east room (gem: a jump above the
   lake's mouth). The plate powers the 1.54 updraft at the east wall.
4. **Air leaves her post last.** The moment she steps off the turbine its 200 ticks start; she must
   run eleven tiles to the gate before the wind drops and Water falls off the pad. Measured: the
   run takes 108 ticks and she may idle 110 more and still make it.
5. Water drops when the wind dies and follows by her own canal (always water, so only she walks it).
6. **The ferry.** The 1.54 updraft lifts Air and Air with one rider, nobody else, and the only way
   into its column is a doorway two tiles high: Air and one rider fit, a stack of two does not.
   Air carries Fire up first (on the way he lights the torch in the shaft, which latches open the
   gate in the loft crawl), drops back down the trapdoor chute in the loft, carries Earth up, drops
   back, and last carries Water (gem: a jump in the east room while she waits).
7. **Held up by Air.** At the top Water is pinned against the second pad with Air underneath her:
   the moat in the loft crawl freezes. Fire and Earth cross to the exit room.
8. Air steps out and crosses the moat in its 200-tick grace; Water follows over her own water.

## Each player's role

- **Air**: makes the wind (the only one who can spin the turbine), gives it up and races its
  run-down to the gate; then the lift for everyone, three trips, and the stand Water is held on.
- **Water**: the only one who can press a freeze pad, twice, each time held up by Air; follows by
  her canal and over her own water.
- **Earth**: the only one who can move the stone, which both corks the west tunnel and powers the
  east updraft.
- **Fire**: lights the torch in the updraft shaft (only Fire lights torches) that opens the loft
  crawl; he is the one passenger who has to go up.

## Why each player is necessary

- Without **Air** there is no wind in the west and no rider in the east (1.54 lifts nobody else:
  shortcut 1 proves Fire falls straight back). Air is also the clock: nobody else can make the wind.
- Without **Water** no pad is pressed: the lake and the moat are water, and only Water crosses
  water. She cannot reach either pad alone: the west pad is eighteen tiles above the floor at the top of
  a one-wide shaft (no stack gets near it), and the east updraft does not lift her.
- Without **Earth** the stone stays where it starts, in the mouth of the one-tile tunnel, and nobody
  west of it can ever reach the lake. And the updraft needs a heavy weight on its plate; Earth could
  hold it himself, but then he can never ride.
- Without **Fire** the crawl gate in the loft never opens and nobody reaches the exits.

## The insight

The ice is Water's, but she can only make it while somebody holds her up, so the one who holds her
up can never be the one who walks over it first. In the west that is a race (Air leaves the turbine
last and runs); in the east it is an order (Water goes up last, on Air's head, and Air crosses
after everyone she has carried). The same rule turns the flier into the clock in the first half and
into the furniture in the second.

## Likely failures and how players recover

All three are played by `recovery.mjs` (`node levels/held_aloft/recovery.mjs`), each then winning.

- **Air leaves the turbine too early** and somebody is still behind the gate (Fire dawdling on the
  step). Air is stranded east. Way back: a gentle breeze (0.9, lifts only Air) in the east room
  carries her into a high tunnel that drops into the west room; she spins again, Water (still at
  the foot of her shaft) rides up again. Air can never leave Earth behind: the stone corks the
  one-tile tunnel, so she can only follow him.
- **Air dawdles** and the gate shuts in her face: she is still on the near side; she spins again.
- **Wrong ferry order** (Earth before Fire): Earth waits on the near bank, the crawl gate is shut;
  Air goes back down the chute and fetches Fire. (An earlier draft had the torch open a hatch at the
  top of the shaft instead; a wrong order then left Air and her rider pinned under the roof by a
  wind only Earth could stop. Removed.)
- **Water steps off Air early** or Air leaves first and Water sinks: whoever is in the exit room
  can drop back through its trapdoor to the east room, and Air carries Water up again.
- **Earth stands on the plate himself**: the updraft runs and Air can take Fire up, but Earth can
  never ride while he holds it; he pushes the stone on instead.
- The plausible deadly steps were taken out: the gate never opens onto unfrozen water, the canal's
  first tile is a rock sill so nobody hopping by the step touches its water, and the moat is only
  ever entered after Water is on the pad.

## Shortcuts that were closed

- **Fire (or Water) rides the updraft alone**: 1.54 lifts only Air (measured; PHYSICS table) —
  shortcut 1, Fire comes straight back down.
- **Air carries two at once**: she can lift a stack of three in open air (measured), so the only
  way into the column is a doorway two tiles high — shortcut 2, Earth on top of Fire is scraped off
  in the doorway and stays on the floor.
- **Reaching a pad without being held up**: the west pad is eighteen tiles above the west room's
  floor and the shaft is one tile wide; the east pad is only reachable in the 1.54 updraft.
- **The plate hung at the west pad** (the gate's second key) is deliberately in mid-air, not on
  rock: it is the sensor for "somebody is held up there". There is no ledge under it, so nothing
  presses it from below except a rider of the same gale. If Fire or Air rode the gale up instead of
  Water, the gate would open with the lake unfrozen; the lake is plainly water then, and the rider
  falls when the wind drops, so this needs two odd moves in a row. Without the plate the gate would
  open the instant the turbine spins, about two seconds before Water reaches the pad, onto open
  water, which is the likelier mistake by far.
- **Gliding or jumping the lake or the moat**: both are under one-tile roofs; nobody jumps there.
- **The gate held open with a head** (the `?` note): the gate stands in the one-tile corridor, so
  whoever holds it up is a cork in that corridor — nobody can pass a body there — and holding it
  opens nothing: the ice depends on Water being held up, not on the gate. It skips nothing.
- **A rider on Air's head reaching the crawl or the exits early**: the moat is under a one-tile
  roof, and the crawl gate is latched shut until Fire's torch.
- **The stone as a step or a wedge**: it is a cork in the west tunnel until pushed, and the only
  heavy plate is the updraft's.

## Kinship with the campaign

Nearest at this count: Windmill (every element powers the next) and, in this repo, Updraft Relay
(the one no wind lifts goes up first) — both are about who rides a fan. Here the fan carries a
person to a switch she cannot reach, and the switch is a freeze pad that only works while she is
held against it: Water never stands on a pad at all. Updraft Duet (2p) also pairs a fan with a
frozen landing; levels for other counts may share, and its core (a landing that melts from the
moment you leave the pad) is a clock, where this one is a hold. Novelty: PASS
(invented), `water-held-aloft-on-the-pad`. The core tag was renamed after `novelty.mjs` flagged a
wording overlap with No Passing ("the ice holds only while the way off is shut"): there the ice
lasts while a door is shut; here it lasts while somebody is held up.
