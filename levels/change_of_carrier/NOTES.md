# Change of Carrier

**Introduces:** a wind that only its own carrier can stand at the foot of, so Earth (who never flies) has to be handed from Water's head to Fire's halfway up, and the second carrier's clock is a floor below him, so every try at the far wind is a run.

Four players, motor **on**. Solved in 32.3 s; par 65 s.

## The map

Three floors. On the **ground floor**, Water, Earth and Air start in the west hall; Fire starts alone in his room to the east. Between them rises **wind A** (a 2.7 gale, two tiles wide) from a foot of water at the end of a two-tall water tunnel, up to a one-way cap in the floor of the **middle floor**. Wind A blows while **Water's clock** runs: a timed button (360 ticks) in her tunnel, which only she can stand in. On the middle floor, a two-tall lava tunnel leads east to the foot of **wind B** (2.7, two wide), which rises to a cap in the **top floor**. Wind B blows only while **Fire's clock** (a timed button in his room on the ground floor, 470 ticks) runs **and Air's turbine** on the middle floor turns. Fire's clock also runs his own **flue**, a one-wide wind from a lava foot in his room up into the lava tunnel. A lift runs between the middle and top floors; it comes down while something heavy stands on the **scale** on the top floor and goes back up when the scale is left.

## The intended solution

1. **Air first.** Air climbs onto Water's head at the tunnel mouth. Water wades in, presses her clock on the way past and wades on to the foot of wind A, which lifts the pair to the middle floor (about 2 s for the ride, 120 ticks from the press to the cap). Air steps off and stands at her turbine.
2. **Water goes back down** through the cap (her own water catches her) and wades out.
3. **Earth.** Earth climbs onto Water; she presses again and rides up with him. He steps off and waits at the mouth of the lava tunnel.
4. **Fire's run.** Fire, down in his room, presses his button, rides his flue up into the lava tunnel, walks back out to the mouth, Earth climbs onto his head, and Fire wades the lava to wind B, which takes them both to the top floor. This all has to happen inside Fire's 470-tick clock (with Air holding her turbine throughout).
5. **The lift.** Earth steps onto the scale: the lift comes down to the middle floor. Water and Air step on. Earth steps **off**, and the lift carries them up.
6. Everyone walks into their door on the top floor.

## Each player's role, and why each is needed

- **Water** is the only one who can wade to wind A or press its clock. She carries both passengers up it, one trip each: the tunnel is two tiles high, so a stack of three never fits.
- **Fire** is the only one who can wade to wind B or reach his own button and flue. He carries Earth up the second wind.
- **Earth** is the passenger who never rises by himself (Earth alone is never lifted by any wind), and the only one heavy enough for the scale, so the lift that brings Water and Air up exists only because of him.
- **Air** is the only one who can turn the turbine wind B needs, so she has to be carried up before Fire's run and stay at her turbine through it.

`check` confirms that the level cannot be finished while any one of them idles in their door.

## The insight

Each wind takes only one carrier, the owner of the liquid at its foot, and Earth only ever rises as somebody's passenger. So he has to **change carriers on the landing** between the winds. The second carrier cannot wait the clock out: his button is a floor below, so every try is a run (button, flue, back for Earth, across the lava, up). The other half is counting heads: wind B needs Air's turbine on the middle floor during that run, so Water has to ferry *both* passengers up before Fire may start.

## The timed window and the precision moments

- **Fire's run** is the one precision moment. Measured by delaying Fire after his press: he can stand still for **150 ticks (2.5 s)** and still make it; at 160 he does not. That spare time is after a run that also includes Earth climbing onto his head, so people will use some of it.
- **Water's clock** is a visible clock, not a precision moment: from her press to the cap takes 161 ticks with Earth aboard and 120 with Air, out of 360, so she has **3.3 s** to spare with Earth.
- No partners have to jump in sync anywhere.

## Likely failures and how players recover

All four are proven to recover in place, with nobody dying, in `recovery.mjs` (`node levels/change_of_carrier/recovery.mjs`).

- **Fire is too slow** after his press: wind B dies under the pair and they fall back into its lava foot (Fire is on his own liquid and Earth stays on his head). Fire walks Earth back out to the tunnel mouth, drops down his flue's cap into his room, and runs again.
- **Fire runs before Air is at her turbine** (the natural mistake if Water brings Earth up first): wind B never starts. The same way back as above, once Air is up.
- **Water dawdles** after pressing: wind A dies under her halfway up, and she and her passenger fall back into her water. She wades back to the button and goes again.
- **Earth steps off the scale too soon**: the lift goes back up empty. He stands on it again.
- **Someone stands in the lift's notch** on the middle floor when the lift comes down: it rests on them and waits (lifts never crush), and they step out once it goes back up.
- **Water stays on the middle floor** after bringing Earth up, then has nothing to do. The lift is the way up for her and Air, and only Earth can call it.

Nobody can be stranded. Water can always drop back down wind A into her own water. Fire can always drop down his flue into his own lava. Air and Earth are only ever carried upwards, to where they are needed next. Earth on the top floor waits at the scale.

## Shortcuts that were closed

Three are scripted in `solution.mjs` as `shortcuts`, and `check` fails if any of them finishes the level:

- **Air jumps along the water tunnel into wind A by herself.** The tunnel is six tiles of water under a two-tile roof, where Air's hop covers about two. She drowns.
- **Fire's run with nobody at Air's turbine.** Wind B needs both inputs (`required: 2`), so it never blows and the pair wait at its foot.
- **Fire stands on the scale instead of Earth.** The scale is heavy and Fire is light, so the lift never comes.

The others, reasoned:

- **Fire carrying Earth up wind A, or Earth taking Fire's flue.** Fire's room is reached only through his own flue, which no stack can enter.
- **Water carrying Earth up wind B.** Its foot is lava.
- **Water carrying both passengers in one trip.** A three-stack does not fit the two-tall tunnel.
- **Waiting out the clock at wind B's foot.** Fire's button is on the ground floor and only Fire can reach it, so any new clock means a new run.
- **Boosting from floor to floor.** Every floor is sealed by rock. The only openings are the two winds (each reached only through a liquid), Fire's one-wide flue (a lava foot), and the lift shaft, which the lift platform plugs whenever it is not called.
- **No doors**, so `check` lists no gate that a head can hold open.
- **The flue cap in the lava tunnel** is a stepping stone Water or Air could hop onto. From it, wind B is two lava tiles further on. Water can't cross that under the two-tile roof. Air could only use it while wind B blows, and that needs her at her turbine eleven tiles away (it keeps the wind going for just 60 ticks after she leaves). Water or Air could also ride Fire's head up wind B instead of taking the lift; that costs Fire another run and skips nothing the level needs.

## Length

Solved in 32.3 s. The bare core (Water carries Earth, hand-over, Fire carries Earth) ran about 22 s. The phases that make up the rest are puzzle, not walking. Air has to be ferried up first because the far wind needs her turbine. Water has to go back down between her two passengers. And the lift has to be called and then sent by stepping off. A draft where the lift ran down to the ground floor instead (24.5 s) was dropped: Water and Air simply waited at the bottom for it, which was waiting, not puzzle.

## Kinship with the campaign

The nearest campaign levels are **Bucket Brigade** (pass one crate through four liquids, each carried only through its owner's) and **Elementarium** (wings sealed by one element's liquid; carry a friend in). Both share the rule that the liquid picks the carrier. Here the carrying is upward, through winds, and the passenger is a player who can't fly and still has a job of his own at the top. The handover happens on a landing between two winds, and the second carrier's clock starts a floor below him, which turns every attempt into a run. Nothing in the campaign carries Earth up a gale on someone's head as its puzzle.

Novelty: `node tools/novelty.mjs change_of_carrier` reports **PASS (invented)** for the new key `wind-foot-picks-the-carrier`.
