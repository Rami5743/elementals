# Stowaway

**Introduces:** a trapdoor whose lid over the rider's head is wired to the same two plates, so the
lid is always exactly as shut as the trapdoor is open, and the rider can never hop clear and send
the load down alone: whoever rides a load down goes with it.

Two players: Fire + Earth. Motor challenge: off. Solution 23.6 s, par 50 s.

Every way down in this level is a one-wide pit two tiles deep, floored by a trapdoor with a heavy
plate on it and a light plate one body higher. It opens for **something heavy with someone on
top**. The heavy thing can be Earth or a stone; the someone, in practice, is always Fire. A sign
upstairs says it in six words: "Something heavy, and someone on top."

## The intended solution

1. **Fire** walks into the upper pit, where the first stone lies, and drops onto it. The lever is
   on (it starts on), so the trapdoor opens: Fire and the stone fall into the middle hall, the
   stone settling into a one-tile pocket in its floor. Earth was locked in a cell at the far end
   of the upper hall; its door is wired inverted to the upper pit's heavy plate, so it opens now
   that the stone has gone.
2. **Fire** hops off the stone, walks left along the middle hall (through a low passage over a
   strip of four trapdoors that only Earth's weight opens) to the pit column. Its gale is
   blowing, because the lower pit is empty, and lifts him back to the upper hall.
3. **Earth** steps out of his cell into the upper pit. **Fire** crosses the lava and drops onto
   his head: both fall into the middle hall, onto the first stone.
4. **Earth** hops off and walks left into the low passage: the first trapdoor of the strip opens
   under his weight and drops him into the tunnel below (his gem is a step to the right). Fire,
   who weighs too little to open them, walks over the same trapdoors to the pit column and rides
   its gale upstairs again.
5. **Fire** takes his gem at the end of the upper hall and turns the lever **off**. That opens
   the shutter in the pit column (and disarms the upper trapdoor, which nobody needs any more).
6. **Earth** pushes the second stone, which lies across the one-tile tunnel, left into the lower
   pit. The stone on the pit's plate stills the pit gale and shuts the tunnel's mouth.
7. **Fire** drops down the pit column through the open shutter onto the stone. The lower
   trapdoor opens and the lid closes over him: Fire and the stone fall into the bottom hall.
8. **Fire** walks to the tall gale at the left of the bottom hall and rides it up, stepping off
   in the middle hall.
9. **Earth**, the tunnel's mouth open again, walks into the empty pit. **Fire** drops onto his
   head: both fall into the bottom hall, onto the second stone, and walk to their doors.

## Why each player is needed

- **Earth** is the only body with legs that is heavy. He is the load of two trapdoors, the only
  one who drops through the stilt strip into the tunnel, and the only one who can push the second
  stone into the pit.
- **Fire** is the only one who can be the rider, the only one the gales lift, the only one who
  crosses the upper lava to the lever and the shaft tops, and the only one who walks over the
  stilt strip without falling through. Each time something goes down, Fire goes with it and has
  to get back up by a gale Earth can never use.

Swap them and nothing works: the gales do not lift Earth, the stilts drop Earth, and Fire cannot
push a stone or open a trapdoor without a load under him.

## The insight

The stones are heavy too, so Fire can ride them, but a ride always takes the rider along. Every
way down is plugged by a stone, so Fire has to ride each stone down first, leaving Earth upstairs,
and fly back up for him. Between the two halves he has to fly up once more: the lever that arms
the upper trapdoor also shuts the lower shaft, and may be turned off only once Earth is down.

The counter-intuitive steps: leaving Earth behind to go down with the stone; going back *up* at
once after reaching the middle; leaving the lever on although its shutter is in your way;
pushing the stone into the very pit Earth needs.

## Likely failures and how players recover

Nothing in the level can be used up or lost. The lever can be thrown both ways as often as
anyone likes; the tall gale always runs; the pit gale runs whenever the lower pit is empty; the
tunnel has a gale back up for Fire; a lone body in the upper pit jumps out of it. `recovery.mjs`
plays five mistakes and recovers each in place (all win, nobody dies):

- **Earth pushes the second stone in before Fire's second trip up.** The pit gale is then still,
  and Fire takes the tall gale up instead (26.2 s).
- **Fire turns the lever off on his first trip up.** The upper trapdoor is disarmed; Fire lands
  on Earth's head in the upper pit for nothing, hops out, turns it back on, rides Earth down and
  flies up again to turn it off (30.1 s).
- **Fire forgets the lever** and drops onto the second stone: he lands on the shut shutter, hops
  out into the middle hall, takes the tall gale up and turns it off (25.9 s).
- **Earth steps into the upper pit and nobody comes.** He jumps out and steps in again (23.8 s).
- **Fire walks into the pit column early,** while the lower pit is empty: the gale just carries
  him upstairs, and he carries on from there (27.9 s).

The two plausible wrong plans: "go down together straight away" (the first stone is in the pit,
and Earth is locked in until it has gone), and "turn the lever off on the first trip up" (it
disarms the upper trapdoor before Earth is down). Both cost one more flight, never the level.

The only death possible is Earth walking into the lava in the upper hall. He can reach it only in
the first seconds, before anything has happened (from the middle hall on he never sees it again),
so a restart costs almost nothing. There is no other liquid and no sludge.

## Shortcuts that were closed

Each is a script in `shortcuts` in `solution.mjs`, and `check` reports why it fails.

- **The rider hops off as the load drops** (the hole in every earlier draft: a rider who keeps
  hopping on the load sooner or later is in the air when it drops, and stays up). Both trapdoors
  have a lid one tile above the rider's head on the same two plates, inverted, so the lid closes
  exactly as far as the trapdoor opens. By the time the trapdoor is open far enough to drop the
  load, there is too little room above the rider to hop clear of his plate. Twelve scripts hop
  at six rhythms on each stone; every one either goes down with the stone or never lets it drop.
- **Earth rides the first stone himself,** leaving Fire upstairs (Earth on a stone counts as
  loaded): Earth starts in a cell that opens only once the first stone has left the upper pit.
- **Fire carries Earth on his head across the stilt strip,** so that Earth never touches its
  plates and reaches the pit column without the stone: the strip is a passage one tile high, so
  the rider is scraped off and drops through.
- **Earth crosses the lava upstairs** to the shaft tops: he dies.
- **Earth goes down the upper trapdoor alone:** it waits for a rider.
- **Fire turns the lever off too soon:** the upper trapdoor will not open for Earth.
- **Fire rides the second stone without turning the lever off:** he lands on the shutter.
- **Earth jumps over the stilt strip:** it is four tiles long and one tile high, so nobody can
  jump in it.
- **Earth gets into the lower pit before the second stone:** the stone lies across the one-tile
  tunnel between every way down and the pit, and nobody can climb onto a stone in a one-tile
  tunnel. Pushing it in is the only way past.
- **The first stone pushed into the tunnel** (two stones in the tunnel could jam): it lands in a
  one-tile pocket in the middle floor and can never be moved.

The `?` note on the tunnel's mouth door: it shuts while something heavy is in the lower pit, and
whoever holds it with their head gains nothing, because the pit is full anyway and only Earth is
ever in the tunnel.

The warnings `check` prints are expected. The cell door and the stilt trapdoors "stay open only
0.3–0.7 s": each closes behind the one person who opened it (Earth going into the upper pit,
Earth dropping through), so there is no window to make. The "can jump over door drop2" note is
about a trapdoor in a floor, under a passage one tile high where nobody can jump.

## Length

23.6 s, under the 30 s mark. Two further phases were built and taken out:

- a **bottom-hall stand-in**: the second stone had to be pushed onto a heavy plate that held the
  exit gate (with sludge under the gate against head-holding). It made the hop over the stone a
  death trap into the sludge, and it added a push, not a decision: the stone is already forced
  down because it plugs the pit;
- an **extra lever trip** at the end (the tunnel mouth wired to the lever, so Earth could enter
  the pit only with it on while Fire's drop needed it off): a third identical flight up and down,
  which is padding.

What stayed is every phase that changes the state: the first stone's ride, the return, Earth's
ride, the lever trip, the second stone, the return, Earth's ride.

## Novelty

`node tools/novelty.mjs stowaway`: **PASS (invented)**, with three new keys:
`lid-shuts-as-far-as-the-trap-opens`, `stilt-trapdoor-leaves-the-rider-behind` and
`key-rides-every-load-down-first`, plus `trapdoor-opens-only-under-a-loaded-earth`, which no
2-player level had used. The core-tag warnings are shared words only (stone, fire, down, first):
Cold Convoy trades a floor and a key between two weights; Porter parks a stone for Air to pick
up; Swing Vote has the light player climb first to throw down a makeweight. None has a trapdoor
that a load can only go through with its rider, or a stone that Fire rides.

## Kinship with the campaign

The nearest campaign levels are **Quarry** (boulders and heavy plates on a long way down: "park
every boulder before you leave it behind") and **Flue** (a gale that lifts Fire). In Quarry a
boulder is parked on plates to hold things open behind you; here a stone is a vehicle that needs
a rider, and parking it is never possible: the stones are plugs that have to be ridden out of
the way. In Flue the gale is the puzzle; here the gales are only Fire's way back up after every
ride.
