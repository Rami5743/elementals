# Shift Change: design notes

**Introduces:** a post you can only leave by climbing out over whoever takes it. Both gates are
kept by plates at the bottom of pits three tiles deep, deeper than anyone but Air can jump, so a
keeper gets out only by standing on the head of a partner (or a crate) who drops in beside them,
and that relief inherits the post and the prison.

## The intended solution

1. **Earth walks off into the first pit** (cols 3-4). Its plate opens the first gate. Earth is now
   stuck: he jumps 2.4 tiles and the pit is 3 deep.
2. **Air goes through the first gate** (hop the sludge under it), jumps into the turbine in the roof
   niche at col 16, which latches the flue at col 1 on for good, and **comes back through the gate
   and drops into the pit beside Earth**.
3. **Earth climbs onto Air's head and jumps out.** Air is now the keeper.
4. Fire, Water and Earth go through the first gate. **Fire** climbs onto the penned crate and the
   shut pen door and **melts the ice** (col 21) that walls off Water's pit, then steps back behind
   the crate.
5. **Water jumps into the far side of her pit** (col 23, water floor; the near tile, col 22, has a
   sludge floor). Her plate is the first key of the last gate, and it also **opens the pen**.
6. **Fire pushes the crate east**: it drops into the sludge-floored half of the pit and floats there,
   right beside Water and on her plate. **Water climbs onto the crate and out.** The crate now
   holds her plate for good.
7. **Earth jumps the pit**, hops into the stone pen and **pushes the stone one tile onto the
   weighbridge** (col 30), the second key. The last gate opens.
8. When everyone else is past the first gate, **Air jumps out of the first pit by herself**
   (the first gate shuts behind her, nobody needs it), rides the flue up to the loft, walks east
   and drops down the shaft into room B, and follows everyone home through the last gate.

Gems: Fire's hangs over the pen door (a hop while he is up there melting), Water's hangs in her
own well (a jump while she waits), Earth's over the stone pen (a jump before he pushes), Air's in
the loft (a hop on her way round).

## Why each player is needed

- **Air** is the only one who can ever leave the first pit without a relief, and the only one the
  flue lifts, so she alone can be its last keeper and still get round the gate. She also spins the
  turbine, which only she can.
- **Water** is the only one who can stand in her pit (water under one half, sludge under the other),
  so she is the only possible keeper of the last gate's first key, and nobody but the crate can
  ever relieve her. Her own plate is what releases the crate.
- **Fire** is the only one who can melt the ice between the crate and Water's pit.
- **Earth** is the only one who can push the stone onto the weighbridge, and the only body heavy
  enough to stand on it; he is also the natural first keeper (anyone but Air could be).

## The insight

Nobody can leave a post; posts are handed over. So the question for every pit is "who is in it at
the end?", and the answers are forced: Water's pit can only end with the crate (no body can stand
in her water), and the first pit can only end with Air (everyone else needs a relief; Air jumps out
alone, and has the flue round the gate). The twist is the order: the flue is switched on from the
far side of the gate it bypasses, so Air cannot be the first keeper. Somebody else has to go down
first, Air goes through, spins the turbine and comes back to take over. The agile scout is the one
left behind, and she has to go ahead first in order to be.

## Likely failures and how players recover

- **Air keeps the first pit straight away** ("she's the one who can climb out"). Everyone passes, she
  jumps out, and she is on the wrong side with the flue off. Recovery: she drops back in (the gate
  opens), a partner comes back and drops in beside her, Air goes through to the turbine, comes back
  and relieves them. Costs a trip.
- **Earth (or whoever) keeps the first pit and the others leave him.** He waits; Air relieves him
  whenever she comes. Nothing is lost.
- **Fire pushes the crate before Water is down.** The pen door is shut until her plate is pressed,
  so the crate stays put. She jumps in, the pen opens, he pushes.
- **Water drops into the sludge half of her pit.** She dies, as anyone does in sludge; the near half
  is visibly sludge and the far half visibly water, and any ordinary jump from the near rim carries
  her against the far wall and into the water.
- **Earth stands on the weighbridge himself.** The gate opens, but it shuts when he steps off and the
  sludge under it means nobody can hold it for him. He goes back and pushes the stone on.
- **Somebody misses the pit jump** (two tiles, run-up of two tiles). Falling into the water half
  kills anyone but Water; it is the widest jump in the level and within everyone's range.

No mistake strands the level. The crate lives between the step at col 17 and Water's pit and can
only ever end up in the sludge half of that pit (the pen door, then the ice, then the pit, in that
order). The stone lives between the steps at cols 27 and 31 and can only ever end on the
weighbridge or next to it. A keeper left in the first pit can always be relieved by Air, who can
always come back through the gate while somebody is in the pit. The crate cannot land on Water's
head (the original draft let it, and she could never climb out): it always drops into the
sludge-floored half, where she can never stand.

## Shortcuts that were closed

- **A gate held open on a head** (checklist 12). Both gates are three tiles tall over one tile of
  sludge, so whoever stands at the edge under a closing gate holds it but blocks the doorway, and
  nobody can follow. Shortcut scripts: *Air keeps the first pit and Fire holds the first gate on his
  head* (skipping the turbine and the swap) fails with "air could not get past the gate Fire holds";
  *Earth stands on the weighbridge and Air holds the last gate on her head* (skipping the stone)
  fails with "earth could not get past the gate Air holds".
- **The `?` note on the pen door** (col 20): a body can hold it up once it has opened. That skips
  nothing: it opens only while Water's plate is pressed, which means Water is already down in her
  pit, and the crate it lets out can go nowhere but into that pit.
- **The crate onto Water's plate without her**: shut in its pen until she is down. Shortcut script
  *the crate goes onto Water's plate without her* fails with the crate still in the pen.
- **Riders** (checklist 13): a partner standing on a keeper's head in a pit only pins the keeper.
  Nobody can stand in Water's pit to be her ladder, and nobody can stand on the floating crate
  before it is in the pit. Air carrying a rider up the flue skips nothing: the first pit still
  needs its last keeper, and only Air can be it.
- **Plates on one-way ledges** (checklist 14): there are no one-way ledges. Plates lie on pit floors
  and on the hall floor.
- **Climbing to the loft or the turbine some other way**: the loft is eleven rows above the hall
  floor and the drop shaft nine; a four-high tower reaches row 10. The turbine is only Air's anyway.

## Kinship with the campaign

The nearest campaign levels are the stand-in levels (Portcullis: "somebody has to keep the gate
from shutting") and the stranded-operator ones. There, a holder stays until a substitute object
arrives; here nobody can leave at all except over a relief who takes their place, so posts change
hands rather than empty, and the puzzle is deciding who ends up in each pit. Air's role, the one
keeper who can walk away and therefore the only one who may be left behind, has no campaign
counterpart I know of.
