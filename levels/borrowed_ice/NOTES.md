# Borrowed Ice (`borrowed_ice`) — Water + Earth

**Introduces:** a stone that only moves on ice, made by a freezer who works behind the very door the stone holds open, so freeing the stone shuts her in, and the pusher has to become her key.

Two players, motor challenge **off**: nothing is timed for the solution (Water stands on her pad for
as long as she likes; the lake stays ice for 4 s after she leaves it, which only matters to someone
trying to cheat), no jump is wider than a tile, and every climb is a step of one or two tiles.

## The map

- **The lake** (x10–27): one pool of Water's water, frozen while Water stands on her **pad**, and
  for 240 ticks after she leaves it. Water walks on it frozen or not; Earth only on ice.
- **The stone** floats on it. Only Earth pushes a stone, and nobody can push a float in open water:
  it moves only while the lake is ice, and the thaw moors it wherever it is.
- **The mooring** (x12) and **the berth** (x25): heavy plates hung over the lake. The stone starts
  moored on the mooring.
- **The loft** (east, above the steps): Water's freeze pad, behind the **loft gate**, which is open
  while something heavy is on the mooring *or* on **the post** (a heavy plate on the west landing,
  x7).
- **Earth's gate** (west landing, x4): wired to the same two keys, *inverted*. It is shut while the
  stone sits on the mooring or Earth stands on the post.
- **Water's gate** (west floor, x6): open while something heavy is on the berth.
- The sign: *The stone moves only on the ice.*

## The intended solution

1. Water wades over her lake to the east bank, climbs the steps and walks into the loft (the stone
   on the mooring holds the gate open), takes her gem and stands on her pad. The lake freezes.
2. Earth walks onto the ice behind the stone and pushes it east. The moment it leaves the mooring
   the loft gate shuts behind Water and Earth's own gate opens.
3. Earth pushes it the whole thirteen tiles onto the berth: Water's home gate opens.
4. Water stays on her pad all this time. The ice outlasts her by four seconds and the push takes
   four and a half, so if she had walked out first the push would have died half-way.
5. Earth walks back west over her ice (jumping for his gem over the lake on the way), climbs the
   west steps and stands on the post. The loft gate opens and his own gate shuts again.
6. Water leaves her pad and walks out of the loft. The lake thaws behind her, and the stone stays
   moored on the berth.
7. She wades home: her gate is held by the stone.
8. Once she is out of the loft, Earth steps off the post. Nothing heavy is on the mooring or the
   post, so his gate opens and he goes home.

Solved in 25.7 s; par 55 s (twice the solution, rounded up to the next 5 s).

## Why each player is needed

- **Water** is the only one who makes ice (the pad answers only to her), and the only one who can
  cross the thawed lake, which is her floor. She is also the one who must be shut in: nobody else
  can make the ice that the push needs.
- **Earth** is the only one who can push the stone, and the only body heavy enough to stand in for
  it on a key: the post, or the mooring itself on the ice. Water is light; she can stand on any of
  the plates and nothing happens.
- `check` confirms that neither player waiting in their door lets the other finish.

## The insight

The stone is the key to Water's loft, and it is also the key to her home. It can only travel on her
ice, and her ice is made behind the door it holds open. So the first shove shuts her in, and that is
the right move: she has to be shut in for the whole push, because the ice she leaves behind is too
short for it. Earth then has to be the stone's stand-in at the loft, and the only place he can do
that is the post on the west landing, which also shuts his own door, the door that swung open,
tempting him home, when the stone left its mooring.

The plausible wrong plans, each with a stateable reason:

- *"Don't get Water shut in: she freezes the lake, walks out while the gate is still open, and
  Earth pushes."* The ice lasts four seconds and the push takes four and a half. The stone is
  moored a tile and a half short of the berth, and the loft gate is shut with Water outside.
- *"Earth's gate is open: go home after the push."* Water is shut in the loft. Earth has to come
  back out to the post.
- *"Earth stands on the berth on the ice to open Water's gate while she runs home."* She cannot
  get from her pad to her gate before the ice goes.

## Likely failures and how players recover

`node levels/borrowed_ice/recovery.mjs` plays three of them, each followed by the way back, and
each ends in a win with nobody dying:

1. **Earth wanders onto the east bank** after the push, and Water, shut in, steps off her pad. The
   lake thaws with Earth on the wrong bank. She is still beside her pad, so she steps back on, the
   lake freezes, and he walks back over it.
2. **Water walks out before the push.** The thaw catches the stone half-way and Earth gets off the
   ice. The stone is moored mid-lake and the loft gate is shut with Water outside. Earth stands on
   the post, Water goes back in to her pad, Earth steps off and finishes the push from where the
   stone was moored.
3. **Earth goes home through his open gate** with Water still shut in. His gate stays open while
   nothing holds a key, so he walks back out to the post.

No state is a dead end. Water inside the loft can always make ice. Water outside can always reach
the post's landing to fetch Earth, or carry him over her thawed lake on her head (measured: Earth
walks off the east bank onto her head, she wades west, and he jumps off onto the west steps). Earth on
the west side can always reach the post. The stone can never leave the lake: the banks are a tile
higher than its top. The only danger is Earth on the ice when Water leaves her pad. The lake gives
him 4 s, and no point of it is more than nine tiles (under 2 s) from a bank.

## Shortcuts that were closed

Each is a script in `shortcuts` in `solution.mjs`, and `check` fails if it finishes:

- **Borrowed ice** (Water freezes the lake and walks straight out while the stone still holds her
  gate; Earth pushes on what is left). The thaw comes with the stone about a tile and a half short of the berth:
  `earth died at x=22.47`. The push is 13 tiles at 1.5 px a tick, about 270 ticks, against 240
  ticks of ice.
- **Earth keys the berth himself on the ice** while Water runs home from her pad. The ice is gone
  long before she gets there: `earth died at x=25.09`.

Thought through, not scripted:
- **A head under the loft gate** to keep it open after the stone leaves: whoever stands there is
  not on the pad, so it is the borrowed-ice plan again.
- **Holding Water's home gate** (check's `?` note): it opens only while something heavy is on the
  berth. That means the stone, which then stays there, or Earth on the ice, which is the closed
  shortcut above. While it is open, Water is either shut in the loft or not yet anywhere near, so
  holding it skips nothing.
- **The stone off the lake**: both banks are a tile above it (a 2 px lip it cannot climb), so it
  never becomes a rock-borne stone that pushes without ice.
- **Earth on Water's head**: he rides her across the thawed lake, which is the recovery above. On
  her head he is a row above the plates over the lake, so he can key nothing there. He cannot push
  the stone, which floats a row below him.

## The length

25.7 s, under the 30 s mark. Every second of it is either the push or a trip that the lock-in
forces. Further phases tried and dropped:

- **A post on each bank**, the near (east) one meant as a trap: letting Water out from there
  strands Earth on the wrong bank once the lake thaws. Building it showed that Water carries Earth
  home over her own lake on her head. The trap was a second valid route, not a puzzle beat, and the
  only thing it added was the walk back.
- **Rock piers in the lake**, to make the thaw kinder. They made a new strand, Earth on a one-tile
  pier, whose only rescue was jumping onto Water's head from it, a precision move. Instead the
  thaw is 240 ticks against a longer push.
- **A second lock-in** (the stone used twice, Water shut in twice). It repeated the same beat with
  more walking.

## Kinship with the campaign

Nearest: **Box Relay** (`l05`), a box that crosses a pool, and **Torchlight** (`l06`), where ice
bridges the pool. Here the object can only be moved on ice, and the one who makes the ice has to be
shut in by moving it. The puzzle is who becomes whose key, not getting something across.

In this repo, **Moorings** (4 players) built on the same stone-on-ice rule (`thaw-moors-the-stone`),
which this level reuses. There the moored stone is a step only Water can wade out to, and it is
moored twice for a lift and a gate. Here the stone's first post is the door of the freezer's own
room, so freeing it locks her in. No 2-player level had used that rule.

## Neighbours at this player count

`novelty.mjs` passes the level as **invented** (`freeing-the-stone-shuts-in-the-freezer`). It flags
cores that share words:
- **Steelyard**: a stone on a scale.
- **Stand-Ins**: stacked keys in a well.
- **Breakwater**: a stone stopped in mid-air.

None of those has a freezer, a lock-in or a stone that moves only on ice. The nearest by ingredients
are **Slow Match**, **Ford** and **Wellspring**, all freeze-pad levels about whose ice is where.
None of them has an object that the ice carries, or a pad behind a door.

## Review checklist

1. Campaign idea? No: no campaign level shuts the freezer in by moving the thing her ice carries.
2. One barrier per element? There are no element barriers.
3. Order forced? Yes. The push needs Water on her pad, which shuts her in, and only Earth can let
   her out. Both shortcuts that try another order are scripts that fail. A stand-in? Earth can key
   the mooring on the ice instead of using the post. That is the same idea, and riskier.
4. Invisible rule? The stone moving only on ice is on the sign and shows itself at the first push.
   The thaw delay shows in the game's pool timer. Both gates open and shut visibly as the stone
   leaves its mooring.
5. Quirk as the whole level? No: the lock-in is a wiring idea, not a physics quirk.
6. Interchangeable roles? No: the pad and the lake are Water's, the stone and the weight are
   Earth's.
7. Bookkeeping? Three plates and three gates. The thinking is about one stone and one door.
8. Padding? The walks are Water's trips in and out of the loft and Earth's return to the post,
   all forced by the lock-in. 25.7 s.
9. Demanding ending without retry? The end is walking home.
10. Gems: one each. Water's hangs in the loft, a jump off her path. Earth's hangs over the lake, a
    jump that only the ice allows, on his way back west.
11. Name: not a campaign name.
12. Gate held with a head: see "Shortcuts".
13. Rider on a head: Earth on Water's head crosses the lake, and that only rescues; see "Shortcuts".
14. Plate on a one-way ledge: there are no one-way tiles.
15. Length or abstraction: 26 s, with one machine (a pad, a stone, three gates).
16. A wrong idea first? Yes, three are listed above, and the most natural one is "don't let Water
    get shut in".
