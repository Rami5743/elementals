# Both Banks (4 players: Fire, Water, Earth, Air)

**Introduces:** a gate that needs a key held on **each** of its banks at once (`required: 2`, one
key west of it, one east). Nobody can ever be first through one, and the two who hold a gate open
are the two it can never let through. Every key belongs to one body: the west gate's are a plate
over Fire's lava and a plate over Water's pool, the east gate's are Earth's heavy plate and Air's
turbine. A holder only gets away by leaving a stand-in on their key, and each key has exactly one:
the crate (floating in the lava), the stone (on the heavy plate), and the turbine's own countdown.

Map, west to east: Fire's room with his lava key and Air's door; the west gate over one tile of
sludge; the middle hall with Water's pool key and Air's breeze shaft; a two-tile step up to a
ledge with a heavy release plate and a one-tile bump at its east end; below the bump, a short
slope where the rolling stone waits against a little latch door, and the bed with Earth's heavy
plate under a step; the east gate over sludge;
the east room with the turbine and the other three doors. High above is Air's loft: the breeze
lifts Air (only Air) into it, an alcove a step lower holds the crate, a chute at the alcove's far
end drops straight into the east end of Fire's lava, and a hole at the loft's east end drops into
the east room.

## The intended solution

1. **Earth lets the stone go.** He climbs onto the ledge and stands on the heavy release plate.
   The latch door holding the stone opens for good, and the stone rolls down onto his own heavy
   plate and stays there. The east gate's west key is now held by nobody.
2. **Air's first spin.** Air touches the turbine (it keeps turning for 15 s after she leaves) and,
   with the stone holding the other key, the east gate opens. Air comes west into the middle hall,
   jumps into the breeze and rides it up into the loft, then steps down into the alcove.
3. **The crate down the chute.** Fire stands in his lava on the west key; Water stands in her pool
   on the other. Air pushes the crate along the alcove and over the chute. It falls into the
   lava's east tile, beside the key, not on it.
4. **Fire wades it on.** Only Fire can push something floating in lava. He hops over the crate,
   lands in the lava behind it and pushes it west onto his key. The crate now holds the lava key
   for him, Water still holds hers, and the west gate is open with nobody of Fire's on it. Fire
   leaves, jumps the sill, hops over Water in her pool and waits on the ledge with Earth.
5. **Air goes round.** From the alcove Air walks back up into the loft and east along it, drops
   down the hole into the east room and spins the turbine a second time.
6. **The last spin.** The east gate opens again. Air comes west through it first, hops over Fire
   and Earth on the ledge, drops into the middle hall, hops over Water and goes through the west
   gate, which the crate and Water are holding, to her own door. Fire and Earth go east through
   the east gate to theirs.
7. **Water runs last.** Only once Air is through does Water step out of her pool (the west gate
   shuts behind nobody), climb to the ledge and go east through the east gate, which the turbine
   is still holding, to her door.

The recorded solution runs 38.5 s; par is 80 s.

## Why each player is needed

- **Fire** is the only one who can stand in lava, so he is the west gate's west key until the
  crate takes over, and the only one who can wade the crate from where it lands onto the key.
- **Water** is the only one who can stand in her pool, so she is the west gate's east key from
  start to finish. Nothing else can stand in for her: the crate is spent in the lava.
- **Earth** is the only heavy body: only he can press the release plate that lets the stone go, and
  without the stone on his plate the east gate needs him standing there, where he can never go
  through it.
- **Air** is the only one the turbine answers, the only one the breeze lifts to the crate, and the
  only key that outlasts its holder: a turbine keeps turning after she leaves it, so she is the
  one holder who can cross the gate she is holding.

No two are interchangeable: each holds a different key with a different stand-in, and the jobs
that move the stand-ins (releasing the stone, pushing the crate down the chute, wading it onto the
key) each belong to one element.

## The insight

A gate with a key on both banks is never yours to use while you hold it, so every crossing is
somebody else's, and every holder needs a replacement before they can follow. The replacements are
fixed: the crate fits only Fire's key (it has to go to Fire, not to Water, though Water is the one
standing next to the crate's way down), the stone fits only Earth's, and the turbine replaces Air
by itself but only for a while. That last fact sets the ending: Water's key has no stand-in, so
Water can only ever leave after the last person who needs the west gate is through it, and that
person is Air, who is also the only one who can give Water the east gate she then needs. So Air's
last spin has to carry both crossings: Air west through both gates first, Water east after.

## Likely failures and how players recover

- **Earth stands on his own plate** instead of letting the stone go (the obvious use of Earth).
  The gate works for everyone else, but Earth can never follow. Recovery: go back up to the
  release plate. (Earth usually passes over it on his way, which lets the stone go anyway: the
  stone then waits uphill of him and rolls onto the plate the moment he steps off.)
- **Water goes east on Air's first spin** with the others. Then the west gate can never open again
  for Air (her key has nobody on it). Recovery: Air goes round by the loft and spins again, Water
  comes back west, and the ending is played in the right order.
- **Air goes home before Water has gone east**, or goes home on an early spin. Then nobody is left
  in the east room to give Water the east gate. Recovery: Air comes back east through the west
  gate (Water is still holding it), up the breeze, round by the loft and spins again.
- **Air comes home down the chute.** The crate is no longer under it (Fire waded it west), so the
  chute lands in bare lava. Air must go home through the west gate.
- **Fire walks into the crate** when it lands and pushes it out of the lava onto the floor. He pushes
  it back in from the floor side. A step in front of the west gate keeps a crate on the floor out
  of the sludge sill.
- **Fire stands under the chute** and catches the crate on his head. He walks into the one-tile
  nook at the west end of the lava, which scrapes it off into the lava on his key.
- **The second spin runs out** before Water is through: Air goes round by the loft again. The
  turbine runs 15 s, and the ending needs about 8.

## Shortcuts that were closed

- **Holding a gate open with a body.** Both gates are three tiles tall over one tile of sludge, so a
  closing gate can rest on someone standing at the sill's edge, but nobody can get past them.
  `check` reports no gate that can be held. Shortcut script: *Earth props the west gate so Fire can
  leave his lava without the crate* (fails: Fire stops at the shut gate).
- **Earth holds his own plate and is let through behind a partner.** Shortcut script: *Earth
  stands on his own plate without letting the stone go, and a partner props the east gate for him* (fails: the gate shuts the
  moment he steps off, and Fire at the far edge of the sludge cannot hold it for him).
- **Air comes home the way the crate went**, so that Water does not have to wait for her.
  Shortcut script: *Air goes home down the chute* (fails: Air dies in the lava, because the crate
  has been waded off the chute's landing tile).
- **Others reaching the loft.** The breeze (0.9) lifts only Air; the loft floor is eleven tiles or
  more above the halls, and the shafts are a tile wide. Fire or Water riding up on Air's head (a breeze
  lifts Air with one light rider, slowly) only gets them to places that skip nothing: the crate
  still needs pushing, Earth still needs the stone, and Water still has to hold her pool for Air.
- **The stone can never be lost.** It waits on the slope behind the latch door, and once let go it
  rolls into the bed against the step under the east gate, so nobody can ever stand east of it to
  push it back. Even a stone shoved uphill (by an Earth standing as its brake on the plate) meets
  the bump at the top of the slope and rolls straight back down: there is no flat tile east of
  the bump where it could come to rest. The recorded solution proves the first half: after the
  stone lands, Earth climbs the step east of it and pushes west for two seconds; he walks over the
  stone and down to the bump, and the stone does not move (the script throws if it does).
- **The stone past its plate.** It can only roll down into the bed with the heavy plate; the step
  up to the east gate stops it, so it can never be pushed into the east gate's sill.
- **The crate into the wrong place.** In the alcove it can only go west (the loft is a step
  higher), and in the west room a step keeps it out of the gate's sill.

## Kinship with the campaign

Nearest: **Interlock** (four airlocks, each switch in someone else's hands) and **Portcullis**
(plates far from their gates, somebody has to keep the gate from shutting). In both a partner opens
your way from where they stand. Here no single partner ever can: each gate needs one key on each
bank, so the holders are the two people the gate is useless to, and the puzzle is finding a stand-in
for each holder, not a holder for each gate. **Bucket Brigade** moves a crate through four liquids;
here the crate makes one trip, down a chute, and the one push only Fire can make sets it on his key.
In this repository, **Round Robin** uses a turbine as the one seat whose key outlasts its holder;
here that same property is what lets Air be the last one through two gates in a row.
