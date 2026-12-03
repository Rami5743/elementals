# Last In First Out

**Introduces:** sidings as a stack and a queue. In a one-tile tunnel nobody passes anybody, so the
order of the party can only be changed by stepping off the line through a hatch, and a dead-end
siding gives its occupants back in the opposite order while a gated one lets them out in the same
order.

The whole level is one-tile tunnels: a main line (row 14) and three things above or below it,
reached through one-way hatches (jump up through one, press Down to drop back):

- **the loop** over the stone (x 1–5): the only way to get behind it, and it lets you down into
  mud, so only Earth can use it as a road;
- **the dead end** (x 12–15), a stack, with a lava cell and Fire's plate at the bottom;
- **the well** (x 18), one cell of water under the line with Water's plate in it;
- **the gated siding** (x 24–33), a queue: in at the hatch, out through the gate (opened only by
  the stone on its berth) to the four exits, which stand one behind another, deepest Water's,
  then Fire's, Earth's, and nearest the gate Air's.

The stone starts at the back of the line. Only Earth can push it, only forwards, and it cannot
climb a hatch. It has to go the whole length of the line to its berth, a heavy plate over lava,
through three doors held by Fire (dead end), Water (well) and Air (turbine in the gated siding).
A door in front of the stone stays shut until Earth stands on the plate in the mud behind it (it
latches), so nobody can shove the stone backwards into the mud and lose it.

## The intended solution

1. Earth is at the front of the party and the road over the stone is at the back. Earth goes
   forward and **ducks into the dead end**, stopping short of the lava.
2. Fire, Water and Air go by underneath: Water drops into the well, Fire and Air wait on the line
   short of the first door.
3. Earth comes out of the dead end, walks back, up through the loop, and drops into the mud behind
   the stone. The door in front of the stone opens for good.
4. Only now can **Fire** go into the dead end. Its cell is the deepest, so it could not get there
   while Earth was in the mouth. The first door opens.
5. Air goes through, up into the gated siding, and stands in the turbine; the last door opens.
   Water in the well holds the middle one.
6. Earth pushes the stone the length of the line, under the dead end, over the well, through the
   three held doors and onto the berth. Every door and the gate open for good.
7. The homecoming. The gated siding lets people out in the order they came in, and the exits want
   Water, Fire, Earth, Air. Air is at the head of the queue, by the gate, and its door is the
   nearest one, so **Air gives up its place**: back down the hatch and all the way back along the
   line past the dead end, the only stretch where it is in nobody's way.
8. Water climbs out of the well and goes in first; then Fire comes out of the dead end (it had to
   wait, or it would have been in front of Water); then Earth walks back from the berth; Air last.

About 35 seconds scripted; par is 100.

## Why each player is needed

- **Earth** is the only one who can move the stone, and the only one who can stand in the mud
  behind it.
- **Fire** is the only one who can stand on the plate in the lava at the bottom of the dead end,
  which holds the first door.
- **Water** is the only one who can stand in the well, which holds the middle door.
- **Air** is the only one who can turn the turbine, which holds the last door.

`check` confirms the level cannot be finished while any one of them waits at their exit.

## The insight

The stone has to overtake everybody, and nothing overtakes anything down here except by stepping
off the line. So the level is about where everybody stands aside and in what order: a dead end
hands you back the other way round, so whoever ducks into it to let the others by has to be out
again before the one whose cell is at the bottom can go in; and the gated siding hands you back
the same way round, so whoever got to the gate first must give up the head of the queue.

The interlock: every holder is on the wrong side of the door it holds (Fire and Water behind
theirs, Air in a siding that only the berth lets out of), so nobody can go anywhere until the
stone is home. Earth's ducking into the dead end is the counter-intuitive first move (Earth's job is
at the back, and it starts by going forwards); Air's walk back from the open gate is the second.

## Likely failures and how players recover

- **Everyone walks forward first.** Earth is then at the front with the loop behind it. Recover by
  sending Earth into the dead end (or, once Fire holds the first door, letting Air through it) and
  walking Earth back.
- **Somebody else goes into the dead end before Fire.** Fire cannot get past them to its cell; they
  come out (last in, first out) and Fire goes in.
- **Air goes into the gated siding before anybody needs it to, or stands in the hatch.** Harmless;
  drop back out.
- **Air goes through the gate first.** It takes the nearest door and blocks the corridor. Air steps
  back out before anyone else comes up, or the others cannot reach theirs.
- **Fire leaves the dead end as soon as the gate opens.** Fire is then in front of Water. Fire goes
  back to the dead end (or back past it) and lets Water by.
- **The stone is pushed past a holder who is still on the line.** The stone never comes back, so
  this one costs the level; the third hint says so. The geometry keeps it rare: nobody but Earth
  can get past the hatch of the gated siding before the stone does (the middle and last doors
  stand right against it), and the stone stops at any door whose holder is not in place.

## Shortcuts that were closed

- **Earth stands on the berth itself** once all three doors are held: the berth is over lava, so
  Earth dies. Scripted in `shortcuts`.
- **Air keeps its place at the head of the queue**: Water cannot pass Air to the deepest door.
  Scripted.
- **Fire goes home before Water**: Water cannot pass Fire. Scripted.
- **Earth shoves the stone backwards into the mud**, which would leave it unreachable: a latched
  door stands in front of the stone until Earth is standing on the plate behind it.
- **Anyone but Fire, Water or Air holding a door:** the cells are lava and water, and the turbine
  answers only Air.
- **Hopping over a partner, climbing on a head:** the tunnels are one tile high, so nobody can jump
  anywhere except under a hatch, where there is only the hatch to jump to.
- **Getting behind the stone without Earth:** the loop lets you down into mud.

## Kinship with the campaign

Nearest is **Elementarium** in feel (each element at a post that only it can hold), but nothing in
the campaign is built on the order of a queue. The repo's **Passing Place** shares the one-tile
tunnel and the stone; there a single raised spot is both the passing place and a switch, here the
puzzle is the difference between a siding that gives the party back reversed and one that gives it
back in order. The novelty tool flags the core tag as close to **Still Air**'s, on the words
"stone" and "through" only; Still Air is about a gale that only the stone falls through, nothing
to do with order on a line.

What I tried first: a ratchet belt that steps a stone one station per press of a timed button.
It turned out to be the repo's "dial stops where you let go", so I dropped it.
