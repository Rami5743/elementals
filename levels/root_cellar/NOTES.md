# Root Cellar: design notes

**Introduces:** a relief who has to open his own way out before he can take over. The bridge over
the cellar stands only while somebody stands on the plate down in the cellar, so whoever holds it is
always left behind; with two players the first one across has to come back down and take the post,
and he can only ever leave it again by a road of his own, which he must first switch on from the far
bank.

Fire + Water. Motor challenge off: no jump wider than a step, nothing timed that anyone has to beat
(the pool stays frozen ten seconds after Water leaves its pad, and nobody needs it after that), and
every fall lands on the cellar floor, which has a lift out.

## The map

- **The start bank** (x 1-7) and, beyond it, **Water's pool** (x 8-12) under a roof one tile high: a
  tunnel only Water can walk (her own water), and Fire only while it is frozen.
- **The landing** (x 13-16). At x 15 its floor is a grating over **the lift shaft**: a loop lift
  shuttles between the landing and the cellar floor all the time. Press Down on the grating to drop
  into the shaft; ride the lift to come back up.
- **The bridge** (`lid`, x 17-22) is a wide door lying in the floor. It is wired inverted to **the
  plate** on the cellar floor (`post`, x 20-21, two tiles wide), so it is there exactly while someone
  stands on that plate. When nobody does, the slot is open and anyone on the bridge falls ten tiles
  into the cellar (no harm done).
- **The cellar** (x 17-22, ten tiles deep) under the bridge holds the plate and **Water's freeze pad**
  (x 18), which freezes the pool upstairs. Signs: "The bridge stands only / while someone is down here."
- **Fire's way out**: from the cellar's east end a crawl one tile high runs over lava (x 24-27) to
  the foot of **a gale** (x 27) that rises straight up to the far bank and comes out through a
  grating in its floor. Only Fire can wade the lava, a rider on his head is scraped off by the crawl,
  and the gale blows only once **the torch** on the far bank (x 31) is lit.
- **The far bank** (x 23-38): the torch, Fire's exit (x 34) and Water's (x 37).

## The intended solution

1. **Water** walks through her pool, over the landing and off its edge into the cellar, and stands on
   the freeze pad (taking her gem beside it with a hop). The pool freezes.
2. **Fire** walks over the ice to the landing.
3. **Water** moves from the pad to the plate. The bridge goes up (and the pool thaws behind Fire, ten
   seconds later: nobody needs it again).
4. **Fire** crosses the bridge and **lights the torch** on the far bank (his gem is just above it).
   The gale in the lava shaft starts. He is across, and Water is not, and nobody is on the far bank to
   hold anything for her.
5. **Fire walks back over the bridge** Water is still holding, drops through the grating into the lift
   shaft, and comes into the cellar.
6. **Fire steps onto the plate beside Water**; Water steps off and hops over him. The bridge stays up.
7. **Water** rides the lift up to the landing, crosses the bridge and goes home.
8. **Fire** steps off the plate (the bridge drops, nobody is on it), wades the lava crawl, rides the
   gale up through the grating onto the far bank, and goes home.

About 25.5 s bare, 30.1 s with both gems.

## Why each player is needed

- **Water** is the only one who can freeze the pool, and she has to do it from the cellar, so she is
  already down there when Fire reaches the landing: she is the natural first holder, and the only
  possible one, because Fire cannot be (step 4: his way out is not lit yet).
- **Fire** is the only one who can light the torch and the only one who can wade into the gale's
  foot, so he is the only possible second holder: whoever holds the bridge last has to have another
  way out of the cellar, and Water has none (the lava crawl kills her, and the crawl is too low to
  ride through on his head).
- Swap the elements in your head and nothing works: Fire cannot freeze, Water cannot light or wade
  lava. Neither is a mere body.

## The insight

The bridge is built by the one person who cannot use it. With two of you that means the first one
over has to come back: so before he comes back he has to make sure he can leave the cellar without
the bridge. Fire's first crossing is not to get home; it is to fetch the key to his own way out.

## Against the bar (written before building, checked after)

- **Steps that depend on each other:** pool frozen → Fire on the landing → Water to the plate →
  Fire across → torch → Fire back across → Fire down → swap on the plate → Water up and across → Fire
  out by the gale. Ten, none of which can be moved earlier.
- **States of the map:** pool frozen, bridge down; bridge up with Water below and the gale still;
  gale blowing; bridge up with Fire below.
- **Two mechanisms whose interaction is the puzzle:** the bridge held from below, and Fire's gale
  switched on from the far bank. The gale changes who can afford to hold the bridge last; the bridge
  is the only way to reach the torch that starts the gale.
- **Interlock:** stepping onto the plate commits Fire to leaving by the gale; leaving the pad
  closes the pool behind him; Water stepping off the plate before Fire is on it drops the bridge with
  Fire on the wrong side.
- **Counter-intuitive step:** once Fire is across with the torch lit, he goes *back* over the bridge
  and down into the cellar; and Water gives up the post she has held all along.
- **One resource, several claims:** the plate. Both players need the other one on it, at different
  times, and only one order of holders can end with both out.
- **Plausible wrong plans:** (a) Fire holds the bridge first, as the one who arrived later: Water
  crosses, but nobody can light the torch, so Fire can never leave; (b) Water climbs out as soon as
  Fire is across: the bridge drops and Fire is stranded on the far bank; (c) Fire, once relieved,
  goes straight up the gale before Water has crossed. All three are recovered in place
  (`recovery.mjs`).
- **The order is not readable off the map:** the map shows a bridge and a plate; it does not say
  who should stand on it when, or that the first crosser must come back.
- **One sentence:** whoever holds the bridge last needs another way out, so Fire crosses first to
  light his, then comes back to hold it.

## Length

The bare route is about 25.5 s (30.1 s with both gems). The further phase I designed in from the
start was a **crate as a third body**: the far gate's key, which would also look like the obvious
stand-in on the bridge plate, so the crate had to cross the bridge while a player held it. It was a
real puzzle on paper but could not be built safely: a crate on the bridge when the holder steps off
falls ten tiles into the cellar, and every way of bringing it back up (a lift whose floor a crate can
be pushed under, a stair it cannot climb) either jammed the lift for good or lost the crate, which
is a soft-lock. I also tried a **ladder phase** (Water can climb out of the cellar only from Fire's
head, before he takes the plate, because the shut bridge roofs the ladder); a cellar shallow enough
for that also let a boost from the cellar floor reach the far bank, which skipped the bridge
entirely. Neither is padding I could have added honestly, so the level stays at its core plus the
pool phase.

## Likely failures and how players recover

Proved in `recovery.mjs` (`node levels/root_cellar/recovery.mjs`): each mistake is recovered in place
and the level still wins with nobody dead.

1. **Water climbs out while Fire is still across.** The bridge drops and Fire is stranded on the far
   bank. She drops back down the shaft and holds the plate again; he crosses back.
2. **Fire holds the bridge first.** Water crosses but cannot light the torch. She walks back over the
   bridge he is still holding, goes down and stands on the plate beside him; he goes up, crosses,
   lights the torch, comes back and takes the plate again.
3. **Fire steps off the plate while Water is on the bridge.** She falls into the cellar, unhurt; he
   gets back on the plate, she rides the lift up and crosses again.
4. **Fire leaves by the gale before Water has crossed.** She holds the plate herself; he walks back
   over the bridge and down the shaft and takes it from her.

Nothing can be lost: there are no objects, the torch only ever helps, every fall ends on the cellar
floor, and the lift never stops. The one way to die other than walking into a liquid on purpose is
to press Down on the gale's grating on the far bank while the gale is still off: that drops you down
the shaft into its lava foot. Water is on the far bank before the torch is lit only in wrong plan
(a), and even then she has to press Down on a grating over a dark shaft to fall.

## Shortcuts that were closed

All are scripts in `solution.mjs` (`shortcuts`), and `check` reports why each fails:

- **Fire rides Water through the pool.** The pool runs under a roof one tile high: no room for a
  rider, and Fire is knocked off into the water.
- **A boost out of the cellar onto the far bank** (Fire jumping off Water's head as she jumps). The
  cellar is ten tiles deep; the best boost puts Fire's feet at row 14.4, and the far bank is row 8.
- **Water rides Fire's head up the gale.** The lava crawl is one tile high: she is knocked off at
  its mouth (and would land in lava if she went on).
- **Fire holds the bridge first.** Water gets home, but the gale never blows, so Fire cannot leave
  the cellar.
- Not scripted, because nothing comes near: jumping the open slot (six tiles), a stack on the landing
  (the hall is three tiles high: no room to jump from a head), and holding the bridge with a head (it
  is a wide door, which never rests on anyone). `check` lists no gate that can be held open.

## Kinship with the campaign

Nearest are **Torchlight** (a torch powers a machine, ice bridges a pool), **Lend a Hand** (a lift
for whoever stayed below) and **Jack** (bridges that sink when you let go). In those the switch is
something you press to get *yourself* across, or a partner rides up after you. Here the bridge can
never be used by whoever holds it, and the action the level is about is Fire walking back over a
bridge he has already crossed, after lighting a torch that is no use to him until he is the one left
holding the bridge. The torch is not a lock on the way forward but the key to his own way out.
