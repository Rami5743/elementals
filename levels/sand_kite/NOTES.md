# Sand Kite: design notes

**Introduces:** a landing held up by a hovering kite. Air holding Jump with no direction stops
dead and sinks at one steady 1.6 px a tick, whoever is on her head, so a column of plates hung down
her drop is a sand-glass. The deck beside it stands exactly while she sinks through the net, and her
passengers have to step off her head and get off the deck before she sinks out of it. (New idea
key: `hover-is-the-sand-glass`.)

Fire + Water + Earth + Air. Motor challenge on: two precision moments, both the same skill (step
off the kite in time and clear the deck), both retried in place.

## The map

- **The near hall** (rows 15 to 19), the start. Two lifts three tiles wide rise from it to the
  **launch ledge** at the top left, each resting one tile above the floor (nobody fits under one,
  so nothing can jam a lift). Their tops are gratings, so the ledge stays walkable when a lift is
  down.
  - **Lift A** (left) runs while something heavy is on **the scale**, a heavy plate at the east
    end of the hall. Only Earth is heavy.
  - **Lift B** (right) runs while **both pool seats** in the far hall are taken (`required: 2`).
- **The net**: a column two tiles wide (x=14..15) of light plates, rows 4 to 16, east of the launch
  ledge, plus a second block of plates under the deck (rows 11 to 16). All wired to the deck.
  The net starts a tile below the launch ledge's floor, so nobody standing at the edge touches it.
- **The deck** (x=17..22, row 10), a wide door wired inverted to the net: it stands while anything
  is in the net and is eaten back from its east end at 4 px a tick otherwise. A plate-free column
  (x=16) separates it from the net, so nobody standing on the deck reaches a plate.
- **The tunnel** (row 9, one tile high): the deck's last two tiles run under its roof, so the
  tunnel's only floor at its mouth is the deck. Then solid floor, then a drop shaft down into the
  far hall.
- **The pit** under the net and deck, ten tiles deep, floored by a **belt** (4 px a tick, faster
  than anyone walks) that carries everyone who falls back through a one-tile passage into the near
  hall.
- **The far hall**, with Water's seat (a plate over a pool of water in a dead-end alcove under a
  one-tile roof) at its west end and Fire's (over lava) at its east end. Fire, Water and Earth's
  doors are in the middle. Air's door is in the near hall: the kite never crosses.

## The intended solution

1. Air hops onto lift A. Water jumps onto her head; Fire boards the lift beside them and jumps onto
   Water's head. Earth stands on the scale and the stack rides up.
2. **Flight 1.** Air walks off the launch ledge into the net column and holds Jump: she hovers and
   sinks. The deck closes out from its hinge. Fire, then Water, walk off her head onto the deck
   and run east into the tunnel and down the shaft. (Measured: a rider standing on Air has
   **106 to 110 ticks**, about 1.8 s from the moment the kite is clear of the ledge, to step off
   and still make it; the deck stands **258 ticks**, 4.3 s.)
3. Air sinks out of the net, the deck goes, and she drops onto the belt, which takes her home.
   Earth stepped off the scale when she launched, so lift A is already back down.
4. Fire and Water go to their seats, but sit only once Air and Earth are aboard lift B: it has to be
   down to be boarded.
5. Air hops onto lift B, Earth hops onto her head, and both seats are taken: lift B rises.
6. **Flight 2.** The same hover; Earth walks off onto the deck and lumbers into the tunnel (Earth
   is the slowest runner, which is why his window is the 106-tick one).
7. Fire and Water get up and go to their doors; Earth to his; Air rides the belt home to hers.

Gems: Water's is over her head at the start, Earth's over lift B (a hop from its platform), Fire's
over the far hall, and Air's at the east end of the pit: once Earth is clear, she glides out of the
net to it instead of sinking straight down.

## Why each player is needed

- **Air** is the only one who glides, so she is the only possible kite, and only her hover keeps
  the deck up. She is also the only thing that can carry anybody to the net.
- **Earth** is the only body heavy enough for the scale, so lift A moves only while he stands on
  it, and he can never be on it and on the lift.
- **Fire** and **Water** are the only ones who can sit in their own pools, and lift B wants both
  seats at once. They are the one interchangeable pair: each rides and each sits, and only their
  pools tell them apart.

## The insight

The kite is a clock, not a bridge: the deck is only there while she is floating down, so the
riders have to get off her early and get clear, and she can never use the landing she holds. And
the heaviest player, the obvious anchor and the obvious first passenger, has to cross last,
because the only lift that can carry him is the one his partners send from across the wall.

## Likely failures and how players recover

- **A rider steps off too late** (their feet already below the deck) or dawdles on the deck: they
  drop into the pit and the belt carries them back to the near hall. Re-stack and fly again
  (`recovery.mjs` case 1).
- **Air steers instead of hovering**, or walks off the ledge without holding Jump: she drops or
  drifts out of the net, the deck never stands or goes at once, and everybody lands on the belt.
- **Only one rider gets across** on the first flight: Earth stands on the scale again and a third
  flight takes the other over alone; lift B does not care how they crossed (case 3).
- **Earth misses the second flight**: Fire and Water get up so lift B comes back down, the pair
  board again and the seats are taken again (case 2).
- **Earth tries to go first**: nobody else is heavy enough for the scale, and lift B wants two
  seats across the wall. The lift simply does not move.
- **The seats are taken too early**: lift B goes up empty. Getting up sends it back down.

Nothing can be lost. The lifts come back, the deck re-forms on every flight, the belt brings every
faller home, and nobody can end up in the far hall who is still needed in the near one (Air can
never get there). The only way to die is to walk into somebody else's pool, and both pools are
dead-end alcoves that nobody's route goes past.

## Shortcuts that were closed

Each of these is a script in `solution.mjs`'s `shortcuts`, and `check` shows it failing for the
stated reason.

- **Earth crosses first** with Fire and Water on the scale: they are not heavy, lift A never moves.
- **No hovering**: Air glides straight on from the ledge with her riders. The tunnel mouth is a
  tile high, so the riders are scraped off against its roof, and Air, who does fit, finds no floor
  in it (the deck is not there unless she is in the net) and drops through. This is why the deck's
  end runs under the roof: nobody can glide, jump or dive into the tunnel without the deck.
- **Everyone onto the deck, then wait there**: the moment Air leaves the net for the deck, it is
  eaten away from its far end, faster than anyone runs. The net is not hung over the deck, so
  standing on it holds nothing.
- **Air holds the net from the launch ledge**, leaning out over the column: the column's plates
  start a tile below the ledge floor.
- **A tower out of the pit** up to the tunnel lip: nobody can stand still on the belt, so there is
  no bottom for a tower. The pit is also ten tiles deep, and the plates under the deck would raise
  the deck over anyone climbing towards it.
- Not scripted: **Earth reaching the launch ledge without a lift**. The shafts are sixteen tiles
  tall, past any boost (three players reach about eleven). **Riding beside the stack**: the lifts
  are three tiles wide so that a stack fits without catching the shaft wall, which is safe because
  whoever operates lift A is the only person left behind, and lift B carries the only two left
  in the near hall.
- `check` reports no `?` notes: the only door is the deck, which nobody walks under.

## Length

The recorded solution runs 31.5 s; with a tighter script it ran 28.9 s. A further phase was tried
on paper: Air's door on the launch ledge, so the seats would have to send lift B up a third time
for her after Earth crossed. It is the same ride again with nothing new to decide (the seat-holders
already know to wait), so it would be padding, and it was left out.

## Kinship with the campaign

The nearest campaign levels are **Lend a Hand** (an elevator for whoever stayed below) and
**Paternoster** (two lifts, each worked from the wrong side). Sand Kite's second phase is that
idea: the lift operator is stranded by his own lift and has to be sent for. What no campaign level
has is the first phase: a landing that exists only while someone floats down beside it, ridden by
the people it is for.

In this repo, **Heavy Shadow** also hangs plates in Air's flight. There the plates are heavy and
along her glide line, the bridge follows her across, and the party runs underneath her in her wake.
Here they are light and in a column, Air does not travel at all (she hovers, which is what makes
her a clock), and the people the landing is for are her own passengers stepping off her head.

`novelty.mjs`: PASS (invented). It flags the core tag as close to Kite Bridge's ("the kite can never
cross the bridge she holds"), Carried Across's and Seat Warmer's, on the words kite, holds, heavy,
crosses and last. Kite Bridge's kite holds a gate from the top of a breeze and its puzzle is a keel
plate in a sludge hole; Carried Across and Seat Warmer share only "crosses last". None of them has a
timed landing held by a sinking flier.
