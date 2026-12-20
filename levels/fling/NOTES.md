# Fling

**Introduces:** a ferry with one seat, and the seat is taken by the key. The ferry over the sludge
is one tile wide and starts with a stone in it. The stone looks like the thing in everybody's way,
but it is the far bank's key: once it lies in its berth over there it keeps the ferry running, and
until then the ferry runs only while Fire stands in his lava notch. So the first passenger has to
be the only one who can unload the stone, riding on top of it, and Fire is the last to ride.

Fire, Water and Earth, motor challenge on. Idea key coined here: `the-key-rides-in-the-only-seat`
(novelty: PASS, invented).

## The map

- **West bank** (start). At its far west end, behind a one-tile step, **Fire's notch**: one tile of
  lava under a plate. Only Fire can stand there. While he does, the ferry runs.
- **The ferry**, one tile wide. Its near stop is at the west bank, its deck three tiles over the
  bank: a plain head-stand gets you aboard the bare deck. It starts parked there with **the stone**
  in its only seat, so to get aboard at the start you must land *on the stone*, four tiles up: a
  throw (jump off a partner a moment after they jump), or a tower of all three. From the stop it
  climbs a shaft walled on its west side, crosses the sludge seven tiles over everyone's heads, and
  comes down at the far stop. It waits 2 s at each stop.
- **The sludge chasm**, nine tiles wide. Nobody crosses it on foot.
- **Water's crawl**: a one-tile-high tunnel under the sludge, floored with water, with a grating
  (one-way tile) at each end. Only Water can walk it, both ways, and nobody fits on her head in it.
  A dead-end pocket at its west end holds Water's gem.
- **The far stop**: beside it, a two-tile **ledge** level with the deck; under it, the **berth**,
  three tiles of water under a heavy plate. Nothing but a floating stone can press that plate
  (Earth would drown, Water is too light, Fire would drown). While it is pressed the ferry runs.
- **East hall** and the three doors, at the same height as the west bank.

## The intended solution

The recorded solution takes 24.9 s; par is 50 s.

1. **Water** stands at the throw spot, two tiles east of the ferry. **Earth** climbs on her head and
   **Water throws him onto the stone**: she jumps, he jumps off her a moment later and steers onto
   it. (Earth's feet need to reach four tiles; off a standing head he gets 3.3.)
2. **Fire** walks west, hops the step and **stands in his notch**. The ferry leaves, with Earth
   riding on the stone.
3. At the far stop **Earth steps off onto the ledge** and, before the ferry leaves again (2 s),
   **shoves the stone off the deck**. It drops into the berth and floats on the plate.
4. The ferry now runs on the berth. **Fire leaves his notch**, climbs onto Water's head, and when
   the ferry stands at the near stop he **hops aboard the bare deck**.
5. Fire rides over and jumps down into the east hall. **Water** drops through the grating, takes
   her gem in the pocket, crawls under the sludge and comes up at the far grating. Everyone home.

Gems: Water's is in the pocket at the west end of her crawl, Earth's and Fire's hang above the
ledge, taken by a jump off it instead of stepping down (Fire's one tile higher than Earth's).

## Why each player is needed

- **Earth** is the only one who can move the stone, so he has to ride with it, and he is the only
  one who must be thrown (or towered) aboard: the stone fills the seat, so he rides *on* it.
- **Fire** is the only one who can stand in the lava notch, the only thing that runs the ferry
  while the stone is still aboard. He is stuck there until the stone is berthed.
- **Water** is the only one who gets herself over without the ferry, so she is the one who stays
  behind to be the base: for Earth's throw and Fire's head-stand. Without her nobody boards; without
  her crawl the last one would be stranded on the west bank.

## The insight

The stone is not in the way of the seat: it is the reason anyone else can ride. Unloaded at the far
side, it replaces Fire at the controls. So the order is forced, and it is the opposite of what the
first look suggests: the heaviest, lowest-jumping player goes first, riding on the obstacle, and
Fire, who starts the machine, is the last to use it.

## The motor beats

At most two moments of precision, each one retried in place:

- **Earth's boarding throw.** The stone's top is four tiles above the bank. Measured in this level,
  with Water as the base: Earth lands on the stone if he jumps anywhere from 3 to 28 ticks after she
  leaves the ground (0.4 s of slack). The ferry is parked and unpowered while this happens, and a
  missed throw lands on the bank. A tower of all three (Fire on Water, Earth on Fire) also gets him
  aboard with no timing at all; that is allowed and slower.
- **The two 2-second stops.** Earth must step onto the ledge and shove the stone off during the
  ferry's 120-tick stop at the far side, and Fire must hop off Water's head onto the one-tile deck
  during the 120-tick stop at the near side. Miss either, and the ferry comes round again in about
  14 s with the stone still aboard (or the deck still free).

## Likely failures and how players recover

`node levels/fling/recovery.mjs` plays each of these and wins every time with nobody dead.

- **A mistimed throw.** Earth comes down on the bank or on Water's head; he climbs back on and they
  throw again. The ferry stays parked until Fire steps into his notch.
- **Fire leaves the notch too soon** (before the stone is berthed): the ferry stops dead over the
  sludge with Earth on the stone. Fire steps back in and it carries on.
- **Earth gets off at the far side without unloading the stone.** The stone rides back west and
  keeps shuttling while Fire holds the notch. The east hall is as high as the west bank, so Water
  crawls over, throws Earth up onto the ledge, he shoves the stone off when it next comes in, and
  Water crawls back to give Fire his head-stand.
- **Water crawls over first.** Nobody is left to throw anybody; she crawls back.
- **The stone is shoved off with a running start.** It flies on as it falls, up to two tiles short
  of the stop. The berth is three tiles of water under a three-tile plate, so it lands in the water
  and presses the plate however hard it was shoved, and never reaches Water's grating.

No state is unwinnable: the stone can leave the ferry only at its berth (see below), the ferry
always runs again once the notch or the berth is pressed, and the crawl goes both ways.

## Shortcuts that were closed

Each of these is a script in `shortcuts` in `solution.mjs`, and `check` reports that it fails, for
the reason given.

- **Earth climbs onto the stone from a standing head.** A standing head lifts Earth to 3.3 tiles;
  the stone's top is at 4. Fails: *earth missed the stone*.
- **Water carries Fire over through her crawl.** The crawl is one tile high, so nobody rides her
  head in it, and its floor is water. Fails: *fire died* on the water.
- **Earth holds the berth plate himself**, so the stone never needs to cross. The plate is over
  water. Fails: *earth died*.
- **Fire leaves his notch as soon as Earth is aboard**, to ride straight after him. The ferry stops
  mid-chasm. Fails: *earth timed out waiting for the east stop*.

Closed by the geometry, checked by hand and by probe:

- **Knocking the stone off on the near side.** From a partner's head Earth can jump into the side
  of the stone (measured: without protection it is knocked onto the west bank and lost). So the
  ferry's near stop sits in a shaft with a rock fin down its west side: from the throw spot the
  stone can only be pushed west, into the fin. The ferry then climbs to cross seven tiles over the
  bank, out of anybody's reach, and the deck is one tile wide, so nobody can stand beside the stone
  on the way. The only place it can be pushed off is from the ledge at the far stop, into the berth.
- **Two riders.** The deck is one tile wide and the stone fills it, so nobody rides beside it. The
  only second rider possible is Water on Earth's head, which gains nothing (she has her crawl);
  Fire cannot ride with Earth, because he is the one running the ferry.
- **The berth plate is heavy and over water**, and the notch plate is behind a one-tile step a
  stone cannot climb, so no stand-in works for either key.
- **No gates**, so nothing can be held open on a head; `check` reports no ? notes.
- **Edges.** Both gratings have a rock tile between them and the sludge, so dropping through one
  never clips the sludge, and the throw spot is four tiles from the chasm.

## Length

The solution runs 24.9 s, under the 30 s mark. The further phases tried, and why none was real
puzzle:

- **A second crossing back west with the roles swapped** (a lava crawl for Fire, a water notch for
  Water): it needs two more throws, past the two precision moments a motor level is allowed, and it
  is the same deduction again.
- **The doors on a shelf over the east hall**, at deck height: the last one up always needs a lift
  worked from above, which is the campaign's Lend a Hand ending, not a new step.
- **A door on Water's crawl** keyed by Fire's notch or by the berth: keyed to the notch it makes the
  level unsolvable (Water, the only one with a way of her own, has to be the last one west, and
  would have to cross while Fire is still pinned), and keyed to the berth it changes nothing.
- **A slower ferry** would only add waiting.

## Kinship with the campaign

The nearest campaign levels are **Ferryman** (a one-seat gondola that crosses while enough switches
are on; some of you start on the wrong side, and so does the crate), **Ferry** (a boulder takes one
of you through the tunnel) and **Lend a Hand** (a human ladder up the cliff, then an elevator for
whoever stayed below). What differs: here the one seat is *occupied by the key* from the start;
the passenger rides on top of the cargo because the cargo fills the seat; the cargo, once set down
at the far side, takes over from the player holding the near-side switch, which is the only thing
that lets that player ride; and getting aboard is a throw because of the cargo, not because of the
ferry. Nobody is fetched by a machine: the last one west has a way of her own.

## Review checklist (answered)

1. Campaign idea? No campaign level has its one seat occupied by the key, a passenger who rides on
   the cargo, or cargo that takes over a player's switch at the far end (see Kinship).
2. One barrier per element? No element barriers at all: the lava notch, the crawl and the stone are
   jobs, not walls in a corridor.
3. Order forced? Yes. Only Fire can run the ferry while the stone is aboard, only Earth can unload
   it, nobody stands in for the berth plate or the notch, and the ferry seats one (shortcuts 1-4).
4. Invisible rule? The sign says the ferry runs while either plate is held; the berth plate is
   visibly pressed when the stone lands in it, and the ferry visibly keeps going without Fire.
5. A quirk as the whole level? No: the throw is a known skill, and a tower works too. The level is
   the order.
6. Interchangeable roles? No: lava (Fire), the stone (Earth) and the water crawl (Water) are each
   one element's.
7. Bookkeeping? Two plates and one machine.
8. Padding? The time is the crossings, which are the mechanism. 24.9 s (see Length).
9. Demanding ending without retry? The last beat (Fire's hop aboard) recurs every 14 s.
10. Gems: one each, each a small extra move (a pocket, two jumps off the ledge).
11. Name: not a campaign name (`tools/audit.mjs --fast`: ok).
12. Gates held on a head: there are no gates.
13. A rider on a carrier: nobody fits on Water's head in her crawl (shortcut 2); a rider on Earth
    on the stone gains nothing.
14. Plates on one-way tiles: none; both plates are over liquid in notches.
15. Too long or abstract? No.
16. Something to get wrong first: throwing Fire first, Water crawling first, Fire leaving his notch
    as soon as the stone is on its way, Earth getting off without unloading.
