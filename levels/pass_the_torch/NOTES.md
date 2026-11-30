# Pass the Torch

**Introduces:** a way down that is open only while one switch is on and another is off. Each well
under the hall is a one-way shaft with two one-tile hatches stacked in it: the upper hatch opens on
its key, the lower one is inverted and shuts on its lock. Every lever in the level is the key to one
hatch and the lock on another, so whoever has just been let down is the only one who can let the
next one down, and the help they give becomes, one step later, the lock on somebody else.

Fire + Water + Earth + Air. Motor challenge off: no timers, no jumps at all (every move is a walk or
a drop), every switch is a lever or a pad someone stands on for as long as they like.

## The map

- **The hall** (rows 6-8). Everyone starts at the right end. At the far left end is the only switch
  in the hall: **Fire's pad**, a plate over a lava tile in the dead end, so only Fire can hold it.
- **Four wells** in the hall floor, left to right: Air's (x 3), Earth's (x 12), Water's (x 21) and
  Fire's (x 33). Each well has two storeys, each reached by a pair of hatches in a one-tile shaft:
  - the **upper room** (rows 11-12): you land in your own liquid (others die there), and the
    room's lever stands one tile in; the next shaft down opens from its floor.
  - the **lower room** (rows 15-16): you land in your own liquid on your gem, the lever is at the
    far wall, your exit stands between them.
- Nobody can climb back up. Nothing has to be climbed.

The wiring (key opens the upper hatch, lock shuts the lower one):

| way down | key | lock |
|---|---|---|
| Air, into the upper room | Fire's pad | Water's upper lever |
| Earth, into the upper room | Air's upper lever | Fire's pad |
| Water, into the upper room | Earth's upper lever | Air's upper lever |
| Fire, into the upper room | Water's upper lever | Earth's upper lever |
| Earth, into the lower room | Fire's upper lever | Earth's lower lever |
| Fire, into the lower room | Earth's lower lever | Fire's upper lever |
| Air, into the lower room | Fire's or Water's lower lever | Earth's lower lever |
| Water, into the lower room | Air's lower lever | Fire's or Water's lower lever |

## The intended solution

First round, from the hall into the upper rooms (Air, Earth, Water, Fire):

1. Fire walks to the far left and stands on the pad. Air's well opens; Air drops in.
2. Fire steps **off** the pad (it is Earth's lock). Air throws its lever: Earth's well opens; Earth
   drops in.
3. Earth throws its lever (Water's key), and Air throws its own lever **back** (it is Water's lock).
   Water drops in.
4. Water throws its lever (Fire's key), and Earth throws its lever **back** (Fire's lock). Fire walks
   the whole hall to his well at the right end and drops in.

Second round, from the upper rooms down (Earth, Fire, Air, Water):

5. Fire throws his upper lever: Earth's lower hatch opens; Earth drops to the bottom. Fire throws it
   back at once, because it is the lock on his own way down.
6. Earth throws its lower lever: Fire drops to the bottom.
7. Fire throws his lower lever (Air's key) and Earth throws its lower lever back (Air's lock): Air
   drops.
8. Fire throws his lower lever back (it is Water's lock), Air throws its lower lever: Water drops.
   Everyone is in their exit, with their gem.

The scripted solve takes 30.4 s; par is 80 s.

## Why each player is needed

- **Fire** is the only one who can hold the pad, and the pad is the only start: every other key is a
  lever at the bottom of a well, and nobody is down there yet. In the second round Fire's two levers
  are Earth's key and Air's key.
- **Air** goes down first and its upper lever is the only key to Earth's well.
- **Earth**'s upper lever is the only key to Water's well, and its lower lever the only key to the
  bottom of Fire's.
- **Water**'s upper lever is the only key to Fire's well.
- Every room floor where you land is the owner's liquid, so nobody can go down somebody else's
  well to throw its lever for them. `check` confirms the level cannot be finished with any one of
  the four standing idle.

## The insight

Helping is not enough: help has to be taken back. Each lever opens one way and, one step later,
locks another, so the party passes the torch round in a ring, and each helper switches off the
moment the next person is through. The start of the relay is a lock too, so Fire has to step off
the pad he was so pleased to be holding. In the second round the same thing happens with levers that
are already underground, and Fire even locks his own way down when he opens Earth's.

## Likely failures and how players recover

- **Everybody keeps helping.** Air and Earth leave their levers on; Water's well never opens
  because Air's lever is its lock. Recovery: throw it back. Every lever can be thrown any number of
  times by its owner from where they stand.
- **Fire stays on the pad**, "holding it open". Earth's well stays shut. Recovery: step off.
- **Fire walks to his well early.** Nothing opens for him until Water is down; he just waits.
- **Fire forgets his upper lever.** It is the lock on his own way down; he throws it back.
- **Walking into somebody else's open well** kills you in their liquid and restarts the level. The
  only well that is open while others walk past is the one being entered, and the order of the wells
  in the hall (first in at the left by the pad, last in at the far right) means nobody ever has to
  walk over an open shaft.
- There is no unwinnable state: an abstract model of the whole level (pad, four levers per storey,
  every move anyone can make) reaches 302 states, and the finish is reachable from every one of
  them. The levers are toggles and the pad is held, so every mistake is undone by the person who
  made it.

## Shortcuts that were closed

- **Nobody takes a lever back** (script `nobody takes a lever back`): Water's lock stays shut and
  Water never drops.
- **Fire keeps holding the pad** (script `Fire never leaves the pad`): Earth's lock stays shut.
- **Earth goes down Air's well to throw Air's lever** (script `Earth drops into Air's open well`):
  the room floor is Air's mist, and Earth dies in it. The same holds for every room.
- **Jumping or climbing past a hatch**: the shafts are one tile wide and the hatches fill them; the
  hall is three tiles high and has no ledges, so there is nothing to stand on but the floor.
- **Holding a hatch open with your body**: a closing hatch would only rest on a player standing in
  the shaft, and the only person who can stand in a shaft is the one it is for, on their way down.

## Kinship with the campaign

Nearest is **Hot & Cold** (each element wades through its own liquid to a lever that opens
someone else's door): the same "your lever is my door", but there every lever only opens, every
door stays open, and the order is free. Here every lever is also a lock, the ways are one-way and
go round twice, and the order is forced by the wiring. **Quorum** and this repo's **Homecoming**
also wire players' places to each other's doors; Homecoming's switches are the homes themselves and
players must come back out, while here nobody ever comes back up and every key and every lock is a
lever in somebody else's hand. **Linked Rings** (two players) builds a Gray-code lock out of levers
and key/lock gates; this level uses the key-over-lock pair the other way round, as a relay between
four people in one-way wells rather than a counter one player climbs.
