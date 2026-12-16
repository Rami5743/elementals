# Slingshot

**Introduces:** the double throw needs Air under it. Three players stacked, each jumping off the one
below partway up its jump, throw the top one far higher than any ladder: 9.6 tiles without Air in
the stack, 10.6 or more with her anywhere in it. The gallery is exactly ten tiles up.

Two floors: the **hall** (start) and the **gallery** ten tiles above it, where the exits are. There
is no ladder, lift or rope between them, only two shafts:

- **The throw shaft** (x16-17), closed at the hall's roof by a two-tile **hatch** and capped at the
  gallery floor by one-way ledges. The hatch is open while either of two plates is held: the
  **hall key** (x8, in the hall) or the **gallery key** (x22, on the gallery). The hall ends in a
  wall at x18, so whoever walks right as far as they can stands flush under the gallery's lip.
- **The gale** (x2, strength 2.7), a one-tile shaft from the hall's left end up through a hole in the
  gallery floor. It lifts Fire, Water and Air, never Earth. It blows while Air touches the
  **turbine** on the gallery (x20) and for two seconds after. The only way into its foot is a crawl
  one tile high, so nobody rides into it on a head.

## The intended solution

1. Fire stands on the hall key: the hatch opens.
2. Water walks right to the wall, under the hatch. Air climbs onto Water, Earth onto Air.
3. **The first throw.** Water jumps; Air jumps off her about a quarter of a second later; Earth jumps
   off Air about a third of a second after that. Earth rises through the ledges and lands on the
   gallery (his feet peak about 10.6 tiles up).
4. Earth walks to the gallery key and stands on it: now the hatch is held from above.
5. Air steps off Water. Fire leaves the hall key (the hatch stays open: Earth has it), climbs onto
   Water at the wall, and Air climbs onto Fire.
6. **The second throw.** Water, Fire and Air throw Air onto the gallery (10.9 tiles, an easier throw).
7. Air goes to the turbine and stays there: the gale blows.
8. Fire crawls into the gale's foot and rides it to the top, steps off onto the gallery; then Water.
9. Everyone walks to their doors (Earth leaves his key; nobody needs the hatch any more).

The recorded solution takes 24.6 s; par is 50 s (twice that, rounded up to 300 ticks).

**Length.** The level is under 30 s. The further phase I designed and tried was a third throw: put
Earth's and Air's doors on a loft five tiles above the gallery, reached only by a pair throw from the
gallery. It was not real puzzle: every pair throws five tiles (6.0 to 7.3), so it decided nothing,
it repeated the action the level had already asked for twice, and it would have been a third
precision moment where the motor rule allows two. A second one, a hatch over the gale's mouth held
by the gallery key so that Earth had to keep standing while the gale ran, added only waiting. Both
were left out rather than padding the level.

## Why each player is needed

- **Earth** cannot be lifted by anything here: the gale (2.7) never lifts him (fan factor 0.15), and
  the crawl into it scrapes him off any head. The only way up is to be thrown, and only a stack with
  Air in it throws him ten tiles. So he goes first, while Air is still at the bottom. Up there he
  holds the hatch for the second throw, because the second throw needs every body left below.
- **Air** is needed twice. In the first stack, without her nobody reaches ten tiles (the other three
  top out at 9.6, measured over every order and every timing). And she is the only one who can turn
  the turbine that runs the gale, which is up on the gallery: so she has to be thrown second, by the
  two who will then ride her wind.
- **Fire** and **Water** are the bodies the throws are made of: the first throw needs three in the
  stack and a fourth on the hall key, the second needs three in the stack. Both ride the gale home
  (it lifts them, as it does Air). They are the one interchangeable pair in the level: Fire could be
  the bottom of both stacks and Water the key holder; the solution picks Water at the bottom because
  she is already at the wall.

## The insight

The flier cannot go first. Air looks like the one to send up (she flies, she runs the wind), but
the moment she is gone nobody below can throw Earth high enough, and no wind lifts him. So the
heaviest goes up first, with the flier under him, and the flier goes second, thrown by the two she
will then blow up after her. In one sentence: **only a stack with Air in it reaches the gallery, so
Air stays down until Earth, whom no wind lifts, is up.**

The first wrong plan, **Air first**, fails for a reason players see immediately: their next stack
(Fire, Water, Earth) throws Earth to just under the lip, every time. The second, **Earth, then Fire or
Water**, leaves Air below with one partner, and a pair throws only 7.3 tiles: she cannot follow, and
nobody up there can start the gale.

The double throw itself is taught by the sign in the hall ("Jump off a partner just after they
jump.") and by the first hint; it is the same move one level up the stack.

## Against the bar

- **Steps that depend on each other** (nine, above), in three states of the map: everyone below;
  Earth up and holding the hatch from above; Air up and the gale blowing.
- **Two mechanisms whose interaction is the puzzle:** the double throw, which can lift anyone but
  only with Air under them, and the gale, which lifts everyone but Earth and can be started only from
  the top. The throw decides who has to go up by hand; the gale decides who has to be up to start it.
- **The interlock:** every throw strands the two who threw it below, and spends them: after the first
  throw only three are left, exactly one stack. Throwing the wrong one strands Air (or Earth) below
  for good, until somebody comes back down.
- **The counter-intuitive step:** the flier stays down. Air goes up second, not first.
- **One resource, several claims:** Air is wanted in the first stack (to give Earth the height), on
  the gallery (to start the gale) and, if she were free, as the easiest one to throw.
- **Two wrong plans:** Air first; and Earth first but Fire or Water second. Both are recoverable at a
  cost of one or two more throws.
- **Order not readable off the map:** nothing on the map says who goes first; it comes from trying a
  throw without Air and watching it fall half a tile short.
- **One sentence:** only a stack with Air in it reaches the gallery, so Air stays down until Earth,
  whom no wind lifts, is up.

## Motor: the two throws

The only demands on timing are the two throws, the level's two precision moments. Measured in this
geometry with the stack against the wall (scratchpad probe, every pair of delays from 0 to 40 ticks):

- **Earth's throw** (Water < Air < Earth): 275 of 2091 timing pairs land him on the gallery. Air's
  jump has to come 8 to 24 ticks after Water's (a 17-tick spread); Earth's jump has a spread of up
  to 21 ticks after Air's. Standing a few pixels off the wall does not change it.
- **Air's throw** (Water < Fire < Air): 374 pairs; both jumps have a spread of 22 ticks.
- **Without Air** (Water < Fire < Earth): 0 pairs; Earth's best is 9.59 tiles.

There are no timed gates. The hatch stays open as long as its key is held; the gale blows as long as
Air touches the turbine and for 120 ticks (2 s) after.

**Every throw is retried in place.** A missed throw drops the stack back onto the hall floor, which
has no hole and no liquid in it; the hatch is still held, so the three climb back up and throw again.

## Likely failures and how players recover

`recovery.mjs` plays three of these to a win (`node levels/slingshot/recovery.mjs`). Nobody can die:
there is no liquid, and both holes (the dead gale's, and the throw shaft through its ledges) lead
back down to the hall.

1. **Air first.** Earth holds the hall key and Water and Fire throw Air, which works. Then the three
   below cannot throw Earth. Air drops back down through the ledges at the top of the throw shaft
   (Earth still holds the hatch) onto Water's head, Fire takes the key over, and the first throw is
   done the right way. (Proven.)
2. **Fire (or Water) thrown second.** Fire is up with nothing to do, and Air is below with only Water.
   Fire drops back down the throw shaft onto Water (Earth holds the hatch from above), and the second
   throw is done as Water < Fire < Air. (Proven.)
3. **A mistimed throw.** Air jumps far too late and Earth falls back. Everyone steps off the heap and
   the stack is built again. (Proven.)
4. **Air walks away from the turbine** while Fire or Water is in the gale: the gale blows two more
   seconds, then whoever is still in the shaft falls back to its foot and crawls out into the hall;
   Air goes back to the turbine.
5. **Earth walks into the gale's hole** on the gallery: he falls to its foot and crawls back into the
   hall. With Air still below, the first throw is done again; if Air is already up, she comes back
   down (gale hole or throw shaft) and both throws are repeated. It costs time, never the level.
6. **The key holder steps off during a throw**: the hatch shuts on the stack's way up and the throw
   simply fails; step back on and throw again.

## Shortcuts that were closed

Scripted in `solution.mjs` (`shortcuts`); `check` runs each and they all fail for the reason given:

- **A stack without Air throws Earth** (Air holds the hall key; Water < Fire < Earth at the measured
  best timing, 16 and 32 ticks): Earth peaks at 9.59 tiles and falls back. The wall is ten tiles, and
  every trio without Air tops out at 9.63, while every trio with her reaches 10.59 or more.
- **Air first, then Earth walks into the gale** after Fire and Water have ridden it: the gale does not
  lift Earth.
- **Earth rides up the gale on Water's head**: the crawl into the gale's foot is one tile high and
  scrapes him off.

Checked by reasoning:

- **A ladder instead of a throw:** the tallest standing tower (three bodies and Air jumping off the
  top) reaches 6.6 tiles; a pair throw 6.3 (7.3 with Air); a throw from a standing partner's head
  about 7.2. None comes near ten.
- **A stack of four** (a triple throw) would go higher still, but the hatch needs somebody on a key,
  so at most three can stand in the shaft; and once Earth is up there are only three below anyway.
- **Climbing Earth onto a taller stack:** Earth's jump (2.38 tiles) reaches the top of a two-high
  stack but not a three-high one, so he can only ever be the third.
- **Holding the hatch with a head:** the hatch is a floor-wise door in the hall roof; `check` lists no
  gate that a body can hold.
- **The gale before Air is up:** the turbine is on the gallery, which nobody reaches but by a throw.
- **No soft-lock:** anyone on the gallery can come back down (through the throw shaft's ledges with
  Down, or into the dead gale's hole), so every arrangement of who is up and who is down can be
  undone.

## Kinship with the campaign

The nearest campaign level is **Lend a Hand** (`t03_lend_a_hand`): a human ladder up a cliff, then
an elevator for whoever stayed below. Here a standing ladder is useless (6.6 tiles against ten): the
stack has to *jump*, each body off the one below at the right moment, and the puzzle is who stands in
the stack, not how tall it is. The question Lend a Hand asks (who stays below?) is answered there by
a machine for the last one; here the machine (the gale) exists, but it can lift everyone except the
one who has to go first, and it can be started only by the one who has to stay down for him.

Among this repo's 4-player levels the nearest by core is **Updraft Relay**, where Earth also goes up
first, but because only his weight can hold the plate that runs everybody's shaft. Here the gallery
key is an ordinary plate anyone could hold; Earth goes first because of the throw: he needs Air
under him, and once Air has gone nobody is left who can give him that.
