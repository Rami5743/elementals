# Rockfall: design notes

**Introduces:** a seesaw whose only counterweight is a boulder dropped onto it by a machine that takes a fixed time to deliver it. Only Earth can load the stone, so the stone can carry Earth only if Earth loads it, calls it, and then outruns it to the other pan.

Fire + Water + Earth. Motor challenge on: exactly one moment of time pressure (Earth's race, about two seconds of slack); every other step waits for the players.

## The map

- **The scale**: a ten-tile seesaw (`x` 4–13, level at row 14, `range` 8). The **near pan** (`x` 4–8, under the hoist's drop) and the **far pan** (`x` 9–13). Each pan sits flush with the tunnel floor when down (row 18), with the **approach** when level (row 14) and with the **summit** when up (row 10). Nothing else connects the approach and the summit: the lip is four tiles above the level pan, out of reach even from a partner's head.
- **The stone** (mass 3) starts on the hoist. On a seesaw it outweighs Fire + Water (2) and Earth (2), and is outweighed only by all three together (4).
- **The hoist** (`x` 1–2): a two-tile powered lift that climbs the shaft, runs right along row 3 and passes under a stone **comb** at (7, 2) that scrapes its load off, so whatever it carries drops into the near column onto the near pan. It needs two inputs: the timed **call button** at (4, 17) (920 ticks), and a **heavy** plate. Heavy plates line the whole shaft and the top run, so it only climbs with the stone or Earth aboard, and the moment the stone is scraped off it goes home.
- **The bay door** at (3, 15) is wired inverted to the same button: it is shut for the whole time the hoist can be away (the button's 920 ticks cover the climb and the return), so the stone can only ever be pushed into the bay onto the platform, never underneath it.
- **The tunnel** (row 18 floor) runs from the bay under both pans, through the **gate** at (15, 15), to two one-way gratings at `x` 21–22 that climb into the approach (rows 16 and 14). The gate wants both **summit plates** (21, 9) and (24, 9).
- **The summit** (row 10): the plates, a one-way **hatch** back down to the approach at `x` 26, the exits at 28–30 and Fire's lava nook at 36–37.
- **Gems**: Water's in the approach at (19, 13), Fire's over the lava at (37, 9), Earth's on the low grating at (21, 15), which only the race route passes.

## The intended solution

1. Water takes her gem in the approach; Fire and Water step onto the far pan. Two bodies against an empty pan: the far pan sinks into the tunnel floor, the near pan rises to the summit's height.
2. Earth presses the call button and walks east, across the sunk far pan, to the foot of the gate (out from under both pans).
3. The hoist climbs, runs along the top and the comb scrapes the stone off. It drops onto the raised near pan: 3 against 2, the near pan sinks and Fire and Water ride up to the summit.
4. Fire and Water step off onto the summit. Water stands on the far plate; Fire runs to the lava nook for his gem and back to the near plate. The gate opens.
5. Earth walks back onto the sunk near pan, east of the stone, and pushes it west into the bay as soon as the bay door reopens (the hoist is home by then). Earth steps back out of the bay.
6. **The race.** Earth presses the call button and runs: east along the tunnel, through the open gate, up the two gratings (gem), west along the approach and onto the level far pan, which sinks under Earth. The stone arrives on the raised near pan about two seconds later and throws Earth up to the summit.
7. Fire and Water step off the plates into their doors; Earth follows.

Recorded solution: 34.4 s. Par 100 s.

## Why each player is needed

- **Earth** is the only one who can push the stone, so Earth loads the hoist both times and is the only player who can haul the stone back off the near pan. Earth is also too heavy to ride with anyone: Earth plus one partner balances the stone, Earth plus two outweighs it.
- **Fire and Water** are the first ride's load. Neither alone is needed for weight (one light body is lifted just as well), but the gate on Earth's race route wants both summit plates held at once, so both have to be up there before Earth's ride, and neither can be the one left behind.
- Nobody else can press the button for Earth on the last ride: whoever presses it is below when the stone falls, and would need another ride, which only Earth can load.

## The insight

The stone can lift two of you or Earth, never all three, so it has to be spent twice, and the light pair has to go first: the last ride is always Earth's, because only Earth can load the stone, and the only way for the loader to also be the passenger is to beat the stone to the scale. Everything else (the gate, the plates) just makes sure the pair is up and holding the road open when Earth runs.

## Likely failures and how players recover

- **Everybody piles onto the far pan.** 4 against 3: the stone lands on the raised near pan and nothing moves. Anyone stepping off (the far pan is flush with the tunnel floor, so you just walk off) lets the rest ride. If Earth steps off, Fire and Water go up and the level continues as intended.
- **Earth rides first** (a partner holds the far pan sunk, Earth walks onto it from the tunnel, the partner steps off when the stone lands). It works, but the partner is left below, the gate needs two on the summit, and only Earth can reload the stone: Earth drops back down through the summit hatch, sends the pair up, and still has to race at the end. Time lost, nothing broken.
- **Only one light player rides the first fall.** The gate stays shut with one plate held. Earth hauls the stone and sends the other one up; one extra ride.
- **Earth loses the race.** The stone lands on the level near pan, the far pan rises empty. Earth can still jump onto it for the first few tenths of a second as it leaves the approach; otherwise the stone is on the sunk near pan again, Earth drops back through the open gate, hauls it into the bay and tries again. Every attempt is repeatable.
- **Pressing the button with the hoist empty** does nothing but shut the bay door for 15 seconds: the hoist needs a heavy load to move.
- **Standing under the hoist** stalls it until you step out (players stall a lift, they do not jam it).

## Shortcuts that were closed

- **All three on the far pan** (scripted): the stone cannot lift four, nobody reaches the summit.
- **Fire jumps up the hatch from Water's head** (scripted): the hatch is four tiles above the approach; a jump from a head tops out at 3.6.
- **Head-jumping from the level far pan to the summit lip**: the same four tiles.
- **Racing with nobody on the summit** (scripted): the gate stays shut and the only way from the tunnel to the approach is through it.
- **Somebody else presses the button so Earth can wait on the far pan**: possible, but it only moves the problem: that partner is below and needs a ride that only Earth can load. The final ride is always Earth pressing and running.
- **The stone jammed under the returning hoist**: impossible by construction (heavy-plate interlock plus the inverted bay door on the same timer). Without them, a stone pushed into the shaft while the hoist was away made the level unwinnable; that was found while building and is why both exist.
- **The hoist sent up empty**: needs a heavy load (stone or Earth) on the platform.

## Kinship with the campaign

Nearest is **Heavy Hearted** (`l07_heavy_hearted`): Fire, Water and Earth around a seesaw that only Earth's weight tips. There the weight is a player and the puzzle is getting Earth started; here the weight is a stone delivered by a slow machine, the scale carries any two light players or Earth alone, and the puzzle is the order of the two rides, with a race at the end because the loader is also the last passenger. Among this repo's levels, the rope ideas `brake-lets-the-loader-ride` and `loader-and-load-take-turns`, and the wind-up `turbine-self-timer`, answer the same "the loader can never ride" problem with a brake, by taking turns, or with a run-down after Air leaves; the closest at this player count is **Handbrake**, which brakes the rope so the loader can board at leisure. Here there is no brake and nothing waits: it is solved by a head start, the delivery machine is a clock, and Earth beats it.

What I tried to invent first: a rolling boulder as a seesaw's counterweight (it cannot roll onto a raised pan, so the riders decide where the runaway stops). The interaction proved erratic in the simulation (a stone straddling the two halves slipped through into the pit), so the stone is now carried and dropped instead.
