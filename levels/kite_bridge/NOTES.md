# Kite Bridge — design notes

**Introduces:** the keel, a heavy plate hung inside a sludge hole that no body can ever hold. Only a
floating stone presses it, and then for good. Here it relieves a kite: Air holds the only bridge from
the top of her wind and can never walk the bridge she holds. So the bridge stays for her only once
Earth has floated the stone into the keel on the far bank.

Group: Fire + Water + Earth + Air. Motor challenge: **off**. Nothing is timed (the only clock is the
pool's thaw, 15 s, which nobody has to race), no jump is longer than two tiles, every halt holds for
as long as its keeper stands still, and every mistake below is undone by walking round.

## The machine

- **The breeze** (x=3, strength 0.9, lifts nobody but Air) rises from the near hall up a one-wide
  shaft eleven tiles tall. The **kite plate** hangs at its top. Air rides up in about two seconds and
  hangs there hands-free while the breeze blows. She comes down only when it stops.
- **The bridge** (x=18–21) is a wide door in the floor of a one-tile-high tunnel over a pit. It is
  there while the kite plate **or** the keel is pressed, and gone otherwise. Nobody can jump in the
  tunnel, so there is no other way over. Whoever is on it when it goes falls into the pit. The pit
  is five tiles deep, and its only way out is a grating ladder (x=16) back up into the near hall.
- **Two keepers of the wind.** **Fire's seat** (x=1) is a lava notch in the near hall with a plate
  over it. **Water's seat** (x=36–37) is two water tiles in a notch on the far bank's shelf. The
  plate over the left one keeps the wind; the right one is the **freeze pad** of the pool. Standing
  on the join, Water does both. Only the owner of a liquid can stand in it, so nobody else can sit in
  either seat.
- **The far bank.** A slope runs down from the tunnel mouth to the landing (x=23–25), where the stone
  starts. From the landing, the stone's road is a crawl one tile high under the shelf: the **pool**
  (x=26–28, frozen only from Water's pad), then the **ice column** (x=29, standing up through the
  shelf: the level's one element barrier), then the **keel** (x=30). The keel is a hole whose plate
  hangs one row above sludge. The crawl ends there. The shelf above holds the four exits (x=30–33),
  the **scale** (x=34, heavy), the **seat door** (x=35, open while the scale or the keel is pressed)
  and Water's seat behind it.

## The intended solution

1. Fire drops into his lava seat. The breeze blows; Air rides up and hangs at the kite plate. The
   bridge closes over the pit.
2. Earth crosses, hops the stone and stands on the scale on the shelf. The seat door opens.
3. Water crosses, passes Earth and sits on the join of her two seat tiles. The pool freezes, and the
   wind now has a keeper on each bank.
4. **Fire leaves his seat.** The wind holds, because Water keeps it from the far bank. Fire crosses,
   climbs onto the shelf and leans on the ice column until it melts. That frees the stone's road.
5. Earth steps off the scale (the seat door shuts on Water) and drops through the hole the ice left
   into the crawl. He walks west over the ice, hops the stone and pushes it east over the frozen
   pool and into the keel. The stone floats on the sludge and presses the keel: **the bridge is now
   permanent**, and the seat door opens for good.
6. **Water slides one tile, onto the pad alone.** The wind stops (Fire left his seat long ago) but the
   pool stays frozen. Air drops to the near hall and walks over the bridge the stone holds for her,
   up onto the shelf and home.
7. Water climbs out of her seat and everyone stands in their doors.

The recorded solution takes 32.7 s; par is 70 s (twice the solution, rounded up to the next 5 s).

## Why each player is needed

- **Air** is the only one the breeze lifts, so only she can hold the kite plate, and the bridge is
  there only while she does (until the stone takes over).
- **Fire** is the only one who can keep the wind from the near bank (nobody else can stand in lava),
  and the wind has to blow before anyone is across. He is also the only one who can melt the ice
  column that holds the stone back.
- **Water** is the only one who can keep the wind from the far bank (nobody else can stand in her
  seat), and the only one who can freeze the pool, which is the only road the stone has. She does both
  from one spot, and she is also the one who lets the kite down at the end.
- **Earth** is the only one who can push the stone, and the only body heavy enough for the scale that
  lets Water reach her seat.

The co-op check confirms each: with any one player idle in their door from the start, the level
cannot be finished.

## The insight

**The kite can never cross the bridge she holds.** The obvious plan is "Air holds the bridge,
everybody crosses", and it leaves Air on the wrong bank with no bridge. The stone is her relief. It
can do that only from the keel, a place no body can reach, so it has to be delivered there. The
delivery needs the pool frozen (Water on the far bank), the ice melted (Fire on the far bank) and
the bridge up the whole time. So the near keeper has to hand the wind to a keeper who is already
across before he can go himself. The second half of the twist is that Water's last move is to
**stop** the wind she has been keeping, without leaving the pad.

## Likely failures and how players recover

Each of these is played out in `recovery.mjs` (`node levels/kite_bridge/recovery.mjs`); all five win
with no deaths.

1. **Fire leaves his seat before Water has sat down.** The wind stops, Air drops, the bridge goes and
   Fire walks into the pit. He climbs the grating ladder back to the near hall and sits down again.
   Air simply rides up again from where she landed.
2. **Earth pushes the stone before the ice is melted.** It stops against the ice column. Fire melts
   the column from the shelf, where the stone is not in his way, and Earth pushes on.
3. **Water lets the wind go while Fire is still crossing.** Same as 1: Fire falls, climbs back and
   sits down. Water sits back on the join and he crosses again.
4. **Earth shoves the stone onto the pool before it is frozen.** It floats on the first water tile,
   and nobody can move it. Once Water sits on her pad it stands on ice, and Earth pushes it on from
   the landing.
5. **Earth gets east of the stone and pushes it back west.** It stalls at the foot of the slope
   below the tunnel mouth. (A plain step there would have trapped it for good, which is why the
   mouth is a slope.) Earth hops back over it onto the slope and pushes it east.

Water can stand on her wind tile alone and let the pool thaw. The thaw takes 15 s, far longer than
anyone needs to get off the ice. The one deadly place a player can walk into is the keel's sludge,
at the dead end of the crawl. Nobody's road passes it, and once the stone is in, it is a floor.

## Shortcuts that were closed

- **Earth stands in for the stone at the keel.** The keel hangs inside the hole, a row below the
  floor, so a body leaning over the rim (4 px of overhang) never reaches it. Proven by the shortcut
  *Earth leans over the keel instead of the stone*: Earth leans there and Water lets the kite down.
  The bridge goes, and Air ends up in the pit at x≈21.7.
- **Fire crosses without a relief.** Proven by *Fire crosses while Water only freezes*: Water sits on
  the pad tile alone, Fire leaves his seat, the bridge goes out from under him and he ends up in the
  pit at x≈21.7.
- **Jumping or gliding over the pit.** The bridge lies in a tunnel one tile high, where nobody can
  jump. The pit is five tiles deep, so the ladder is its only way out, and it leads back to the near
  bank.
- **Holding the bridge with a head.** It is a floor, not a gate, so there is nothing to rest on a head.
- **Reaching the kite plate without the wind.** The shaft is one tile wide and eleven tall. No stack
  holds the plate, and a momentary touch from a boost would only start a bridge that a one-tile
  tunnel gives nobody time to use.
- **The stone in Water's seat, or on the scale.** The stone's road is the crawl under the shelf. It
  cannot climb onto the shelf, so it can never reach the seat (which would keep the wind for ever)
  or the scale.
- **The ? note on the seat door** (it can be held open by a head): holding it skips nothing. It has
  to be opened first, by Earth on the scale, and at the end the keel opens it for good anyway.

## Kinship with the campaign

The nearest campaign level is **Portcullis** (`l56_portcullis`): each plate is far from its gate,
and somebody has to keep the gate from shutting. Here the gate is a bridge held from the sky by a
player who cannot use it. The keepers keep her wind rather than the bridge, and the hand-over between
them happens across the gap. Nothing in the campaign has the keel, or a relief that has to be
floated somewhere no body can reach. Among this repo's levels the kite comes from **Kite Line**
(three players), where the kite relays between two gates and the stone keeps a scale. Here there is
one kite, keepers on both banks, and the stone replaces the kite rather than its keeper.

## Novelty

`node tools/novelty.mjs kite_bridge`: **PASS (invented)**, on `keel-only-a-float-can-press`, coined
for this level in `tools/ideas.mjs`.

## Length

32.7 s, over the 30 s mark. The far bank was rebuilt twice so that no phase is walking. First the
ice column made Fire's crossing (and so Water's relief) necessary. Then the keel moved off
everyone's road, so the time is the relief, the melting and the delivery.
