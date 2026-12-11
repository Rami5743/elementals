# Back of the Queue

**Introduces:** a tunnel where nobody can pass anybody, whose only overtaking lane is to fall through somebody's home and climb round to the back, and the trapdoor you fall through opens only for whoever is standing between the two people holding it.

Fire, Water and Earth (motor off: nothing to time, nothing to aim, nothing that kills).

## The map

A tunnel one tile high runs along the middle of the screen. Nobody can jump in it, so nobody can climb on anybody or hop past anybody: the three are a queue. In its floor are three trapdoors, each over a pit with one player's door at the bottom:

- **Fire's trapdoor** has a plate one tile to its left and another one tile to its right, and opens only while both are held.
- **Water's trapdoor** has Earth's heavy plate one tile to its left.
- **Earth's trapdoor**, at the far right, opens while somebody lies in Fire's bed: a plate under Fire's door, at the bottom of his pit.

Beside every door, the pit has a shaft that drains into a gallery underneath (also one tile high), and the gallery leads to a chimney of one-way ledges that climbs back up to the left end of the tunnel. Whoever falls through a trapdoor and goes round comes back at the left end: the back of the queue.

The three start in the tunnel in the order Fire, Water, Earth, from the left.

## The intended solution

1. **Water goes round.** Fire walks to the left plate of his own trapdoor, Water stands on the trapdoor, Earth on its right plate. It opens and Water falls through, down Fire's shaft, along the gallery and up the chimney. The queue is now Water, Fire, Earth. (Her gem lies in Fire's bed: she can land on his side of the trapdoor, take it, and walk on into the shaft.)
2. **Fire goes home.** Fire steps off the left plate onto his trapdoor; Water comes up behind him onto the left plate, and with Earth still on the right plate it opens. Fire falls into his bed, and Earth's trapdoor opens.
3. **Earth goes round, through its own home.** Water needs Earth's heavy plate to her left, but Earth is to her right and nobody passes anybody. The only open trapdoor Earth can reach is its own. Earth falls into its own home, walks out down its shaft and climbs the chimney. The queue is now Earth, Water.
4. **Water goes home.** Water walks to her trapdoor, Earth follows onto the heavy plate behind her, and she falls home.
5. **Earth goes home** through its trapdoor, still held open by Fire lying in his bed.

Five moves is the minimum from the start (exhaustive search of the queue states, including parking anybody in anybody's pit). Solved in 31.1 s with all three gems; par 65 s.

## Why each player is needed

- **Fire** is a holder of his own trapdoor while Water goes round, and once home he is the key that holds Earth's trapdoor open for the rest of the level.
- **Water** is the one who has to go round first (only the player between the two holders can fall through), then she holds the left plate for Fire.
- **Earth** is the only one heavy enough for Water's plate, so it has to end up behind her, and it can get behind her only by using its own home as the overtaking lane.

`check` confirms that the level cannot be finished while any one of them waits in their door.

## The insight

The order of the queue is the puzzle, and the trapdoors are the only places it can change. Only the player standing between two holders ever falls through, so **to reorder the queue, you send the middle one round**. And Earth's door is not only its home but its way to the back of the queue: **Earth has to go home too early, on purpose, and climb out again.**

The forced order is not readable off the map: the plates say who must stand where, but the queue they start in is the wrong one, and working out who goes round, through whose trapdoor, and when, is the whole level.

Hard requirements (`references/difficulty.md`):

- Steps that depend on each other: Fire to the left plate, Earth to the right plate, Water onto the trapdoor and round, Fire onto his trapdoor, Water onto the left plate, Fire home (Earth's door opens), Earth into its home and round, Water onto her trapdoor, Earth onto the heavy plate, Earth home: ten, each impossible before the one before it.
- States of the map: the start queue (Fire, Water, Earth), the queue after Water's round (Water, Fire, Earth), Fire home and Earth's door open, the queue Earth, Water, then the last two homes.
- Two mechanisms whose interaction is the puzzle: the held trapdoors and the no-passing loop. Each trapdoor both changes the queue's order and is unlocked by it.
- Interlock: every player who goes home takes a holder away from everybody still out, and Fire going home is also what opens Earth's door.
- Counter-intuitive step: Earth falls into its own home and leaves it again. Its door is open and it is standing next to it, and staying there is exactly wrong.
- One resource, several claims: Earth's body is wanted on Fire's right plate, behind Water at her heavy plate, and in its own home.
- Two plausible wrong plans (below), each recoverable in place at a cost in time.
- One sentence: *nobody can pass anybody, so to get to the back of the queue you fall through somebody's home and climb round.*

## Likely failures and how players recover

Nothing in the level can kill (there is no liquid anywhere), every pit drains to the gallery, and the chimney always climbs back, so every mistake costs a walk round and never the level. Exhaustive search over the queue says the level is winnable from every reachable arrangement. `recovery.mjs` plays the two most likely mistakes and wins from both:

- **Earth goes home as soon as its door opens** (after Fire is home) and waits there. Water stands on her trapdoor and nothing happens: the heavy plate is to her left and nobody heavy is there. Earth climbs out down its own shaft and comes round behind her. That is the intended solution with a wait in it; the mistake teaches the trick.
- **Water lands on Fire's side of his trapdoor and stays in his bed.** Lying there holds Earth's trapdoor open, and Earth hurries home through it, leaving Fire alone in the tunnel where nothing he can stand on opens anything. Recovered in seven moves: Earth climbs out and comes round; Fire drops through Water's trapdoor over Earth's plate and comes round; Water leaves Fire's bed and comes round behind him; then the last three moves of the solution.
- **Trying to put Fire in the middle at the start**: impossible, he is at the left end, and the only trapdoor anybody can use there is Fire's, with Water on it. This is the first thing a group sees, and the reason they look for a way to change the order.
- **Water walks to her trapdoor ahead of Earth** after Fire is home: Earth cannot get to the plate behind her. Same recovery as the first mistake.

## Shortcuts that were closed

- **Running off your own plate into the trapdoor.** Fire on the left plate and Water on the right one open Fire's trapdoor; if Fire could step from his plate straight into the hole, Water would never need to go round. A rock tile lies between every plate and its trapdoor, and a trapdoor shuts from its hinge on the left at 4 px a tick, faster than anyone walks, so a holder who lets go arrives on a closed trapdoor. Scripted as a shortcut; `check` reports it fails because the hole shuts first (Fire ends up standing on the trapdoor).
- **Passing in the tunnel, the gallery or the chimney.** The tunnel and gallery are one tile high, where a jump is blocked outright, and the chimney is one tile wide with its top cell closed above, so nobody can get round anybody there. (The one exception is under a shaft, below.)
- **Climbing back up a shaft into a pit**, to reach a home from below: from the gallery floor to a pit floor is five tiles, out of everyone's reach.
- **Two players in the gallery together.** Under a shaft a player can jump up into it and let a partner walk underneath, so two players going round together could change places. The search with free reordering in the gallery still needs the same five moves from the start, so it skips nothing.
- **Standing in Fire's bed instead of Fire.** Anybody lying there holds Earth's trapdoor open (Water's gem is there). The search allowing this is still five moves from the start; it only matters in the recovery above.
- **Gates held open:** the trapdoors are horizontal and nobody can stand in their row, so `check` lists no held gates.

## Kinship with the campaign

Nearest are **Fault Line** (smash through the floor, then hold three plates at once) and **Portcullis** (each plate is far from its gate; somebody keeps the gate from shutting). Both are about holding plates for a partner; here holding is never the hard part. The puzzle is the queue: the only way to change who stands next to whom is to fall through a held trapdoor and climb round, and only the one between the holders can fall. No campaign level has a no-passing tunnel or a loop as its overtaking lane.

At three players in this repo, the nearest ideas are `siding-is-a-stack` (a one-tile tunnel whose order changes only in sidings, last in first out) and `no-overtaking`. Here there are no sidings: the queue changes by rotation (fall out, rejoin at the back), each rotation is paid for with two holders, and a home is the lane. `novelty.mjs` passes it as invented (`only-the-middle-falls-through`, coined for this level). Its warning about Featherweight's core (`trapdoor-held-by-the-other-side-of-the-party`) is about the words, not the idea: Featherweight is a rope trapdoor held by the weight of the party on the other platform, with no queue in it.

What I tried to invent first, and why it was dropped: a torch that Fire lights and Water puts out (measured: a lit torch stays lit when Water walks through it), and a seesaw laid over a pit as a road that is level only on a tie (measured: walking from the sunk half onto the raised one drops Earth through, which is too fragile to build a motor-off level on).

## Review checklist

1. Campaign idea? No: no campaign level has a queue or a loop as its overtaking lane (see above).
2. One barrier per element? There are no element barriers at all.
3. Order forced? Yes, by exhaustive search: five moves, and the start has exactly one useful move.
4. Invisible rule? The rules are visible: one-tile tunnels (nobody jumps, and the sign says nobody passes), a plate beside each trapdoor. The plate in Fire's bed is the least visible key, but Earth's trapdoor visibly opens the moment Fire lands, and the third hint names it.
5. Quirk as the whole level? No, the queue logic is the level.
6. Interchangeable roles? Earth is not (the heavy plate). Fire and Water differ only in where their homes are, one such pair; with no liquids, the level is about bodies more than elements, and says so.
7. Bookkeeping? Three trapdoors and four plates; the thinking is about who stands next to whom.
8. Padding? The walks are the moves: each trip round is one rotation of the queue. 31 s.
9. Demanding ending without retry? Nothing is demanding; the last move is walking into an open hole.
10. Gems: one each. Fire's at the far left end of the tunnel, Water's in Fire's bed, Earth's at the far right end before anybody holds anything.
11. Name: not a campaign name (`tools/audit.mjs --fast`).
12. Gate held with a head: no upright gates.
13. Rider on a head: impossible under a one-tile roof.
14. Plate on a one-way ledge: none; every plate stands on rock.
15. Too long or abstract: 31 s. It is a permutation puzzle, kept physical: a queue in a tunnel.
16. Nothing but the solution: two plausible wrong plans (Earth stays home; Water stays in Fire's bed).
