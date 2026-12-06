# Crossed Hatches — notes

**Introduces:** hatches that cross the liquids. Every way down is a hatch its owner cannot open,
and the top of Fire's can only be reached through his own lava, so the partner who has to open it
can never do so from above: she must be let down first and open it from underneath.

Fire + Water + Air, motor off. Solve 25.0 s (par 50 s). One gem each.

## The map

- **Hall** (rows 6–8, floor 9). Everyone starts here.
- **Water's hatch**: a trapdoor in the hall floor at x 12, opened for good by the **lamp** (a
  torch) at x 14. Under it is a rock nook, then Water's **crawl**: a tunnel one tile high whose
  floor is water (x 14–26), ending in the **pocket** (x 27–28, two tiles high, rock floor).
- **The sluice**: a one-tile door in Water's crawl at x 25, wired *inverted* to Air's seat.
- **Air's seat**: a plate over a single tile of mist at x 4. Only Air can stand there. It opens the
  **tunnel gate** (x 17) and shuts the sluice.
- **Fire's hatch**: a block of flames at x 28, in the floor of a one-tile anteroom at the end of
  the **lava tunnel** (x 17–26, one tile high, lava floor). Directly under it is the pocket.
- **Fire's lava path** from the pocket (x 29–35) to a **gale** (strength 2) up a shaft to the
  **corridor** (rows 2–3), which runs back left over everything, past the **torch** at x 24, and
  drops through a hole at x 3 into the hall. **Air's hatch** (x 1, a shaft down to Air's room,
  mist under the shaft) needs two keys at once: the torch, and Fire standing at home (a plate in
  his exit at x 31).

## The intended solution

1. **Fire lights the lamp** (x 14). Water's trapdoor opens and **Water goes down first**, through
   the nook, along her crawl, past the sluice, to the pocket under Fire's flames.
2. **Air waits until Water is past the sluice**, then sits in her mist seat. The tunnel gate
   opens (and the sluice shuts behind Water).
3. Fire walks the lava tunnel and stands on his flames. Air may get up now.
4. **Water jumps into the flames from underneath.** They go out; Fire drops into the pocket
   beside her. (Her gem was inside the flames.)
5. Fire walks his lava path to the gale, rides it up, walks the corridor back past the torch,
   which **opens Air's hatch**, and drops into the hall at x 3.
6. **Air sits in her seat again** to open the tunnel for Fire's second trip. Fire walks it, drops
   through the open anteroom into the pocket, and goes home along the lava.
7. With Fire standing at home, Air's hatch opens. Air drops into her room. Everyone is home.

## Why each player is needed

- **Fire** is the only one who can light the lamp (Water's way down) and the torch (Air's way
  down), and the only one who can walk the lava tunnel and the lava path to the gale.
- **Water** is the only one who can put out flames and the only one who can walk her crawl, so
  she is the only one who can open Fire's hatch, and only from underneath.
- **Air** is the only one who can stand in the mist seat, so she alone opens the lava tunnel, and
  she has to do it twice, and choose the moment: not before Water is past the sluice, and not to
  leave for her own hatch before Fire has been through the second time.

## The insight

The obvious plan is "Water puts out Fire's flames, Fire opens Water's hatch". It is backwards:
Water cannot reach the flames from above (the only way there is lava), so **she has to go down
first and open Fire's way from below.** The second insight is Air's: her seat opens one door and
shuts another, so *when* she sits matters, and the moment the torch opens her own hatch is not the
moment to leave.

## Likely failures and how players recover

- **Water heads for the flames through the lava tunnel**: she dies on the lava (a visible
  liquid; it costs the restart, and it is the lesson of the level).
- **Air sits straight away**: the sluice shuts in front of Water. Air gets up, Water goes through,
  Air sits again. Costs seconds.
- **Fire waits on his flames before Water is down**: nothing happens until Water comes round
  underneath; he can walk back out while Air holds the gate.
- **Air goes for her hatch as soon as the torch is lit**: it stays shut, because its second key
  is Fire standing at home, and Fire is in the hall waiting for the tunnel. She walks back to her
  seat. This is why the hatch has two keys: with the torch alone, leaving early would strand
  Fire for good.
- **Fire walks into Water's open trapdoor**: the nook under it is rock, so he only drops a tile
  and jumps out (his gem is down there).
- Anyone missing a timing: nothing in the level is timed.

## Shortcuts that were closed

All are scripted in `solution.mjs` under `shortcuts` and fail in `check`:

- *Water walks the lava tunnel to put the flames out from above* — she dies on the lava.
- *Air takes her hatch before the torch is lit* — the hatch only opens on the torch.
- *Air sits in her seat straight away and stays* — the sluice shuts Water out of the pocket.
- *Air goes for her hatch as soon as the torch is lit* — the hatch waits for Fire to be home, and
  Fire waits for the tunnel.
- **Gates held open (`?` notes).** `check` lists two:
  - *Tunnel gate (x 17), held by Fire's head.* Only Fire can stand in the lava tunnel, so nobody
    can follow him through; and he cannot hold it for himself, because he is either under the
    gate or on his flames (or in the hall, on the way back), never both. It skips nothing.
  - *Sluice (x 25), held by Water's head.* Only Water can be in her crawl. If she is under the
    sluice when Air sits, she simply steps on through, which is the intended order anyway (she
    is at the sluice before Air sits). It skips nothing.
- *Riders on heads*: the crawl, the lava tunnel and the lava path are all one tile high, so
  nobody can ride on the one who walks their own liquid.
- *Reaching the corridor from the hall*: the hole is five tiles up. A stack (Air jumping from
  Water on Fire) can reach it, but there is nothing up there Air can use: only Fire lights the
  torch, and the gale shaft only leads down to lava.

## Weak points

- Solve time is 25.0 s, under the 30 s target: the level is a short chain, and Fire's second
  trip through the tunnel is partly walking.
- Air's job is two sittings and a choice of moment; it is the lightest of the three roles.
- Water's gem sits inside the flames, so her douse jump takes it: it rewards the move rather
  than a detour.

## Kinship with the campaign

Nearest: **Hot & Cold** (`t02_hot_and_cold`), where each element wades its own liquid to open
someone else's door. Here the openings are *ordered*: Fire's hatch can only be opened from
underneath, by the partner he has already let down, so the order is the puzzle. Hot & Cold's
three doors can be opened in any order.

I first tried to invent a doorstop held from mid-air (Air hovering in a draught under a gate) and
a stepping stone placed by a wader braking a rolling boulder; both failed in probes (a closing
door pushes a hovering player down, and a stone that rolls too far cannot be recovered).
