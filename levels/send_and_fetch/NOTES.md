# Send and Fetch

**Introduces:** four keys, each hung a body high over a pocket of one element's liquid, so each is
worked by exactly one pair: the pocket's owner carrying the key's owner. With four players those
pairs fall into two complementary halves, so a key is only ever worked by half the party *for the
other half*, and the half working it is the half left behind, to be fetched by the half it sent
(idea `half-the-party-sends-the-other-up`, coined here; with `rider-becomes-the-next-carrier` and
`twist-stranding`). Everybody carries once and rides once, and the heaviest rides on the lightest.

All four (Fire, Water, Earth, Air). Motor challenge **off**: nothing is timed, every hold lasts as
long as the pair stands still, every jump is a two-tile climb onto a grating or a one-tile hop over a
sludge sill. Solution 44.4 s, par 90 s. One gem each.

## The map

Three storeys, each a hall with one key in a dead-end bay: three tiles of one liquid under a roof two
tiles high, the key hung over the middle tile at the height of a rider's body. Only the liquid's
owner can stand in a bay, and only someone on their head reaches the key.

- **Start hall** (floor row 19). Everyone starts here. East end: the **mist bay** with the **scale**
  (a heavy plate). West end: the **door** (three tiles, ceiling to floor, over a tile of sludge).
  Behind the door: a **ladder of gratings** (one every two rows, x4-9) up to the middle hall, and off
  its first grating, the **torch's pool** (water). The scale and the torch both open the door; the
  torch, once lit, for good.
- **Middle hall** (floor row 11). East end: the **mud bay** with the **freeze pad**. At x22 a grating
  drops into the **lake corridor** under the floor, one tile high, whose floor east of x27 is a pool:
  ice only while the pad is held and two seconds after. At its east end the corridor meets a
  **gale** (2.7) that blows up a shaft through a grating into the top hall. West of the middle: the
  foot of the **lift** (a grating at x14 in a nook one tile high), which runs up to the top hall only
  while the **turbine** turns.
- **Top hall** (floor row 4). West end: the **lava bay** with the **turbine**. The lift's shaft comes
  up through a grating at x14 and stops a tile above the floor. The exits are in the middle.

## The intended solution

The start hall, the first half:

1. Earth climbs onto Air's head and **Air carries Earth into the mist**: the scale reads Earth, the
   door opens. Air and Earth are now the ones who cannot move.
2. Fire and Water hop the sill and jump up onto the first grating. Fire climbs onto Water and **Water
   carries Fire into her pool**: Fire touches the torch. The door is now open for good.
3. Air carries Earth back out; everybody climbs the gratings to the middle hall. Air and Earth have
   been fetched by the pair they sent through.

The middle and top halls, the other half:

4. Water climbs onto Earth's head and **Earth carries Water into the mud**: Water stands on the pad
   and the lake freezes.
5. Fire and Air drop through the grating into the lake corridor, walk the ice into the gale and ride
   it up to the top hall. Earth and Water are now the ones left behind.
6. Earth carries Water out. Water drops into the corridor and walks her own lake into the gale (it
   is her floor, frozen or not). Earth walks into the nook and stands on the lift's foot.
7. Air climbs onto Fire's head and **Fire carries Air into the lava**: the turbine turns and the lift
   brings Earth up. Earth has been fetched by the pair he sent.
8. Fire carries Air out and everybody walks to their doors.

Gems: each is at the dead end of its owner's own pocket, a tile beyond the key, taken while carrying a
partner (Air's in the mist, Water's in her pool, Earth's in the mud, Fire's in the lava).

## Why each player is needed

Every player is needed twice, once for their liquid and once for their key:

- **Air** is the only one who can stand in the mist, so she is Earth's only way to the scale; and the
  turbine turns only for her, so she has to ride Fire to it.
- **Earth** is the only weight the scale reads, so he has to ride Air; and he is the only one who can
  stand in the mud, so he carries Water to the pad. The gale never lifts him, so the turbine's lift
  is his only way up.
- **Water** is the only one who can stand in the torch's pool, so she carries Fire; and the pad is
  hers, so she rides Earth to it.
- **Fire** is the only one who lights the torch, so he rides Water; and he is the only one who can
  stand in the lava, so he carries Air to the turbine.

`check` confirms each of the four is needed: the level cannot be finished with any one of them idle
in their door.

## The insight

Everybody instinctively puts Earth at the bottom of a stack. Here the bay decides who is at the
bottom (only the liquid's owner can stand there) and the key decides who is on top, so the scale over
the mist wants Earth riding on Air, the lightest player carrying the heaviest. And because the four
pairs split the party into halves, a key never opens anything for the pair working it: it opens the
way for the other two, and the workers stay behind. The way the second half gets through is never
the first key: it is a second key, worked by the half that already went, from the far side.

## Likely failures and how players recover

`recovery.mjs` plays four of these to a win with nobody dying.

- **Earth at the bottom of the stack.** Earth cannot stand in the mist (or Fire in the water, or
  Water in the mud): stepping in kills, and the bays are dead ends so nobody walks in by accident.
  Each hall has a checkpoint.
- **Water and Fire climb before lighting the torch.** They drop back down the gratings and light it.
  The door stays open while Air and Earth hold the scale. (Recovery case 1.)
- **Water rides the gale up alone first** (her own lake is a floor to her): now nobody can freeze the
  lake for Fire and Air. She drops down the grating over the lift's top, lands on its foot in the
  middle hall and rides Earth to the pad after all. (Recovery case 2.)
- **Somebody falls through the corridor grating.** A jump at x22 goes straight back up through it.
  (Recovery case 3, Earth.) Walking on east onto the unfrozen lake kills anyone but Water.
- **Fire carries Air into the lava before Earth is at the lift.** The lift goes up empty; when Fire
  steps out it comes back down, and they go in again once Earth is waiting. (Recovery case 4.)
- **Air and Earth leave the scale before Water and Fire are through.** The door shuts; they carry
  him in again.
- **Pressing Down on the lift's foot** drops you into the slot the lift parks in: jump back up, or
  ride it when it rises.

Nothing in the level is used up: there are no objects, ice walls or cracked floors, and every storey
can be left downwards (the gratings behind the door, the grating over the lift's top), so whoever is
on the wrong floor can always get back to their partner.

## Shortcuts that were closed

Each is a script in `shortcuts` in `solution.mjs`, and `check` reports the reason it fails.

- **Fire and Air walk the lake with nobody on the pad.** Fire dies on the water. Air cannot glide
  over it: the corridor is one tile high, so she cannot jump there (only at the grating, which takes
  her back up).
- **Water carries Fire, or Earth, along her lake into the gale** (a 2.7 gale lifts Water with Earth
  on her head). The corridor is one tile high: she drops through the grating alone and the rider is
  left on the floor above.
- **Earth boosted up the lift's shaft from a partner's head.** The lift's foot is in a nook one tile
  high, so nobody can stand on anybody there, and the shaft is one tile wide and seven high.
- **No torch: Water props the door with her head for Air and Earth.** The door's sill is sludge: she
  can hold the door from the edge, but nobody can get past her. (`check` lists no ? note for the
  door.)
- Keys from a jump: every key hangs over the middle of a three-tile pocket under a two-tile roof,
  away from the bank, so reaching it alone means landing in someone else's liquid. Air gliding to
  the turbine only nudges the lift for an instant (it turns only while touched), and she ends in the
  lava.
- The way up to the middle hall is behind the door, and the top hall is reached only by the gale
  (one-tile corridor) or the lift (turbine).

## Kinship with the campaign

Nearest is **Interlock** (`l30_interlock`): four sealed quarters whose switches are in someone else's
hands, favours handed out and then handed back. There each player works a switch alone for someone
else. Here no key can be worked by one player at all: every key takes two, the liquid's owner
carrying the key's owner, and the pair that works a key is always the one it strands.

Nearest in this repo is **Shoulder Round** (`shoulder_round`, three players): keys hung a body high
over somebody else's liquid, worked by fixed pairs going round a ring. With three, each key leaves one
player free. With four, the pairs fall into two halves, which is what this level is about: a storey
cannot be crossed by taking turns, only by one half sending the other and being fetched back. The core
tag shares words with Falsework's and Hourglass Well's (`novelty.mjs` warns), but neither is about
pairs at keys: Falsework is a bridge of two wide doors holding each other up, Hourglass Well a stack
sinking onto keys in a well.

What I tried to invent first, and dropped:
- **Doors across a lift shaft as the only stops for people.** Riders step or jump off a moving
  platform at any room mouth, so the doors can stop only a stone (that is `sieve`).
- **A wide door as a ram that shoves players.** Measured: it pushes a body ahead of its tip, and a
  body pinned against a wall stops it. But nothing a player needs is reached only by being pushed.
- **Lifts resting on lifts.** Measured: two lifts in one shaft pass through each other.
