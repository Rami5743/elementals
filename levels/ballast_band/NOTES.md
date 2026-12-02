# Ballast Band

**Introduces:** a rope cage against a fixed ballast that no rider can change, so it sinks only for
more than the ballast, climbs only for less, and stays put on a tie; and a party in which everybody
but the passenger can climb on their own, so the climbers' first job is to go up only to ride back
down as weight.

Everyone starts downstairs and all four doors are upstairs. Earth has a ladder well behind a strip of
mud, Water one behind a strip of water, Air a draught that lifts only Air. Fire has no way up at all
except the cage, a three-tile platform on a rope whose other end carries a sealed ballast of **3**. On
the rope Air weighs ½, Fire 1, Water 1, Earth 2 (a sign in the hall says so, and another upstairs
says "Ballast: 3"). The cage starts upstairs and, empty, stays there.

## The intended solution

1. Earth goes through her mud into her well and climbs it (her gem is half way up). Water does the
   same through her water (her gem is in her well). Neither has any business upstairs yet.
2. Earth steps onto the left end of the cage: 2 against 3, it stays. Water steps on beside her
   (hopping the draught's hole on the way): 3 against 3, a **tie**, it still stays.
3. Air rides the draught up (its gem is in the shaft) and steps onto the right end: 3½ against 3.
   The cage sinks to the hall with all three.
4. At the bottom the order of getting off is everything:
   - **Air off first**: Earth and Water are left at exactly 3, a tie, and the cage stays down.
   - **Fire on**: 4, it stays down.
   - **Earth off last**: Water and Fire are 2 against 3, and the cage carries them up (Fire's gem
     hangs in the shaft and he takes it on the way).
5. Earth climbs her well a second time. Air rides the draught home. Fire and Water step off upstairs
   and everyone walks into their doors.

The recorded solution takes 32.5 s; par is 90 s.

## Why each player is needed

- **Fire** is the passenger: the only one with no way up but the cage, so the whole level is about
  getting the cage down and sending it back up with him on it.
- **Earth** is the anchor. She is the only rider worth 2, and the cage can be held at the bottom
  only by a party weighing 3 or more, so whoever steps off last before Fire leaves must be Earth: it
  is her stepping off that sends the cage up. Without her nothing at all upstairs outweighs 3
  (Water and Air are 1½).
- **Water** makes the tie. Earth and Air alone are 2½; Earth and Water are exactly 3, which is what
  holds the cage at the bottom while Air gets off and Fire gets on.
- **Air** is the half. Earth and Water tie the ballast and a tie never moves, so the cage comes down
  only with Air's ½ on top; and Air is the one rider who can be spared first, because it has its own
  way home.

`check` confirms the level cannot be finished while any one of them waits in its door.

## The insight

The cage is not a lift you call; it is a scale. It comes down only under more than 3 and goes up only
under less, so to bring Fire up three people have to climb to the top for nothing, ride back down
together, and then get off in the one order that keeps the cage tied at the bottom until Fire is
aboard. The climb that looks like progress has to be undone, and the anchor who holds the cage for
Fire is the one who has to stay behind and climb again.

## Likely failures and how players recover

- **Earth and Water get on and wait** (or jump up and down on it): a tie never moves. Air has to come
  up too. Costs a little time.
- **Earth steps off first at the bottom**: Water and Air are 1½, the cage goes straight back up with
  them and Fire is left below. Everyone upstairs is where they started; Earth climbs her well again
  and they ride down again in the right order. (This is a shortcut script, below.)
- **Water steps off first**: Earth and Air are 2½, and the cage goes straight back up with them
  (with Fire as well, 3½, it would stay; so Water stepping off after Fire is aboard is fine). Any
  order works in which everyone still aboard weighs at least 3 until Earth, the last off before
  Fire leaves, steps off with Fire aboard.
- **Fire steps on before Air steps off**: also fine (4½, then 4, then Earth off sends Fire and Water up).
- **Somebody falls into the draught's hole upstairs or into the cage shaft while the cage is down**:
  they land in the hall or on the cage at the bottom. Earth, Water and Air can always climb again, and
  Fire is downstairs until the very end, so no mistake strands anyone: a scripted search of every
  boarding and stepping-off order (with the three private ways up) found no state from which the
  level cannot still be finished.

## Shortcuts that were closed

Each of these is a script in `solution.mjs` and `check` proves it fails:

- **Earth and Water ride down without Air** — a tie: the cage never moves, however much they jump
  on it (a jump kicks a platform down a few pixels and it springs back).
- **Fire takes the draught** — strength 0.9 lifts only Air.
- **Fire climbs Earth's well** (or Water's) — the strip of mud (or water) in front of each well is
  under a one-tile roof, so nobody jumps it, and it kills everyone but its owner.
- **Earth steps off before Air at the bottom** — the cage leaves with Water and Air and Fire is left
  below; the level is not finished in 6000 ticks.

Also considered: Fire cannot be stacked up twelve tiles; the ballast hangs in a sealed one-tile
shaft nobody can reach, so nobody can stand on it to change it; the cage's bottom stop lies flush
in the floor, so there is no pit under it to be trapped in.

## Kinship with the campaign

The nearest campaign level is **Ferryman** (l33): a one-seat gondola that crosses while enough
switches are on, with players starting on the wrong side. There the vehicle is driven by switches
and the question is who stays behind to call it. Here there are no switches at all: the cage is
moved only by the weight standing on it against a ballast nobody can change, so the question is
weight and the order of getting off, and the people who "stay behind" are the climbers, who could go
home on their own and must not. **Counterpoise** (l53) and this repo's **Hoistway** also put the
party on a rope, but they balance one rope against another load the players move; here the far side
is fixed, and the whole puzzle is the tie.

I first tried a pure version in which everyone had to ride the cage up; a search showed it cannot be
solved at all (every ascent carries less than the ballast and every descent more, so weight only
ever drains downhill), which is why the climbers have private ways up and the passenger alone does
not.
