# Tare

**Introduces:** a scale that weighs only feet. A light plate and a heavy plate lie on the same four tiles in front of a gate over a sludge sill. The light plate opens the gate. The heavy plate vetoes it (a second door in the same doorway, wired inverted) and opens the store door far across. So the gate opens for anyone light and slams in Earth's face. The store, where Water's freeze pad is, is open exactly when the gate is shut. Earth gets through only riding a light partner's head, and whoever keeps the store open from the scale is left behind alone, until someone comes back for him.

Elements: Fire + Water + Earth. Motor challenge: off. No window, no jump wider than a one-tile sill, every door held or latched, every mistake recoverable (see `recovery.mjs`).

- Sign at the start: "The scale weighs only feet."
- Hints: (1) watch the gate when Earth steps onto the scale, and the store door far across; (2) the scale weighs only feet, so a rider on a head is not weighed; (3) Earth keeps the store open while Water freezes the pool for Fire; Fire lights the torch, so Water can come back through the gate and carry Earth out on her head.

## The map

From left to right:
- **The hall.** Everyone starts here. The **scale** is four tiles of floor (x 8–11) right in front of the **gate** (x 12, six tiles tall, over one tile of sludge).
- **The antechamber** past the gate. Earth's door is here (x 15), and the **torch** hangs at x 16.
- **The pool** (x 17–21), Water's own water under a roof one tile high: nobody jumps it and nobody rides across it on a head.
- **The far bank**, with Fire's and Water's doors. At its end is the **store** (door x 33, also over a sludge sill) with Water's **freeze pad** (x 37). The pad freezes the pool, which stays frozen 8 s after Water leaves it.

## The intended solution

1. **Water walks over the scale and hops through the gate.** Her feet are light, so it opens for her. She walks across her own water to the store door.
2. **Earth stands on the scale.** It reads heavy: the store opens and the gate shuts.
3. **Water hops into the store and stands on the freeze pad.** The pool freezes.
4. **Earth steps off the scale.** The store shuts with Water inside, on her pad. Nothing heavy is on the scale now, so the gate can open again.
5. **Fire walks over the scale and through the gate.** He takes his gem, **lights the torch** and walks over Water's ice to the far bank.
6. **Earth stands on the scale again**, and the store opens. Water takes her gem and hops out.
7. **Earth steps off.** Now nobody light is left in the hall to open the gate for Water, but the torch is a light input that never goes out. It holds the gate for anyone the scale does not veto, so **Water comes back through the gate** into the hall.
8. **Earth climbs onto Water's head. Water walks over the scale** (it weighs her feet: light) **and hops the sill with Earth aboard.** Earth jumps off her head for his gem and steps into his door. Water walks home across her pool.

About 24 s scripted. Par is 50 s: twice the solution, rounded up to the next 5 s.

## Why each player is needed

- **Earth** is the only heavy body. Only he can make the scale read heavy, and that is the only thing that opens the store, where the freeze pad is. Without him the pool never freezes and Fire never crosses (`check`: the level can't be finished while Earth waits at his door).
- **Water** is the only one who can freeze the pool, the only one who walks on it unfrozen to reach the store, and the carrier who takes Earth out (`check`: not finishable without her).
- **Fire** is the only one who can light the torch. The torch is the only light key that stays behind on the hall side once Water has gone. Without it, Water can never come back through the gate for Earth (`check`: not finishable while Fire waits at his door). Fire is also the one who needs the ice.

The roles cannot be swapped. The pad answers only to Water, the torch only to Fire, and the scale reads heavy only for Earth.

## The insight

The scale weighs **feet**: a body standing on someone's head is not on the plate. So Earth, who shuts the gate by stepping on the scale, goes through it standing on Water, whose feet open it.

That much is the trick. The puzzle is around it. Earth is also the only key to the store, and the store is open exactly when the gate is shut. So the one who holds the store open for Water can never leave with her: he is left alone in the hall, too heavy to open the gate. Water has to **come back** for him. With nobody light in the hall, she can only get back through the gate if somebody left a light key on the hall side beforehand. The torch is that key, and Fire has to light it, for a partner who is not even in the hall yet.

The one sentence: *the scale weighs only feet, so the heavy one rides out on Water's head, but first somebody has to leave a light key behind so that she can come back for him.*

## The design requirements, answered

- **Steps that depend on each other:** Water through; Earth on (store opens); Water on the pad; Earth off; Fire through; torch; Fire over the ice; Earth on; Water out; Earth off; Water back; Earth aboard; through together. That is thirteen steps, each impossible earlier.
- **States of the map:** the gate open for light / the store open (Earth on the scale) / the pool frozen / the torch lit (the gate open from the far side).
- **Two mechanisms that interact:** the scale's two readings drive two doors in opposite senses, and the freeze pad behind one of them is what the crossing through the other needs.
- **Interlock:** stepping off the scale shuts Water in the store, and stepping on shuts the gate. Every act of Earth's opens one way and closes the other.
- **Counter-intuitive step:** Water, safely across and free, has to walk back into the hall. And Fire lights a torch that does nothing for himself.
- **One resource, several claims:** the scale. Heavy for the store, light for the gate, never both at once.
- **Plausible wrong plans** (each recoverable, see below):
  1. *Earth walks through once the torch is lit.* The scale shuts the gate in his face: the torch only adds a light input, and the heavy veto is a second door.
  2. *Water carries Earth out first, to get it over with.* Now nobody can make the scale heavy, and the store never opens.
  3. *Water ferries Fire across her pool, so nobody needs the store.* The roof over the pool scrapes Fire off into the water.
  4. *Fire carries Earth out instead of Water.* Water is then shut in the store with nobody on the scale.
- **The order is not readable off the map:** nothing on the map says Water must come back, or that the torch is for her.

## Likely failures and how players recover

All of these are scripted in `recovery.mjs` and win with nobody dead.

1. **Water carries Earth through at the start.** Earth is across, the scale is empty, and the store can never open. Fire steps onto the scale (light: the gate opens), and Earth hops back west. He lands on the scale only after he has passed the gate. The level carries on, with Water already across.
2. **Fire carries Earth through while Water is shut in the store.** Fire lights the torch. With the torch lit and nothing heavy on the scale, the gate is open, so Earth hops back onto the scale and the store opens for Water.
3. **Fire goes home without lighting the torch.** Water comes out and cannot get back through the gate. Earth stands on the scale again, Water goes back to her pad, and Fire walks back over the ice to the torch.
- **Earth stepping off while Water hops the store sill.** The store door is six tiles tall, so it takes over half a second to come down to head height. That is longer than the hop.
- **A pair hopping the gate before the torch is lit.** The gate starts to close as soon as the carrier's feet leave the scale. It is six tiles tall, so a rider still clears it (case 1 proves it).

No state is a dead end. The torch is reachable from the antechamber, so whoever is stranded east of the gate can always be let back: Fire lights the torch from the antechamber, or someone light stands on the scale. The store opens whenever Earth gets back onto the scale.

## Shortcuts that were closed

All are scripted in `solution.mjs` (`shortcuts`), and `check` fails if one finishes the level.

- **Earth walks through the gate the torch holds open.** The gate is two doors in one doorway. The torch drives only the light one, and the heavy plate drives the inverted one, so Earth on the scale shuts it whatever else is on. Fails: the gate never opens for Earth.
- **Holding the gate with a head** (the `?` notes on `gateLight` and `gateHeavy`). There is one tile of sludge under the gate. A holder can stand at the lip with the door resting on her head, but then she cannot hop on (no headroom), and nobody can pass her. Script: Water at the lip, Earth behind her. Fails: Water cannot rise with the gate on her head.
- **Earth jumps over the scale** without touching it, from heads standing off it, while the torch holds the gate. The scale plus the sill is five tiles. Script: a tower of three, Earth on Fire on Water, and Earth lands on the scale at x 10.5. The gate shuts.
- **Water ferries Fire across her pool.** The pool's roof is one tile high, so Fire is scraped off into the water. Fails: Fire dies at the mouth of the roofed pool.
- **Holding the store open with a head.** Sludge under the store door. `check` no longer reports it as holdable.
- `check`'s "can jump over door" warning does not fire: the gate and the store reach the rock roof.

## Length

The solution runs about 24 s, under the 30 s mark. Further phases tried:
- **A boulder lying on the scale at the start.** It would teach the veto and offer a heavy stand-in for the store. Rejected: it is one push, it vetoes the gate while it sits there, so it never helps, and a boulder pushed the wrong way floats in the sludge sill and jams the gate for good.
- **A crate instead of the torch**, as the light key left behind, floated out of a lava canal by Fire before he leaves. Rejected: a crate on the scale is a pedestal. Earth standing on it is not weighed, so the crate would carry him out instead of Water. And a crate pushed into a corner of the canal was a soft-lock.
- **A one-way lava crawl** under the hall for Fire to come back. Rejected: nobody can jump in a one-tile crawl, so it had no way up, and moving the torch beside the gate made it unnecessary.

None of these was puzzle. Each phase that remains is.

## Kinship with this repo and the campaign

- **Kissing Gate** (`kissing_gate`, 3p, the nearest by core tag) is the mirror image: a heavy cell that lets light partners through only on Earth's head, one way. Here the gate lets everyone light through both ways and Earth through only on a *light* partner's head. And the puzzle is not the ferrying. It is that the scale which lets Earth out also holds the store, so the keeper is stranded and must be fetched, and the fetch needs a light key left behind.
- **Campaign, Totem** (gates that open for a tower of the right shape) and **Assay** (a scale that opens a gate). In Totem a tower is built to *reach*. Here the tower is built to *not be weighed*. In Assay the scale is a weight to make up. Here it is a weight to avoid, and its two readings drive two doors at once.
- The name is not a campaign name. A tare is the weight of the container, which a scale ignores, and Water is Earth's container here.
