# House of Cards

**Introduces:** `flying-stack-dealt-from-the-top`. Air glides exactly the same whatever stands on its
head, even all three partners stacked, so the party flies as one tower. In flight anybody can jump off,
but they take everyone above them along. The stack is a deck dealt from the top: the first to get off
must be the last to climb on.

## The intended solution

1. **Undo.** The level opens with Earth on the heavy plate high up on the left. The door in the middle
   wall stands open, and the pit lift that is the only way up to the launch is stopped, because the
   lift is wired inverted to that plate. Fire, Water and Air are in the pit. Earth drops through its
   ledge into the pit. The door shuts and the lift starts.
2. **Up.** The one-tile lift carries one body or one stack per trip. Air rides up with Fire on its
   head, and Water with Earth on hers.
3. **Build the deck, bottom up: Air, Fire, Water, Earth.** Air stands on the launch. Fire is already on
   it. Water jumps onto Fire. Earth cannot climb a three-high stack from the floor (it needs 2.75
   tiles and jumps 2.38), so it climbs last, from the step at the back of the launch. Earth's gem is
   on that step.
4. **Fly.** Air runs off the lip with all three aboard and glides right.
5. **First card: Earth.** The stack passes under a one-way ledge high up. Earth, on top, jumps up
   through it and lands on the heavy plate there. The middle door opens again, and the pit lift stops
   again.
6. **Second card: Water.** Past the door, the stack passes under a second one-way ledge. Water, now on
   top, jumps up through it onto the freeze pad, and the landing pool freezes. Once the others are down,
   Water fetches its gem from the far end of the ledge and steps back on the pad. The pool stays iced
   for 5 s after Water leaves it.
7. **Landing.** Air, with Fire still aboard, glides down onto the iced pool. Air's gem is overhead.
8. Fire melts the ice wall at the end of the landing hall (Fire's gem is behind it), and both drop
   down the one-wide hole into the exit hall. Fire pulls the lever there, which opens the tunnel door
   from the pit.
9. Earth and Water drop through their ledges into the pit, and walk the tunnel into the exit hall.
10. **The gallery.** The exits are on a gallery four rows up. Air jumps there from the hall lift's
    platform. Fire stands on the lift, Earth climbs Fire's head and jumps onto the gallery, Water
    climbs onto Fire, and Earth steps onto the heavy plate under its own exit, which raises the lift
    with Fire and Water.

Recorded solution: 32.4 s; par 83.3 s.

## Why each player is needed

- **Air** is the only way across. Nothing else crosses the middle wall's door or reaches the perches
  and the landing.
- **Earth** is the only weight for the two heavy plates: the one that opens the middle door in flight,
  and the one that raises the gallery lift for whoever comes up last.
- **Water** is the only one who can freeze the landing pool. Air lands in it otherwise, and dies.
- **Fire** is the only one who can melt the ice wall between the landing and the exit hall's lever.

Each job is somewhere only one card of the deck can be put down. Fire's is at the end of the flight,
Water's in the middle and Earth's first, so the order on Air's head is forced: Air, Fire, Water,
Earth.

## The insight

The heavy one goes on top. The instinct is to build heaviest at the bottom and to put on first whoever
must get off first, and both are wrong here. A rider who jumps off carries everyone above them, so only
the top card can be dealt alone. Earth has to be dealt first, so it climbs on last. And it can only get
that high from the step.

The second insight is why it has to be **one** flight. The plate that opens the door ahead also stops
the only lift back to the launch. While Earth holds the door, nobody who has fallen into the pit can go
back up for another try. When Earth lets go, the door shuts. Everyone who must pass the door has to be
in Earth's flight.

## Likely failures and how players recover

- **Heaviest at the bottom (Air, Earth, ...).** Earth cannot get off without carrying everyone onto its
  ledge. Everyone drops into the pit, Earth lets go of the plate, the lift runs, try again.
- **Ferrying one at a time.** Air takes Earth alone. Earth opens the door, but Air has to come down into
  the pit to fetch the others, and the lift is dead while Earth holds the plate. Earth drops, the lift
  runs, and the door is shut again. Costs one lift cycle.
- **A missed dismount** (the two precision moments, both legible: you can see the ledge coming).
  Both ledges are four tiles wide. Measured with the solution scripts, Earth reaches its plate from
  any take-off column between 10 and 13. Earlier it bonks the ceiling and drops back onto the stack;
  later the door opens too late. Water reaches its pad from any take-off column between 19.5 and 23.
  That is three tiles of take-off point either way, about half a second of stack travel, a jump with
  more than half a tile of margin at both ends. Air can also slow the stack by letting go of Right.
  Missing Earth's ledge means the door stays shut: the stack hits the wall and slides into the safe
  pit. Missing Water's means Air lands in an unfrozen pool and dies. Checkpoints stand on the launch
  and in the pit, and every miss costs a lift ride and a rebuild, never the level.
- **Water lets go of the pad too early.** The pool stays frozen for five seconds after Water leaves,
  which is enough to get off it.
- **The gallery.** Whoever is last at the bottom can only come up on the lift, and only Earth's weight
  raises it. If Earth goes up first by itself it is stuck: it needs a head to climb. It drops back down
  and someone stands on the lift for it.
- No state is unwinnable. Every perch drops into the pit. The pit lift runs whenever Earth is off its
  plate. The landing's left edge drops into the pit. Both lifts stop one tile above the floor, so
  nobody can be trapped under them. A lift that stops on a head goes back when its signal changes.

## Shortcuts that were closed

- **Earth keeps the plate it starts on:** the door is open, but nobody can get up to the launch
  (scripted, fails: the lift never comes up).
- **Water rides on to the landing:** nobody froze the pool, and Air dies landing in it (scripted).
- **Two flights, Earth first:** Air cannot get back up for the rest while Earth holds the plate
  (scripted, fails at the lift).
- **A tower in the pit to the landing shelf:** Air from the top of a three-high tower tops out 0.44 tiles
  short of the shelf (scripted). The shelf's first tile is rock, so brushing it from below is harmless.
- **Flying under the middle wall:** there is a gap under it at the pit floor. Any path low enough to pass
  under it is at least four rows below the landing by the time it gets there, because a glide only
  descends.
- **Air reaching a perch by itself:** both ledges are above any line Air can glide by itself, and they
  are one-way, so they cannot be landed on from below. Air cannot climb in flight. Even if Air got
  there, it could neither press a heavy plate nor use a freeze pad.
- **Jumping from the landing to the gallery:** a wall stands between the one-wide hole and the gallery
  column.
- **Fire or Water climbing to the gallery without the lift:** possible from a head on the lift
  platform, but whoever is last still needs the lift, and only Earth raises it.

## Kinship with the campaign

The nearest in the campaign is Weighbridge, a lift that weighs its passengers. It shares the heavy
plates and the lift but not the idea. No four-player campaign level flies the party at all. Glide
passengers appear at two players, one rider at a time. Stacking the whole party on the glider and
peeling it off in flight is new. So is the rule that the stack's order is the drop order.
