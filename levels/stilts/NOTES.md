# Stilts

**Introduces:** a stilt stands as long as it is tall. Two sludge pits are crossed on stilts: two-wide upright
doors standing twelve tiles up out of the sludge. A door opens from the bottom with its top edge fixed, so a
stilt that has started down keeps bearing whoever stands on it until it has drawn its whole height up (about
1.5 s), while a stilt that is coming up is a floor the instant its key turns. Alternate stilts are wired
straight and inverted to the same keys, so a key never gives you a whole causeway: every switch raises the
half you are not on and starts lowering the half you are on, and the crossing is one hop per switch, inside
that grace.

Fire + Water + Earth. Motor challenge on: each hop has to be made inside the 1.5 s a stilt keeps standing,
and the key-holder has to switch at the right moment (see below). Every miss is a fall into the sludge and a
respawn at the nearest checkpoint (one on each bank and one on the island); nothing is ever lost.

## The machines

- **First pit (near bank to island):** four stilts, A B A B, one tile apart. A stands while its key is off,
  B while it is on. Between two stilts of the same half there are four tiles, which nobody jumps.
- **Its keys:** the **near key**, a heavy plate at the far end of the near bank (Earth), and the **water key**,
  a plate at the end of a crawlway under the island floor. The crawlway is one tile high (no jumping) and its
  floor is water, so only Water reaches that key. Its shaft is capped with a grating (drop with Down).
- **Second pit (island to far bank):** three stilts, A B A. Its keys: the **island key**, a heavy plate at the
  island's near end (Earth), and the **lava key** at the end of a lava crawlway under the far bank (Fire).
- Two keys of the same pit are simply added together (either one switches the pit), so whoever is on the bank
  being left works it for whoever is crossing.
- The exits are on the far bank. Each player's gem: Water's in her crawlway, Fire's in his, Earth's over the
  middle stilt of the second pit.

## The intended solution

1. Water hops onto the first stilt (it stands while the key is off). Earth steps onto the near key: the B
   stilts come up at once, the A stilts start down. Water hops onto the B stilt while her A stilt still holds.
   Once her B stilt is all the way up, Earth steps off: the A stilts come up, the B stilts start down, and
   Water hops on. One more switch and she is on the island.
2. Earth sends Fire over the same way. **Fire has to go before Earth leaves the near key**: nobody else can
   ever press it.
3. Water drops through the grating into her crawlway (taking her gem) and works the water key for Earth, who
   crosses the first pit. Earth was stranded on the near bank until she got there.
4. Earth stands on the island key and sends Fire over the second pit, taking care to switch only when Fire's
   stilt is fully up.
5. Fire drops into the lava crawlway (taking his gem) and works the lava key: first for Water, who climbs out
   of her crawlway and crosses, then for Earth, who crosses last (taking his gem over the middle stilt).
6. Fire climbs out of his crawlway and everybody goes home.

The recorded solution takes 35.5 s; par is 100 s.

## Why each player is needed

- **Earth** is the only one heavy enough for the near key, so nobody leaves the near bank without Earth.
- **Water** is the only one who can reach the water key, the only key on the island side of the first pit,
  so Earth (who holds the near key) can never get off the near bank without her.
- **Fire** is the only one who can reach the lava key, the only key on the far side of the second pit; without
  it whoever works the island key is stranded on the island.
- Nobody can be their own ferry. A key is on its bank, and by the time its holder has stepped off it and run to
  the first stilt, the stilt they would need has finished going down (shortcut 2 below). So every crossing
  needs somebody else on a key, and each bank's last player needs a key on the far side that only one element
  reaches.

## The insight

A stilt that is going down is still there, and a stilt that is coming up is already there. So "switch" is not
"the floor is gone": it is "you have a stilt-height of time to change halves". The key-holder's part is to
wait until the stilt the walker is on is **all the way up** before switching again: a stilt switched back
half-risen holds its rider only for the half it rose, and the walker drops. Everything else follows from
whose key is where: the order of the relay (Earth sends both, Water fetches Earth, Earth sends Fire, Fire
fetches both) is forced by which keys each element can reach, not by the map.

## The interlock

Every crossing strands somebody. Earth is stranded on the near bank until Water has crossed and gone down her
crawlway; Earth's island key sends Fire on but leaves Earth needing Fire's lava key to follow; and Fire, the one
who fetches the last two, has to be in his crawlway, away from the exits, until both are over. The near key
also has to send Fire **before** Earth is fetched, because once Earth leaves the near bank nobody can press it
again.

## Likely failures and how players recover

- **Earth crosses the first pit early** (Water's key) and leaves Fire on the near bank: nobody can press the
  heavy near key for Fire. Recovery: Water works her key again and Earth crosses back, sends Fire, and is
  fetched again. Costs two crossings.
- **Switching too soon.** The key-holder steps back off the key before the walker's stilt has finished rising:
  the walker gets less than the full 1.5 s on the next switch and may fall. Respawn at the checkpoint and go
  again; nothing is lost.
- **Waiting too long on a falling stilt.** The walker dawdles after a switch and the stilt under them draws up.
  Same recovery.
- **Earth sends Water over the second pit instead of Fire.** Not a mistake at all: Earth's key can send both
  light players, and then Fire fetches Earth. What does fail is Earth sending only Water and then waiting:
  nobody on the far bank can reach the lava key but Fire.
- **Fire waits at his exit** instead of going down to the lava key: Water and Earth are stuck on the island.
  He has to go back down.

## Shortcuts that were closed

- **Two light players on the heavy near key** to send Earth first. A heavy plate reads the heaviest single body,
  so Fire and Water together are nothing to it. Scripted: Earth waits on the first stilt forever.
- **Earth works the island key for himself** and races the stilts, so that Fire is never needed at the far
  key. The island key is at the far end of the island, five tiles from the pit: by the time Earth has run to the
  edge and hopped twice, his B stilt has finished drawing up. Scripted: Earth dies on the middle stilt. The near
  key is four tiles from its pit for the same reason.
- **Hopping along one half** with nobody on a key: four tiles between stilts of the same half. Scripted: Water
  falls.
- **Into somebody else's crawlway:** both are one tile high, so nobody jumps over the liquid in them; walking
  in is death for everyone but the owner. The crawlway openings are gratings, so nobody falls in by accident.
- **Two players on one stilt, head jumps:** a jump from a partner's head goes higher, not further; four tiles
  stays out of reach.

## Kinship with the campaign

The nearest campaign level is **Relay** (l60, Fire + Water + Earth): each player holds a bridge for someone
else and then runs. In Relay the bridges are held by plates and released by timed buttons, and the window is a
clock that runs out once. Here the window is a property of the floor itself: a stilt's height is its clock,
the floor you stand on is the one that is leaving, and every switch is both a gift and a countdown. Relay's
order is one pass along the line; here it is a ferry relay around two pits where each bank's keys belong to
different elements.

What I tried to invent first: this is the invented idea (`stilt-stands-as-long-as-it-is-tall`, coined for
this level), measured with a probe before building: a twelve-tile door held Fire for 89 ticks after its key
turned, and Fire landed on the inverted door the moment it began to close.
