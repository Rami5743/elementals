// The vocabulary a level's design is described in.
//
// An IDEA is something a player could notice and describe: what the level is *about*. Ingredients
// — ice walls, turbines, cracked floors, liquids — are not ideas, and repeating them freely is
// fine. Two levels for the same player count may share ideas, but not the whole combination.
//
// Coining a new key is allowed and welcome: a key that is not in this table is, by definition, an
// idea nothing else has used. Add it here when you do, with a one-line note.
export const IDEAS = {
  // --- things a level can be about -------------------------------------------------------------
  'belt-filter': { kind: 'spine', note: "A belt whose speed sits between two elements' run speeds, so some can walk against it and some never can." },
  'belt-reverse': { kind: 'spine', note: 'One player decides which way everyone else is carried.' },
  'belt-cargo': { kind: 'spine', note: 'The belt moves an object, not a person: it has to be loaded, intercepted or let go at the right place.' },
  'hop-beats-belt': { kind: 'spine', note: 'A hop breaks contact with a belt that cannot be walked against.' },
  'lift-as-floor': { kind: 'spine', note: 'The lift platform is also the floor of a corridor, so sending it away takes the road with it.' },
  'lift-press': { kind: 'spine', note: 'A lift used as a jack: it raises an object into a switch hanging in mid-air.' },
  'lift-loop': { kind: 'spine', note: 'A loop lift that will not wait: boarding and unloading inside the pause.' },
  'lift-corner-path': { kind: 'spine', note: 'A shuttle whose path turns a corner, so it is bridge and lift at once.' },
  'fan-band': { kind: 'spine', note: 'One updraft that does something different to each element.' },
  'fan-passenger': { kind: 'spine', note: 'An updraft strong enough only if it carries the right pair.' },
  'glide-dismount': { kind: 'spine', note: 'Stepping off Air in mid-glide, which reaches a place Air itself cannot.' },
  'glide-passenger': { kind: 'spine', note: 'Air carries somebody across a gap nobody else can cross.' },
  'seesaw-balance': { kind: 'spine', note: 'A plank whose heavier half sinks: weight has to be arranged, and moving changes it.' },
  'pound-chain': { kind: 'spine', note: 'Several cracked floors stacked or offset, broken in one descent.' },
  'pound-to-move': { kind: 'spine', note: 'Pounding the floor out from under an object instead of under yourself.' },
  'boulder-float': { kind: 'spine', note: 'A boulder rests on the surface of a liquid; pushed in, it becomes floor.' },
  'rope-keeps-the-jumper': { kind: 'spine', note: 'A pulley goes on counting the weight of whoever jumped off it until they land somewhere else, so a draught that stops them landing keeps the rope loaded with nobody aboard.' },
  'boulder-carry': { kind: 'spine', note: 'Something that falls on a player rides on their head until a low roof scrapes it off.' },
  'one-way-press': { kind: 'spine', note: 'A closing door is the only thing that pushes an object through a one-way tile.' },
  'one-way-drop': { kind: 'spine', note: 'Down drops you through a ledge: a route that only runs one way.' },
  'freeze-bridge': { kind: 'spine', note: 'A pool frozen for a set time: the crossing is a countdown.' },
  'freeze-invert': { kind: 'spine', note: 'Ice until Water stands on the pad, and ice again the moment Water steps off.' },
  'invert-door': { kind: 'spine', note: 'A switch that shuts something as it opens something else.' },
  'quorum': { kind: 'spine', note: 'A gate that needs several keys on at once, so the holders cannot also be the runners.' },
  'shared-switch-two-gates': { kind: 'spine', note: 'One switch drives two barriers, so the ground between them has to be run.' },
  'timed-window': { kind: 'spine', note: 'A timed trigger and a distance: the window is the puzzle.' },
  'hold-switch': { kind: 'spine', note: 'A switch somebody has to keep holding, so that player cannot be the one who goes.' },
  'object-as-permanent-switch': { kind: 'spine', note: 'A crate or boulder stands in for the player who would otherwise have to stay put.' },
  'head-stack': { kind: 'spine', note: "A human ladder: a jump from a partner's head reaches a tile higher than any jump." },
  'turbine-out-of-reach': { kind: 'spine', note: 'A switch only one element answers to, placed where that element cannot get on its own.' },
  'torch-bridge': { kind: 'spine', note: 'A torch wired to something that exists only while it burns.' },
  'wide-door': { kind: 'spine', note: 'A door that opens sideways: a wall that becomes a bridge, or the reverse.' },
  'dark': { kind: 'spine', note: 'The level is dark; lit torches are the only light, and the map has to be learned.' },
  'liquid-lane': { kind: 'spine', note: "Each element wades its own liquid to something the others need." },
  'lock-per-element': { kind: 'spine', note: 'One barrier per element, each opened by exactly one of them.' },
  'crate-step': { kind: 'spine', note: 'A crate pushed into place as the step that makes a height reachable.' },
  'low-roof-no-jump': { kind: 'spine', note: 'A corridor one tile high: nobody can jump in it at all, so the answer must be a floor.' },
  'trigger-from-above': { kind: 'spine', note: 'A switch worked from one storey to open a route on another.' },
  'machine-strands-operator': { kind: 'spine', note: 'Whoever works a machine cannot leave the place they worked it from.' },

  // --- what makes it hard to think about -------------------------------------------------------
  'twist-stranding': { kind: 'twist', note: 'Whoever is stranded has to be freed by what their own work opened.' },
  'twist-undo': { kind: 'twist', note: 'Something switched on has to be switched off again before the level can end.' },
  'twist-sacrifice': { kind: 'twist', note: 'A resource is spent: once used, that route or object is gone for good.' },
  'twist-two-clocks': { kind: 'twist', note: 'Two timers that only work if they overlap.' },
  'twist-backwards': { kind: 'twist', note: 'A machine has to be used for the opposite of what it looks like it is for.' },
  'twist-order': { kind: 'twist', note: 'The order is forced and not obvious: one step makes an earlier one impossible.' },
  'twist-self-block': { kind: 'twist', note: 'The thing that helps you is also what is in your way.' },
  'twist-setup': { kind: 'twist', note: 'Nothing can be attempted until a long setup is finished, and it cannot be undone.' },
};

/** Ingredients, as opposed to ideas: repeating these is free and is never a novelty problem. */
export const SUPPORTS = [
  ['icewall', ['ent:ice'], 'Ice three tiles tall under rock: Fire only.'],
  ['firewall', ['ent:firewall'], 'Flames three tiles tall under rock: Water only.'],
  ['cracked-floor', ['ent:cracked'], 'A cracked floor: Earth only.'],
  ['turbine', ['ent:turbine'], 'A turbine: Air only, wherever it is.'],
  ['heavy-plate', ['opt:heavy-plate', 'ent:plate'], 'A heavy plate: Earth, a boulder, nothing lighter.'],
  ['own-liquid', ['tile:lava', 'tile:mud', 'tile:mist'], "A stretch of one element's own liquid."],
  ['crate-weight', ['ent:box', 'ent:plate'], 'A crate holding something down.'],
  ['torch-trigger', ['ent:torch'], 'A torch as a trigger only Fire can set off.'],
  ['lever-relay', ['ent:lever'], 'A lever somewhere only one player can reach.'],
];

export const TERRAIN = [
  ['sludge-pit', ['tile:sludge'], 'Sludge: lethal to everyone, so a fall is a real loss.'],
  ['water-channel', ['tile:water'], 'Open water: Water wades it, everyone else drowns.'],
  ['lava-moat', ['tile:lava'], 'Lava: Fire wades it.'],
  ['mud-bed', ['tile:mud'], 'Mud: Earth wades it.'],
  ['mist-shaft', ['tile:mist'], 'Mist: Air wades it.'],
  ['slopes', ['tile:slope'], 'Slopes: things roll, and a run-up gets longer.'],
  ['one-way-ledges', ['tile:one-way'], 'One-way ledges: up through them freely, down only on purpose.'],
  ['low-roof', [], 'A corridor one tile high.'],
  ['tall-shaft', [], 'A vertical shaft several storeys deep.'],
  ['two-storeys', [], 'An upper and a lower route that see each other but do not connect.'],
];

// Coined while building the six levels of 2026-11-11.
Object.assign(IDEAS, {
  'two-is-not-heavy': { kind: 'spine', note: 'A heavy plate takes max(mass), not the sum: two light players standing on it together do nothing, so the weight has to be fetched.' },
  'switch-in-mid-flight': { kind: 'spine', note: 'A plate hanging in the air over a gap, armed only by passing through it mid-jump.' },
  'door-pushes-you-through': { kind: 'spine', note: 'A closing door pushes a player down through a one-way tile — the only way down there, and you cannot do it to yourself.' },
  'climb-then-steer': { kind: 'spine', note: 'In an updraft you rise only while you do not steer, so leaving at the right floor means giving up the climb at the right moment.' },
  'trip-plate-in-the-shaft': { kind: 'spine', note: 'A plate hanging in a lift shaft, pressed by the rider for as long as the lift takes to carry them past it.' },
  'partner-builds-your-landing': { kind: 'spine', note: 'The place you are going to does not exist yet: a partner has to put it there while you are already in the air.' },
  'counterweight-you-must-remove': { kind: 'spine', note: 'A gate held open by the weight of the very thing the rest of the level needs, so going on means shutting it.' },
  'no-hands-for-cargo': { kind: 'spine', note: 'A boulder in a group with no Earth: nobody can push it, so a machine is the only thing that can move it, and where it stops is decided by a switch.' },
  'sink-as-a-timer': { kind: 'spine', note: 'A draught too weak to lift but strong enough to slow a fall: the long sink past a column of switches is the window a partner crosses in. (Campaign: Slow Fall.)' },
  'feed-the-engine-mid-ride': { kind: 'spine', note: 'A machine that runs only for a moment after each touch, so the rider has to keep leaving it and coming back to keep it going. (Campaign: Keep It Spinning.)' },
  'tower-presses-a-column': { kind: 'spine', note: 'Switches stacked up a wall that nothing but a tower of players reaches, with the order of the tower forced by what stands at the bottom. (Campaign: Totem.)' },
  'lift-sorts-by-weight': { kind: 'spine', note: 'A lift that can be told to stop for heavy loads and carry light ones past, so who gets off where is a setting rather than a choice. (Campaign: Weighbridge.)' },
  'stock-before-it-seals': { kind: 'spine', note: 'A timed airlock whose two gates are never open together: everything that will be needed on the far side — partner, cargo, gems — has to be inside before the clock runs out, and the switch cannot be reached from in there.' },
  'send-one-through': { kind: 'spine', note: 'A lock that needs every hand but one held on it, so exactly one player can pass — and has to open the way back for the rest from the far side.' },
});

// Coined while building Dumbwaiter (2026-11-16).
Object.assign(IDEAS, {
  'hoist-one-way-for-cargo': { kind: 'spine', note: 'A lift that runs up through a one-way grating: whatever it carries is scraped off on the grating when the lift goes back down, so the hoist delivers upward and only upward. People can drop back through after it; cargo never can, so anything sent up is up for good, and every job it still owed the floor below has to have been done first.' },
  'lift-sheds-its-load': { kind: 'spine', note: 'A lift that rises through a one-way grating is a delivery chute, not a shuttle: it cannot put anything down while it is holding it, and only the trip back down leaves the load standing on the grating. People step off at the top and drop back through at will, so the route is two-way for them and one-way for cargo — and raising the lift again picks the cargo straight back up off whatever it was resting on.' },
  'single-file-stone': { kind: 'spine', note: 'A boulder in a corridor one tile high is an absolute wall that only Earth can move and only ever forwards, so the one stretch of raised roof is the only place anybody can get past it: where the stone is parked decides who can be on which side of it.' },
  'stand-aside-is-the-switch': { kind: 'spine', note: 'In a corridor where nobody can pass anybody, the one place to get out of the walking line is a shelf above it \u2014 and that shelf is the switch, so standing aside and holding the far door open are the same act, and whoever does it cannot be the one who goes.' },
});

// Coined while building Single File (2026-11-16).
Object.assign(IDEAS, {
  'no-overtaking': { kind: 'spine', note: 'A corridor one tile high is one body wide as well: nobody can jump in it and nobody can hop over anybody, so a party inside it is a queue. The order you file in is the order you are stuck with; the only way to change it is to walk the whole corridor back out; and anyone who comes round from the far end can only ever join at the back. That decides who can reach which switch in the corridor, and so who holds and who goes.' },
});

// Coined while building Steelyard (2026-11-24).
Object.assign(IDEAS, {
  'unload-the-pan-you-ride': { kind: 'spine', note: "A seesaw used as the only route between three storeys, one flush with each of its positions. Only the heavier pan is ever at floor level, so the far pan can never be loaded from below: a weight has to be put on your OWN pan to send theirs up to the storey where it can be loaded at all, and that same weight has to be shed again before your pan will carry you anywhere. You rise by what is taken off, never by what is added. (The campaign's scales — Assay, Counterpoise — sum weights too, but to balance a pan under a floating plate or to hoist cargo past a ledge; here the sum decides which storey each of you can reach, and the beam has no switch and no wiring at all.)" },
  'mass-adds-on-the-beam': { kind: 'spine', note: "A seesaw compares the SUM of everything on each pan — bodies, cargo, riders standing on other riders — while a heavy plate reads only max(mass), the heaviest single thing on it. The same two bodies are worth 3 to the beam and 2 to the plate; two crates weigh exactly what Earth weighs; and the stone that is merely one side of a sum on the beam is an unforgeable key on the pad. (Campaign: Assay, Counterpoise.)" },
});

// Coined while building Backshunt (2026-11-16).
Object.assign(IDEAS, {
  'two-stops-no-middle': { kind: 'spine', note: 'A conveyor with no off switch, only a direction: the one load it carries is always being driven against one buffer stop or the other and is never anywhere in between. Each stop is a switch, so the two machines wired to them can never both be powered — the lever does not turn anything on, it decides which end of the level has power. Everything one end owes has to be finished before the stone can be spent on the other, and the end the level has to finish in is not the end it has to be worked in.' },
});

// Coined while building Flyover (2026-11-24).
Object.assign(IDEAS, {
  'two-in-the-air-at-once': { kind: 'spine', note: "A lock that counts bodies off the ground: its plates hang in a draught where nobody can stand, one above the other, so each is on only while somebody is in flight inside it, and the door wants both at the same moment. Nobody can be in two of them, so the party has to launch together on a count \u2014 and because a draught turns a jump from half a second into a slow sail, their overlap is a window a fourth player can walk through. The weight that starts the draught is the one body the draught will never lift, so the player who needs the door is the player who can never be one of the two in the air." },
});

// Coined while building Headlong (2026-11-24).
Object.assign(IDEAS, {
  'dive-ahead-of-the-runaway': { kind: 'spine', note: 'A rolling boulder holds 4 px a tick and nobody runs faster than 3.4, so once it is loose it can never be caught from behind: whoever is going to stop it has to already be standing in its path. And the one switch that looses it is the same switch that opens the only way down to that path, so nobody can be waiting there in advance \u2014 the way to get in front of the stone is to let it go first and then throw yourself down after it, arriving by falling because falling beats any road.' },
});

// Coined while building Threshold (2026-11-24).
Object.assign(IDEAS, {
  'threshold-is-a-switch': { kind: 'spine', note: "A plate under an exit, so standing in your own front door is a switch. Arriving home is not the end of a player's job but the start of it: the one machine in the level is powered by a body in a doorway, that body can never step out again, and the party has to work out who is going to spend the level being the power supply \u2014 and has to get that player to that doorway by a route only they can take before anybody else can move at all. Turned round at the end: the last thing to do is to give up the switch holding a partner's gate open, because a door that shuts on somebody already standing in their own exit costs nothing." },
});

// Coined while building Makeweight (2026-11-24).
Object.assign(IDEAS, {
  'plank-sums-plate-maxes': { kind: 'spine', note: "The game's two weighing machines disagree about what a crowd weighs. A heavy plate reads max(mass) and ignores riders, so two light players on it are worth one light player; a balance plank reads the sum of each half, recursively through heads, so two of them weigh exactly what Earth weighs and three outweigh Earth. The same bodies are therefore interchangeable with the stone on the scales and worthless on the lock, which decides which of the two jobs the one heavy player has to do in person. And because inequality gives the same full swing whatever the margin, the plank has only three states, of which 'level' is an exact arithmetic coincidence rather than anything a switch can cause." },
});

// New ideas developed on the gpt branch.
Object.assign(IDEAS, {
  'reversible-switch-maze': { kind: 'spine', note: 'A distributed switch circuit is itself the puzzle: an on/off key opens one route while closing another, so the players must rewind a prior circuit state and move back through the maze to reconstruct the next one.' },
  'cargo-as-clock-contact': { kind: 'spine', note: 'A single moving heavy object is the electrical contact: its endpoints are mutually exclusive sustained signals, and crossing the intermediate contact is a physical clock pulse. Two relay chains must be armed before that pulse can be used.' },
});

Object.assign(IDEAS, { "position-as-volatile-key": {kind:'spine',note:"Player position is a temporary key, whereas a jointly activated latch retains permission after the players leave. The puzzle is to trade temporary occupancy for permanent permission and recover the earlier positions."} });

Object.assign(IDEAS, { "balanced-rope-memory": {kind:'spine',note:"With the snatch block engaged, a stone alone balances the rope at whichever height was previously written. A rider adds weight to write the low state, and removing mechanical advantage erases it. Restoring the ratio after unloading retains the high state."} });

Object.assign(IDEAS, { "expiry-order-is-key": {kind:'spine',note:"Timers overlap to record permission, then one expires while the other remains active. A complementary signal and a live timed signal are the two halves of the exit key."} });

Object.assign(IDEAS, { "grating-memory-with-erase": {kind:'spine',note:"An elevator writes a stone onto a one-way grate; a separate closing press erases it by pushing the stone through after the elevator is removed. Two heavy contacts alternate, storing the previous physical state rather than merely following a switch."} });

Object.assign(IDEAS, { "two-stage-piston-handoff": {kind:'spine',note:"Two adjacent sideways doors form a sequential ram: the short piston must transfer the cargo into the long piston's range while it is retracted. Closing the long piston prematurely blocks the transfer. A returning belt makes the three stationary contact states reusable."} });

Object.assign(IDEAS, { "transport-power-excludes-workshop": {kind:'spine',note:"One switch powers a ferry and closes the workshop gate on its far bank. Dock, stop the machine to enter, relinquish the far position, and restart the machine to get back; the transport and access permissions are incompatible."} });

Object.assign(IDEAS, { "shutter-floor-wall-duality": {kind:'spine',note:"A wide horizontal shutter is a floor above and a wall below; complementary shutters require a live key handoff so a bridge for one gallery does not obstruct the other gallery's route."} });

Object.assign(IDEAS, { "shuttle-strips-cargo-to-belt": {kind:'spine',note:"An overhead shuttle passes under a closed shutter which blocks its cargo, stripping the load onto a lower belt. The belt and loading stop recover the cargo for a subsequent intact delivery; high and low deliveries serve distinct requests."} });

Object.assign(IDEAS, { "wind-off-enables-descent": {kind:'spine',note:"A running upward fan prevents reaching a side balcony; temporarily disable it, then restore it for return ascent."} });

Object.assign(IDEAS, { "cargo-power-cascade": {kind:'spine',note:"A physical cargo contact supplies another independently enabled cargo lift. Raising the upstream load cuts power to the downstream lift, and lowering the upstream load automatically restarts it. The alternating high and low contacts become different permissions."} });

Object.assign(IDEAS, { "obstruction-as-third-state": {kind:'spine',note:"A retractable obstruction deliberately stalls a powered cargo hoist at an intermediate sensor. Releasing the obstruction, without changing the lift command, resumes its travel. The binary command becomes a three-state machine."} });

Object.assign(IDEAS, { "brake-makes-transit-contact-stable": {kind:'spine',note:"A controllable loop shuttle with a heavy cargo must be braked in two intermediate contact zones. Gates require both braking and the contact, so merely passing through is useless. The final complementary gate demands releasing the second parked state."} });

Object.assign(IDEAS, { "convergent-belt-seam": {kind:'spine',note:"Independent reversible conveyors meet at a seam. Inward currents gather one cargo token at the seam, outward currents retain its previous endpoint, and aligned currents transfer it to the opposite endpoint."} });

Object.assign(IDEAS, { "ratio-reverses-paired-cargo": {kind:'spine',note:"Fixed cargo on both rope pans is unequal in weight. A selectable snatch block reverses which pan is heavier, producing two complementary pairs of stationary sensor permissions with unequal excursions; no rider or balance memory is needed."} });

Object.assign(IDEAS, { "hoist-unloads-comparator": {kind:'spine',note:"Two independent hoists lift loads away from a seesaw, so either imbalance and the loaded centered state give distinct paired contacts; an empty centered plank is not equivalent to a loaded one."} });

Object.assign(IDEAS, { "direction-qualified-transit-contact": {kind:'spine',note:"The same physical mid-track sensor supplies different permissions on the outward and return strokes of a powered shuttle: the first is qualified by the live power pulse and the second by a far-bank certificate and the expired power. No second sensor or brake can substitute."} });

Object.assign(IDEAS, { "three-load-rope-control": {kind:'spine',note:"A ballasted pulley has three rider-load regimes: two light riders lower it, one balances it, and no riders reverse it. The middle regime retains the elevated contact while one operator works remotely; unloading transfers the same counterweight to a complementary contact."} });

Object.assign(IDEAS, { "spatial-clock-phase-rendezvous": {kind:'spine',note:"Two independently launched cargo shuttles with different travel times must overlap their physical contacts; their relative launch phase is the key, and both must eventually return home."} });

Object.assign(IDEAS, { "causeway-as-veto": {kind:'spine',note:"A floating boulder is both a reusable physical bridge and an electrical veto that closes another route, forcing the original approach permit to be repeatedly withdrawn and restored without removing the bridge."} });
// Coined while building Crawlspace (2026-11-25).
Object.assign(IDEAS, {
  'pound-needs-headroom': { kind: 'spine', note: "A ground pound is a jump first: measured, Earth standing on a cracked panel with one tile of roof cannot leave the ground at all, so there is never an airborne Down press and the floor is simply unbreakable, while two tiles are enough. A cracked panel in a crawl therefore cannot be opened by the player who owns it, only by whoever can take the ceiling away — and when that ceiling is the floor of the storey above, giving Earth the room to pound means pulling the party's own road out from under them. The barrier is neither the floor nor the roof but the distance between them." },
});

Object.assign(IDEAS, { "drop-reconfigures-circuit": {kind:'spine',note:"A cracked floor permanently transfers a cargo from a stationary upper contact to a separate reversible lower conveyor register, so the old permissions must be recorded before the circuit is reconfigured."} });

Object.assign(IDEAS, { "moving-veto-silence": {kind:'spine',note:"A gate is closed by any of several spatial veto contacts and opens only in the intersection of two cargo objects' contact-free intervals; a third participant crosses during that temporary silence."} });

Object.assign(IDEAS, { "fractional-rider-keeper": {kind:'spine',note:"Air's half-unit rope weight exactly balances a ballasted pan; Fire's full unit moves it and then leaves to perform a Fire-only task, while Air alone retains the mechanical permission."} });
// Coined while building Doorstop (2026-11-26).
Object.assign(IDEAS, {
  'airlock-with-no-room': { kind: 'spine', note: "Two doors back to back with no room between them: the outer one is open only while the inner one is shut, so nobody can ever stand between them and nobody can hold either one open for a partner. The only way through is to shut the outer door on purpose on something lying in its doorway and push that thing ahead of you when the inner door opens — and a door that closes on something stops at its height: a boulder's 30 px lets Earth under, a crate's 28 px only Air, and only someone who fits under it can push the wedge on. The shut inner door is also the stop that keeps the wedge from being pushed too far in." },
});
// Coined while building Chockstone (2026-11-25).
Object.assign(IDEAS, {
  'stone-held-from-below': { kind: 'spine', note: "A rolling boulder holds 4 px a tick and nobody runs faster than 3.4, so the only thing that ever stops one is a body already standing in its path \u2014 and it comes to rest in the cell immediately UPHILL of that body, one row up, never on their head. A heavy plate hung in that cell is therefore an unforgeable key: the body standing under it is too light to press it and cannot climb to it, and the one who pushed the stone can never park it there, because you push from above and hold from below and nobody can be both. The eight ticks a free-rolling stone spends crossing the cell are far too few for anything that has to stay open long enough to walk through. And because the stone rolls on the instant the brake steps aside, and follows the brake downhill, one stone can be walked from a high berth to a lower one but never back up without Earth: gravity fixes the order of the berths, and giving up the high one is the price of the low." },
});

// Coined while building Drawbridge (2026-11-26).
Object.assign(IDEAS, {
  'drawbridge-eaten-back-to-the-mark': { kind: 'spine', note: "A wide door used as a drawbridge opens by being eaten from its free end back towards its hinge at 4 px a tick, faster than anyone runs, and closes by sliding back out and carrying whoever stands on it. Hang a curtain of heavy plates over its far part and it becomes a cut: anything heavy past the mark keeps the far end vanishing until that weight has fallen through, so everything beyond the mark drops in order of distance and everything short of it stays. The weight can never cross, whoever pushed it there has to get right off the bridge before it slides back out and carries them into the mark, and a light partner standing at the far end is thrown into whatever lies below." },
});

// Coined while building Straddle (2026-11-27).
Object.assign(IDEAS, {
  'seam-is-two-keys': { kind: 'spine', note: "A plate senses whatever overlaps it, and its sensor stops 2 px short of each edge of its tile, so anybody (or any crate or boulder) standing over the join of two adjacent plates presses both. A lock that counts presses therefore counts feet, not people: four keys can be held by two bodies, and a lock that looks as if it needs everybody on it lets someone through. A heavy plate beside a light one is two keys only for Earth or a stone and one for anyone else, so the same seam deals out keys by weight." },
});

// Coined while building Stone Ferry (2026-11-26).
Object.assign(IDEAS, {
  'stone-ferry': { kind: 'spine', note: "A rolling boulder is a boat: liquids are floors to it and its rider goes with it, so it is the one thing that carries anybody over sludge nobody can cross. It seats one (a low roof scrapes a second rider off), it only ever travels downhill, and it stops where its run-out puts it, so every crossing spends it and somebody has to haul it back up before the next." },
  'turbine-self-timer': { kind: 'spine', note: "A turbine stays on for its duration after Air leaves, so a machine thatneeds a hand on it can be launched by somebody who is no longer there: wired backwards, spinning it HOLDS the load and letting go releases it a few seconds later. That run-down is the only way the last operator can also be the passenger: wind it, run, be aboard before it stops." },
});

// Coined while building Sash Weights (2026-11-27).
Object.assign(IDEAS, {
  'first-grating-catches-the-counterweight': { kind: 'spine', note: "A pulley platform sinking through a one-way grating leaves whatever it carries on top, so a counterweight running in a shaft of gratings sheds its load on the FIRST grating it meets going down — and a crate left on a grating stops the rising counterweight from below, so the lift opposite stops at the matching floor. The crate can only ever be put down one way and never pushed: to move it up a grating, enough riders on the lift must outweigh counterweight and crate together (the counterweight then picks it up as it rises), and then one of them must get off so that it comes back down and the higher grating catches it. Nobody can carry it down again." },
});

// Coined while building Caryatid (2026-11-27).
Object.assign(IDEAS, {
  'lift-lands-on-its-caller': { kind: 'spine', note: "A lift that comes down only while something heavy is held at shoulder height in its shaft (a heavy plate hangs there), and that never crushes, so it settles on whatever called it: the caller is always underneath and can never ride, and the lift stops exactly one load above the floor and nowhere else, so it is never passing a ledge while uncalled. Earth on somebody's shoulders calls it, Earth standing on the stone calls it, and so does the stone riding on somebody's head, which is the only way the one heavy player can be somewhere else while it comes down." },
});

// Coined while building Springboard (2026-11-28).
Object.assign(IDEAS, {
  'boost-strands-the-springboard': { kind: 'spine', note: "A boost (the rider jumps a moment after the partner underneath leaves the ground) is the only thing that climbs four tiles: alone, or from a standing head, a player tops out at 3.6. Its window is a few tenths of a second, so it is a skill rather than a trick. Every boost leaves the springboard behind, so each one has to be paid back by a machine the rider works from above; and where the foot of the shaft is a liquid, only that liquid's element can be the springboard, so the shaft decides who goes up, not the players. Your own liquid is the one place you can never be thrown from, until it is frozen, and then only for as long as the ice lasts." },
});

// Coined while building Airdrop (2026-11-28).
Object.assign(IDEAS, {
  'lintel-unloads-the-glider': { kind: 'spine', note: "A boulder that falls on Air's head rides there through a whole glide (measured: the glide is unchanged, though no fan will lift Air while it carries one), so the one object only Earth can push can travel by air to a place Earth never reaches. What puts it down is a roof hung across the flight path: met in the right height band, the stone strikes the lintel and drops straight down while Air passes underneath and flies on. A second, higher lintel a little earlier strips the stone off into the pit if Air comes in too high, so the delivery is a flight through a window about a tile tall, not just a long enough glide." },
});

// Coined while building Air Freight (2026-11-28).
Object.assign(IDEAS, {
  'ferryman-is-a-key': { kind: 'spine', note: "The only vehicle between two banks is a player, and the lock that frees the last passenger counts bodies on the far bank: more bodies than there are passengers to put there before that last one goes. So the ferryman has to be one of the keys. It delivers the others, then parks on the far bank as the last key and strands itself there, and only someone left on the near bank can call it home again: the very passenger the lock was for, who therefore has to stay behind and do the calling before anything can carry them." },
});

// Coined while building Backstop (2026-11-28).
Object.assign(IDEAS, {
  'belt-plate-held-only-by-a-jam': { kind: 'spine', note: "A belt that runs only while a plate lying on its own surface is pressed carries off whatever presses it, so the plate cannot be held by standing on it: only something jammed against a shut door at the belt's end holds it, and only for as long as the door stays shut. Faster than anyone walks and under a one-tile roof, the belt pins a player who holds it there until the door opens; opening the door is the only release, and in the same instant it carries the jam forward through the doorway and switches off everything the plate was holding open. A crate does the same job without being trapped, but only against a shut door, so the door that let the first holder out has to be shut again before the crate can take their place." },
});

// Coined while building Wind Cap (2026-11-28).
Object.assign(IDEAS, {
  'cap-plate-stills-its-own-draught': { kind: 'spine', note: "A plate hung in an updraft's own column, wired to it inverted: a rider is lifted only until its head reaches the plate and then bobs just under it, so the plate is a stop, and nobody ever rides out onto the shelf beneath it (only a passenger jumping off the rider's head gets up). Whoever STANDS in the plate stills that draught, and every other draught wired to it, for as long as they stay: Air can then come down a shaft it could never descend, but cannot fly up any draught either. So whoever stands in the cap decides whether Air may go up or down, and has to give the cap up and take it back in turn." },
});

// Coined while building Handbrake (2026-11-28).
Object.assign(IDEAS, {
  'brake-lets-the-loader-ride': { kind: 'spine', note: "A rope moves the instant it is out of balance, so whoever puts the counterweight on can never be the one it lifts: the pan leaves before they reach it. A brake breaks that: a door across the counterweight pan's own row (platforms pass through doors, but whatever rides on them cannot), so with the brake shut everything loaded on the pan is standing on the door and the rope waits however unequal the loads are. The one heavy player can load the one heavy stone, walk across and board, and somebody already at the top lets go. The brake has to be set before the stone goes on, by the player whose instinct is to load first, and the release can only come from a partner who is already upstairs; a braked rope still shudders by a pixel, so the riders' pan has to sit a step down where the shudder is never a lip." },
});

// Coined while building Updraft Relay (2026-11-28).
Object.assign(IDEAS, {
  'moat-picks-the-carrier': { kind: 'spine', note: "An updraft shaft whose foot is a pool of one element's own liquid can only be stood in by that element, and whoever rides on its head is safe above the pool, so the moat decides who carries and the wind strength decides who may ride: a thermal (1.54) lifts Air with any one passenger, a gale (2.7) lifts Fire or Water with any one, and nothing lifts Earth from below. Earth can only ever go up as a passenger, carried by a different partner in each shaft, so the one body no wind lifts has to be ferried first whenever it is also the only one heavy enough to hold the plate that powers the next shaft." },
});

// Coined while building Porter (2026-11-28).
Object.assign(IDEAS, {
  'brake-is-the-pickup': { kind: 'spine', note: "Without Earth nobody can push a boulder, so it only ever rolls downhill, and the only way it goes back up is on Air's head. Air cannot lift it off the ground: Air takes it by being the brake. A rolling stone stops in the cell uphill of whoever stands in its way, and Air is short enough that the stone comes to rest over its shoulder, so Air's next jump carries it off (measured: on a slope tile only; on flat ground the stone just touches Air's side and stays). Fire or Water in the same place stop it and leave it there. So two bodies on one slope do opposite things to the same stone: the tall one parks it (on a plate, say), the short one takes it away. A carried stone that is blocked blocks Air too, so it can only be put down where it trails behind Air, under a roof Air fits beneath: the stone goes back to the slope above whoever is braking, and from there it can only come down." },
});

// Coined while building Pontoon (2026-11-28).
Object.assign(IDEAS, {
  'float-moves-only-for-its-wader': { kind: 'spine', note: "A crate or boulder in a liquid floats, and nothing pushes it except somebody standing beside it, so in a one-tile canal a float moves only for whoever may stand in the liquid on its near side: in lava only Fire, in thawed water only Water, and a boulder (which only Earth can push) only while the water is frozen, which needs Water away on the freeze pad. Who can move a float, and which way, is decided by the liquid on the tile beside it and the state of the pool, not by the float: a crate Fire floats out of its lava onto the first water tile can be pushed back only by somebody standing on that tile, and pushed fully off it into the lava only by Fire, standing in the lava." },
});

// Coined while building Thin Ice (2026-11-28).
Object.assign(IDEAS, {
  'ice-while-the-way-off-is-shut': { kind: 'spine', note: "A pool's freeze pad and the door off its far shore stand in the same nook above a one-file corridor, wired inverted, so the pool is ice only while the way off it is shut: nobody can be held a crossing. The party walks out onto the ice and queues at the shut door, the pad-holder steps aside off the pad, and the door opens on a countdown that thaws the ice under the queue. Whoever holds the pad drops back into the line behind everyone, so Water ends every crossing last. The door has to be wide: a one-tile door comes to rest on whoever stands in it and holds itself open (measured), a wide one shoves them out of its far end and shuts." },
});

// Coined while building Ford (2026-11-28).
Object.assign(IDEAS, {
  'wader-is-the-ladder': { kind: 'spine', note: "Whoever stands in their own liquid can carry the other over it, and is therefore always the one underneath: over water Water lifts Earth, over mud Earth lifts Water. So the liquid under a shelf decides who can be lifted onto it, and the owner of a pool can never be lifted out of it (nobody else can stand in it to be the ladder) until the pool is frozen. Then the ice is footing for the partner, and the freeze pad is used not as a bridge but to put its own owner on top." },
});

// Coined while building Long Drop (2026-11-28).
Object.assign(IDEAS, {
  'brake-sets-the-throw': { kind: 'spine', note: "A rolling stone that runs off a ledge flies as far as its speed carries it, and on a slope it reaches full speed within two tiles, so wherever it is let go up the slope it lands in the same far place. The only way to throw it short is to stop it right at the bottom (somebody standing on the one-tile lip at the foot) and let it go from there: from rest on the last slope cell it crosses the lip slowly and drops close in. One body standing in one spot is the whole difference between two landing places, and the brake has to get out of the way backwards, hopping uphill over the stone (stepping off forward lets it fly far after all). A stone that stops on a flat lip can never move again without Earth, so the lip's far edge carries a sliver of updraft: nobody can brake so far out that the stone ends up resting on the lip instead of falling." },
});

// Coined while building Holdfast (2026-11-28).
Object.assign(IDEAS, {
  'cargo-seals-its-own-lift': { kind: 'spine', note: "A powered lift wired to a plate hung at its OWN top stop (plates sense in mid-air), so the starter only has to run until the load arrives: from then on whatever the lift carried up holds it up, nobody below can call it back while it is loaded, and the only way to send it down is to take the load off at the top, which leaves the unloader up there, so a sealed lift never carries anyone down. Hang the plate at rider height over the stone instead of at the stone and only somebody riding the stone seals it (the stone alone, or the rider alone, comes straight back down). Wire the same plate to a second lift and that lift rises only when the first arrives held, carrying whoever stands on it, the one working the starter included. And the load on one lift can be the seal of the other, so the last one off a lift is holding up everything wired to it." },
});

// Coined while building Featherweight (2026-11-29).
Object.assign(IDEAS, {
  'rope-trapdoor-held-by-the-party': { kind: 'spine', note: "The only floor over a gap under a one-tile roof is one platform of a pulley, and its partner platform lies flush in the floor of one bank, so the trapdoor holds a walker exactly while the partner's load (bodies standing on it plus its own ballast) is at least the walker plus the trapdoor's own weight; too heavy a walker rides it four tiles down into a pit that tunnels back. Which bank the partner is on decides who holds it: on the near bank, whoever is still behind, so the party must cross heaviest first and lightest last; on the far bank, whoever is already across, so lightest first and heaviest last. Each arrival or departure changes the counterweight for the next, so the order is the puzzle, and crossing the same ropes back reverses both orders again. With trapdoor 1/2 and ballast 1, Air's half weight on a rope makes every crossing an exact balance: only Air is light enough for the bare ballast, and Earth needs Water and Air together, which a plank or a plate would have counted differently." },
});

// Coined while building Hoistway (2026-11-29).
Object.assign(IDEAS, {
  'loader-and-load-take-turns': { kind: 'spine', note: "The one weight that has to end at the top (a boulder only Earth can push) and the one player who can move it are, together, heavier than anything that can be put in the other cage, and each is the only counterweight heavy enough to lift the other. So they take turns on the rope: the loader rides up to the load, rides down with it, steps off to send it up alone, and rides up the other side against it. Stepping off a cage is what makes it rise." },
});

// Coined while building House of Cards (2026-11-30).
Object.assign(IDEAS, {
  'flying-stack-dealt-from-the-top': { kind: 'spine', note: "Air glides exactly the same whatever stands on its head (measured: alone, with Earth, with three partners stacked), so the whole party can make one flight as a tower. In flight any rider can jump off, but takes everyone above them along, so the stack comes apart like a deck dealt from the top: the first to get off has to be the last to climb on. Perches the stack passes under (one-way ledges) are reached only by jumping up through them from the tower, so who stands how high on the launch decides who can be put down where; and Earth, who cannot climb onto a three-high stack from the floor, can only be on top by climbing last from a step." },
});

// Coined while building Windage (2026-11-30).
Object.assign(IDEAS, {
  'counterweight-leaves-only-by-the-wind': { kind: 'spine', note: "The counterweight platform of a pulley lies at the foot of a gale in a sealed pit, so the light players who are the counterweight can be put on it only by dropping in from above and taken off it only by the wind, while Earth, whom no wind lifts, rides the other platform. The rope goes on counting a flier until it lands somewhere else, so the counterweight leaves the scale only once it has been blown out of the pit and has landed: that is the one way to send Earth back down. And because equal sides stay where they are, the counterweight first has to ride the OTHER platform, two light bodies against the cargo left in the pit, to fetch Earth's lift down before Earth can board it at all." },
});

// Coined while building Turnover (2026-11-30).
Object.assign(IDEAS, {
  'ladder-then-passenger': { kind: 'spine', note: "The clock that opens the only way across hangs where Air reaches it only from Earth's head, and the gap it opens is one Earth crosses only on Air's head, so inside a single run-down the stack has to turn over: Air climbs Earth to start it, then Earth climbs Air to beat it. Neither can be both the ladder and the passenger, so the run is one coordinated move, and every crossing has to begin with both of them back under the clock. Anything else that has to cross on Air's head (a stone only Earth can load) has to go while Earth is still there to be the ladder, so the cargo goes first and the ladder last." },
});

// Coined while building Pantograph (2026-11-30).
Object.assign(IDEAS, {
  'crate-worn-as-a-hat': { kind: 'spine', note: "A crate standing on a grating (a one-way ledge) is lifted onto the head of whoever jumps up under it and rides there, so it fills the tile above its wearer's head: in a two-tall gallery it holds plates hung at head height that nobody else can hold (a jump only taps them, and a partner on your head ties up both of you). The hat is the one way for a single player to hold such a plate while the other moves. It comes off only by dropping through a grating, where it stays lying, and goes on only from directly underneath that grating, so handing it to your partner means dropping through the floor and letting them climb in under it. Where the space under a grating is one element's liquid, only that element can put the hat on there; and where the plate that opens a door is on the far side from the only player who can stand on the other plate, the hat has to change heads on the way." },
});

// Coined while building Hot Foot (2026-11-30).
Object.assign(IDEAS, {
  'ice-holds-fire-once': { kind: 'spine', note: "Ice counts Fire's touch per block, 20 ticks in all, ever, and never forgets it, so a run of one-tile ice blocks over sludge is a floor that bears Fire exactly once: a full-speed crossing costs 17 ticks of every block, a second crossing melts the first block under him, and he can never stop on it (three ticks later he is in the sludge). Everyone else walks it, waits on it and crosses it as often as they like. So a door at the far end of a run has to open while Fire is already on the ice: wired to a timed button on the far side that runs out before a full run is over, it makes him set off before his partner presses it, and the partner must press on his word. And because a run takes Fire only once, the way out and the way home are two different runs; taking the easy one out (its door behind you) spends the only one that leads back." },
});

// Coined while building Lock Flight (2026-11-30).
Object.assign(IDEAS, {
  'exact-count-gate': { kind: 'spine', note: "Two doors in the same doorway, wired to the same plates: one opens at k held plates (required k), the other is inverted at k + 1, so the way is open for exactly k and one more pair of feet shuts it again. A plate counts once however many stand on it, so crowding onto one does nothing, and help that arrives early is what locks everyone in. A flight of such gates with alternating numbers (2, 1, 2, 1, 2) is a canal lock: the gate in front of a climber and the gate behind never open together, so somebody has to step off and on again for every chamber, and whoever keeps the lock (a plate high in the flight) is the first one up and the last one home. Who can hold which plate decides the order the party climbs in." },
});

// Coined while building Homecoming (2026-11-30).
Object.assign(IDEAS, {
  'home-plate-circuit': { kind: 'spine', note: "Every exit stands on a plate that covers the whole bay behind its door (the door sits in the owner's own moat, and the plate runs a tile past it), and only the owner can enter the bay, so being home IS a switch, and propping your own door is being home too. The doors into the bays are wired to each other's home plates. The win needs all four plates held at once, but the way there does not: a door can be open only while some home is empty, or only while two others are full, so players who start at home have to come out first, and players who got in have to come out again to let someone else in. The one input that is not a home is a plate under the roof that only Air, hovering in a draught, can hold: the doorman for a door that opens for nothing else, in or out." },
});

// Coined while building Clearance (2026-11-30).
Object.assign(IDEAS, {
  'roof-reads-the-load-height': { kind: 'spine', note: "A powered lift never stops at a floor: it climbs until the top of whatever it carries meets the roof of the shaft, and stalls there for as long as the load stays (measured: the platform runs through rock, only its load collides). So the height of the load, not a button, decides where it parks: a crate alone parks a storey higher than a crate with somebody standing on it, and plates hung in the shaft read which rows the parked load fills. The lower plate needs the TALLER load, which is backwards from how a lift looks. A hatch door in the shaft is a roof that can be lowered a notch, after which the same load parks one row lower and the crate alone does the job that needed a rider before. With the lift lever out of reach of anyone aboard, at most one player can be part of a load, so every rider is stranded in the shaft until the partner comes back to bring it down." },
});

// Coined while building Escort (2026-11-30).
Object.assign(IDEAS, {
  'fence-opens-under-the-escort': { kind: 'spine', note: "A fence of one-tile doors across one lane, each door wired to a plate in a parallel lane that only the partner can walk (the liquid on each lane's floor decides who walks which), so at every moment the only gap in the fence is the one the partner's position names: the escort carries the hole along and the walker can only ever be where the escort lets them. Wired straight, the hole is under the escort and the pair walk side by side; wired mirror-wise, the first door belongs to the far end of the escort's lane, so the escort must go to the far end first and walk BACK while the walker goes forward, which nobody expects of an escort. Laid on a belt running toward the far end, the escort's lane is a free ride out and a treadmill back: every pause carries the escort off the plate and shuts the door in front of the walker. And with two fenced lanes, each one's doors keyed by the other's plates and travelled in opposite directions, nobody can lead: the pair leapfrog, each standing still as the other's key in turn." },
});

// Coined while building Linked Rings (2026-11-30).
Object.assign(IDEAS, {
  'chinese-rings-lock': { kind: 'spine', note: "The Chinese rings (baguenaudier) built out of levers and gates: lever 1 is always in reach, and lever k stands behind a gate that is open only while lever k-1 is ON and behind inverted gates that are open only while every earlier lever is OFF. The levers then count in a Gray code with one legal path through it, so reaching the last lever takes 2^(n-1) throws in an order nobody reads off the map (1, 2, 1, 3, 1, 2, 1, 4 for four), and lever 1, the one that looks finished after the first throw, is thrown four times, half of them OFF. Split the levers between two players behind their own liquids and the rings alternate hands, and whoever is inside a room when the partner throws the lever that rules its gate is shut in until the partner throws it back, so the order of leaving rooms is part of the puzzle. Every throw can be undone and every upper room has a one-way chute out, so no mistake is fatal; it only costs throws." },
});

// Coined while building Upper Hand (2026-11-30).
Object.assign(IDEAS, {
  'outweighed-holds-the-key': { kind: 'spine', note: "The plates hang over the RAISED positions of a rope's two platforms, a body's height above where anyone stands, so a key is held only by whoever is up there, and whoever is up there is the lighter side: the key-holder is always the one being outweighed, never the weight. On a rope Air pulls with half a body, so Air is the only player a single partner can hold up in a key; Water on the far platform holds Air aloft, while Water over Air just sinks. And because a rope with equal sides stays wherever it is, a tip set by a heavy body is kept by anything equal to what it is holding up: Earth tips the rope so the first crate rides up into a key, the second crate is put down beside him, and he steps off, leaving crate against crate holding the door with nobody aboard. (A seesaw cannot do this: equal pans go back to level.)" },
});

// Coined while building Half Measure (2026-11-30).
Object.assign(IDEAS, {
  'air-pumps-the-plank': { kind: 'spine', note: "A seesaw between three storeys (floor, landings at its level position, galleries at its top) where nobody can climb but Air, whom a gentle draught lifts alone: so the only height anybody ever gains for free is Air's, and the plank is the only machine that turns it into somebody else's. Air weighs a whole body on the plank (on a rope only half, where this would not work), so every time Air rides a draught up and steps onto the high pan it is one more body there: against one partner it ties the plank and parks them on a landing half a storey up; with the crate or a second rider beside it, it outweighs and lifts. Each pump spends the climb, because Air rides down again with the pan. The party therefore rises half a storey per climb, the crate is loaded once and becomes a standing counterweight that Air tops up, and the partners have to keep stepping off onto the landings and back on, giving up the height they hold so the next tie can carry someone else." },
});

// Coined while building Escapement (2026-11-30).
Object.assign(IDEAS, {
  'train-cut-only-at-the-seam': { kind: 'spine', note: "Stones on a belt travel nose to tail as one train, and a gate cannot cut it: a door that shuts on a stone rests on it and the belt carries the stone on out from under it, so the whole train runs through (measured: a door shut on the middle of a three-stone train let all three pass). The only knife is the seam between two reversible belts. Shut a gate exactly one stone past the seam (a stone is 30 px, a tile 32, so only one stone deep cuts clean: two deep leaves the third straddling the seam, held by both belts and going nowhere), run the near belt into it, and turn the near belt back: the one stone over the seam stays pressed against the gate and the rest of the train goes home. So stones cross one at a time and only in the direction the gate faces; the other way they can only go all together, and a layout that needs one stone on the far side starts with sending all of them away from it. A plate under the pocket can shut the way back from the near belt's lever, so whoever turns the near belt is held there while the pocket is full and needs a partner to open the gate." },
});

// Coined while building Portcullis (2026-11-30).
Object.assign(IDEAS, {
  'slow-door-outlives-its-signal': { kind: 'spine', note: "Every door moves 4 px a tick, so a fourteen-tile portcullis takes nearly two seconds to go right up or come right down, while a three-tile shutter takes under half a second. Hang both in one doorway on one key, one of them inverted, and the doorway looks impassable: while the key is held one door is shut, while it is free the other is. It opens only in the second and a half after the key CHANGES, while the slow door is still on its way, and only if the key stayed put long enough beforehand for the slow door to go all the way (let go too soon and the window is short or never comes). With the shutter inverted the way opens after a key is let go; with the portcullis inverted, after a key is pressed; so one key can work two gates in opposite phase. Whoever turns a key is always too far away to use the window it makes, so every crossing strands somebody, and the far-side key that fetches them can be any number of gates ahead. The doorway sits over a pit, so nobody can stand under a door and prop it." },
});

// Coined while building Rockfall (2026-11-30).
Object.assign(IDEAS, {
  'outrun-the-counterweight': { kind: 'spine', note: "A seesaw's only counterweight is a boulder that a slow machine delivers onto it (a hoist that climbs, runs over the pan and has its load scraped off by a lintel), and only Earth can load the machine. The stone (3) lifts any two light players or Earth alone, never all three, so it must be spent twice and hauled back between, and the light pair has to ride first. The last ride is always Earth's, and the loader can be the passenger only by calling the machine and beating the stone to the far pan: the delivery time is the head start, and a partner who presses the button for Earth is left below needing a ride only Earth can load." },
});

// Coined while building Leapfrog (2026-11-30).
Object.assign(IDEAS, {
  'throw-off-a-jumping-partner': { kind: 'spine', note: "A rider carried up by a partner's own jump, and jumping off near the top of it, goes far higher than any standing boost (measured, Fire and Water: alone 2.69 tiles, off a partner standing still 3.63, off a partner who jumped 6-26 ticks earlier 5 tiles or more, best 6.31 at about 16 ticks). So a ledge four or five tiles up is a place only a pair jumping together reaches: five tiles is a timed throw, four a forgiving one. The thrower always stays on the ground, so every throw leaves somebody below who needs a machine, an open door or a throw back from the one who went up; and a shelf whose surface is one element's own liquid decides who may be thrown there and who has to be the base." },
});

// Coined while building Manhole (2026-11-30).
Object.assign(IDEAS, {
  'lid-roofs-its-pier': { kind: 'spine', note: "A wide door laid flush over a pit is a lid: a bridge to everyone walking over it and a roof to anyone in the pit under it. Wired inverted to a plate on the pit's floor, it is shut exactly while somebody stands down there, so the only person who can ever build the bridge is the one person who cannot use it, and the pier is sealed in for as long as the bridge stands. The pit is four deep with its only step on the near side, so the pier can climb out once the lid lifts, but only back where it started: every crossing leaves the pier behind. A lever that shuts lids from elsewhere fetches the piers, but only those who have already climbed out, since the throw that bridges a pit also roofs whoever is still in it; and a heavy plate under two lids makes Earth the only pier for both, so Earth has to be stranded, fetched and sent down again." },
});

// Coined while building Weighbridge (2026-11-30).
Object.assign(IDEAS, {
  'weighbridge-weighs-only-the-feet': { kind: 'spine', note: "A floor that gives way under anything heavy (a wide door wired to a heavy plate lying on it, over a chute) weighs only the bodies whose feet are on it, because a plate reads what overlaps it and a rider is a body higher: Earth on a partner's head is weightless to it, Earth on its own feet drops straight through, and a boulder, which nobody can carry, can never cross at all. So the heavy player crosses only as a passenger and needs a carrier every time; the stone's only way past is DOWN, the bridge being the only door to the cellar beneath it; and the trap that keeps Earth out is also Earth's only way home, walked onto on purpose. A rope behind it weighs the opposite way, counting riders and stacks in full, so the very stack the bridge ignores is what tips the rope." },
});

// Coined while building Burning Bridges (2026-11-30).
Object.assign(IDEAS, {
  'firewall-is-fires-floor': { kind: 'spine', note: "A firewall is solid to everybody, Fire included, so a block of flames set into a floor is a floor Fire can stand on, walk across and push a crate over, and Water erases it the moment she touches it: from above (it goes out under her feet and drops her through) or from below (a jump into it from the room underneath). The same block is Fire's footing and Water's door. A stair of flames is a way up only Fire can ever use, so it must lie where Water cannot reach it; a roof of flames is a trapdoor only Water can spring, from underneath; and a crate standing on one comes down exactly where and when Water burns it. Beside a players' one-way hatch (which holds a crate) the only way to post the crate down a storey is a hole Water burns, and the one who can open a floor is never the one standing on it." },
});

// Coined while building Either Road (2026-11-30).
Object.assign(IDEAS, {
  'holder-corks-the-other-road': { kind: 'spine', note: "The plate that opens the gate lies in a one-tile crawlway that is the only other road between the two halves, so whatever holds the gate open is also a cork in the crawlway: there is never more than one way through. Players can take turns being the cork, but the last one through the gate needs a stand-in, and the only stand-in is a stone only Earth can push. Pushed onto the plate from the far end it corks Earth in behind it, so the stone has to be pushed all the way through the crawlway, out past the plate the wrong way, and up a slope on the near side, where letting go of it sends it rolling back onto the plate by itself with its pusher on the right side of it. Whoever is still beyond the crawlway when the stone comes through is corked in too, until it is pushed out again." },
});

// Coined while building Pass the Torch (2026-11-30).
Object.assign(IDEAS, {
  'key-over-lock-hatches': { kind: 'spine', note: "Every way down is a one-way shaft with two one-tile hatches stacked in it: the upper one opens on its key, the lower one is inverted and shuts on its lock, so a shaft is open only while one particular switch is on and another is off. The switches are levers at the bottom of the shafts, each wired as the key to one hatch and the lock on another, so whoever has just been let down is the only one who can let the next one down, and the help they give is, one step later, the lock on somebody else: every helper has to throw their lever back the moment its job is done, and anyone who keeps helping shuts the party out. Nobody can come back up, so the switches the relay needs sink with the players, the relay goes round the party once per storey, and the order of the descents is forced by the wiring and invisible in the map. Unlike a lock that counts held plates or a home that is a switch, the key and the lock are always two different partners' levers, and the one who started the relay (from the one pad in the hall) has to step off it, because the start is somebody else's lock too." },
});

// Coined while building Footloose (2026-11-30).
Object.assign(IDEAS, {
  'ferry-runs-only-while-you-hop': { kind: 'spine', note: "A loop ferry wired inverted to a plate hung at rider height along its whole path, so it halts the instant anybody stands on it and runs only while every rider is in the air. Nobody can ride it by standing: it is crossed by hopping, steering each jump back over the moving deck (in the air you keep only your own speed), and a missed landing drops you into a trench whose belt washes you back to the start. Standing still on it is therefore a switch with a price: plates on the deck's two ends at the far dock make the parked ferry a two-body key, but while anybody stands on it the ferry cannot fetch anyone else, so the key can only be turned once the whole party has crossed, and whoever holds it is the last one home." },
});

// Coined while building Under the Ice (2026-11-30).
Object.assign(IDEAS, {
  'bridge-maker-stranded-below': { kind: 'spine', note: "A liquid is a floor to its own element and death to everyone else, so a crawlway one tile high, floored with water, is a road only Water can walk; at its end is a drop she cannot climb back up, into the pit where the level's only freeze pad lies. The bridge everyone else needs (the frozen lake overhead) therefore exists only while its maker is stranded underneath it: she pays for the crossing with her own way out, and the party she let across has to come round under the far bank to fetch her, because only from that side can the pit be opened. Freezing is not the help: the help is going down and staying down, and the rescue is the second half of the level, which the others can only reach because she stayed." },
  'scale-under-the-landing': { kind: 'twist', note: "The heavy plate that holds a door open lies on the floor exactly where a lift comes down, and a lift never crushes: while the weight stands on the plate the lift stalls on its head, and while the lift is down the plate is covered. The weight has to give up its post (shutting the door) before the ride can arrive, so whoever the door was holding for must already be through, and the order of release and boarding is forced by one tile of floor with two claims on it." },
});

// Coined while building Stand-Ins (2026-11-30).
Object.assign(IDEAS, {
  'well-reads-the-stack-by-storey': { kind: 'spine', note: "A one-wide well hangs a heavy plate at each storey (plates sense in mid-air), so whatever is dropped in presses the key at the height its place in the stack puts it: the first thing in is the bottom key, the last the top, and the order of dropping is the combination. A crate under a boulder and a boulder under a crate press different locks with the same two objects. Here the bottom key opens the store that holds the crate, so the boulder has to go in first, and the top key opens the way home, so the boulder has to end up last: the stack must be turned over, which means bringing the bottom one up and out from under the rest (a lift in the well's floor, and a lintel beside it that scrapes the crate off the boulder as Earth pushes it out)." },
});

// Coined while building Stair Switch (2026-11-30).
Object.assign(IDEAS, {
  'every-lever-flips-two-doors': { kind: 'spine', note: "A doorway built as a two-way stair switch (an ordinary door beside an inverted door that needs both inputs, both wired to the same two levers) is open exactly while one of its two levers is thrown, so either lever flips it from wherever that lever stands. Give every lever two such doorways and levers and doors close into one ring, and the ring keeps a parity: every pull flips two doors, so the number of open doors is always even, and an odd ring can never be open all at once. No lever opens a door by itself; the door ahead is always paid for by flipping another somewhere else, so the party cannot cross together: somebody has to shut a door behind the others, or on themselves, so that a partner's lever, pulled again from far away, opens two at once." },
});

// Coined while building Slow Match (2026-12-01).
Object.assign(IDEAS, {
  'thaw-runs-like-a-fuse': { kind: 'spine', note: "One freeze pad drives a whole lake of short pools whose thaw times step up along the lake (here 2-tile pools, 30 ticks apart, against Fire's 20 ticks to cross one), so once the pad is let go the ice goes out from one end like a burning fuse, at a speed just under a run. The lake can then be crossed only in the direction it burns: chased from behind, the runner gains a little on every pool, while starting from the far end means running into the front, which has already eaten the shore. Wire one pad to two such lakes laid in opposite directions and each lake is a one-way road pointing a different way, with the same freeze spent on both: the second lake freezes too and is gone long before the runner gets there, so the pad has to be pressed again for it. Hang the pad in a drop shaft (pads sense in mid-air) and nobody can stand on it: each freeze is one fall past it, so the presser can never hold the bridge, only light it." },
});

// Coined while building Plumb Line (2026-12-01).
Object.assign(IDEAS, {
  'own-liquid-floats-the-rope': { kind: 'spine', note: "A pulley pan that sinks into its rider's own liquid sets the rider down on the surface (a liquid is a floor to its owner), and a rider standing on the liquid no longer weighs on the rope. With a little ballast on the other pan the rope then bobs at exactly that depth, the pan scooping its rider up and losing him again, so the far pan is held part-way, at the height the depth of the liquid names, for exactly as long as the owner stands in his well (measured: Fire in lava held a 0.5-ballast pan within 2 px for 400 ticks; the moment the owner walks off along the liquid, the far pan sinks home). The float is a weight that switches itself off at a set depth: Earth (2) floating holds the far pan up under one light rider (0.5 + 1) but not two (0.5 + 2), so a bridge worked this way bears exactly one partner per float, two partners need two floats, and the floater has to climb back out and ride down again between them. Nobody else can be the float (the liquid kills them), the floater can never use what he holds up, and the only thing that can float for the floater himself is something heavier that floats too (a boulder, 3), which then holds the rope for good." },
});

// Coined while building Doormat (2026-12-01).
Object.assign(IDEAS, {
  'door-shut-by-its-own-doormat': { kind: 'spine', note: "A door wired inverted to a plate that paves its approach on one side only: anybody standing on the mat shuts it, so from the mat side nobody ever reaches it on foot, while from the bare side anybody walks straight through and shuts it behind them by stepping onto the mat. It is a one-way door built out of a lock, crossed the wrong way only in the air (a wind over the mat, a glide), and the same mat wired to a second, distant gate makes standing at the shut door the key to somewhere else: whoever holds that gate open is stuck on the mat side of the door they are shutting, so the keeper has to be the one who lives there." },
});

// Coined while building Purchase (2026-12-01).
Object.assign(IDEAS, {
  'gear-is-read-only-while-the-rope-runs': { kind: 'spine', note: "A lever wires a snatch block into a pulley, and the block decides how far the far platform travels without changing which way: with the block in, the counterweight's full drop lifts the cage only half as far, so the same ride ends at the middle stop instead of the top. And the rope reads the block only while it is running: throw the lever with the cage parked at a stop and nothing moves, so a cage parked at the top does not sink to the middle and one parked at the middle never climbs on to the top. Choosing the other stop therefore costs the whole round again: the counterweight steps off, the cage comes all the way home, and the counterweight climbs back to ride once more. The lever is a setting for the next ride, thrown while the last one is still standing, never a control for the cage in front of you." },
  'bridge-outlasts-a-passing-load': { kind: 'twist', note: "A plate hung at a stop in a lift's shaft cannot tell a load that stops there from one that rides past, but a long wide door wired inverted to it can: it closes into a bridge at 4 px a tick, so a seven- or eight-tile bridge needs the plate held for about a second, longer than any load takes to pass. A crate that rides past half-builds the bridge and takes it away again; only a crate that stops at the plate completes it. The stops of a moving machine become keys while the stretch between them stays dead, and anyone who runs out along the half-built bridge drops into the trench under it." },
});

// Coined while building Meltwater Stair (2026-12-01).
Object.assign(IDEAS, {
  'ice-sinks-only-under-fire': { kind: 'spine', note: "Ice melts only where Fire touches it, and the blocks around the one he melts never fall (measured: a block under Fire's feet goes after 20 ticks of standing, he drops a tile onto the next, so a stack of ice in a one-wide shaft sinks under him a tile every 30 ticks and stops the moment he steps off; walked into from the side, only the block beside his body goes and everything above it stays hanging). So a shaft packed with ice is a lift that only goes down and only Fire drives, and Fire can cut it in two: a stone corked into a notch on top of the stack holds its plate for the whole level, because Fire takes the stack out from under it at the waist, from a one-tile corridor where he cannot jump and so touches nothing but that one block, and rides the lower half down while the top half and the stone stay where they were. Nobody else can lower the stack, nobody can stand on it while the stone is there, and once Fire has ridden it away the shaft below the cut is an open drop for the rest of the party." },
});

// Coined while building die_press (2026-12-02).
Object.assign(IDEAS, {
  'press-cascade-strands-a-keeper-per-floor': { kind: 'spine', note: "A stone goes down a stack of storeys only by being stamped: a one-tile door shutting on it pushes it through the grating it lies on. Each press is held open by a keeper standing on its own storey, so the stamp is the keeper letting go, and the press opening again is what lets the stone's pusher follow it down. The keeper can never follow (the press is shut long before they reach it), so every storey the stone falls through costs one player, left behind on that storey until the stone, home on a heavy plate at the bottom, holds every press open at once. A party affords exactly as many stamps as it has players besides the pusher, so who goes down when is forced: the keepers of the lower presses have to be sent down through the upper ones before the stone is, and the top keeper is the last one home. A body overlapping the press column by a single pixel holds it up as a doorstop, so the pusher has to step clear before the keeper lets go." },
});

// Coined while building census (2026-12-02).
Object.assign(IDEAS, {
  'middle-room-counts-for-both-gates': { kind: 'spine', note: "Two exact-count gates in a row (each an ordinary door that opens at k pressed plates beside an inverted door that shuts at k + 1, over a sludge sill nobody can stand on), and each gate counts only the plates of the two rooms beside it, so the plates of the room between them count for both. A key held in the middle room opens the way ahead and the way back at once, and a body leaving it takes its keys off both gates at the same moment, so nobody can hand the party through one gate without also deciding what the other one reads. A body on the join of two plates is two keys (only Earth on a heavy join), so one player can be a whole gate's worth of keys and has to stop being two at the right moment; a crate parked on a plate in the last room is a key that never moves again, so the last crossings are built around it: the one already across must ADD a key (and the gate shuts) so that the last one can step OFF theirs and open it. The party crosses by trading keys over three rooms, which sends the light player the wrong way first." },
});

// Coined while building leapfrog_ford (2026-12-02).
Object.assign(IDEAS, {
  'striped-ford-turns-the-stack': { kind: 'spine', note: "A ford laid in stripes of two liquids, each stripe wider than either owner jumps (five tiles, against Fire and Water's three and Earth's two), under a three-tile roof that keeps Air's hop to about four tiles alone and three with a rider. A liquid is a floor only to its owner, and a rider on somebody's head never touches it, so a pair crosses only as a stack whose bottom is always the owner of the stripe underneath: at every seam the stack has to turn over in place, the rider stepping down into its own liquid and the old carrier jumping onto its head from the last tile of its own. Nobody can stand on the seam or wait anywhere but in their own stripe, and a missed jump onto the head lands in the other liquid. Two fords in different pairs of liquids also deal out the partners: lava and water make Fire and Water a pair, mud and mist make Earth and Air one, and neither pair can ever help the other across." },
});

// Coined while building chock_and_block (2026-12-02).
Object.assign(IDEAS, {
  'chock-under-the-geared-pan': { kind: 'spine', note: "A pulley never crushes: a pan coming down stops on whatever is under it. Put a crate (28 px) under the pan that hangs from the snatch block and the rope stops early, and the gearing multiplies the shortfall, so the other platform halts part-way, at a stop no arithmetic of weights can produce (measured with ratio 3: the geared pan stops 11 px up, the cage 34 px short of its top, level with a side corridor). The chock is set by letting the pan rise and sliding the crate under it, and it holds only one way: it stops the cage on its way UP, never on the way down. Once the pan sits on it there are exactly 28 px left beneath, so only Air, 28 px tall, can crawl in and knock it out (Fire and Earth are stopped by the pan's edge two pixels before they touch the crate), and the rope then finishes its run. Whoever rode the geared pan down onto the chock is held on it in its shaft until then, so the counterweight is the prisoner and the smallest player is the key." },
});

// Coined while building stopwatch (2026-12-02).
Object.assign(IDEAS, {
  'dial-stops-where-you-let-go': { kind: 'spine', note: "A crate riding a slow loop shuttle in a sealed slot is the hand of a dial, and plates hung along the slot are its marks: each mark is one door, open exactly while the hand stands on it. The shuttle runs only while somebody holds a button, so the dial is set by letting go on the mark (a one-tile mark at 0.5 px a tick is a window of about 100 ticks; overshoot and the hand has to go to the end and come back). Every button is at the bottom of a well whose only way out is a fan wired to one mark, so whoever turns the dial is shut in until it points at their own well, and only one way through the level is open at a time: two players free each other by turns, each setting the dial for the other from the bottom of a hole." },
});

// Coined while building trapdoor_row (2026-12-02).
Object.assign(IDEAS, {
  'every-home-costs-a-holder': { kind: 'spine', note: "Every exit lies at the bottom of a pit under a trapdoor in the floor of a one-tile corridor, and a trapdoor opens only while partners stand on its plates, three for one, two for the next, one for the next; so going home is the one move that can never help anyone again, and each player who goes home takes a holder away from everybody still out. The homes therefore go in falling order of holders, whatever the map suggests (the one-holder trapdoor is the trap), and the last home, with nobody left to hold, can only be let in by a lever at the bottom of the FIRST pit, pulled by the one who is already home. The plates stand on both sides of their trapdoors and nobody passes anybody in the corridor, so the order the party drops in is the order it can hold in: the heavy holder has to go in last of all, and a holder stranded on the wrong side of a partner has to leave by the far end and come round again." },
});

// Coined while building buffer_stop (2026-12-02).
Object.assign(IDEAS, {
  'body-is-the-buffer-stop': { kind: 'spine', note: "A reversing belt in a one-tile-high tunnel always drives its stone to one end or the other, and the stone pushes nobody, so whoever stands at the end of the line is a buffer stop: the stone parks one body short of the wall (22 px for Fire or Water), straddling the last two cells, and only then are both of a pair of heavy plates on those cells held at once. A bare stone crosses that pair only on its way to the wall, about 13 ticks at belt speed 2, so what the pair drives has to need a long hold (a hatch that is a lift sliding 0.4 px a tick): the parked positions are keys and the transit is dead. To be the buffer at all you have to get behind the stone, which means first having it driven AWAY from the end where it is wanted; and at a dead end the buffer is then shut in between stone and wall, since nobody passes a stone under a one-tile roof, until the partner reverses the belt from wherever the buffer's key has let them go. A reversing belt never stops, so nobody can park the stone on the pair by hand." },
});

// Coined while building still_aboard (2026-12-02).
Object.assign(IDEAS, {
  'plank-forgets-the-flier': { kind: 'spine', note: "The game's two balances disagree about a rider who leaves by the wind. A pulley goes on counting whoever jumped off its pan until they land somewhere else (rope-keeps-the-jumper), but a seesaw lets go the instant their feet leave the plank (measured: Fire jumping off a tipped plank into a 2.7 gale, the plank swings back while Fire is still rising). Put both at the foot of one updraft, with a plate at the top of it, and the same take-off is a weight that stays or a weight that vanishes depending only on which machine you stand on. So when one light body has to be a weight below and a hand above at once, it has to be the rope's weight, never the plank's: the plank's job can only be done by somebody who stays standing on it, and the rope's job is the only one that can be done from the air. With a plank that reads exactly one light body (it balances a crate, and two bodies or Earth tip it past level), two light players have three jobs and the order of who stands where is forced by which balance remembers." },
});

// Coined while building ballast_band (2026-12-02).
Object.assign(IDEAS, {
  'tie-holds-the-cage': { kind: 'spine', note: "A rope cage hung against a fixed ballast moves only when it is out of balance: down for more than the ballast, up for less, and not at all on a tie. So a cage that has come down stays down only while what is still aboard weighs at least the ballast, and the riders have to change places through that tie: whoever steps off while the rest still tie it costs nothing, and whoever steps off when that breaks the tie sends everyone still aboard straight back up. Three riders worth 3.5 against a ballast of 3 come down; the half steps off first (a tie, it stays), the passenger steps on, and the anchor stepping off last is the one move that carries the passenger up. Step off in any other order and the cage leaves with the wrong people." },
  'climb-up-to-ride-down': { kind: 'spine', note: "Everyone but one player has a private way up (a ladder well behind a strip of their own liquid, or a draught that lifts only Air), and the only thing that can carry the last one up is a cage that comes down only under more than its ballast. So the climbers' first job is to climb up for no reason of their own, ride straight back down as weight, give the passenger their place, and climb again: going up is the step that looks done and has to be undone. Because every climber can always climb again, no mistake on the rope is ever final." },
});

// Coined while building top_hat (2026-12-02).
Object.assign(IDEAS, {
  'hat-grounds-the-wearer': { kind: 'spine', note: "Measured: a player wearing the crate as a hat is not lifted by an updraft at all (Fire and Water climb bareheaded at strength 2, and do not rise wearing it even at 2.7), so a windwell is a lift for the bareheaded, a floor only the wearer can stand on, and, walked into from the top in the hat, a way DOWN. The hat goes on only from under a grating and comes off only by dropping through one, so a grating with a plate on it in the floor of the well is both the one place the crate can be left to hold a door and the one place it can be fetched back from, from a cell underneath; and a door at the foot of the well can only be walked into by whoever is wearing it." },
});

// Coined while building stilts (2026-12-02).
Object.assign(IDEAS, {
  'stilt-stands-as-long-as-it-is-tall': { kind: 'spine', note: "An upright door opens from the bottom with its top edge fixed, so whoever stands ON a door standing up out of a pit keeps their footing until the whole door has drawn up: a stilt goes on holding its rider for its height x 8 ticks after its key turns (twelve tiles: about 1.5 s, measured), while a stilt that is coming up is a floor the instant its key turns, because its top is there first. Wire alternate stilts straight and inverted to one key and the causeway is never whole and never gone: each switch of the key raises the half you are not on and starts lowering the half you are on, and for one stilt-height of time both halves stand, so a crossing is one hop per switch, made inside that grace. The grace is only as long as the stilt had risen: a key switched back before the stilt under you is all the way up gives less time, so the key-holder has to wait for the rider's stilt to top out before switching again. A key on a bank is therefore a ferry for somebody else: by the time its holder has stepped off it and reached the first stilt, the grace has run out." },
});

// Coined while building changing_of_the_guard (2026-12-03).
Object.assign(IDEAS, {
  'torch-relieves-the-post': { kind: 'spine', note: "Every gate is held open by a body standing at its post (a heavy plate only Earth holds, a turbine only Air holds), and is wired in parallel to a torch hung behind it, a body's height too high for Fire to touch from the floor: lit, the torch holds the gate for good and the post is relieved. So a post can be left only after Fire has gone through the gate it holds and been lifted to the torch on somebody's head on the far side, and at every gate the holder, the ladder and the lighter are three different players. Which of the other two can be which is fixed by the post's kind and by who can get ahead by another road (a draught over the gate that only Air rides), so the posts are dealt out in turns: the one who flew ahead to be a ladder has to walk back to the first room to hold the next gate, and the one who was the ladder there walks all the way back to hold the last." },
});

// Coined while building still_air (2026-12-03).
Object.assign(IDEAS, {
  'gale-is-one-way-by-weight': { kind: 'spine', note: "A 2.0 updraft filling a drop shaft from roof to foot is a one-way street running opposite ways for opposite bodies: Fire, Water and Air are held at its top and can never go down it, while Earth falls straight through (measured: ten tiles in about 40 ticks, as if there were no wind; at 2.7 he hangs instead); and from the foot the same gale carries the light three up and never Earth. So Earth is always the first one below and can never come back, the others go down only in a pause of the gale (wired inverted, needing two clocks at opposite ends of the upper hall at once), and once below, the gale coming back is the only lift to anything halfway up the shaft: the machine they had to stop is the one they then need running." },
  'one-plate-opens-the-room-and-takes-the-floor': { kind: 'twist', note: "A single heavy plate drives two doors in opposite senses: it opens the room where a partner works the machine, and the same press removes the landing that partner will need on the way out (a trapdoor over sludge at the foot of the drop). The holder cannot keep both, so they hold the room open until the partner is out of it and let go before anyone drops: too early and the partner is shut in (step back on to free them), too late and there is nothing to land on." },
});

// Coined while building sand_rope (2026-12-03).
Object.assign(IDEAS, {
  'rope-banks-the-time-you-stood': { kind: 'spine', note: "A slow rope (0.12 px a tick) whose counterweight is a crate in a sealed shaft, with the doors wired to plates high in that shaft, is a sand timer: the doors open only once the crate has climbed past the mark, stay open while somebody stays on the pan, and after they step off the rope runs back at the same slow speed, so the time stood on the pan is banked and paid back as the window. The mark is deeper than anyone can jump out of the pan's pit, so a shallow bank, the one you could still walk away from, never opens anything, and a bank that does open the doors leaves the banker at the bottom of the pit: the only way out is the tunnel at the foot of the pan, which the banker has to run inside the drain of their own glass. Since the banker is stranded, every crossing has to be planned around who stands on the pan last, and that has to be the one whose way home is the tunnel." },
});

// Coined while building understudy (2026-12-03).
Object.assign(IDEAS, {
  'stand-in-carried-back-to-the-doorman': { kind: 'spine', note: "The last gate is keyed by a plate in the FIRST room, over the doorman's own pool, so the doorman can never leave by holding it: she can only leave by leaving a stand-in on her key, and the one stand-in (a crate that floats, which only a pool's owner can wade out onto a key or fetch back) starts at the far end. So the party's first job is to carry the crate back, against its own direction of travel, through the gates it will later go through, and each gate's sill is a different element's liquid, so the crate changes hands at every sill: only the sill's owner can stand in it to push the crate out the other side. Whoever pushes the crate through a sill cannot also be holding the key that keeps that gate open, so holders and pushers have to trade keys on the way (Fire hands his lava key over to Earth's mud to fetch the crate, and comes back to take it again so that Earth can push it on), and the doorman is the last to touch it." },
});

// Coined while building slipway (2026-12-03).
Object.assign(IDEAS, {
  'brake-fires-the-ferry': { kind: 'spine', note: "A rolling stone carries a rider only if the rider is already aboard when it starts, and a stone that starts from rest on a slope starts only when the body standing in its path moves. So nobody can launch themselves: the heavy player who pushes the stone over the crest is behind it, and the only way aboard is for a partner to stand downhill as its brake while the loader climbs on. The brake then decides the moment of departure by getting out of the way, and out of the way is only ever up (downhill is the sludge the stone is about to cross), so the release is a jump clear up a shaft beside the stone. Measured: from rest the stone needs about two tiles of slope to reach 4 px a tick, and a one-tile flat in front of the brake stops it dead; a rider who overhangs the brake's head is lifted off with him, so the rider has to sit on the uphill half; a stone with one rider clears a roof one tile above its float line by 3 px, while a player standing on a partner's head cannot jump under it." },
});

// Coined while building Last In First Out (2026-12-03).
Object.assign(IDEAS, {
  'siding-is-a-stack': { kind: 'spine', note: "In a tunnel one tile high nobody passes anybody, so the party is a train and the only places its order can change are sidings off the line through one-way hatches: a siding with one way in is a stack and hands its occupants back last in, first out, while a siding entered at one end and left through a gate at the other is a queue and lets them out first in, first out. A stone that only Earth can push, only forwards, and that cannot climb a hatch has to be run past the whole party, so everyone else must be off the line when it comes, and each holding cell is the deepest cell of its siding (floored with the holder's own liquid, or a turbine): whoever ducks into a stack to let somebody by must be out again before its owner can get to the bottom, and whoever reaches the head of the queue first is the one who must give the place up when the exits want the opposite order." },
});

// Coined while building load_bearing (2026-12-03).
Object.assign(IDEAS, {
  'bridge-there-only-under-a-load': { kind: 'spine', note: "The only floor over a pit is a wide door wired inverted to plates filling the air above it, so the bridge is there exactly while something rests on it or is in the air over it: nobody ever finds it waiting, and it vanishes the moment the last body or crate leaves. It grows from its hinge at 4 px a tick, so it builds itself under anyone (or any crate) coming out over the pit from the hinge side, and never catches someone stepping off the far lip: from one bank the pit is a bridge, from the other a shaft down. Wire the same load to the doors beyond it and whatever holds the bridge holds them too, so a player holding it is stuck there until a crate is brought BACK to take over; and the crate that keeps the bridge and its doors up also seals that pit as a way down, so the party has to go down through another pit, from its far side." },
});

// Coined while building One Plank Each (2026-12-03).
Object.assign(IDEAS, {
  'one-body-bridges-two-moats': { kind: 'spine', note: "A moat made of one strip of each player's own liquid under a roof two tiles high: a liquid is a floor to its owner and death to everyone else, and the roof leaves room for exactly one rider on a head, so a strip is crossed only on its owner's head, and a rider changes carriers by stepping from head to head across the seam between two strips (measured: Air's head is 2 px lower, so stepping from Air onto anyone else takes a tap of jump; a hop from the floor under the roof clears nowhere near a three-tile strip). Every owner standing in their strip is one plank of the bridge, and a player can be a plank in one place only: with two such moats either side of an island, the second moat cannot be built while its owners still stand in the first, so the first must be taken down again, the one nearest the island first out and last home, before anybody can be sent the other way. Whoever was fetched across the first moat is a plank of the second and goes straight back out to work, and the players who started at home do most of the wading." },
});

// Coined while building crosswind_hoist (2026-12-03).
Object.assign(IDEAS, {
  'rides-powered-crosswise': { kind: 'spine', note: "Two rides, each powered from the other's end: the one-tile lift that is Earth's only way up runs on a turbine at the far end of the ground floor (Air only, so Air is always below and far behind when it leaves), and the draught that is Air's only way up blows only while a heavy plate hung at the lift's top stop is held, that is while something heavy has been carried up and is still standing on the lift. The lift has to arrive loaded before Air may fly, and whatever is on it has to stay there until she has. The stone that must end on the key upstairs can only get there with Earth riding along, which a one-tile lift forbids side by side, so Earth rides standing on the stone; and the counter-intuitive step is to sit on the load at the top instead of pushing it to the key, until the partner who sent the lift has used the wind it switched on." },
});

// Coined while building Round Robin (2026-12-03).
Object.assign(IDEAS, {
  'ring-of-seats-each-holds-the-last-ones-door': { kind: 'spine', note: "Four one-seat cells, each with its own key (a seat over the owner's liquid, Earth's heavy plate, Air's turbine), and each cell's only way out is a door held by the NEXT cell's key round a ring. Sitting down frees the one behind you; standing up locks them in. So a full ring cannot simply empty: whoever leaves first strands the one behind, for good if nobody can sit down again in their place. The only seat whose key outlasts its holder is the turbine, so the ring empties only starting from Air and then forward in ring order, each departure made while the next seat is still held; and filling it is the same puzzle backwards, because the party starts in the wrong places (Fire in Earth's seat) and nobody can stand up until the seat ahead of them is taken. The one who can never climb back up (Earth) must never be the one who strands somebody." },
});

// Coined while building Out of Step (2026-12-03).
Object.assign(IDEAS, {
  'middle-car-keeps-step-with-one-side': { kind: 'spine', note: "Loop shuttles that share one beat never drift, so a rider is handed from car to car only where two cars' ends meet at the same moment, and a car halted for a while comes back with its beat shifted by exactly that long, for good (measured: a wired loop car stands still where it is, pause clock included, and carries on from there). Put three cars end to end in a sealed tunnel with the outer two fixed half a beat apart, and the middle car can be in step with one neighbour only: halting it for half a beat swaps which. Every crossing is therefore two retunings with the rider waiting aboard the middle car between them, and each retuning is done by holders on a bank, never by the rider, so whoever tunes the first crossing from the near bank puts the middle car out of step with their own side by finishing it, and is stranded until someone on the far bank tunes them over." },
});

// Coined while building last_aboard (2026-12-03).
Object.assign(IDEAS, {
  'heaviest-rider-lets-his-own-stone-go': { kind: 'spine', note: "A rope lift whose rider pan carries half a body of its own: Earth on the counterweight pan lifts either light player, but the two light players together (1 + 1) cannot lift Earth (2 + the half), so the only thing that outweighs him is the stone, and the stone can only be put on the counterweight pan by Earth, who cannot be on both pans at once. So the stone is staged on a shelf above the pan behind a gate, and the gate is wired to a heavy plate on the rider pan itself: the heaviest player lets his own counterweight go by stepping aboard, the one ride in the level that needs no partner below. That makes Earth the last to leave and the lift's only engine for everyone else, and the gate also wants both light players standing up top, so it cannot fire while anybody is still below to be stranded." },
});

// Coined while building Points (2026-12-04).
Object.assign(IDEAS, {
  'pad-is-a-points-switch': { kind: 'spine', note: "One freezepad wired to two pools, one normal and one inverted, so wherever Water stands exactly one of them is ice: on the pad the far pool, off it the near one (each with a one-second grace). Air, who needs ice under a one-tile roof, can never have both, so it has to be on the right side of each pool before Water moves, and the order of the trips is set by which side of which pool each errand lies. Water's own trips do not care (she swims), so she is the signalman, and the pad room's door has to be left held by something that is not Air, because Air is beyond a thawed pool by then." },
});

// Coined while building Wick (2026-12-03).
Object.assign(IDEAS, {
  'crate-only-goes-toward-the-partner': { kind: 'spine', note: "A crate sealed in a pipe one tile high can be pushed but never pulled or passed, and the two players come into the pipe from opposite ends of rooms that never meet, so each of them can only ever send the crate towards the other: never fetch it back. Wherever it stands it also splits the pipe's marks between them, since a body reaches only the marks on its own side of the crate. A mark on your own side is held for you by the crate only after your partner has sent it there, and a mark on your partner's side only after you have sent it yourself, so every placement is a turn handed over, and undoing one is always the other player's move." },
  'wick-is-the-passenger': { kind: 'spine', note: "A torch hung high over a gap can only be touched by Fire's body, and Fire can only be up there as Air's passenger, so the torch is lit by Air flying a line for somebody else's head: the wick rides a body-height above the flier. Air's glide is a fixed shallow slope (about half a tile down per tile across, measured), so the only lines that pass high enough start from a high place on the far side, and the pair has to climb to that height first and then fly back the way they came to light it: the torch is out of reach on the way out and lies on the way home. Whatever lifted them to the launch (a gale) also tears the passenger off the flier's head, so the lighting run can only start once the ladder has died down; and since nothing but the gale climbs back, a miss costs a whole new trip, never the level." },
});

// Coined while building Trapdoor Keeper (2026-12-04).
Object.assign(IDEAS, {
  'post-on-the-trapdoor': { kind: 'spine', note: "Earth's posts (heavy plates) stand on two-tile cracked trapdoors stacked in one chute, so the keeper can only go down by pounding through the very post it is holding: every descent ends that post for good, and the pound breaks the whole panel, so whatever stands on its other half (the stone, a partner) falls with Earth and lands in the same column one storey down (measured: a boulder on the far half of a two-wide panel drops with Earth onto the plate below it). Whether the stone keeps a post upstairs or goes down with the keeper is decided by where it stands when Earth pounds, and which half each of them stands on decides which side of the stone Earth lands, and so which way Earth can still push it. Nothing climbs back, so the stone has to be on the trapdoor for one pound and off it (berthed on solid floor) for the next." },
});

// Coined while building Twin Pits (2026-12-04).
Object.assign(IDEAS, {
  'bridges-hang-from-one-rope': { kind: 'spine', note: "The two platforms of one pulley are the only two bridges, over two pits either side of an island, so whichever bridge is down the other is up, and a bridge carries a walker only while the far end of the rope weighs at least as much as everything on it: a bridge is held up by whoever is standing at the bottom of the other pit. The heavier side always sinks, so a walker who outweighs the other pit rides the bridge down instead of crossing it, and that ride is the only thing that brings the other bridge (and whoever is on it) up. So the party crosses by taking turns at the bottom: Fire sinks the far bridge to raise the near one, Water rides the near one down on purpose to bring Fire back, Fire loads a crate onto the far one to fetch Water, Water goes down into the far pit so that the near bridge will bear Earth, and Earth's stone, pushed onto the near bridge from the island side, lifts both of them out and holds the far bridge for the last crossings while sinking the near one behind the party for good. A one-tile roof over each bridge and a fast rope stop anyone outrunning a bridge as it sinks." },
});

// Coined while building Piggyback (2026-12-04).
Object.assign(IDEAS, {
  'slow-legs-ride-at-the-carriers-pace': { kind: 'spine', note: "A rider goes exactly as fast as whoever it stands on, so a timed run measured between Earth's legs (2.6 px a tick) and Fire's (3.2) is a race Earth wins only as a passenger: measured, the same window that Fire runs with Earth aboard and a second to spare leaves Earth on foot five tiles short. To stop the slow one simply waiting at the far end, the whole road is the clock: a chain of wide doors over a pit that exist only while a sealed crate-on-a-shuttle presses its plate AND Air stands at a turbine, so nobody can stand on any part of the road between windows and nobody can hold a window open. The one fast enough to carry Earth without effort, Air, is the one who has to keep the clock, so it is never the carrier, and it is stranded on the start side until Earth, carried over, stands on the scale that opens its hatch." },
});

// Coined while building Curtain Call (2026-12-04).
Object.assign(IDEAS, {
  'curtain-sorts-by-the-wind': { kind: 'spine', note: "A rock curtain hangs into a sludge span from its roof down to the level of the near bank, under a 1.54 thermal that fills the span. The same draught does opposite things to the two light players: it blows Air straight up the moment it leaves the lip, so Air is pinned against the roof on the wrong side of the curtain until the wind dies, while Fire (whom 1.54 cannot lift) floats nearly level, slides down the curtain's face and drifts under it to the next bank, a step lower. With the wind off it is the other way round: Air glides under the curtain and lands, Fire drops into the sludge. So a span's wind is a passport, on for one player and off for the other, and a pair stacked on Air's head is too tall for the slot either way. Wire each span's wind to a timed button on a bank the floater cannot reach (ahead of him, above him, behind him) and the glider has to make every call, which is the whole route." },
});

// Coined while building Living Stones (2026-12-04).
Object.assign(IDEAS, {
  'hanger-is-the-stepping-stone': { kind: 'spine', note: "A player hanging at the top of a draught beside a bank is a floor over a pit where nobody can stand and a step up a wall nobody can climb: a partner stands on their head at the edge, is carried into the draught, and jumps off at the top of the bob (measured: off a hanging head a rider clears a wall four tiles high, which no standing head under a three-tile lip roof allows). Who can hang depends on the draught (at 1.54 only Air, who can carry Earth; at 2 Fire, Water and Air), and the step can never use its own head, so every climb leaves the step behind. The last one up needs a machine the others work from above: a stronger draught in the same column that runs only while the heavy keel below is held (by a boulder, since Earth has to climb too) and every plate up top is held, so the climbers must outnumber the plates by exactly the one who stays the step. And one of those plates switches the hanging draught off: taken early it drops whoever is hanging into the sludge, taken last it hands them from the weak draught to the strong one." },
});

// Coined while building Cold Front (2026-12-04).
Object.assign(IDEAS, {
  'whoever-stills-the-wind-decides-who-may-land': { kind: 'spine', note: "A gale is the only way between two floors, its foot is a pool, and a light plate wired to it INVERTED lies on the same tile as the freeze pad for that pool: anybody standing there stills the wind, only Water standing there also makes ice. Going up needs wind, and for anyone but Water also ice, so Fire and Air can only ride in the thaw lag after Water steps off. Coming down needs still air, and for anyone but Water also ice, so Fire and Air can only come down while Water herself holds the tile, and Water only while somebody else does. So whoever holds the tile decides whose landing is safe, and the last one upstairs can never come down the shaft at all: the party has to send up, for no errand of its own, the one player with a private way down (Air, through its own mist) to be that last holder. A second gale with the same tile at its foot instead of its head runs the other way round: there the holder is below, so Water rides last and needs nobody." },
});

// Coined while building Well Buckets (2026-12-04).
Object.assign(IDEAS, {
  'stone-and-carrier-climb-on-alternate-throws': { kind: 'spine', note: "Lifts on one lever, half of them wired inverted, are the two buckets of a well: whenever one is up its partner is down. The stone (which only Earth can push) can only be put on the flush lifts and Earth only fits the hanging ones, which are the inverted half, so the stone and its pusher can never climb on the same throw: every storey costs two throws, the stone's then Earth's, and Earth always arrives a storey behind the stone. That only works because each of the stone's lifts rises through a grate, so the throw that brings Earth up takes the stone's lift back down without it. The same grates are floors Earth can drop through, so the wells that took the stone up are the only way back down, and the lever's keeper and the stone's pusher swap jobs at the bottom for the return trip." },
});

// Coined while building Low Lintel (2026-12-04).
Object.assign(IDEAS, {
  'door-sinks-to-the-shortest': { kind: 'spine', note: "A door whose plate is let go comes down onto whatever stands in its doorway and waits there at that height, and it only ever comes down, never up again until its plate is pressed. Water, Earth and the stone are 30 px, Air and the crate 28 px, so a doorway held by a body is a single-file gate that closes for good to anything taller than the shortest thing that has gone under it: anybody may follow a 30 px doorstop, but only Air (or the crate) may follow Air or the crate. A crate leaving the plate it holds therefore has to be pushed by Air and go last, a stone can be parked in a doorway as a doorstop of its own, and who stands under which door when the plate is let go is the whole plan." },
});

// Coined while building Twin Scales (2026-12-04).
Object.assign(IDEAS, {
  'air-is-half-on-the-rope-whole-on-the-plank': { kind: 'spine', note: "The game's two balances weigh Air differently: on a pulley she pulls with half a body (Fire, Water or a crate lift her), on a seesaw she weighs a whole one (only Earth lifts her; Fire or Water against her only swing the plank level). Built as two balances that look alike, each with a key over its raised pan and doors that want both keys at once, the sort is forced: Air must ride the rope and Earth must anchor the plank, and a crate can stand in for the rope's anchor only because the rider it has to outweigh is Air." },
});

// Coined while building Seat Warmer (2026-12-05).
Object.assign(IDEAS, {
  'water-lends-her-seats-on-ice': { kind: 'spine', note: "Gates that count seats (a plate over a one-tile basin of someone's own liquid, held only by its owner standing in it), where Water's seats are pools: frozen from her pad they become seats anybody can sit on, for as long as the ice lasts. Water cannot hold the pad and a seat at once, and a pool can only be lent from a pad on the side she is on, so where she crosses decides which of her seats can be lent: staying BEHIND she lends both, the one she leaves and the one waiting for her across the gate, from a pad on the near side, and crosses on the thaw; going FIRST she goes ahead to a pad beyond the gate and turns the far pools into the only seats the dry-footed have there. Fire and Air, who own no seat at either gate, are needed only as sitters on her ice." },
});

// Coined while building Two Baths (2026-12-04).
Object.assign(IDEAS, {
  'ballast-rides-into-the-wrong-bath': { kind: 'spine', note: "The far pan of a rope carries 2 of its own, more than anything a pair of light players can put on the near pan between them, so the near pan goes down only under all three loads at once (Fire, Water and the one crate pull 1 each on a rope). Its bottom stop hangs over a lava bath, so the one player whose element it is not has to ride down into it as dead weight, unable to step off, and the only thing that takes her back up is unloading the third weight there: she pushes the crate off the pan into the lava, onto the plate that holds her own door, and the pan rises under her. The ride down is the delivery, the delivery is the ride up, and the crate is spent in the wrong player's bath for good, so the rope can never be worked again and everything after it is on foot: the passenger drops into her own bath to hold the owner's door from there, and climbs out of it to reach her own." },
});

// Coined while building Clockwinder (2026-12-05).
Object.assign(IDEAS, {
  'winder-rides-the-loop': { kind: 'spine', note: "A slow powered lift climbs only while a timed button is on, and its climb outlasts the timer; pressing a running timed button restarts it, so the climb is finished only by somebody pressing again and again. The button hangs beside the top stop of a little loop lift, reachable from its platform and nowhere else, and the loop's lower stop stands in one element's own liquid, so only that element can board it. Whoever winds the clock is on a machine that goes nowhere and comes round once a lap, and must catch the button every lap (miss one and the lift sinks back while the timer is dead); the rider can never wind for themselves. Letting go is the other half: the lift comes back for the winder only once the clock has been allowed to run out, so the helper on the far side has to wait until the winder is aboard before winding in their turn." },
});

// Coined while building Kissing Gate (2026-12-05).
Object.assign(IDEAS, {
  'kissing-gate-passes-only-what-earth-carries': { kind: 'spine', note: "A one-body cell floored by a heavy plate, its far door wired to the plate and its near door wired to it inverted: the way on opens only while something heavy stands inside, and while it does the way in is shut. So nobody can hold the gate for anybody (whoever stands in it is already on the way out, and the door behind has closed), a light partner goes through only riding on Earth's head (one per passage: a two-tile cell has no room for a third body), and nothing ever comes back that way. Every extra passenger therefore costs the carrier a trip home by some other road, and that road, not the gate, is where the partners earn their place." },
});

// Coined while building Return Fare (2026-12-05).
Object.assign(IDEAS, {
  'ferry-only-flies-downhill': { kind: 'spine', note: "Air's glide only ever loses height, so a ferry made of Air strands itself on the far bank after every crossing and has to be sent home before it can fetch the next passenger. The landing is held from the near bank (a pool that is ice only while Water stands on her freeze pad, and for a few seconds after), and the way home from the far bank (a breeze up the far wall that blows only while Fire stands in a lava trench, ending in a mist walkway only Air can walk). So each crossing is paid for at both ends by different elements: the first passenger has to be the one who can send the ferry back, the last has to be the one holding the landing, and her own crossing is a race against the thaw she starts by stepping off. The same trench that sends the ferry home shuts the hatch out of the landing, so the sender must give up his post before the last flight lands." },
});

// Coined while building Cold Convoy (2026-12-05).
Object.assign(IDEAS, {
  'two-weights-trade-posts': { kind: 'spine', note: "Every crossing wants two heavy things at once: one as its floor (a wide door over a pit that is there only while something heavy stands on its plate) and one as its key (a heavy plate holding the door at the bridge's far end, where the light player has to be standing, on the bridge, when it opens). There are exactly two heavy things, Earth and the stone only he can push, and which of them takes which post is decided by where the posts are, not by choice. At the first crossing the key lies up a climb the stone can never be pushed, so the stone has to be left on the bridge as the light player's floor while Earth goes up to hold the door. At the end the last door's key is back in the start room and Earth has to walk out through that door himself, so the stone has to go home as the key, and from then on Earth is the only floor for the light player's way back. The stone is spent once as a floor and once as a key, and the second job undoes the first: it is pushed back off the bridge it was carried onto." },
});

// Coined while building Leg Up (2026-12-06).
Object.assign(IDEAS, {
  'hat-raises-the-doorstop': { kind: 'spine', note: "A closing gate comes to rest at the height of whatever is under it, so Air (28 px) holds a gate too low for Water (30 px) to follow, and gates opened only from Water's own water (hold-buttons in her basins) need Air as the doorstop. Air is tall enough only standing on the crate in the doorway, or wearing it as a hat: either way the gate rests at 56 px and Water walks under. With the hat on, Air becomes the TALL one, so at a gate anybody could open (a light plate) the natural roles flip: Air in the hat can no longer follow under a gate Water holds, so Water must hold the plate and Air the gate. A pushed crate stops at a one-tile step and a hat will not go through a one-tile passage, and the hat goes on and comes off only at gratings, so the level decides where the crate has to be a stilt, a hat, or a crate again." },
});

// Coined while building Light Porter (2026-12-06).
Object.assign(IDEAS, {
  'loader-must-cross-after-the-load': { kind: 'spine', note: "A stone that only Earth can push and nobody can carry except as a hat (a stone on a grating goes onto the head of whoever jumps up under it), with one carrier per shore: over the mist only Air, who alone can stand in the mist pocket under the first grating, and over the water only Water, who alone can reach the pocket under the second. The stone changes heads at each shore, and only Earth can push it from where one carrier leaves it onto the grating where the next one picks it up, so Earth has to be on both shores: at the first he must stay behind to load Air, and he can reach the second only as a passenger after the stone has gone. The ferry that would take him first is exactly wrong, and every carrier crosses its liquid again bareheaded to fetch a body." },
});

// Coined while building Drop Zone (2026-12-05).
Object.assign(IDEAS, {
  'every-rider-alights-in-its-own-liquid': { kind: 'spine', note: "Air's glide is the only way over the chasm, and the only places a passenger can get off it are pockets of their own liquid on the pillars underneath (lava for Fire, water for Water, mud for Earth), because a liquid is a floor to its owner and death to everyone else. Air's own landing is a strip of its own liquid, void mist, whose one-tile tunnel wipes off any rider still aboard into the mist, so nobody can ride all the way: every passenger has to hop off in mid-flight, straight up, over the right pocket (airborne, a body keeps only its own speed, so it falls straight down while Air flies on). Each pocket is the top of that element's own road (a shaft into a tunnel floored with its liquid, a slot over a pool only Water freezes), so where you get off decides which way you go on." },
});

// Coined while building Both Banks (2026-12-06).
Object.assign(IDEAS, {
  'gate-held-from-both-banks': { kind: 'spine', note: "Every gate needs two keys held at once, one on each of its banks (required 2), so nobody is ever first through, and the two who hold a gate open are the only two it can never let through: whoever crosses is always a third. Each key belongs to one body (a plate over Fire's lava, a plate over Water's pool, Earth's heavy plate, Air's turbine), so a holder leaves only by putting a stand-in on their key, and each key takes exactly one stand-in: the floating crate in the lava (which only Fire can wade onto the key), the stone on the heavy plate, and the turbine's own countdown, the one key that outlasts its holder. The stand-ins have to be fetched from where the holders cannot go (the crate comes down Air's chute), and the last crossing is the turbine's: Air spins it and goes home west through both gates while Water still holds hers, and only then can Water run east on the same spin." },
});

// Coined while building Underpin (2026-12-06).
Object.assign(IDEAS, {
  'post-rides-the-felled-pillar': { kind: 'spine', note: "An ice pillar is one block however tall, and Fire melts the whole of it by touching it anywhere (measured: a 1x7 pillar goes at once when Fire leans on its foot), so whatever stands on top comes down with it, however far above Fire that is. Stand Earth's heavy plates on top of pillars stacked one above another in one shaft: the post on each pillar opens the way that brings Fire to the foot of that same pillar (a plug in the floor of the gallery beside it), and felling it drops Earth, post and all, onto the post on the pillar below, which opens Fire's way to the next foot. The holder never steps off his post to come down: the one he let through cuts the ground from under him from the storey below, only the holder can reach the posts (a mud crawl), and only Fire can take a pillar away." },
});

// Coined while building Dead Letter (2026-12-06).
Object.assign(IDEAS, {
  'manhole-under-the-gate': { kind: 'spine', note: "Every gate stands on a grating that is the mouth of a shaft down to a crawl, so a gate can never rest on a head: shutting on whoever stands under it, it pushes them down through the grating (measured: a three-tile door closing on Fire standing on a one-way tile posts him to the floor below). Nothing holds it but its keys, and its keys are split: heavy plates that only Earth's weight works from above, and one timed button at the far end of the crawl below, standing in one element's own liquid. So whoever opens a gate for Earth has to be down in the crawl, and gets back up only by racing the gate up the ladder of gratings in its shaft before it shuts (a miss posts them back down to try again, never strands them); and since the middle gate's button is in the mud, Earth's way past the first gate is down its manhole, not through its doorway." },
});

// Coined while building Crossed Hatches (2026-12-06).
Object.assign(IDEAS, {
  'hatches-cross-the-liquids': { kind: 'spine', note: "Every way down is a hatch its owner cannot open, and the top of each hatch can only be reached through its owner's own liquid: Water's hatch is a trapdoor in the open floor that only Fire's lamp opens, Fire's is a block of flames at the end of a one-tile lava tunnel nobody else can walk, so Water can never put it out from above. She has to be let down first and put it out by jumping into it from the pocket underneath, which is where Fire then lands. The obvious plan (Water burns Fire's way open, then he opens hers) is backwards: the one who goes down first is the only one who can open the second hatch. Air's floor lies the same way at the end of a one-tile mist tunnel, a trapdoor whose plate is underneath it in Water's tunnel, which Water only reaches once Air, on a perch in the mist, has dropped her through a drain: each hatch is opened from below by the partner its owner has just let down. Whoever is down then keeps a way open for whoever is still up (Air's deck and Water's valve, each in her own liquid at opposite ends of the map, are the two keys of the gale that takes Fire round)." },
});

// Coined while building Shift Change (2026-12-06).
Object.assign(IDEAS, {
  'keeper-climbs-out-over-the-relief': { kind: 'spine', note: "Every gate's plate lies at the bottom of a pit three tiles deep, deeper than anyone but Air can jump, so whoever keeps a gate is held in its pit, and the only way out is up over whoever drops in beside them: the keeper climbs onto the relief's head and jumps clear, and the relief inherits both the post and the prison. Posts therefore change hands, never empty, and the last relief of every pit has to be something that never needs to leave: a crate, or Air, who jumps out alone and drops the post doing it, so she can only be the last keeper of a gate she has her own way round. A pit floored with one element's liquid takes only that element as keeper, so no body can ever relieve her and only an object can; if that object is released by her own plate, she has to go down first and wait for it." },
});

// Coined while building Foot of the Gale (2026-12-06).
Object.assign(IDEAS, {
  'foot-plate-in-its-own-gust': { kind: 'spine', note: "A gale that lifts everyone but Earth blows only while its foot plate is held, and the plate lies in a little gust of its own (strength 2, measured: Fire, Water and Air are lifted off it at once and hover above it, never touching the sensor; Earth stands on it as if it were still air), so the only body that can keep the wind on for the others is the one body the wind will never carry. Earth therefore sends everyone else up and is always left at the bottom, and goes up last on a partner's head inside a clock a partner starts from upstairs, from their own liquid. Who can carry him depends on the strength: at 2.0 only Air (Fire carrying Earth does not rise), at 2.7 Fire too, from the lava under the column, so at the strong gale the obvious carrier is the one needed on the clock. A light player standing on the foot plate is no cheaper Earth: the gust keeps them off it." },
});

// Coined while building Heavy Hat (2026-12-06).
Object.assign(IDEAS, {
  'air-wears-her-weight': { kind: 'spine', note: "On a rope Air pulls with half a body and Fire with a whole one, so Air alone can never lift Fire. But a crate worn on the head weighs on the rope with its wearer (measured: Air bare against Fire, nothing moves; Air wearing the crate, 1 1/2 against 1, her pan sinks), so the lightest player becomes the counterweight by putting the crate on. The crate is only ever worn (it sits on a grating in a notch, taken by jumping up through the grating and landing on it), and the weight that sends Fire up is the weight that grounds her: no draught lifts a wearer, so after the ride she has to find the low roof that scrapes the crate off before the wind will take her home." },
});

// Coined while building Shoulder Keys (2026-12-06).
Object.assign(IDEAS, {
  'key-hangs-over-the-other-lake': { kind: 'spine', note: "A switch that answers to one element (a freeze pad only Water works, a torch only Fire lights) hangs a body high over the OTHER element's liquid, in the middle of a lake under a two-tile roof nobody can jump into. A liquid is a floor to its owner and the owner's head is a floor to a rider (measured: a freeze pad senses overlap, so Water standing on Fire in lava under a pad hung two rows above the lava freezes its pool), so every key is worked from the shoulders of the partner whose liquid it hangs over, as they wade in: Water freezes Fire's ford from his head in the lava, Fire lights the torch from hers in the pond. Each player is the other's ladder to their own key, and the carrier never gets anything from the key they carry the other to." },
});

// Coined while building Mezzanine (2026-12-07).
Object.assign(IDEAS, {
  'low-column-sets-down-the-unloader': { kind: 'spine', note: "A lift two columns wide with a rock lintel over one column: the platform runs through rock but its load does not, so anything riding under the lintel stops the whole lift at the mezzanine, and the lift goes on to the top the moment that column is empty again. The lift sorts its riders by column, not by weight or by button: a cargo in the open column always reaches the top, and whoever rides beside it in the low column is always set down halfway. Put the stone only Earth can push in the open column (it fills it, and there is rock over the push spot, so a rider on top of the stone arrives with nowhere to step), and every ride takes the stone up while Earth, the only one who can unload it, can only ever be dropped at the mezzanine and has to climb the rest of the way to meet it." },
});

// Coined while building Sieve (2026-12-07).
Object.assign(IDEAS, {
  'door-in-the-shaft-sieves-the-lift': { kind: 'spine', note: "A shut door across a lift's shaft is a sieve: the empty platform passes straight through it, but whatever rides the platform cannot (measured: going up, a rider or stone stops with its head under the door and the lift waits beneath it; coming down, the load is set down on top of the door and the platform goes on without it). So the door, not the lift's path, decides where a load gets off, and one door gives two stops: a body below it from underneath, on top of it from above. With a heavy plate hung on each side of the door the stone is a key either way, but only a stone set down from above leaves the lift free for the riders who still need it; a stone held from below stalls the lift under it. So the stone has to be taken up past the door while it is held open, and brought back down after it has shut." },
});

// Coined while building Breakwater (2026-12-07).
Object.assign(IDEAS, {
  'buffer-hangs-in-the-draught': { kind: 'spine', note: "A rolling stone runs over a liquid as if it were floor and stops only against a body in its way, and a stone that stops on open water can never be moved again (nobody pushes a float in an open lake). Put the one place it must stop on the last tile of a lake, at the lip of a drop, and the only place to stand in its way is mid-air over the drop: a timed updraft holds Water there at the stone's height, while Earth falls straight through it. Standing on the lake itself is no good: the stone arrives at bank height and slides onto the head of whoever stands in the water." },
});

// Coined while building Floorboards (2026-12-07).
Object.assign(IDEAS, {
  'slab-breaks-whole': { kind: 'spine', note: "A cracked floor is one piece however long it is (measured: Earth pounding one tile of a two-wide panel removes the whole entity), so a single slab laid under a wall, a one-tile siding and a sealed room is a trapdoor that Earth springs from wherever he can jump: everything standing on it anywhere drops at the same instant, even behind a door nobody on his side can open, and Earth always drops with it. The heavy plate that keeps the room's door open stands ON the slab at the end of a one-tile siding, directly over the plate below that the last gate needs, so the stone is both keys in turn: it holds the door Earth has to walk through to reach the one place he can jump (nothing else is heavy, and Earth cannot be on the plate and in the room), and the pound delivers it onto the lower plate without anyone touching it again. The stone cannot go first, because the siding is forded by a tile of Water's pool that only freezes while Water stands on her pad inside the room: Earth has to hold the door himself to let her in, and then give the plate up to fetch the stone over her ice." },
});

// Coined while building Metronome (2026-12-07).
Object.assign(IDEAS, {
  'pendulum-stone-is-a-fuse': { kind: 'spine', note: "A rolling stone let go at the top of a trough (two 45-degree flanks) does not stop at the bottom: it swings up the far flank and back again like a pendulum, losing height each swing, and only then comes to rest (measured: a V three deep swings for about 25 s; with a two-tile flat bottom the flat eats its speed and it rests after two or three swings, about 2.5 s). Heavy plates under its two resting places (the bottom, and the shelf it is wound up onto), wired inverted to a gate, make the swing a fuse: the gate stands open exactly while the stone is anywhere but at rest, so it opens when the stone is let go and shuts when the pendulum dies, and it is open too while Earth is pushing the stone up the flank. Only Earth can wind it, and whoever lets it go from the shelf is the one furthest from the gate, so the fuse is a race only the winder runs; a second door on the shelf plate alone is open only while the stone sits wound, so a partner's way in and the same partner's way through are never open at once." },
});

// Coined while building Sent Up (2026-12-07).
Object.assign(IDEAS, {
  'seat-keeper-stands-up-to-send-his-relief-up': { kind: 'spine', note: "A lift that rests at the top of its shaft and goes down only while its seat is held, and the seat is a plate over a one-tile pocket of one player's own liquid, so only that player (standing in it) or an object (floating on it) can ever hold it. The keeper is upstairs and has to end downstairs; the partner is downstairs and has to end upstairs; and the only stand-in for the keeper lies upstairs beyond the partner's own liquid, where the keeper cannot fetch it. Sitting brings the lift down to the partner, but the lift only carries her up when the keeper gets up again: the keeper has to give up the one thing he can do to send up the one who will relieve him. Once she puts the stand-in on the seat the lift is held down for good and the keeper drops down the open shaft, while she stays up." },
});

// Coined while building Ice Lid (2026-12-07).
Object.assign(IDEAS, {
  'ice-over-the-rider-is-a-ratchet-fire-releases': { kind: 'spine', note: "Measured: a loaded lift stops for good the moment the top of its load meets a block of ice in its shaft (a loop lift waits there forever and never turns back), while an empty one runs straight through the ice; and Fire melts a block from the side as well as from below. Put ice blocks up a one-wide shaft and the lift becomes a ratchet: the rider waits under the lowest block, one notch at a time, and goes up a notch only when Fire, who never rides, melts the block over her head from a pocket beside the shaft. A plate hung at each notch is held exactly while she waits there, so each notch opens the gate on Fire's way to his next pocket while the gate of the notch before shuts behind him: the rider's height is the key to the melter's road, and the melter's touch is the only thing that moves the rider. Each pocket sits level with the top of the rider's head, so the lift must leave fast enough, and the rider's body must fill the pocket's mouth at the next notch, for the melter not to step aboard and drill the rest of the way up on her head. Measured since: a shut door across the shaft is the same stop (an empty lift runs through it too), so a notch can be a lid that a plate beside it opens, with only the last notch ice." },
});

// Coined while building Sentry Box (2026-12-07).
Object.assign(IDEAS, {
  'push-your-counterweight-off-your-own-cage': { kind: 'spine', note: "A rope's two platforms hang side by side, flush with one floor, so the cage you ride and the pan that pulls it are one push apart. Earth outweighs a cage carrying one light partner but not two, and nothing the light partners can put on the pan outweighs Earth, so the heavy player cannot be sent up by anybody: he sends himself. He walks the stone into his own cage (cage and stone together stay put) and pushes it on across onto the pan beside it, and the moment it leaves his cage the rope is his. The stone can only reach the pan through the cage, so it never carries anybody but the one who pushed it, and while the light partners still need Earth's weight it is shut away behind a gate that only their posts at the summit open." },
  'old-ballast-hangs-the-cage-out-of-reach': { kind: 'twist', note: "The level opens with the rope already loaded: an old counterweight sits on the pan at the bottom of the pit, so the cage is parked at the summit, empty, where nobody can reach it. The first move is down, not up: the heavy player drops into the pit beside the old weight and pushes it off the pan (which needs a partner freezing his way back out), and only then does the cage come down for anybody. The stone he takes off is spent for good: nothing brings it back up to the pan's top stop." },
});

// Coined while building Halfpipe (2026-12-07).
Object.assign(IDEAS, {
  'halfpipe-catch-from-behind': { kind: 'spine', note: "A rolling stone sent down into a valley does not stay where it lands: it runs across the bottom, climbs the facing slope about a tile (measured: from full speed, after a four-tile drop and four tiles of floor) and rolls back, rocking until it settles in the bottom. Nobody waiting on the far slope can keep it there, because a stone stops against a body in its path and then simply rolls back down; it stays up only against a body that is DOWNHILL of it when it turns. So the one way to park the stone on the far slope (where heavy plates hold a drawbridge shut) is to bring it there from below: take it on your head where it lands under the lip it flies off, walk it into the far tunnel, whose roof scrapes it off onto the slope, and it rolls back against you. The catcher is then the chock, pinned under the stone for as long as the bridge is wanted, and can only leave the slow way round, after everyone who needs the bridge has crossed." },
});

// Coined while building Touch and Go (2026-12-08).
Object.assign(IDEAS, {
  'one-touch-is-a-press-then-a-release': { kind: 'spine', note: "A turbine with a run-down (duration 150) is a key that Air presses by flying past it and that lets itself go two and a half seconds later, with nobody there. On a line of changeover gates whose phases alternate (a raised portcullis opens just after its key is pressed, a lowered one just after it is let go), one touch opens a pressed gate at once and a let-go gate further on when it runs down, so the partner it lets in has exactly that long to cross the room between: here against a westward belt that only hopping beats in time (measured: walking reaches the second gate about two seconds after the touch-plus-run-down, when it has already shut; hopping gets there just as it opens, with its whole 1.7 s window in hand). A press-type gate also shuts the moment its key is let go, so nobody can open one and run for it: whoever presses must stay. Every miss is retried by Air going round the breeze again." },
  'changeover-gate-read-at-two-heights': { kind: 'twist', note: "A changeover gate (a tall portcullis and a short shutter in one column on the same key, one inverted, so it is passable only for the moment both are up after the key changes) is read differently by a passage that crosses its column high up, above the shutter: up there only the portcullis is in the way, so the gate is a plain door, open while the portcullis is right up and shut otherwise. A gate whose portcullis is down at rest, which opens at the floor just after its key is let go, opens up high while the key is pressed; one whose portcullis is up at rest, which opens at the floor just after a press, is open up high at rest and shuts on a press. The raised portcullis leaves its slot as a one-tile hole down to the gate below, which Air crosses at a walk and falls through if she stops. In Touch and Go the last leg is Air's, west along a passage from an updraft in the exit room over the slots of gates 4, 3 and 2 on Fire's timed button: press, run-down, press, the floor's order read backwards (measured with the passage at rows 6-7: a press-type slot can be crossed by a hop started 88 to 180 ticks after the press, 1.6 s; a release-type slot shuts about 32 ticks after the press and opens again about 90 ticks after the run-down)." },
});

// Coined while building Anchorage (2026-12-08).
Object.assign(IDEAS, {
  'anchor-seat-is-the-only-lift': { kind: 'spine', note: "The far-bank counterweight of a rope bridge (the crossing rule is rope-trapdoor-held-by-the-party's: a crosser stays up only while whoever is already across weighs at least as much) is a one-seat cage at the foot of a tall shaft, and that cage is the ONLY way up to what hangs at the top of the shaft (a torch, a freeze pad in a loft). So being outweighed is a destination: the seat that holds the bridge for the light players is also their elevator, and the only thing that ever runs it is a crossing that fails. The bridge is one pan of a rope and the cage the other, with half a body of its own; the seat is reached through a passage one tile high, so nobody rides a head into it. One seat holds a light player (1 1/2 against 1) but never Earth (1 1/2 against 2), and because Earth is the only load heavier than a seated anchor, his stepping onto the bridge is the cage's only lift: he sinks into the pit and whoever sits in the cage rises to the top of its shaft. The bridge is a hold switch for the light players and a lift for whoever anchors it, and the heavy player has to fall on purpose to work it, once for every player who must go up (and climb back out of the pit between falls). In Anchorage the torch at the top also opens the loft with the freeze pad, so the two lifts have an order: Fire first, then Water. (Measured hole: a second light player standing in the one-tile approach behind the sitter overlaps the pan by 3 px and counts on the rope, so 1 1/2 becomes 2 1/2 and the bridge holds Earth after all; Anchorage closes it with a heavy plate just past the bridge, wider than Earth jumps, that shuts an inverted gate over a sludge sill, so Earth never walks off the bridge's far end whatever is in the cage.)" },
});

// Coined while building Astride (2026-12-08).
Object.assign(IDEAS, {
  'pit-pair-is-the-owners-double-key': { kind: 'spine', note: "Two plates lie side by side in a pit under a grating, over a two-tile pool of one element's liquid. Only the owner can go down there (Down through the grating; a liquid is a floor to its owner and death to everyone else), everyone else walks over it safely, and nobody on the grating reaches plates a tile below it, and the owner standing astride the join presses both, so each pit is worth exactly two keys and only to one player. A gate that counts keys then prices each player by the pit they can stand in, and the keys nobody owns (a rock plate, a torch that stays lit) decide who can be spared to run. One gate read by two such boards, one on each side of a second gate, can be reopened from the far board after its first holders have left it: the pair who shut it by walking away are the pair who open it again, from somewhere else." },
});

// Coined while building Sky Key (2026-12-08).
Object.assign(IDEAS, {
  'key-flown-into-the-lock': { kind: 'spine', note: "A heavy plate hung under the roof of an updraft shaft is a lock only Earth fits, and Earth is the one body no wind lifts, while no flier is heavy: so the key gets into the lock only standing on a flier's head, and holds it only for as long as the wind blows. The gate it opens is far down the hall, so neither the carrier nor the key can use it: it is for the third player, the one who started the wind, who has to run the length of the hall and through while the key hangs up there, before the wind runs down and the key drops out (measured in Sky Key: the gate stands fully open about 1.9 s of a 4.5 s wind). That runner then opens the gate for good from the far side, for the two who made the opening." },
  'switch-picks-the-runner': { kind: 'twist', note: "Two updraft locks in a row: the wind decides who may carry, and the switch that powers it decides who must run. A 1.54 thermal lifts only Air with a rider, on a button anyone can press, so Air carries and Fire runs; a 2.7 gale lifts Fire with a rider too, but it is started by a turbine only Air can touch, so the carrier of the first lock has to be the runner of the second and the runner becomes the carrier. Earth is the key both times. The familiar way round fails the second time: Air cannot touch the turbine and also be under Earth in the shaft inside the gale's run-down." },
});

// Coined while building Casting Vote (2026-12-08).
Object.assign(IDEAS, {
  'air-casts-the-deciding-half': { kind: 'spine', note: "On a rope Fire, Water and the crate each pull 1, Earth 2 and Air only a half, and equal sides never move. So the one ballast that can lift Earth (the crate plus one light partner) only ties him, and Air's half is the casting vote: the rope stands still until Air climbs on top of the stack, and then Air rides down with the side it voted for; Air can only ever vote its own side down. The wind that carries the light players up blows only while two posts are held, Earth's heavy plate and the plate over Water's one-tile pool, so the two holders are the two who cannot leave, and each needs a stand-in that is upstairs: the crate has to be spent as Earth's ballast to come down at all, and the rope's foot tips it straight into Water's pool, where it relieves her; Earth, once lifted, drops the boulder down a shaft onto his own plate. Ballast and stand-in are the same crate, and using it the first way is the only way to get it to the second." },
});

// Coined while building Well Keeper (2026-12-08).
Object.assign(IDEAS, {
  'freezer-is-the-counterweight': { kind: 'spine', note: "The only freeze pad hangs over the bottom stop of a rope's pan, in a well nobody can walk into (its one way out is a belt faster than anyone walks), so the lake upstairs freezes only when Water arrives down there as counterweight. The rope is geared so Earth on the far pan pulls one and a half: neither light player lifts him alone, both together do, so the heavy one goes up, every light body goes down, and the ice forms under his feet at the moment the descent that lifts him lands Water on the pad. Whenever Water has to leave the well the ice leaves with her, and the only way to bring it back is to ride down again; and at the end the one weight that can lift her out is the player she lifted." },
});

// Coined while building Parole (2026-12-08).
Object.assign(IDEAS, {
  'key-on-the-bridge-starts-the-thaw': { kind: 'twist', note: "The freeze pad lies in a cell under the very tunnel it freezes (a flooded tunnel one tile high, so nobody rides a head through it), and the cell's only door opens from a plate in the middle of that tunnel. So the bridge-maker can be let out only by somebody standing on her bridge, and she can only leave by stepping off the pad, which starts the thaw under the one holding her door: every release is a race with a direction. The holder must be off the ice before it goes (420 ticks; walking out and off takes about 180), on whichever bank they will need next, and the bank they pick is the one they are stranded on until she has gone back down and frozen it again. In Parole the way home (west) opens only to a turbine and a plate beside the cell door pressed at once, so Water has to be out while Air is already east: the first release is run east, away from home, which strands Air there; Water swims home through her own water, goes down the crawl again, and the second release is run west. Running home after the first release is the natural mistake, and it costs one more trip down." },
});

// Coined while building Hatted Scale (2026-12-08).
Object.assign(IDEAS, {
  'stone-hat-relieves-the-rider': { kind: 'spine', note: "A heavy plate hung one body above a trapdoor that drops anything heavy on its feet is a scale that only a heavy RIDER on a light walker can press. Earth riding on Water's head is the obvious rider and it works, and it is useless: the gate opens with both players standing under the scale and nobody free to walk through it. The only other heavy rider is the stone, which only Earth can push and which goes onto Water's head when she jumps up under it lying on a grating, so the weight Earth cannot stop being is one that Water wears in his place: the stone takes the rider's seat and Earth walks. Earth was Water's rider once already, legitimately, as she was his ladder into the attic where the stone lies, which is what makes the stack look like the answer at the scale. Measured: the trapdoor's plate reads Water alone with either the stone or Earth on her head, the scale reads the rider, and a stone rides a head through walks and hops and comes off only where a one-tile passage scrapes it." },
});

// Coined while building Head-On (2026-12-08).
Object.assign(IDEAS, {
  'far-bank-clocks-send-the-crossers-head-on': { kind: 'spine', note: "A crawl one tile high whose two mouth doors each open only while BOTH timed buttons on the FAR bank run (required 2), so nobody can open their own way in or out: every opening takes all four presses, two on each bank, and the useful crossing is an exchange, one runner each way on the same clock. The two runners meet head-on in a tunnel where nobody passes anybody; the one place to pass is a single-body loft over the crawl, so one has to hop up and wait while the other walks under. Air's and Earth's keys (a plate up a draught that lifts only Air, a heavy plate) lie on the far bank from their homes, so they go out and come back while Fire and Water cross once: three windows, and a belt under the crawl makes the west-bound run the slow one that sets each clock." },
});

// Coined while building Down by the Door (2026-12-08).
Object.assign(IDEAS, {
  'shut-door-sends-you-down-the-gale': { kind: 'spine', note: "A strength-2 gale filling a drop shaft below its mouth holds Fire, Water and Air up for ever and lets Earth fall straight through, but a portcullis hung over the shaft drives whoever hangs in the gale down through the wind as it shuts (measured: a closing door does not rest on a body in mid-air, it pushes it; eight tiles in about 45 ticks). So a light player goes down only when a partner LETS GO of the shaft's key while they hang there: the door that is open for the ride up must be shut on you for the ride down, and nobody can shut it on themselves." },
});

// Coined while finishing Hatted Scale (2026-12-09).
Object.assign(IDEAS, {
  'stone-on-the-post-leaves-earth-the-rider': { kind: 'twist', note: "Two heavy locks that must be weighed at the same moment, and only two heavy things in the level: a post below and a scale hung at rider height over a trapdoor above. The stone can only ever reach the post (the one way up is a one-tile passage that scrapes a worn stone off onto it), so the rider at the second scale has to be Earth, on Water's head: the stack that opened the first gate uselessly, with nobody free to walk through it, is the only answer once the stone is spent, because this lock latches. The way home then crosses the first trapdoor again, which drops Earth and whose pit lets him out only on the far side, so the stack is used a third time, as a ferry." },
});

// Coined while finishing Head-On (2026-12-09).
Object.assign(IDEAS, {
  'clock-sweeps-its-presser-out': { kind: 'twist', note: "A timed button at the dead end of a one-tile pocket whose floor is a belt the button itself runs, faster than anyone walks (6 px a tick). The press sweeps the presser out of the pocket, and nobody can walk back in, or jump in under the one-tile roof, until the clock has run out and the belt stops. So the clock cannot be renewed while it runs (measured: mashing Interact against the belt gains 8 ticks at most, while still being carried off the button), and a late runner costs a whole clock, never the level: once it has run out, anyone on that bank presses again." },
});

// Coined while building Hop to It (2026-12-09).
Object.assign(IDEAS, {
  'rider-hops-to-climb-and-sits-to-sink': { kind: 'spine', note: "A breeze (0.9) lifts only Air, and Air cannot lift Earth standing on her head: in a one-tile shaft the pair stays on the floor. But while Earth keeps hopping, Air rises under him and catches him on the way up, so the pair climbs as fast as Air alone; and as soon as he sits still they sink (measured both ways; a light rider, Fire or Water, rises with her sitting). So Earth is the only passenger who has to WORK to be carried up, and the only weight that can take Air DOWN a breeze, where alone she is always blown back up. In Hop to It one rider does both, in opposite ways: Earth hops Air up the first shaft, then must stop hopping to sink her down the turbine well (its mouth lies beyond a strip of mist only Air walks), and hop again to bring them both back. Fire, ferried over the same mist, simply drops down the well: the breeze cannot hold him, and it cannot be sunk by him either." },
});

// Coined while building Moorings (2026-12-09).
Object.assign(IDEAS, {
  'thaw-moors-the-stone': { kind: 'spine', note: "A stone floats on Water's lake, and nothing can push a float in open water, so the lake moves the stone only while it is ice (Water on her pad, Earth walking beside it) and the thaw moors it wherever it finds it. Moored, the stone does two things no body can: it holds a heavy plate hung over the lake through the thaw (Earth can stand there only while the ice lasts), and it is a step in the middle of the water that only Water can wade out to. So the same stone is first the only way Water reaches her pad (it falls in beside her shelf), then the gate's key that Earth must push away from under her, and wherever a thaw strands it, still her way back up to refreeze. In Moorings it is moored twice: first on a plate that runs the only lift to a loft whose plate only Earth can hold (so Earth, who pushed it there, cannot be the one holding the lift's plate as well), then, pushed on once the loft has opened its lane, on the plate that holds the exit gate." },
});

// Coined while building Fly Ball (2026-12-09).
Object.assign(IDEAS, {
  'outrun-the-cargo-to-the-drop': { kind: 'spine', note: "A stone that falls off the end of a belt lands on the head of whoever stands under the drop and rides there (measured: a catch zone about 1.4 tiles wide), and that is the only way it ever gets onto a head. Only Fire can stand in the lava at the foot of the drop and only Fire can wade it from there to the scale, but the button that turns the belt toward the drop is far up Fire's own lane: so the catcher has to start the cargo himself and then outrun it, over the kerbs, to be under the drop before it falls (a clean run has 120 ticks to spare). The belt normally runs away from the drop faster than Earth walks, so Earth cannot push the stone over the edge onto a waiting Fire, and letting the belt wind the stone to its far end first is what buys the head start: the obvious move, pressing the moment the stone is on the belt, sends it back before Fire can get there. A miss floats the stone on the lava, where the lift parked under it fishes it out when the window closes." },
  'the-cargo-loop-carries-the-courier-home': { kind: 'twist', note: "The machinery that brings the stone round (a lift out of the lava well, a belt back to the far end) is also the only way back up for the player who delivered it: Fire gets home by standing in the well as a missed stone would, letting Earth crank the lift down past him and then up under him, and riding the belt to the gratings as the stone did. Whoever works the crank has to bring it down while Fire waits beside the shaft, never onto him: a lift that meets Fire's head (or his stone, against the roof) stops there until it is cranked the other way." },
});

// Coined while building Clock Handover (2026-12-09).
Object.assign(IDEAS, {
  'keeper-is-wound-across-by-the-first-over': { kind: 'spine', note: "Every way on is a gale wired to timed buttons on both sides of it, and each button stands in a one-deep pit of one element's own liquid against a wall, so only that element can wind it, and only a fresh press winds it back to full (a gale cannot be held open with a head, the way a door can). Whoever stays behind keeps the wind for the others and so can never ride it: the keeper crosses only while somebody already over keeps the far clock, so every crossing ends with its keeper last and the clock changes hands at each one. One button can be the far clock of one crossing and the near clock of the next, so its owner must be over the first before one partner and over the second after the other; and round a ring of keepers, the one who was last everywhere has to be first into the last room, because the last keeper needs somebody below. The one clock a keeper must beat alone (a lift only their own clock runs) is the motor beat. A last crossing that wants two clocks at once fixes the order of the last room outright: the first in goes while the two keepers above both still stand at their posts, and the last keeper beats his own clock while the first one keeps hers below." },
});

// Coined while building Two Wells (2026-12-09).
Object.assign(IDEAS, {
  'well-lifts-what-can-stand-on-it': { kind: 'spine', note: "A lift parked just under a one-tile pool at the foot of its shaft rises up through the liquid and carries whatever is standing on the surface (measured: the pool's own element, a crate floating there, and anybody at all while the pool is frozen), and sinking back through it leaves them on the surface again; nothing rides it up from underneath, and a wrong element carried down into it drowns. So each element's well is a lift only its owner can board, and the partner boards it only on something the owner provides: Fire rides Water's well on her ice, Water rides Fire's lava well on a floating crate. In Two Wells the freeze pad and the lift's plate share one tile, so standing there freezes the well and sends the lift up empty: Water has to step OFF to let the lift sink back under the ice, and back ON once Fire stands on it; later she works the same tile to send him up his lava well, and he sends the crate down a chute to her and pulls the lever that lifts her on it. One-way mouths at the top of both shafts leave every rider at the top, so nobody is ever carried back down." },
});

// Coined while building Freight Order (2026-12-09).
Object.assign(IDEAS, {
  'unloader-rides-ahead-of-the-cargo': { kind: 'spine', note: "A lift one tile wide, whose foot is a grating in a pocket one tile high, carries one thing at a time and nothing on top of anything, and the only cargo (a stone) is the one thing only Earth can push. Whoever pushes it off at the top must already be up there when it arrives, so the pusher has to ride up FIRST, ahead of his own load, and the load must then be put on the lift by somebody who cannot push it: a machine downstairs (a belt) that only a partner can start. The stone even starts on the lift, so the obvious first move is to send it up, and it simply rides back down: the first thing Earth does is take his cargo OFF the lift so that he can leave before it. (Measured: a lift coming down onto anything standing on its grating presses it through into the slot underneath and rests on it, so the belt's last stretch runs only while the lift's turbine is still and creeps slower than the lift comes down.)" },
});

// Coined while building Gale Diver (2026-12-10).
Object.assign(IDEAS, {
  'pound-dives-through-the-gale': { kind: 'spine', note: "A fan of strength 3.7 or more lifts even Earth (measured: from a standstill at 4.0, thirteen tiles in about 140 ticks, where 2.7 never lifts him at all), and a ground pound in it dives him straight back to its foot (thirteen tiles in about 20 ticks), while Air in the same gale is held at its roof whatever she presses. So in the strongest wind the flier and the heavy one swap roles: Earth is the one who goes both ways, and a gale whose switch is at its foot can be stilled only by Earth diving down the wind he rode up." },
});

// Coined while building Held Aloft (2026-12-10).
Object.assign(IDEAS, {
  'water-held-aloft-on-the-pad': { kind: 'spine', note: "A freeze pad works in mid-air (measured: hung under the roof of a sealed one-wide shaft, it holds its pool frozen for as long as Water is pinned there), and Water can never get up there by herself, so the ice is hers but somebody else has to hold her up to make it: the wind of a turbine only Air can spin, or Air herself, standing under her in an updraft that lifts only Air and whoever rides her. Whoever holds her up is the one the ice is hardest for: Air has to leave the turbine last and beat its run-down to the gate onto the lake, and in the updraft she can only cross once Water is done with her." },
});

// Coined while building Kite Line (2026-12-10).
Object.assign(IDEAS, {
  'kite-holds-the-gate-while-the-wind-is-kept': { kind: 'spine', note: "A plate hung at the very top of a breeze shaft (0.9, which lifts nobody but Air) is a key only Air can hold, and she holds it hands-free: measured, she rides up in about 140 ticks and stays pinned under the roof with her feet in the plate's strip for as long as the breeze blows, and drops the instant it stops. So the gate the plate opens is really held by whoever keeps the breeze on, and the breeze has keepers of different kinds: Earth's weight on a heavy scale, Fire standing in her own lava on a plate over it, and the stone on the scale. Every keeper is also wanted somewhere else, so they have to relieve each other without the wind ever stopping: Earth keeps it while Fire crosses to do her errand, Fire must come BACK through the gate to her lava so that Earth can leave, and only the stone, once fetched, keeps it for the last crossing. The gate stands in a tunnel one tile high, so a head under it as it shuts lets nobody else through." },
  'second-kite-blows-only-from-the-scale': { kind: 'twist', note: "A second kite at the top of a second breeze holds the door to the exits, and a corridor along the roof joins the tops of the two shafts, so Air is the one player who can be at either gate, never both. The second breeze blows from the heavy scale alone, not from Fire's lava, so at the end, with Fire and Earth both through the first gate and waiting at the second, the only possible keeper is the stone left on the scale behind them; and Air has to give up the first kite for good (it shuts behind the party) and walk over the roof to fly the second. A wooden ledge across the top of the second shaft, level with the corridor's floor, catches her if she walks out over it while it is still, so the walk can always be undone." },
});

// Coined while building Trapeze (2026-12-11).
Object.assign(IDEAS, {
  'counterweight-is-the-passenger': { kind: 'spine', note: "Air glides on unchanged with whoever lands on her head, and that includes a partner who falls onto her in mid-flight (measured: Fire walking off a ledge as she sinks beneath him lands on her and rides the rest of the glide). Make the one weight that can send Air up a rope to her launch height be Fire himself, on the other pan, which lowers him into mid-air over the drop, and the pair can never board together: stacked on her pan they outweigh nothing (Air 1/2 + Fire 1 against an empty pan), so the counterweight has to be left hanging, and he crosses by walking off his pan into her glide as she passes beneath. A catch, not a stack: Air chooses when to arrive and how long to sink under him, and the time she can sink is the height the pair still needs to reach the far bank (in Trapeze about 1.7 to 1.9 s). A miss must not cost the level: the floor under the catch is the passenger's own liquid, where he lands alive and from where only the long way leads back." },
});

// Coined while building Landing Party (2026-12-11).
Object.assign(IDEAS, {
  'flight-spans-the-changeover': { kind: 'spine', note: "A launch gate and the landing across the chasm hang on one key in opposite senses: while the key is held the gate is open and the landing is drawn in, and the moment it is let go the gate shuts and the landing shuts across (a row of one-tile hatches, whose top surfaces are there from the first tick they close). So the path is never open end to end, and the only way over is to be in the air while the key changes: the keyholder has to let go after the glider has cleared the gate and before it comes down (measured: about 100 ticks of a 140-tick glide for the first flight, about 125 for the second). The keyholder is then left behind, the gate shut on them, and has to be brought over by the passenger, so two flights over two chasms hand the key round: the first flight's keyholder is the second flight's passenger. A sludge sill under each gate stops the party propping it on their heads and stepping off on a coyote jump." },
});

// Coined while building Far Bank (2026-12-11).
Object.assign(IDEAS, {
  'far-bank-off-a-head-in-the-pit': { kind: 'spine', note: "A pit four deep whose only way out is a crawl back to the near bank is a one-way valve that only Air passes, and only in company: alone she jumps 3.75 tiles and Fire or Water off somebody's head 3.6, but Air off a partner's head reaches 4.7 (measured), so the only crossing nobody can bridge is made by going DOWN into the pit two at a time. The ladder stands against the far wall and stays behind, crawling out the way it came; Air arrives on the far bank alone, which is where the lever is that fetches everyone else. So the last pit, with no builder left to hold its lid, is crossed by giving up on the bridge altogether, and whoever is the ladder has to be someone the earlier bridges have not already used up." },
});

// Coined while building Shoulder Round (2026-12-11).
Object.assign(IDEAS, {
  'rider-becomes-the-next-carrier': { kind: 'spine', note: "Three keys, each hung a body high over a liquid that is not its owner's, laid as a ring: Earth's heavy plate over Water's pond, Water's freeze pad over Fire's lava, Fire's torch over Earth's mud. The liquid picks the carrier and the key picks the rider, so every key is worked by one fixed pair (Water under Earth, Fire under Water, Earth under Fire) and the third player is always left free, and the free one is always the one who can use what that pair opens (Fire through the door into his lava road, Earth over the ford Water freezes). Going round the ring each role moves on one place: the free player becomes the next carrier, the carrier the next rider, the rider the one left free. And because each key opens the way only for the player it leaves free, a party that has gone round the ring to reach the last key has to come home round it the other way: the last pair's carrier is the first one who can be sent back, and the first one through is the last one home." },
});

// Coined while building Falsework (2026-12-11).
Object.assign(IDEAS, {
  'each-half-holds-up-the-other': { kind: 'spine', note: "A bridge of two halves over one chasm, each a wide door held up by plates lying on the OTHER half: the near half stands while something heavy is on the far half, the far half only while both plates on the near half are loaded. So nobody can ever step from one half onto the other alone (the half you leave drops the one you step onto), a temporary support on the start bank (a falsework plate) is the only way to begin, and the first crossing takes the whole party at once: the falsework holder, a load on each near plate, and the one who walks over. Leaving the bridge takes the same thing backwards: whatever is still on the near half when the last one is across has to stay there, so the party must bring a keystone (a crate that starts on the far bank, behind a gate that is open only while the far half is up) back over the far half onto the near half before anyone can stop holding it." },
  'last-load-rides-the-bridge-down': { kind: 'twist', note: "A bridge whose last crossing needs a load left behind on it is left by giving that load up: when the heavy one steps off the far half, the near half falls with everything on it. So the last load must be the one player with a way up out of the chasm that nobody else has, here Air, by a breeze (0.68) too weak to lift her with a rider on her head, entered through a one-tile tunnel: she volunteers to ride the bridge down. Anyone else left as the last load is stranded until Air walks back over the bridge to take their place." },
});

// Coined while building Back of the Queue (2026-12-11).
Object.assign(IDEAS, {
  'only-the-middle-falls-through': { kind: 'spine', note: "A tunnel one tile high where nobody passes anybody, whose only overtaking lane is a loop underneath: fall through a trapdoor, drain down the pit's shaft to a gallery and climb a chimney back to the tail of the queue. Each trapdoor opens only while partners hold its plates, and the plates lie on both sides of it (or behind it), so the one who can drop is always the one standing between the holders: changing the queue's order is paid for with holders, and the order the homes need (Earth, Fire, Water at Fire's trapdoor) is reached only by sending the middle player round. The home that opens for nobody else (Earth's, opened by Fire being home) is also the overtaking lane its owner has to use, so Earth falls into its own home and climbs out again to get behind the one it must hold the next trapdoor for." },
});

// Coined while building Draught Excluder (2026-12-11).
Object.assign(IDEAS, {
  'keeper-of-the-wind-is-shut-in-behind-the-door': { kind: 'spine', note: "The plate that keeps a breeze blowing outside a room is a curtain in the room's only doorway, a tunnel one tile high, on the room's side of a door wired inverted to it: any body reaching that door from inside crosses the curtain first and shuts it, so the door is one-way even for a flier, and whoever keeps the wind is shut in, away from it, and has to be fetched out over the wall by a partner who comes in on the wind they keep. The stand-in that relieves them (a crate) can only reach the curtain from outside, floated through the doorway by Water (the canal in front of the door is the only way to it, and only Water stands on water), and its arrival shuts the door on everybody for good. Wire the same curtain to the door of Water's own exit inside the room, and the one who sealed the room from outside is the one who has to get back into it, over the wall, on Air's head, up the wind the crate now keeps." },
});

// Coined while building Borrowed Wind (2026-12-12).
Object.assign(IDEAS, {
  'far-clock-wound-only-while-the-key-lets-go': { kind: 'spine', note: "A gale over a chasm blows while Earth stands on a heavy plate on the near bank OR while a turbine on the far bank runs down, and the turbine's door is wired inverted to Earth's plate, so the far clock can be wound only while the near key is let go. Earth is the one body the wind never lifts, and only Air carries him on it (measured: Air with Earth rides every gale from 1.54 to 2.7; Fire with Earth sinks at 2.2 and below), so he crosses only on Air's head, on the turbine's run-down, with nobody standing on his plate. So the flier crosses on his wind, he lets it die (with nobody over the chasm), she winds the far turbine and flies BACK across on that borrowed wind to fetch him, and the return, the climb aboard and the carry all have to fit inside one run-down (here 11.5 s, with about 2.5 s to spare). The one who makes the wind has to switch it off to get the other wind, and the one who arrives has to turn round." },
});

// Coined while building Kicked Upstairs (2026-12-12).
Object.assign(IDEAS, {
  'clock-throws-its-presser-aboard': { kind: 'spine', note: "A timed button at the dead end of a pocket one tile high whose floor is a belt the button runs, opening straight over a one-wide updraft that the same clock starts: the press throws the presser out of the mouth into the very wind it switched on. A breeze (0.9) lifts Air with a rider at full speed and never lifts Fire, so Fire can ride his own clock only as a passenger: Air has to be standing at the foot of the dead draught when he presses, and she rises into him as he falls out of the mouth (measured: from three tiles of pocket he comes out about two tiles above her head; from six he meets her side and falls past). Air pressing it herself is launched alone, since nobody can get onto her once she is rising. So who goes up is decided by who waits at the foot, and a run that carries a partner up and a run that sends Air up by herself are two different presses by two different players." },
});

// Coined while building Heavy Shadow (2026-12-12).
Object.assign(IDEAS, {
  'bridge-stands-under-a-heavy-flier': { kind: 'spine', note: "Heavy plates hung along Air's glide line, out of everyone's reach, hold up the spans of a bridge over the pit below, so the bridge stands only while something heavy is flying over it: Air alone casts no shadow (a plate reads the heaviest single body in it, and she is light), while Air with Earth or the stone on her head closes every span as she launches and lets each fall away behind her as she passes its cut-off. The party crosses on foot in the wake of the flight (closing spans carry whoever stands on them forward at 4 px a tick, so a runner who sets off too early is flung past the front), and the one heavy body that flies is the one heavy body that is not on the ground. With a first span held by a heavy plate on the near bank, the two heavy things in the level take the two posts, ground and sky, and the one that has to reach the far side is the one that flies: the stone keeps the ground, Earth rides the sky." },
});

// Coined while building Ground Crew (2026-12-12).
Object.assign(IDEAS, {
  'launch-pad-in-the-mud': { kind: 'spine', note: "A gale (2.7) rising out of the middle of a strip of mud, under a roof two tiles high, can only be entered from Earth's head: nobody else can stand in mud, a leap from the bank dies short under the roof (measured: Water's running jump off the lip lands in the mud a tile out), and the gale never lifts Earth (measured: hopping in it for fifteen seconds). So Earth wades a partner out into the column and the wind takes them off his head and leaves him standing: he is the one launcher who can never be launched. The same carry is a ferry while the gale is still (Earth carries Fire across under the silent shaft before the torch that starts it is lit) and a launch once it blows. Earth's own way up has to be somebody else's wind with him as the cargo, and he cannot keep that wind blowing while he rides it, so the first partner he throws has to be the one who keeps it blowing from above." },
});

// Coined while building Midstream (2026-12-12).
Object.assign(IDEAS, {
  'counterweight-walks-out-of-its-own-pit': { kind: 'spine', note: "Home is an island between two pits, and the only bridges onto it are the two platforms of one rope, so a bridge holds a walker only while somebody stands on the other one at the bottom of its pit. Whoever arrives last can never be held up by anybody, because the only other player is already home: the last bridge has to be held by someone who is home already, gives it up, and stands at the bottom of the other pit as the weight, and that weight can only be somebody who has a way out of that pit bottom of their own. Every pit floor has a dry ladder back to its own bank, but the only road from a pit bottom to the island is one player's liquid (Fire's lava runs off the lowered far bridge into the island), and the only road between the two pit floors is the other's (Water wades a flooded tunnel under the island). So the roles are fixed by whose liquid runs where: Water is the only one who can get round to the far bank to sink the far bridge, and Fire, who crosses first, is the only one who can be the last counterweight, because he alone walks home from the bottom of the pit he holds down." },
});

// Coined while building Signal Box (2026-12-12).
Object.assign(IDEAS, {
  'signalman-is-the-only-ladder': { kind: 'spine', note: "Water's freeze pad is a points switch (one crossing's pool freezes while it is pressed, an inverted one while it is not) and it hangs a body above the middle of Air's mist, so it is pressed only while Water rides Air there: the signal box takes two, and nobody can hold the points for her. Beyond the crossing the pad opens lies the one key that needs Water as its ladder (Fire's torch, a body above the middle of her pond), so the signalman has to walk out of the box while the player she let across is still out there: the crossing she was holding thaws behind him, and the only way to bring him home is to go back into the box afterwards. The box's one seat carries a second key too (Earth's scale, at the same spot over the mist), so Air can lift only one of her two signalmen at a time: Earth's key can only be worked while the points are left alone, which is exactly while Water is away being a ladder, and exactly while the other crossing, his road to the stone, is ice." },
});

// Coined while building Pawl (2026-12-12).
Object.assign(IDEAS, {
  'pawl-under-the-raised-pan': { kind: 'spine', note: "A seesaw forgets its tip the moment its weight steps off (equal pans go back to level, the lighter one rises), but a pan never crushes: a pan coming down onto a head stops there. So a body standing under the RAISED pan holds the whole plank tipped with nothing at all on the other side (measured: a pan whose underside is exactly one body above the floor beside its shaft does not move a pixel when the counterweight walks off). The body is the plank's pawl, and it frees the one weight that could tip the plank to go and do the other job only it can do. In Pawl the only spot one body under the raised pan is a lava lip beside its shaft, so only Fire can be the pawl; Earth is the only weight that lifts a light rider (Fire and Water tie) and the only body that holds the heavy plate the gallery's door also wants, so the order is fixed: Water rides, Fire leans in under her pan, Earth leaves for the plate. The plank is kept shallow (its pans never sink below the lava's surface, so nobody riding it can touch the lip), and the rider's plate hangs where only a body standing on the raised pan reaches it, not a stack on the lowered one. The pawl cannot be the rider, so when Fire rides in his turn the pawl has to be somebody else, and the only other spot one body under the raised pan is the low pan itself: with a 42 px swing, a body standing on the lowered pan at its seam with the raised one has its head under the raised pan's edge, so Water, let out of the gallery onto pan A, holds Fire's pan up from the other pan while Earth goes back to the plate. (A 40 px swing would leave no room there, a 44 px one a gap.)" },
});

// Coined while building Sounding (2026-12-12).
Object.assign(IDEAS, {
  'deeper-catch-stops-the-cage-higher': { kind: 'spine', note: "A rope's counterweight pan (it carries a weight of its own) hangs in Fire's well over lava steps at two depths, one under each half of the pan. Riding it down, Fire is set down on whichever step he stands over, and the rope stops there, so the cage at the other end stops at a height equal to his depth: the deeper he stands, the higher the cage. Each crate slot beside the cage opens only while Fire stands on its own step, and the lower slot only once the upper one is full, while Fire can always step from the shallow step down onto the deep one but never climb back: so the upper slot, which looks like the far one, has to come first, and reaching the shallow step afterwards means climbing out of the well and coming back in from the top." },
  'kites-hold-each-others-door': { kind: 'spine', note: "Two kites of different elements in two different winds, each hanging under its own roof with its feet in a plate, and each plate holding the OTHER player's door: Fire rides a gale up out of his own lava (nobody else can stand at its foot) and his plate opens Air's gate; Air rides a breeze only she answers to and her plate opens the roof hatch out of Fire's shaft. Only Air turns turbines, so she keeps both winds, and the one turbine that blows both starts its clock the moment she steps off it into her own column. So the only time Fire can leave his shaft is while she hangs there on that clock, and an errand out through the hatch (the torch on the roof that opens the floor over the doors) is a round trip that has to end back inside his shaft before her wind runs out: once out, he cannot come down any other way, and he is needed back in the sky as the kite for her crossing home." },
});

// Coined while building Mud and Moat (2026-12-13).
Object.assign(IDEAS, {
  'only-ladder-is-the-ride-home': { kind: 'spine', note: "The key upstairs hangs a body too high for the one who can work it, so he needs a ladder up there, and of the partners only one can ever be sent up first: no wind lifts Earth, and Air has to keep turning the turbine that throws everybody else. That one is Water, and Water is also the only carrier up the other wind, the one Earth and Air depend on. So the ladder has to be spent upstairs before the job only she can do downstairs, and come back down for it: the player who looks least needed upstairs is the first one who must go, and the drop that brings her back is the price of the ladder." },
});

// Coined while building Hitchhikers (2026-12-13).
Object.assign(IDEAS, {
  'thermal-stop-serves-only-the-top': { kind: 'spine', note: "A 1.54 thermal lifts Air with one or two riders up its column fast (measured: about 3.8 px a tick, nine tiles in a second and a quarter) and parks the tower with its TOP rider's feet level with the top of the column, whoever that is (measured: Air alone, Earth on Air, Water on Earth on Air all settle with the top body's feet on the column's top row; Water alone on Air, nearly weightless in the warm air, rides about 0.8 higher). So a thermal with a ledge beside its top is a bus stop: only the top rider can step off, and a passenger can only step on at the top. The tower is a stack, the stops come in a fixed order (each one's way on is a wall Air carrying Earth cannot clear until he is off), so whoever alights first has to board last: the heavy one, whom everybody puts at the bottom, goes on top or underneath according to where he gets off, not what he weighs." },
});

// Coined while building Doldrums (2026-12-13).
Object.assign(IDEAS, {
  'home-above-goes-down-to-hold-the-foot': { kind: 'twist', note: "One gale is the only road between two halls, and each player crosses it only with the other standing at its foot: Air goes up only over the foot pool while Water holds her freeze pad below it, and Water comes down only while Air stands on the light plate below that stills the wind (Air can never be still air and ice at once for herself, so her own way down is a chute through her mist). Air's home is upstairs and Water's downstairs, and the work upstairs is split so that each climb unlocks the next (Water climbs alone first to unlatch the pad, Air climbs to open the wing, Water climbs again to freeze Air's moat), so the player who only ever wants to be up must leave the finished upper hall, go down her chute to still the wind for Water, and climb a second time on Water's ice; and the player who only ever wants to be down climbs twice." },
});

// Coined while building Dead Even (2026-12-13).
Object.assign(IDEAS, {
  'cage-door-opens-only-on-a-tie': { kind: 'spine', note: "The only door to a rope cage's foot wants two keys at once: a plate just over the cage's bottom stop, which reads whoever stands on the lowered cage, and a key upstairs (Air's turbine). So the passenger the wind will not lift (Earth) can board only a cage that somebody else is already holding down at the foot, and the holder has to weigh exactly what the other cage carries: lighter, and the cage rides back up the moment the others step off; and nobody heavier can get down there, because bringing the cage down at all took the two light players together, which left nobody upstairs at the key. Against a crate that pulls 1, Water (1) and Air (1/2) ride down together and then split: Water stays aboard as the tie, Air climbs back up the wind to turn the key, which is the only reason she rode down. Once Earth is aboard his 2 holds the cage alone, and only the crate with both light players on it (2 1/2) lifts him, so they have to climb back to the crate and stay on it until he has stepped off upstairs." },
});

// Coined while building Give Way (2026-12-13).
Object.assign(IDEAS, {
  'opener-stands-in-the-path': { kind: 'spine', note: "The plate that opens a stone's launch gate lies in that stone's own path, at the foot of its chute, so whoever opens the gate is also its brake: the stone stops against the opener's body unless the opener jumps clear after the stone is through the gate (too soon and the gate shuts in front of it) and before it arrives. The only way clear is up (a chimney over the plate), because a gate in the tube beyond the plate is shut while anybody stands on the plate and opens only while they are up the chimney, so the opener cannot run ahead of the stone either. Measured: the opener may jump from 15 to 118 ticks after the gate starts to open (about 1.7 s); a stone that stops against him starts again from rest, too slowly to cross the stilt trapdoor beyond, and drops into the tunnel below." },
  'first-run-through-second-stopped': { kind: 'twist', note: "The same chute is run twice with opposite aims: the first stone must be let through all the way, past the place where a partner will later stand, into a pit key that lets that partner in at all; the second must be stopped exactly there by that partner, so it rests on the other key. A door home that wants both keys held at the end means both stones must still be lying on them when everyone is home, so no body can stand in for either stone." },
});

// Coined while building Doorsteps (2026-12-14).
Object.assign(IDEAS, {
  'doorstep-owner-is-the-only-wedge': { kind: 'spine', note: "An airlock with no room in it (two doors back to back on one timed key, never open together) is passed only by being the thing the outer door shuts on, and its outer doorway floor is a one-tile strip of somebody's own liquid: only that liquid's owner can stand there, so only they can be the wedge, the door comes down on their head and waits, and when the inner door opens they walk on. Nobody can follow them (the strip kills anybody else, and a two-tile door leaves no moment to hop it as the doors change over), but a partner standing on their head rides through. So a doorway belongs to whoever owns its doorstep, the owner's only use for it is as somebody else's carrier, and a home behind another element's liquid can only ever be entered on that element's head." },
  'carriers-in-a-circle': { kind: 'twist', note: "Each player can get home only on the head of one particular partner, and the carrying runs in a circle (Fire on Water, Water on Air, Air on Fire), so whoever goes home last has nobody left to carry them: the circle has to be cut once, and the only cut is a partner's ability used from inside their own home (Water's freeze pad, which turns Fire's water doorstep to ice anybody can stand on). That fixes the whole order: the one who cuts the circle goes home first, the one who needs the cut goes last, and the obvious first move (the partner whose liquid fronts your door carries you straight home) strands somebody else." },
});

// Coined while building Change of Hats (2026-12-14).
Object.assign(IDEAS, {
  'hat-rises-on-air-sinks-on-fire': { kind: 'spine', note: "The kit says nobody wearing a crate is lifted by a draught, and for Fire that holds (measured: at 2.7 he sinks through a gale in the crate, bareheaded he rises), but Air in the same gale rises with the crate on her head (measured, worn from a grating: 2.7 and 1.54 lift her, only the 0.9 breeze does not). So between two halls joined only by gales the one crate goes up only on Air's head and down only on Fire's, and has to change heads at the top: Air leaves it on a grating, Fire jumps up through it and walks it into the downwell. Hats are put on only from a grating and the only grating a loose crate can reach is the stand at the bottom of a chute, over Fire's lava, where Air can only get under it standing on Fire: so a crate found in the upper hall has to be sent DOWN first before it can be brought up, and the ride down in Fire's hat is what lands it on the plate that stills the downwell for Air to follow." },
});

// Coined while building Kite Bridge (2026-12-14).
Object.assign(IDEAS, {
  'keel-only-a-float-can-press': { kind: 'spine', note: "A heavy plate hung inside a one-tile hole one row above sludge is a key no body can ever hold: whoever gets into the row it senses is already in the hole and dies on the sludge below, and a body leaning over the rim (a body may overhang a liquid by 4 px) is a whole row above it. Only a stone pushed over the rim presses it: it floats on the sludge with its body in the plate's row, and since a float is pushed only by the owner of its liquid and sludge has none, nothing ever moves it again. So it is a key that has to be delivered and can never be stood in for, and it is for good. Wired in parallel with a kite's plate it is the kite's relief: Air holds the bridge from the top of her wind and can never cross the bridge she holds, so the bridge stays for her only once Earth has floated the stone into the keel on the far bank, and every crossing before that, the stone's included, still needs the kite up and somebody keeping her wind." },
});

// Coined while building Rewind (2026-12-14).
Object.assign(IDEAS, {
  'clock-wound-only-in-passing': { kind: 'spine', note: "The turbine that runs a gale hangs halfway up a one-wide breeze shaft that only Air rides, so nobody can stand at it: Air touches it only in passing, rising through it while somebody holds the breeze and falling through it while nobody does. Its run-down (2 s) is shorter than any climb up the gale (measured: Fire 180 ticks from the foot to the gallery, Fire carrying Earth 193), so one pass always drops the riders back two tiles short, and every ride has to be wound by pumping: the breeze-holder lets go once Air is at the top, so she falls back through the turbine, and takes hold again, so she rises through it once more. The holder is a different player on each ride (Earth's heavy post, then Water's plate in her own pool), and between the rides the breeze must be let go entirely, because Air can wind the second ride only by dropping back down from the top." },
});

// Coined while building Lockstep (2026-12-14).
Object.assign(IDEAS, {
  'pillar-stands-on-its-footing': { kind: 'spine', note: "An upright door hung from the walkway down a deep pit, wired INVERTED to a plate at its own foot, is a pillar that exists only while something stands under it, and then rests on that head: the rider on top is held up by a partner (or a stone) on the pit floor. Opening, it draws up from the bottom with its top fixed, so when the footing walks out from under it the rider keeps his floor for the pillar's height x 8 ticks (sixteen tiles: about two seconds), while the next pillar's top is there the instant the footing is under it. So the footing moves the rider on by walking out from under him, and every hop is made inside that grace. A short pillar has almost no grace, so its footing has to be something that never needs to walk on: a stone sent in from above. Which plates are heavy decides who can be the footing, and the roles swap when they change." },
});

// Coined while building Lean In (2026-12-14).
Object.assign(IDEAS, {
  'door-held-from-upstairs': { kind: 'spine', note: "A closing portcullis rests on the first body in its slot, and that body need not be on the floor: a player standing at the very lip of a ledge halfway up, leaning a few pixels out over the slot (measured: a door rests on a lip-stander whose centre is anywhere in a band about half a tile wide; further out they fall in), stops the door on their head, and every doorway below them stays open for as long as they stand there. The floor can never hold it: the slot drops into a lower room, so a body under the door stands two tiles below the doorway and props it shut, and a doorstop at the floor's edge cannot be followed (a follower's front edge reaches the slot only once the doorstop is wholly over it and falling, by which time the door is coming down). So the keeper of a heavy plate, who can never outrun the door, is let through only by a partner leaning in from upstairs, and the ledge's lip is somebody's own liquid, which decides who can lean. In Lean In the lava lip that holds the first door is also the plate that raises the second, so when the leaner leaves, the second door falls too, onto whoever is already leaning into it from a mist lip, or shut." },
});

// Coined while building Laid From Home (2026-12-14).
Object.assign(IDEAS, {
  'swimmer-lays-the-bridge-home': { kind: 'spine', note: "The only bridge between the far hall and home is a wide door wired inverted to plates filling the air above it, hinged on the home bank, so it grows under whoever walks out from home and never under anyone coming from the far side (a gate on the far bank, open only while the deck is loaded, keeps them from stepping off into the pit). Every return therefore needs somebody already home to stand on the deck, and the only way home without it is a one-tile crawl under the floor flooded with one element's liquid: that player is the bridge-layer, and has to go home first, alone, every time nobody else is there. Whoever is home holds the bridge for the rest, so the holder's job passes between players: in Laid From Home Water swims home to lay it for Fire, Fire lights the home torch, and because the cell wants that torch and Fire sitting in his own lava crawl's seat at once, nobody is home when the stone comes out and Water has to swim home a second time." },
});

// Coined while building Swing Vote (2026-12-14).
Object.assign(IDEAS, {
  'light-one-climbs-first-to-fetch-the-makeweight': { kind: 'spine', note: "Two players on one rope, one light (Air pulls a half) and one heavy (Fire, like the crate, pulls one), with the far pan on a 2:1 snatch block and a weight of its own so that an empty rope always brings it home. The heavy one can lift the light one by himself, but the only thing that lifts the heavy one is the crate with the light one beside it: the crate alone is an exact tie and moves nothing, so Air's half is the casting vote. The crate starts in the room at the top of the rope, which only the rope reaches, so the order is upside down from what the weights suggest: the light one has to go up first, as the passenger of the heavy one's weight, to throw down the very makeweight that will later send the heavy one up; then she rides down with it, casts her half, and walks out through a gate the heavy one holds from the key at the top, while the tie keeps him there." },
});

// Coined while building Catch Basin (2026-12-14).
Object.assign(IDEAS, {
  'owner-parks-the-runaway': { kind: 'spine', note: "A rolling stone skims over any liquid as if it were floor and stops only against a body, so over a pool of sludge with one tile of a single element's own liquid at its far end, the only thing that can stop it is that element standing in its own liquid: the stone stops one tile short of them and floats there for good (nobody can push a float), and a second stone stops against the first. A stone that nobody waits for skims on past and drops away. So each pool's stepping stones are laid exactly where, and only when, its owner stands waiting, and the owner's islands are the other players' road, not their own." },
  'key-sent-past-everyone-first': { kind: 'twist', note: "The only key to one player's post is a stone floating in the sump that misses fall into, so the first stone has to be thrown away on purpose, past every catcher, before anyone can catch; and the four stones are exactly enough only if that same stone is hoisted back up as the last stepping stone, which takes the key away and shuts the door behind the player it let through." },
});

// Coined while building Call the Ferry (2026-12-15).
Object.assign(IDEAS, {
  'first-caller-becomes-the-second-key': { kind: 'spine', note: "The ferry (Air, the only thing that crosses the pit) frees a passenger only by shutting itself in as a key, in a cell it cannot climb out of, and it is let out only by the passenger it freed, calling from the near bank in that passenger's own element: Water standing in a pocket of her own water opens the door of the cell's crawl, Earth's weight opens its trapdoor. Both cells want the ferry on its key, and the second also wants the first passenger standing in her post across the pit, so the ferry has to be shut in twice and called out twice, and the first caller is necessarily across, out of reach of every call, when it is shut in the second time. Each way out of the cell therefore serves exactly one stranding: the crawl only the first (its caller is across the pit by the second), the trapdoor only the second (its caller is still locked up during the first)." },
});

// Coined while building Back Room (2026-12-15).
Object.assign(IDEAS, {
  'airlock-inside-a-home': { kind: 'spine', note: "Airlocks whose doorstep is a one-tile strip of somebody else's liquid are passed only on that liquid's owner's head, and one of them stands INSIDE another player's home: Air's mud airlock is in Earth's back room, behind Earth's own lava airlock. So both its carrier (Earth, the only one who stands in mud) and its rider (Air) have to be let into somebody else's home first, one press each, by the outer home's carrier (Fire, the only one who stands in lava). The rider's own door is not in the room she starts in, so the step nobody plans is carrying Air into a home that is not hers; and Air is also the only carrier over the mist into Water's home, so she has to stay out until Water is in. One key drives two airlocks, so the first press can send Water home on Air and Earth in on Fire at once; Water's freeze pad, from inside her home, ices Fire's water doorstep, which is the one cut in the circle (Fire on Water, Water on Air, Air on Earth, Earth on Fire) and makes Fire the one who goes last, alone." },
});

// Coined while building Oarlock (2026-12-15).
Object.assign(IDEAS, {
  'float-rowed-by-the-shutter': { kind: 'spine', note: "A boulder floating in a tunnel one tile high is a wall nobody passes and nobody can push (measured: Water leaning on it in her own lake moves it not a pixel; she does push a floating crate), but a wide door laid along the tunnel's row shoves it, and anyone riding it, as far as the door's tip as it shuts, and a body standing in its path stops the shove until it steps aside. Wired inverted to a seat in a bay above the liquid, the shutter rows the stone only while someone sits there, and only the liquid's owner can stand under the bay to climb into it: so where the tunnel runs over Water's lake and then Air's mist, each stretch is rowed by its own element, and each rower must first get past the stone that corks the tunnel, by being carried over the partner's liquid up top." },
  'rowers-hold-each-others-wicket': { kind: 'twist', note: "The one door between the two rowers' stairs is open while either seat is held, so each can only reach their seat while the other is sitting: Water rows first and Air slips through behind her, Air rows second and has to stay seated, her stone long delivered, until Water is through. A shutting door rests at the height of whoever stands under it, so Air (28 px) cannot prop it for Water (30), and sitting too soon is its own trap: Air's shutter, shot out empty, blocks the stone a tile short of the mist until she stands up again." },
});

// Coined while building Upswing (2026-12-16).
Object.assign(IDEAS, {
  'the-key-cannot-pass-its-own-gate': { kind: 'spine', note: "A gate keyed only by a stone lying on its plate can never let that stone through: the moment the stone is pushed off the plate toward it, it starts to shut. A partner standing in the gateway takes it on his head as it comes down (a closing gate rests on the first body under it), and steps out ahead only once the stone has nosed in under the edge, so the gate settles on the stone instead, and then on the pusher following it. The doorstop, usually the cheat that lets people past a gate they should not pass, is here the only way the gate's own key gets through. Measured: a stone pushed up a bank into a holder standing at the far side of a one-tile gateway overlaps the gate's column by about 10 px when it touches him, enough for the gate to come to rest on it when he walks on; if he goes too early the gate shuts in front of the stone, which rolls back down into the trough and settles on its plate again, so the try is repeated in place." },
  'held-swing-keeps-the-fuse-lit': { kind: 'twist', note: "Doors wired inverted to a swinging stone's resting plates are open while the stone moves, and equally while it is held off every plate by a body standing below it on a bank: so the same fuse that its winder must race the first time (he cannot be both the brake and the runner) becomes a door he can hold open as long as a partner needs, but never for himself. A second fuse door far from where the partner is let out (too far to reach in what is left of the first swing) makes the hold necessary." },
});

// Coined while building Hourglass Well (2026-12-16).
Object.assign(IDEAS, {
  'stack-sinks-a-storey-when-the-foot-leaves': { kind: 'spine', note: "A one-wide well that people drop into at the top and can leave only at the bottom, through a crawl one tile high that scrapes everybody above off the one walking out, so the well is a queue: first in, first out, and every time the foot walks out the whole stack sinks exactly one storey, each body onto the plate one storey lower than the one it was holding. Keys hung at the storeys (a heavy plate only Earth holds, a turbine only Air turns, light plates anyone holds) are therefore read as a timetable, not a combination: what stands at storey k after the n-th person has left is decided by the order the well was loaded, and the people who need a key are the ones who have already left, waiting outside for the stack to sink onto it. Nobody already in the well can change their place in it, so a wrong load is undone only by coming back round to the top." },
});

// Coined while building Plucked (2026-12-16).
Object.assign(IDEAS, {
  'gale-plucks-the-rider-off-the-ferry': { kind: 'spine', note: "A rolling stone carries its rider over sludge, and a gale standing over the run lifts a light rider straight off the moving stone (measured: once airborne the rider keeps none of the stone's speed, so she stops in the column and rises while the stone rolls on without her), while Earth, whom no wind lifts, always rides through. So whether the wind is blowing at the instant the stone passes decides where a light rider gets off: up into a loft nothing else reaches, or on into the far bank. When the key that stills the wind is also a key of the release gate, the one who holds it opens the gate by stepping on and lifts the rider by stepping off again in the second and a half while the stone is between the gate and the wind; too late and the rider is carried past, too early and the gate shuts behind the stone. The ground around the column has to be unstandable two tiles either side (sludge or a foreign liquid before it, a far door that only the stone's own weight opens after it), or a rider simply steps off near it and waits for the wind." },
});

// Coined while building Key in the Car (2026-12-16).
Object.assign(IDEAS, {
  'car-load-is-a-key-at-both-ends': { kind: 'spine', note: "A lift with a heavy plate under each of its stops, so whatever heavy rides in the car (a plate reads the load through the platform) is a key at whichever end the car stands: at the bottom it opens the lift operator's cell, at the top the gate home. The operator can leave the cell only while a heavy load waits below, which means somebody upstairs must work the other control, and the load that frees him is the one the exit needs at the top: the stone is sent DOWN the open shaft, away from the gate it is for, and rides back up as the operator's seat." },
});

// Coined while building Slingshot (2026-12-16).
Object.assign(IDEAS, {
  'double-throw-needs-air-under-it': { kind: 'spine', note: "Three stacked players, each jumping off the one below partway up its jump (the middle about 16 ticks after the bottom, the top about 20 after the middle), throw the top one far higher than any pair: measured over every order of every trio, 9.6 tiles without Air in the stack and 10.6 or more with her anywhere in it (a pair throw reaches 6.3, 7.3 with Air; a standing tower 6.6). So a gallery exactly ten tiles up is climbed only by a three-high double throw with Air in it, a stack of the other three falling half a tile short however well it is timed, and every throw leaves two below. Only four players can afford it: the fourth holds the hatch over the throw shaft." },
  'the-flier-is-thrown-second': { kind: 'twist', note: "Air, the one who flies, cannot go up first: the gale that will lift Fire and Water is run from the gallery, so she has to be up there in the end, but Earth (whom no wind lifts) can only be thrown with Air in his stack, and once she is gone the three left below are half a tile short. So the heaviest goes first with the flier under him, the flier goes second, thrown by the two who will ride her wind, and whoever goes first has to hold the hatch from above, since the second throw takes all three bodies below. Throw anyone else first and the second throw strands Air below; throw Air first and nobody can throw Earth." },
});

// Coined while building Crossed Lids (2026-12-16).
Object.assign(IDEAS, {
  'each-pier-bridges-the-other-well': { kind: 'spine', note: "Two wells side by side, one of each player's own liquid, each under a lid flush with the floor, and each lid shut by the plate at the bottom of the OTHER well: whoever goes down into their own well bridges their partner's well and never their own, so every crossing needs the partner standing in the well you are not crossing, and a swap of banks can never be done by taking turns (after the first crossing both are on the same bank, and the second crosser needs help from the bank they have just left). The only thing that holds both lids is something lying on the one spot that touches both plates, the sludge seam between the liquids where no body can stand: a crate floated there by its well's owner." },
});

// Coined while building Wading Home (2026-12-19).
Object.assign(IDEAS, {
  'last-ladder-must-be-the-flier': { kind: 'spine', note: "Every home stands on a shelf three tiles over its owner's own liquid, so whoever stands in that liquid can lift anybody into it except themself, and nobody is ever lifted into their own home: everyone gets home through somebody else's, and somebody is always left below with no owner to stand under them. A frozen pool is the one place where anyone can be the ladder, but the ladder is left standing on the ice, and only Air jumps three tiles back out of it (measured: 120 px against Fire's and Water's 86 and Earth's 76). So the last one up is always lifted by Air, who has to come back down out of her own home to do it, and whoever freezes the pool can never be that last one when the pad is upstairs." },
});

// Coined while building Stovepipe (2026-12-19).
Object.assign(IDEAS, {
  'crown-melts-the-cap': { kind: 'spine', note: "A one-wide thermal (1.54) whose only way out at the top is plugged by a block of ice. Air rises in it and hangs under the ice for ever; Fire alone is never lifted by it; but with Fire riding on Air's head the wind presses his head against the block from below (Fire melts ice from touching distance, under it included: measured, 20 ticks), and the tower comes up through. So the lock is opened by an ordered pair, Air under Fire, and by nothing else: Air wearing a crate hangs under the cap like Air alone. Once open the hole stays, and it is then the one gap a crate can never be pushed across." },
  'calm-keeper-rides-last': { kind: 'twist', note: "The thermal carries Air with one load, Fire or the crate, never both (measured: Air + crate + Fire only hovers at 1.54, and from 1.6 Fire hangs in the shaft and can no longer drop down it), and the only way down it for Air is with the wind stilled from a plate at its foot. So every load costs Air a descent, every descent costs a body standing on the plate downstairs, and that body is Fire, who therefore has to be carried up after everything else: he rides up to open the cap, drops straight back down after the crate, and is fetched last." },
});

// Coined while building Underfoot (2026-12-19).
Object.assign(IDEAS, {
  'every-ladder-stays-below': { kind: 'spine', note: "Every way up is a one-tile hole over a pool, a body's height too high to jump, and only the pool's owner can stand under it, so every climb is a guest jumping off the owner's head and the owner always stays below: by ladders alone a party can never all get up, and exactly one is left at the bottom of every storey. What takes that last one up is a cage that only Fire can walk to (it stands past his lava) and only Earth's weight on its pan, up in the room above, can pull, so Earth must be up before Fire and Fire must be last, and that fixes who climbs whom. On a storey whose pools are different, the same rule gives the opposite order: downstairs Earth climbs Water's head first, upstairs Water has to climb Earth's." },
});

// Coined while building Ring Out (2026-12-20).
Object.assign(IDEAS, {
  'clock-runs-out-under-the-glider': { kind: 'twist', note: "The launch gate and the landing across the chasm hang on one key in opposite senses (flight-spans-the-changeover), and the key has two inputs: a plate the keyholder stands on, and a turbine clock on the far bank. The first crossing is the keyholder letting go mid-flight; but the keyholder can only cross as a passenger, and then nobody is left behind to let go. So the flier crosses first, winds the far clock, comes home the long way (through the pit under the landing, which is open while the clock runs), and launches with the passenger aboard so that the clock runs out under them in mid-glide (measured: about 110 ticks of launch timing work, of a 960-tick clock). Launch on the wind and the landing is not there yet: the pair drop into the pit and climb back. Wait too long and the gate is shut: the old keyholder stands on the plate again and the flier rewinds the clock." },
});

// Coined while building Fling (2026-12-20).
Object.assign(IDEAS, {
  'the-key-rides-in-the-only-seat': { kind: 'spine', note: "A ferry one tile wide starts with its only seat taken by the stone that is the far side's key. The bare deck is a head-stand above the bank, but the stone's top is a tile higher, a throw (or a tower of all three) up, so the stone is what makes boarding hard. The stone fills the deck, so the one who can move it (Earth) rides on top of it and can shove it off only from a ledge beside the far stop, during the ferry's short stop there, into a berth of water under a heavy plate that nothing but a floating stone can press; nobody can stand beside it on the way (the ferry climbs a walled shaft out of the near stop and crosses out of everyone's reach), so it can never be lost. While the stone rides, the ferry runs only while Fire stands in his lava notch on the near bank; once the stone is berthed it keeps the ferry running, which is the only thing that lets Fire leave his post and ride. The thing that looks as if it is in the way of the seat is the reason anybody else can ride." },
});

// Coined while building Cloakroom (2026-12-20).
Object.assign(IDEAS, {
  'key-is-the-keyholders-only-way-down': { kind: 'spine', note: "One crate is both the key to the keyholder's door, which opens only while it lies on her own rack upstairs (a grating over her own liquid, so only she can put it there), and, worn as a hat, her only way down an always-on gale (measured at strength 2: the hat sinks Fire and Water, bareheaded they rise; it never sinks Air). So racking the key strands her upstairs, and she can only come down on a calm, which only Earth makes, by standing on the heavy plate at the gale's foot; and a calm strands its maker in turn, since the gale lifts Earth only as a passenger, so a light partner has to come down in the same calm to carry him up afterwards. Earth has to jump down first for anyone else to get down at all, and the light partner has to come down twice." },
  'beam-hands-the-hat-on': { kind: 'twist', note: "Every rack is a grating over one owner's own liquid (Fire's over lava, Air's over mist, Water's over water), so a crate goes on or comes off a rack only for its owner, who has to stand in the pocket under it to jump up into it or drop through into it. The hat passes from one owner to the next without any dropping: a low beam hangs over the far edge of the next owner's rack, and walking under it scrapes the crate off the wearer's head onto that rack (measured: it lands squarely on the grating). The wearer walks on bareheaded, and the next owner, coming from the other side, takes it from below; nobody else can touch it on the way, so the crate climbs a ladder of owners (Fire, then Air, then Water), and Earth, who owns no rack downstairs, can never get it there." },
});

// Coined while building Storeys (2026-12-20).
Object.assign(IDEAS, {
  'low-door-takes-whoever-carries-two': { kind: 'spine', note: "A one-wide lift has no floors: it climbs until the top rider's head meets the roof and waits there while the load stays, so a stack is parked one storey per body (measured: 30 px each, the top head flush with the roof). The low door beside the shaft is keyed by two plates hung in the shaft, one under the roof and one two bodies below it, so it opens only while a stack three high is parked: a lone rider or a pair never gets off there, a rider leaning on it as the lift goes by finds it shut, and when the one at the foot walks out the others drop onto the platform and are carried straight up past it (so nobody follows him through). Whoever needs that room has to carry both partners on their head. When two players both need it (Fire for the torch that opens Earth's way home, Earth for the plate that lays the bridge for the others), they take turns at the bottom, and the one whose job does not keep him there has to go first, because the other one, once in, never comes back down to be carried." },
});

// Coined while building Left Afloat (2026-12-20).
Object.assign(IDEAS, {
  'raft-moors-the-freezer': { kind: 'spine', note: "A crate floating in Fire's lava canal is a raft: only Fire can push it, wading behind it, and only away from himself, and whoever stands on it rides along and stays wherever it is left (measured: Water on a pushed crate in lava is safe, and stays put for as long as nobody pushes). So a freeze pad hung a body above the lava is held by Water standing on the raft while Fire walks off across the ice it makes on his road below; carrying her on his head reaches the pad as well, but then he can never leave it. A rider overhanging the raft's back edge stops the push (her feet sit 2 px below the pusher's head), so she stands toward the way it is going. A float in a canal jams against either end with nobody able to get behind it, and Fire can climb over an EMPTY raft under a two-tile roof (not over one with Water aboard), so every end has to be either a harmless last stop or a slipway: in Left Afloat a lift parked flush under the west end lifts a jammed raft back to the bank to be pushed off again." },
  'near-pad-freezes-the-far-pool': { kind: 'twist', note: "Two freeze pads along the raft's canal freeze the two pools along Fire's road below in crossed order: the pad at the slipway, where Water starts, freezes the far pool, the far pad the near one. So Water has to be rowed away from the pad she needs last, out to the far pad, and the only way to bring her back is from the other side of the raft: Fire crosses the first ice (a three-tile drop behind it, so he can never get west of the raft again), climbs a hatch onto an island beyond a lock that kept the raft from overrunning the far pad, lights the lamp that opens it for good, and pushes her home to the slipway before he can cross the second ice." },
  'ferry-calls-at-his-own-home': { kind: 'twist', note: "Each player's home stands in the other's liquid, so each can only be carried home by the other, and the last one home has nobody left to carry him: the first one home has to leave him a road (Water's door stands on her freeze pad, which freezes the pond round Fire's island). But the key to the first one's way lies AT the last one's home (a lamp on Fire's island opens the gate to the lava lake round Water's shore), and the last one is also the only ferry the first can use. So the ferry has to be carried home before anyone else, set foot there long enough to light his lamp, and be fetched straight back out again: the tempting move (drop Fire at home on the way past) is half right, and staying there strands his partner on the wrong side of the lava." },
});

// Coined while building Overleap (2026-12-20).
Object.assign(IDEAS, {
  'deck-slips-under-riders-go-over': { kind: 'spine', note: "A lift whose path runs through a slit at the foot of a wall, a slit exactly as tall as its deck: whatever rides it is scraped off against the wall (measured: the rider stops, the lift slides on through), so nobody and nothing can be carried past. The only crossing is to leave the lift before the wall, go over the top, and come down onto the same lift as it comes out of the slit on the far side, over a pit with no other floor. Only Air's breeze climbs the wall and only her glide is slow enough to meet the lift, so everyone else crosses as her one rider (the passage over the top is two bodies tall); the lift and its passengers are separated at the one place they must cross, and meet again beyond it (measured: Air may leave the wall top from 130 ticks before the lift starts to 60 after)." },
  'two-keys-two-travellers': { kind: 'twist', note: "The lift runs while any two of four element-locked keys are on (two on each bank) and goes home when it drops below two, and a crossing is always Air plus one rider: so every crossing uses all four players, two holding and two travelling, and which keys stand on which bank forces the order. Only Earth and Water can key it from home, so Fire must go first and leave a key on the far bank; Water must go second, because her far notch is the only other far key; Earth, whose weight is the only near key besides Water's, goes last. Two hands are always on keys whenever it runs, which also means no three can ever stand together to tower past it." },
});

// Coined while building Passing Loop (2026-12-20).
Object.assign(IDEAS, {
  'courier-rides-the-key-into-the-pool': { kind: 'twist', note: "The doorman's stand-in (stand-in-carried-back-to-the-doorman) is not carried back but posted: the crate reaches the seat in Water's pool only down a chute from a loft over the far side, onto a tile of sludge beside her where nothing can ever move it again, and the player who pushes it down (Fire, carried up the breeze by Air and let into the crate's one-tile slot by melting the ice plug in its roof, so he can never climb back) has no way out but to follow it. The key arrives with its courier standing on it in the middle of a pool he cannot survive, so the gate is open but nobody can use it yet: the keyholder it has just relieved has to carry him out on her head first." },
});

// Coined while building Fuse Box (2026-12-21).
Object.assign(IDEAS, {
  'freezer-cannot-let-herself-in': { kind: 'spine', note: "A fuse lake (thaw-runs-like-a-fuse) in a one-tile tunnel is made an airlock: its two wide mouths hang on Water's pad in opposite senses, the near one open only while the pad is let go (which starts the thaw) and the far one only while it is held. So nobody walks straight through, and Water, whose pad stands outside the far mouth, can never let herself in: she needs a second key to the far mouth held from INSIDE the lake (here a plate in a pit of Air's mist under a wooden ledge, so only Air can hold it). The runners therefore cross first, to fetch the freezer, and the last crossing is made backwards, against the thaw: she lets go, the one in the pit holds the far mouth until she is in, then sprints home into the ice going out from the near end. Wide doors cannot be held with a head, and the pit's ledge with water beyond leaves the first one in (who melts the ice over the pit) nowhere to stand but over the pit, so he has to go back out before the key-holder can get to it." },
});

// Coined while building Hop Scotch (2026-12-21).
Object.assign(IDEAS, {
  'parker-opens-what-the-ferry-cannot-reach': { kind: 'spine', note: "A hop ferry (it halts while anybody aboard stands, ferry-runs-only-while-you-hop) whose brake band is also the key to the gates along its line: standing on the stretch under a gate's mark parks the ferry and opens that gate in the same instant, so a gate opened this way can never be reached by the ferry. Only a flier leaves a parked deck for somewhere it cannot step (Air's jump-glide off the deck carries about ten tiles), so the one who cannot fly is the one who parks, and the flier must then hold the gate from its far side (an Air-only turbine) while the parker hops the rest of the way. A mark beside the near dock teaches it harmlessly first (parking there opens the room the partner is waiting in, where boarding is the point), and the level opens with a crate parked on the far mark: the gate stands open, the ferry is out of reach, and the first move is to push the stand-in off and shut it." },
});

// Coined while building Lamplighters (2026-12-21).
Object.assign(IDEAS, {
  'roster-read-from-the-bottom': { kind: 'twist', note: "Two floor hatches stacked one over the other, each held open from its own storey by either of two posts of different elements (the top one by Water's seat in a pocket of her own water or by a heavy plate, the middle one by a heavy plate on a step or by Air's turbine), and both torches that relieve them for good hang at the bottom, two bodies high, so Fire needs two rungs under him. With two players holding hatches only Fire and one partner ever reach the bottom, so the second rung has to be the stone, and the partner has to be Earth, the only one who can push it under a torch. The roster is read upwards from the bottom pair: Earth may hold nothing, though there is a heavy plate for him on both storeys, so Air must hold the middle hatch and Water the top one. Once one torch is lit its freed holder comes down and becomes the second rung for the other, so the stone is wanted exactly once." },
});

// Coined while building Weight Upstairs (2026-12-21).
Object.assign(IDEAS, {
  'makeweight-rides-up-first': { kind: 'spine', note: "On the rope the two light players weigh exactly what the heavy one weighs, so only a third load (the crate) lifts him, and it starts DOWNSTAIRS beside him. Its only way up is the rope, so the climbers' first ride down is spent hauling the makeweight up, away from the one who needs lifting, and only their second ride brings it back down beside them as the weight that sends him up. Between the rides the passenger has to board before the second climber steps off, or the makeweight, now heavier than the empty cage, drops straight back. The mirror of light-one-climbs-first-to-fetch-the-makeweight, where the makeweight starts upstairs." },
  'seat-in-the-cage-opens-its-loading-gate': { kind: 'twist', note: "The gate the makeweight passes into its cage opens only while something heavy sits in that cage at its bottom stop (a heavy plate on the stop: a body standing in the empty pit is below it), so the makeweight can only ever drop in while the cage is there, never into the pit under a cage that is away, and a gate propped on the crate stops its pusher (he is taller than the crate). The passenger who opens it is therefore sitting exactly where the wrong plan wants him to stay, in the makeweight's cage to be hauled up with it, which is three against two the wrong way." },
});

// Coined while building Both Ends (2026-12-21).
Object.assign(IDEAS, {
  'earth-covers-the-end-the-stone-left': { kind: 'spine', note: "One stone and Earth are the only two heavy things, and two machines at opposite ends of a lift each want one of them: the lift between the storeys runs only while a heavy key is held at its foot, and the gate to the homes upstairs is open only while a heavy key is held at its head. The stone starts at the head, sealed in its own freight shaft where nobody can touch it, so Earth must cover the foot: she is ferried over the lava to the lift key and holds it while the light ones ride up. Then the stone is sent down the freight shaft (by Air's turbine, which only one player can spin and only from upstairs) to the foot, where it keeps the lift running for good, and the gate it was holding shuts. Now Earth can ride, and must cover the head in its place: whatever end the stone has left, she has to be at. The move that frees her is the one that takes away the gate everybody wants, and her ferry back over the lava means one light player has to stay behind with her." },
});

// Coined while building Standing Water (2026-12-21).
Object.assign(IDEAS, {
  'stand-in-borrowed-from-the-keepers-door': { kind: 'spine', note: "The keeper holds up a bridge she can never cross (a lift that stands at bank level only while something stands in her own water under the start, which only she or a float can do), and the same plate opens the gate to the only stand-in. That stand-in, a crate floating in the fetcher's lava, begins the level propping the keeper's own home door open from a seat only a float or the fetcher can press. So the move that relieves the keeper is the move that locks her out of home: the fetcher takes the crate off her door, carries it all the way back over the bridge she is holding to the start and drops it into her water beside her (the bridge never has to move; letting it down so the crate rides to her is the wrong plan, since the shaft has no water), and at the end sits in the lava where the crate floated, the one other body that seat takes. The crate and the fetcher change places as the keeper's two keys: one holds her bridge, the other her door." },
});

// Coined while building First Frost (2026-12-21).
Object.assign(IDEAS, {
  'one-visitor-two-switches': { kind: 'spine', note: "A shelf that only one player can ever stand on (Water, stepping off Air's head at the top of a breeze that hovers Air a tile too low to step up herself) carries two of that player's jobs a few tiles apart: a frost pad that ices her partner's only road east, and the plate that opens the turbine room at the end of it. One pair of feet, so the jobs come one after the other, and the step from the pad to the key is the move that thaws the road behind the partner: she must already be over, and the way back for her is the long one (the road east ends in a drop nobody climbs). Stepping onto the key first, or coming down early, costs a round trip, never the level." },
});

// Coined while building Change of Carrier (2026-12-21).
Object.assign(IDEAS, {
  'wind-foot-picks-the-carrier': { kind: 'spine', note: "Earth never rises in a wind by himself, but a 2.7 gale lifts Fire or Water with him standing on their head (measured: about 8 tiles in 2 s, and a wind that dies mid-ride drops the pair back where they stood, rider still aboard). Put the foot of each wind in one element's own liquid, reached only by wading it through a two-tall tunnel, and the liquid picks the carrier: Water's wind takes him up the first storey, Fire's lava the second, so he has to change carriers on the landing between. Each wind runs on its carrier's own timed button, pressed where only that carrier can stand and away from the wind: Water presses in her tunnel and wades on, while Fire's button is a floor below, beside a flue of his own, so every try at the second wind is a run (button, flue, the passenger waiting at the tunnel mouth, the far wind) and a miss sends him back down his flue to press again. Nobody can wait the clock out: the second carrier can only restart it from the floor he has just left." },
});

// Coined while building Deadweight (2026-12-21).
Object.assign(IDEAS, {
  'cocked-before-its-mover-leaves': { kind: 'spine', note: "The one stone that has to end at the top can be pushed only by Earth, and the one-seat lift it rides keeps whatever heavy thing it carries up (heavy plates in every cell of the shaft), so once the stone is up the lift never comes back: Earth has to go up first and the stone has to follow him without him. So Earth cocks it before he leaves (pushes it off the shelf so that it rolls down the chute and rests against a little door), and it is launched from upstairs, by a door that needs three keys at once: Fire standing on a plate in his lava pit, Earth standing on his post in the loft, and Water's lever thrown ON. That lever also works the gate between the hall and the lift, inverted, and the gate is the buffer that parks the rolling stone on the platform: shut, it stops the stone on the lift; open, it is the only way Earth gets from the hall past the lift to the stone. So Water has to throw the lever off to let Earth through to the stone and on again before it can be caught, and the gate Earth needed open is the gate that has to be shut to send the stone after him." },
});

// Coined while building Plate Spinner (2026-12-22).
Object.assign(IDEAS, {
  'juggler-keeps-two-clocks-spinning': { kind: 'spine', note: "A slow powered lift is wired to two turbine clocks with required 2, and the clocks stand at the two ends of a hall, too far apart for anyone to hold both: Air alone can wind them, so she keeps the lift climbing by running back and forth like a plate spinner, and each clock goes untouched for two lengths of the hall (measured: 12 tiles between them, run-down 360 ticks, each rewound with 144-147 ticks to spare). A lapse is never a loss: a powered lift sinks back only while it is off and climbs on from there when the clock is wound again. The ride (597 ticks) is longer than one winding, so the juggler can never be a passenger: whoever sends the lift up stays at the bottom, and the riders have to make her a way up." },
});

// Coined while building Wrong Floor (2026-12-22).
Object.assign(IDEAS, {
  'lifter-is-the-only-unloader': { kind: 'spine', note: "The one stone that has to end upstairs rises on a rope only while Earth rides the counterweight pan down (on a rope the light three weigh 2 1/2 against a loaded cage of 3 1/2, and Air's half only ties Earth and Fire), and only Earth can push it off at the top, so whenever it arrives he is on the wrong floor. Nothing waits for him but a brake: a one-tile door across the cage's top stop that is open only while Air's turbine runs, so the stone stalls under it, goes through when Air touches the turbine, and is left standing on it when the empty cage sinks away. The one way Earth gets back to it is on Fire's head up a gale that rises out of lava, which only Fire can stand in. Earth starts downstairs too, and nobody upstairs can ride the loaded rope down to him, so the level opens with Fire finding the other way down (the grating under the plate) to fly him up: the climb that the whole party just made is the one Earth has to make again after riding down." },
});

// Coined while building Hillside Hoist (2026-12-22).
Object.assign(IDEAS, {
  'one-stone-falls-on-both-pans': { kind: 'spine', note: "A rope's only counterweight is a rolling stone, and it reaches the rope only by rolling: down a hill behind a door onto whichever pan is raised beneath the end of that hill's chute. There is a hill over each pan, so the same stone works the rope from both ends in turn: dropped on the first pan it sinks it and lifts whoever stands on the second, and then Earth, the only one who can move it, has to shove it off the sunken pan and haul it up a ramp to the other hill, so that its second fall sinks the second pan and lifts whoever stands on the first, which is Earth himself on the pan he has just emptied (stone 3 against Earth 2). Each fall needs its own release from somebody standing elsewhere: Earth's weight on a plate for the first, a partner already at the top for the second, because nobody is left below. The heavy plate in the sunken pan's seat (pressed by the stone, or by Earth sitting in the mud under the raised pan) is a key too, so the pan's state opens other doors on the way." },
});

// Coined while building Valve (2026-12-22).
Object.assign(IDEAS, {
  'sitter-stills-the-wind-it-falls-through': { kind: 'spine', note: "A breeze (0.9) fills a one-wide drop shaft whose foot is a one-tile well of Water's own water, with a plate in the well's mouth wired inverted to the breeze, so the wind is still exactly while something sits in the well. Alone, Air is always blown back up the shaft and Water always falls down it into the well, and Water rises only riding on Air's head (measured: a light rider rises with Air in a breeze). So Air comes down only onto a sitter's head, and the only sitters are Water and a crate that can reach the well only by falling down the very shaft it stills, and never comes out. Air starts upstairs and must first be let down by Water just to fetch her; the last descent has to happen with Water upstairs, so the crate is dropped after the ride up, killing the wind for good. A crate dropped while Water sits becomes her hat (measured), and a crate pushed in while Air hovers falls past her." },
});

// Coined while building Send and Fetch (2026-12-22).
Object.assign(IDEAS, {
  'half-the-party-sends-the-other-up': { kind: 'spine', note: "Four keys, one per element (heavy plate, torch, freeze pad, turbine), each hung a body high over a three-tile pocket of one element's own liquid under a two-tile roof, so each key is worked by exactly one carrier-and-rider pair: the pocket's owner carrying the key's owner (Air carries Earth to the scale over the mist, Water carries Fire to the torch over her pool, Earth carries Water to the pad over the mud, Fire carries Air to the turbine over the lava). With four players those four pairs fall into two complementary halves (Air+Earth / Water+Fire, Earth+Water / Fire+Air), so a key can only ever be worked by half the party for the other half: every storey is climbed twice, once by the half a key sends up while its pair stays behind holding it, and once by that pair, fetched by a key the half it sent works upstairs (a torch that opens their door for good, a turbine that runs the lift Earth needs). Every player carries once and rides once, and the heaviest rides on the lightest." },
});

// Coined while building Borrowed Ice (2026-12-22).
Object.assign(IDEAS, {
  'freeing-the-stone-shuts-in-the-freezer': { kind: 'spine', note: "The stone floating in Water's lake can be moved only on ice (only Earth pushes it, and nothing pushes a float in open water), and the only freeze pad stands in a loft whose gate is held open by that same stone, moored on a heavy plate over the lake. The ice outlasts Water by a moment only (150 ticks) and the push to where the stone is needed takes longer, so she cannot freeze the lake and walk out on the leftover ice: she must stay on her pad for the whole push, and the first shove off the mooring shuts her in. The only other key to her gate is something heavy on a post on a bank, which is Earth, and his own gate is wired to the same keys inverted, so letting her out shuts him out until she is clear. With a post on each bank, the near one is the trap: the lake thaws the moment she leaves her pad, so the keeper must walk back over her ice, while she still holds it, to the post on the bank where his home is." },
});

// Coined while building Fire Escape (2026-12-22).
Object.assign(IDEAS, {
  'trapdoor-opens-only-under-a-loaded-earth': { kind: 'spine', note: "A trapdoor wired (required 2) to a heavy plate lying on it and a light plate hung one body higher opens only for a heavy body with a rider on its head: Earth alone is one key, Fire alone is none, and Earth jumping on it never opens it (measured: not a pixel in twenty seconds of jumps). So the only way down for the light player is riding the heavy one, and the heavy one can never go down without a passenger. Below, Earth lands on the gate key, and the rider is free to walk back through the gate it opens, the wrong way, to fetch the partner stranded behind it. Going home reverses it: the gale lifts Earth only on a light partner's head, so the rider who came down on Earth carries him up." },
  'gale-waits-for-the-pit-and-the-key': { kind: 'twist', note: "The gale home is wired inverted to two plates at once: the heavy key that holds the rescue gate open, and a plate covering the floor of the pit where the freezer waits. It blows only while both are empty, so nobody can go home while the gate is held for the rescue or while anybody is still down in the pit: the party can never leave a stranded partner behind, and the keyholder's letting go is what starts the ride home." },
});

// Coined while building Sand Kite (2026-12-23).
Object.assign(IDEAS, {
  'hover-is-the-sand-glass': { kind: 'spine', note: "Air gliding with Jump held and no direction stops dead and sinks at one steady 1.6 px a tick, with no rider, one, two or Earth on her head (measured), so a column of light plates hung down her drop is a sand-glass: a landing deck wired inverted to the column stands exactly while she sinks through it (about four seconds here) and nobody can stand in it to keep it. Her riders have to walk off her head before their feet sink below the deck and get off it before she sinks out, and the deck's far end runs under a one-tile roof so the tunnel beyond has no floor but the deck: nobody can glide, jump or dive into it without it. The kite holding the landing can never use it, since stepping out of the column eats the deck from its far end faster than she runs." },
});

// Coined while building Blink (2026-12-23).
Object.assign(IDEAS, {
  'gate-opens-as-its-lift-leaves': { kind: 'spine', note: "A lift and a changeover gate at its foot (a sixteen-tile portcullis and a five-tile inverted shutter in one doorway) hang on the same key. Held, the key brings the lift to the gate and keeps the gate shut: the portcullis goes right up, but the shutter is down. Let go, the shutter is up at once and the portcullis takes two seconds to come down, and the same letting-go sends the lift away. So the gate is open only while its lift is leaving, never while it waits: a rider steps OFF as it goes (a well lift held down by the key), a boarder steps ON as it goes (a hoist held down in a notch below the floor), and the keyholder, whose letting go is the opening, can be neither. Holding the key and waiting, the obvious plan, keeps the rider shut in for ever. Wire two such lifts to one key and a single release lets one player off the first and another onto the second." },
});

// Coined while building Handover (2026-12-23).
Object.assign(IDEAS, {
  'glider-lands-on-the-passenger-she-dropped': { kind: 'spine', note: "Air glides Fire over a hole nobody jumps, and beyond it the only floor is Fire's lava: a one-tile lava notch against an overhang, so the ferry and the passenger have to change places inside one flight. Fire steps off her head early and drops into the notch (the overhang stops an overshoot over it, a short drop falls harmlessly back into the hole), and Air, who glides on at 1.6 px a tick down and can never climb, has to come down on his head before she sinks past it (the same overhang guides her onto him and lets her slip under it only after his head). Measured: Air glides 3.4 px a tick across whatever rides on her, and Fire may step off any time in the 2.3 s after the pair leaves the thermal if she brakes beside the notch, 1.3 s if she brakes over the middle of the hole. Air cannot take a second flight on her own (the thermal lies behind a lava ford she crosses only on Fire's head, and every miss falls into a cellar that leads back to the start), and the thermal runs only four seconds from a timed button at its foot, so she cannot hover in it while he waits below: the catch is one flight, and every miss costs a trip round, never the level." },
});

// Coined while building Hearthrug (2026-12-23).
Object.assign(IDEAS, {
  'relief-falls-only-once-the-keeper-has-let-go': { kind: 'spine', note: "The keeper's post is a plate over a strip of his own liquid (Fire on a rug of lava), so no other body can ever take it over, and it drives an airlock: held, the gate beyond is open and the door behind is shut; empty, the other way about. So he can pass everyone else through, one door at a time, by stepping on and off, but nobody can do the same for him. The only relief is the stone, and it reaches the rug down a chute whose trapdoor is wired inverted to the same plate, so it can fall only while the rug is empty: the keeper has to let go first, which shuts the gate he has to come home through, and walk the long way round on trust. A second hatch in the chute opens only while two airlock plates and the stone's old plate are all held, so the stone falls only when the two who have to come through the gate are both waiting in front of it and the stone's pusher is beside it: nobody can be stranded behind the pool door the relief shuts." },
});

// Coined while building Catchment (2026-12-23).
Object.assign(IDEAS, {
  'flame-floor-falls-on-its-opener': { kind: 'spine', note: "Water erases a block of flames by touching it, and from the room under a flame floor she can only touch it from underneath, so whatever stands on the floor lands on her head and rides there (measured: her jump douses the block, lifts the boulder on it half a tile and comes down wearing it). The opener is always the catcher: a stone can come down through a flame floor only onto Water, she cannot let it fall for anybody else, and the only way to get it off her head again is to walk it under a lintel. So the stone has to travel wherever Water can walk, and a key that lies beyond her reach needs a second hand-over." },
  'hatch-opens-only-under-a-catcher': { kind: 'twist', note: "A one-tile hatch that needs two keys at once: a heavy plate on top of it, which only the stone set down there presses (whoever brings the stone is light), and a light plate in the pocket underneath, where only the catcher stands. So the hatch never opens under the one who walks over it, never drops the stone on an empty floor, and the catcher may wait under it early without opening anything: the stone goes from one head to the other and nowhere else." },
});

// Coined while building Split Shaft (2026-12-23).
Object.assign(IDEAS, {
  'shut-door-splits-the-loop-lift': { kind: 'spine', note: "A loop lift in a one-wide shaft with a door across its middle is two lifts while the door is shut (measured): from below it carries a rider up until their head meets the door and waits there for as long as they stay aboard; from above it sets a rider down on the door's top on its way down, goes on empty, and on its next way up picks up whoever stands on the door and takes them to the top. Only the empty platform ever crosses the shut door. So the room off the door's top can be reached only by going PAST the door to the top first and riding back down onto it, and the room under the door only while it is shut. The door's keys sit on its two sides, each element's own (Air's turbine in the room below, held only while touched, so she cannot use it for herself; Fire's lava post in the room above), so each holds the door open for the other's ride, and each has to let go again for the split to come back: Air so that Fire can be set down on the door, Fire so that the door he stands on can carry him up. A hatch over the upper room, wired inverted to the same keys, keeps a rider from stepping into it off the open shaft." },
});

// Coined while building Wipe Your Feet (2026-12-23).
Object.assign(IDEAS, {
  'key-carried-through-its-own-gate': { kind: 'spine', note: "The one stone that opens the exit lies on the gate's own doormat (a heavy plate that shuts the gate and opens the exit door), and nothing heavy crosses that mat on its own feet without shutting the gate in its own face, the stone least of all: pushed onto the mat it shuts the gate behind it with everyone on the wrong side. So the key has to go out through the gate it is holding shut and come back: Fire lifts it off the mat from his lava pit under the bridge it lies on (it rides on his head, and a hat weighs nothing on a floor plate, like a rider), carries it through, and a lintel scrapes it off his head onto a slope so it rolls home through the gate, shuts it behind the party, and only then opens the exit. Everyone heavy, Earth included, has to be through while the key is in the air. The counter-intuitive first move is loading the stone onto the mat (shutting the gate yourself) because the bridge is the only place it can be lifted from." },
});

// Coined while building Homeward (2026-12-23).
Object.assign(IDEAS, {
  'carrier-home-needs-a-hand-on-each-bank': { kind: 'spine', note: "The only way across is a one-way gate that passes the carrier (Earth) with exactly one passenger on his head, so he has to come home between crossings, and his only road home needs a hand on each bank at once: a lifter already across (Air, the one body a thermal raises with Earth on her head) and a keyholder still waiting (Fire, in a lava seat that holds the loft's far door). The lifter is then shut up in the loft until a second crosser (Water, from a seat in her own pool) lets her out. So who can be which fixes the crossing order, lifter first, releaser second, keyholder last, although the map shows one gate and three riders who all look alike to it." },
  'gate-takes-the-carrier-alone-only-when-nobody-is-across': { kind: 'twist', note: "The gate back (Earth with a passenger) also takes Earth alone, but only while every other player is on the home side holding a seat or a plate there. That is exactly the state in which Earth could otherwise be stranded across with nobody (a passenger who stepped back off him, a lifter shut in the loft), and a state in which an alone-trip home gains nothing, so it rescues every mistake and opens no shortcut." },
});

// Coined while building Long Fuse (2026-12-23).
Object.assign(IDEAS, {
  'crate-is-a-fuse': { kind: 'spine', note: "A crate on a slow belt (0.75 px a tick) is a fuse: the far gate opens only while something presses a plate lying on the belt, and the crate presses it only while it rides across (about two seconds over a two-tile plate), so whoever sets it going can be the one who goes, if they get round to the gate after it reaches the plate and before it leaves. How far up the belt the crate starts is how long they have, so a runner who misses pushes it further back and tries again. Whoever stands on the plate to let partners through can never be the one it lets through, so the last one always races the fuse. Two runners must not share one burn: here the ice in front of the gate outlasts its freezer by only a second and a half (nobody can wait there once she leaves her pad, and her own climb is longer than what is left of the ride), and the gate stands over a sweeping belt so nobody can hold it open with a head." },
  'wind-burns-the-fuse': { kind: 'twist', note: "The belt that carries the crate fuse runs only while the gale blows, so the wind that lifts the runner up to the gate is what burns the fuse. Whoever keeps the wind on lights it; stilling the wind stops the crate where it lies (on the plate too, uselessly: nobody below can rise without wind, and turning it back on moves the crate off); and only with the wind stilled can the crate be pushed back up the belt to cut a new fuse. The wind's two keys are the crate itself on the foot plate (a little gust lifts anyone else off that plate) and Air on the turbine past the gate, so the crate cannot be the fuse until Air is upstairs keeping the wind for it, and she has to go first." },
});

// Coined while building Light on the Rope (2026-12-23).
Object.assign(IDEAS, {
  'each-lift-takes-a-different-pair': { kind: 'spine', note: "Two players and one crate, and three balances that weigh Air differently: on a rope she pulls with half a body, on the plank with a whole one, as Water and the crate do. So every single body ties with every other except on a rope, and each balance has exactly one loading that lifts its load: the winch (a rope) hauls the crate out of its pit only with Water AND Air on its seat (Water alone ties, Air alone is lighter); the plank lifts Water only with Air AND the crate on its other pan (each alone ties with her); the long rope lifts Air with the crate alone (it outweighs her half), which no other pair would do for Water. The three weights take turns as the load in the one order that works, crate, then Water, then Air, and the step that looks easiest (the crate lifts Air: ride the rope first) has to come last, because the plank needs Air as a whole body before the rope can use her as half of one. Built with the plank's halves split by a step the crate cannot climb, so the crate never reaches Water's pan, and the plank carrying Air and the crate down to the very floor where the long rope's hook waits." },
});

// Coined while building Cold Siding (2026-12-24).
Object.assign(IDEAS, {
  'release-must-outlast-the-releaser': { kind: 'spine', note: "The freezer is shut in behind a door with two keys, both on the far side of her ice: a heavy post that holds it only while Earth stands on it, and Air's turbine, whose clock runs on for a while after she leaves it. Whoever lets her out still has to come back over the ice she is holding, and the ice goes a second after she steps off her pad, so a key that lets go the moment its holder walks away can never free her (Earth on the post opens her door and is then stranded on the wrong side of the thaw): only the clock can, set going by the one player who then walks home over her ice while it runs." },
  'freed-freezer-waits-at-the-open-door': { kind: 'twist', note: "When her door opens she must not walk out: the player who opened it is still on the wrong side of her ice, so she stays on her pad with the door standing open, and leaves only once the releaser is over, while the clock still runs. Walking out at once thaws the crossing in front of the releaser, who has to wind the clock again while she goes back in." },
});

// Coined while building Cross Purposes (2026-12-24).
Object.assign(IDEAS, {
  'landing-ice-stills-the-ferrys-wind': { kind: 'spine', note: "A ferry that only ever flies one way (Air gliding a single rider across a chasm) lands on a pool that is ice only while Water stands on her freeze pad on the FAR side of the crossing from it, and the same tile carries a plate wired inverted to the breeze that is the ferry's only way home, so the landing and the way back are never there at once: Water stands for every arrival and steps off for every return, and the pool's thaw time is how long she may leave it. Paired with a one-seat ferry whose clock can only be started from the head of the one player who can stand in the niche under it (Fire, in a lava tile under the chimney), the ladder has to fly last and everyone else first, one flight each, with the freezer counting them in and out." },
});

// Coined while building Staggered Start (2026-12-24).
Object.assign(IDEAS, {
  'windows-come-in-stone-order': { kind: 'spine', note: "Two stones ride one belt and each gate is open only while a stone crosses that gate's plate, so the windows arrive in the order the stones reach their plates, not the order the plates lie in. Lay the gates on the road in a different order from their plates along the belt (B before A, where A's plate is the one nearer home) and a single stone, or two stones let go together, opens them backwards: A first, while nobody is through B yet. The trailing stone has to be held back (a brake door on a plate in Water's own pocket) until the lead stone is further ahead than the plates are apart, and a third gate keyed to the lead stone further on bounds the delay from above, so the release is a window (measured: 180 to 370 ticks after the belt starts, against a sprint of about 330 ticks from the seat to the first gate). Two crates riding between the stones make the brake reset itself: on the stones' way home the door comes down on a crate (28 px) and the trailing stone (30 px) cannot pass under it." },
});

// Coined while building Snuffer (2026-12-25).
Object.assign(IDEAS, {
  'flame-is-put-out-from-its-far-end': { kind: 'spine', note: "A block of flames is one thing however big, and Water puts out all of it by touching any part (measured: a 4x7 firewall goes at once when she leans on its side through a window halfway down). So a bridge in the hall that is the flat top of a flame pillar is put out from a cell beside the pillar's foot, by a Water who never stands on it or under it: whatever is on the bridge falls past her down the shaft into the vault, and the hall is cut in two for good. The douse is a remote trapdoor whose switch is the same visible flame, and it is the only way down for her and for whatever must reach the vault." },
  'keeper-rides-the-bridge-he-holds': { kind: 'twist', note: "The window onto the pillar opens only while something heavy stands ON the bridge, and the one other heavy thing (the stone) is wanted on a plate over a sludge notch that no body can stand in, so Earth has to stand on the very bridge Water is about to put out, and goes down with it. Below, he lands on the plate of Water's own door, and holds it for her; his home is back on the start side, which he reaches last, by the vault's stairwell, while Fire, who held the window from the start side, is stranded there and must be flown over." },
});

// Coined while building Toll Road (2026-12-25).
Object.assign(IDEAS, {
  'walkers-go-round-the-stone-goes-through': { kind: 'spine', note: "Three halls in a row, two gates between them, and each gate opens only while a key is held on BOTH of its banks (gate-held-from-both-banks). Fire and Water each have a private road round one gate (a tube one tile high floored with their own liquid: it carries no rider and no cargo, and kills anyone else), Fire's between the first two halls and Water's between the last two, while Earth and the stone have no road and only ever go through the gates. So the walkers never need a gate for themselves, yet they are the only ones who can be on the far bank of a gate to hold it; which halls each road joins decides who can be the far key of which gate, and the gates exist only for the two who cannot walk round. Fire's two seats both lie on the far side of their gates, so the crate and the stone, which start in the last hall, have to become his stand-ins: the crate posted into the far seat by Water, the only one whose road reaches it, and the stone carried BACK by Earth through the gate it is about to hold, into the middle seat, while Water goes back to the start to be the near key behind him." },
});

// Coined while building Root Cellar (2026-12-25).
Object.assign(IDEAS, {
  'relief-opens-his-own-road-first': { kind: 'spine', note: "A bridge held up from below (a lid wired inverted to a plate on the floor of the deep cellar it roofs) always strands whoever holds it, so with two players the second crossing needs the first crosser to come back down and take over the post, and he can do that only if the cellar has a road out that is his alone: a gale rising out of a lava crawl, which only Fire can wade into and which blows only once a torch on the far bank is lit. Fire's first crossing is therefore spent fetching the key to his own way out; he crosses back over the bridge Water is still holding, drops into the cellar, takes the plate from her, and she climbs out and crosses on the bridge he now holds, after which he leaves by the gale. Water cannot be the relief (no road of her own) and Fire cannot be the first holder (his road is not lit yet), so the obvious holder is right only the first time." },
});

// Coined while building Foothold (2026-12-25).
Object.assign(IDEAS, {
  'own-drop-lands-as-the-ladder': { kind: 'spine', note: "Every hole between storeys is a one-tile hole over a sunk one-tile pocket of one element's liquid, a body's height too high to jump, so each hole is a one-way valve that runs opposite ways for the two players: its owner can drop down it (landing in their own liquid) but never climb it, and the guest climbs it only from the owner's head and can never drop down it (the pocket would kill them). Whoever comes down their own hole therefore lands exactly where they are the other's ladder, so with no third body a pair changes storeys only by swapping, and the one already upstairs has to come back down every time the other needs lifting. The only ladder that can be left behind is a crate that only the lava's owner can fetch, so the last climb is always his, and he has to go back down for it after he has done everything up there." },
});

// Coined while building Drag Shoe (2026-12-25).
Object.assign(IDEAS, {
  'crate-is-a-brake-that-stays': { kind: 'spine', note: "A rolling stone stops dead against a crate in its path and never pushes it, on the flat or on a slope, and a crate never slides on a slope (measured 2026-12-25: a stone off a three-tile slope parks against a crate and neither moves again). So a crate is a brake that is still there when everybody has walked away, which a body never is. But nobody can pull a crate, and the stone is pressed against its uphill face, so once it is holding the stone it cannot be taken back from above at all: not pushed (into the stone), not pushed away (nobody fits between), and Earth cannot back the stone off it (he would have to stand where the crate is)." },
  'chock-is-taken-from-below-by-the-next-brake': { kind: 'twist', note: "A chock standing on a grating comes away only from underneath: whoever jumps up under it comes up wearing it and standing on the grating where it stood, so the stone is now pressed against them instead, and it follows them downhill as they walk, stopping wherever they stop. Dropping through the next grating takes the body out and leaves the crate lying there as the brake again. So the chock travels with the stone only by being worn, the one who carries it is decided by who can get into the pocket under it and out of the pocket under the next grating, and only Earth can carry it back UP, pushing the stone ahead of him." },
});

// Coined while building Back Draught (2026-12-25).
Object.assign(IDEAS, {
  'the-wind-you-wind-bars-your-way-down': { kind: 'twist', note: "A one-wide thermal (1.54) is the only road up to the loft, and it runs on either of two keys: a heavy plate in the hall below (only Earth holds it) or a timed button upstairs on a shelf only Air's jump reaches. The keeper below can never ride, so the last one up rides on the clock, and the clock is upstairs. But the wind Air starts there blows her straight back up the flue she would have to come down to fetch him (measured: in a 1.54 thermal Air always rises, and Fire or Water only sink through it slowly, so nobody but Earth comes down a blowing flue). So the winder needs a second road down, a drop shaft under a hatch a partner holds open from upstairs, and has to dive, run to the foot of the flue, take Earth aboard and ride up before her own clock runs out (here 12.5 s, with about 5 s to spare, 2 s if Earth waits on his plate until she arrives). The obvious way down, letting the wind die so she can come down the flue, leaves nothing to blow them back up." },
});

// Coined while building Clockwork Ferry (2026-12-25).
Object.assign(IDEAS, {
  'ferry-sails-on-any-two-keys': { kind: 'spine', note: "A powered ferry over a dry chasm wired to four keys with required 2: it sails out only while two are on at once and drifts home the moment fewer are. A plate on each bank, in a one-tile pit of that bank's keeper's own liquid (mud at home, lava across), is one key and pins its keeper ashore; a starter button on the docked deck, too short to last the crossing, lets the riders cast off; and a turbine clock in a notch over mid-chasm, which only Air reaches and only by jumping from the moving deck, is the only key that travels with the ferry. So every crossing needs one keeper left on a bank plus Air aboard winding as she passes, a crossing with nobody ashore never even starts, and a missed wind is retried as the ferry drifts back under the notch." },
  'home-keeper-fetched-by-the-far-keeper': { kind: 'twist', note: "The keeper who holds the home key so the first load can sail is stranded by it: he can come across only once somebody keeps the far key, so the far keeper has to be on the first load, and Air has to come home to wind for him. To call the ferry home he has to step off his own plate, because his key and the far key together keep it moored at the far dock." },
  'stone-rounds-back-onto-its-own-lock': { kind: 'spine', note: "The one stone starts lying on the lock it has to end on (a heavy plate on a grating at the foot of a hill), and that lock is what keeps the road to the brakes' posts open, so taking the key out of the lock is what shuts the way to the people the key will need. Both brakes must already be standing at their posts before Air lifts the stone off (from underneath: it rides on her head), carries it up her lift and lets a lintel scrape it off for Earth at the top; Earth rolls it down a hill split by liquid sills into zones only one brake can reach, it stops on each brake in turn (each berth opens only while the stone lies there AND its brake stands on the post below it, so a stone that merely rolls past opens nothing), and when the last brake steps aside it rolls home onto the lock it came from, which reopens the road for whoever still has to walk it. The obvious first move, fetching the stone that is lying right there, is the one that strands a brake; and a lost round always ends with the stone back on its lock, so it can be tried again." },
});

// Coined while building Pecking Order (2026-12-25).
Object.assign(IDEAS, {
  'lift-waits-under-each-hatch-for-its-owner-on-top': { kind: 'spine', note: "A one-wide loop lift climbs a shaft shut by hatches, and a loaded lift waits under a shut hatch for as long as it stays shut (an empty one runs straight through it, measured). Beside each hatch, level only with the TOP of the tower that waits under it, a ledge holds a one-tile pocket of one element's own liquid with a plate over it, and the hatch latches open only when that owner steps off the top of the tower into the pocket; anyone else can step off onto a dry ledge opposite and nothing opens. The tower's middle can never step off (the rock beside it is two pixels into its head, measured: a body is 30 px in a 32 px row), so each ride is a tower dealt from the top in the order of the hatches, and whoever opens a hatch is left below it: the lift goes on without them." },
  'the-melter-is-needed-first-and-last': { kind: 'twist', note: "Above the last hatch the shaft is stopped by a block of ice, which melts only for Fire's head meeting it from the top of the tower, and Fire also owns the lowest hatch. He has to be the first one dealt off the tower and the one on top of the next ride, so the first ride can never be the last: it is Air, Water, Fire from the bottom (Fire off at the first hatch, Water at the second, Air at the third, and the empty lift runs on through the ice), and only then a second ride with Fire on top." },
});

// Coined while building Draughty Doors (2026-12-25).
Object.assign(IDEAS, {
  'home-in-the-wind': { kind: 'spine', note: "Air's exit stands inside the top of the one updraft that is her only way up to it (a thermal, 1.54, that lifts her with or without a crate on her head, and Water never), and the level is won only by feet on the ground, so she can be carried home but never land there while it blows: somebody below has to stop the wind, and whoever does is then downstairs with no way up. The wind blows only while something stands on a plate under a breeze (0.9), where Water keeps her feet and Air is blown off, so the crate is the only stand-in that lets Water ride up too, and someone has to come back down to take it off again. Built this way round because the kit places each player in their door at tick 0 and wants them standing: a door under a wind that blows at the start fails check, so the wind must be one the players start, never one they still." },
  'leave-home-to-send-the-lift': { kind: 'twist', note: "The plate in Air's door is the only thing that drives the lift up to Water's door, and it drives it DOWN: while Air stands at home the lift waits at the bottom, so once Water is aboard Air has to step out of her own door to send it up, and step back in when Water is off. The player who has just, at last, got home is the one who must leave it." },
});

// Coined while building Boarding Calm (2026-12-26).
Object.assign(IDEAS, {
  'board-only-in-the-calm': { kind: 'spine', note: "Air is the only lift (a 1.54 thermal in a two-wide shaft that carries her and one rider and nobody else) and the shaft's only doorways are one tile high, so nobody can be carried into it: a rider can climb onto her only inside the shaft, which is possible only while the wind is stilled by something heavy on the calm plate at its foot (wired inverted). Earth is that weight, so every boarding needs Earth on the plate, and Earth stepping off it is what launches the ride. The keeper of the calm is therefore the last rider, and he boards by stepping off his own plate onto Air's head: the step that puts him aboard is the step that starts the wind." },
  'follow-the-stone-down': { kind: 'twist', note: "The stone goes down a hole into a corridor sealed by a door that only the stone itself opens, from the key plate at the corridor's far end, so the only way to the side of the stone you push from is down the hole after it: the pusher has to jump into the place he cannot get out of until the job is done." },
});

// Coined while building Two by Two (2026-12-26).
Object.assign(IDEAS, {
  'bridge-bears-a-tower-never-a-crowd': { kind: 'spine', note: "A pit's floor is a wide door wired INVERTED to two plates over it with required 2: one a body high (just above the bridge) and one two bodies high, and a plate senses only the bottom 8 px of its tile, so a standing body presses only the low one. The bridge is therefore there exactly while a TOWER is over it (somebody carrying a partner on their head): a lone walker, or two walking one behind the other, drop through to the hall below, while a carrier with a rider builds it underfoot from the hinge side (measured: no leap, head-jump or crowd crosses under a two-tile roof). So nobody ever crosses alone and the party moves in pairs: whoever has to stay behind for a job needs somebody to come back for them, and every count that comes out odd costs a round trip. In Two by Two Earth must drop into the pit hall to hold the gate from below, so of the three left above two cross and one waits, and the one who waits has to be Air, the only one an updraft lifts with Earth on her head; at the second bridge, beyond a lava strip only Fire can ferry anyone over, Fire and Water have to wait for the others or the parity strands somebody." },
});

// Coined while building Stowaway (2026-12-26).
Object.assign(IDEAS, {
  'lid-shuts-as-far-as-the-trap-opens': { kind: 'spine', note: "A trapdoor at the bottom of a one-wide pit wants a heavy carrier on its floor plate and a rider on the plate one body higher, and a one-tile lid over the rider's head is wired to the same keys, inverted. Doors move 4 px a tick, so on one signal the lid is always exactly as shut as the trap is open: by the time the trap has opened far enough to drop the carrier, the rider has less room above his head than he needs to hop clear of his plate (measured: hopping on the carrier at any rhythm only closes the trap again; the carrier never drops without the rider). So nobody can send the load down and stay behind: the key always goes with it, and has to come back up another way." },
  'stilt-trapdoor-leaves-the-rider-behind': { kind: 'spine', note: "A one-tile upright door laid in a floor and keyed by a heavy plate is an Earth-only trapdoor that sorts a stack: it draws up from below with its top fixed, so Earth stands on it until it is gone, and it closes again at its top the instant he leaves the plate, so whatever rode on his head lands on the shut lid (measured). A row of them is a floor Fire walks across and Earth cannot, and the only way through for Earth is down." },
  'key-rides-every-load-down-first': { kind: 'twist', note: "Every way down needs something heavy with Fire on top, and each one is plugged by a stone (one already in the upper pit, one pushed into the lower pit because it blocks Earth's only way there), so Fire always rides the stone down first, abandoning Earth upstairs, and flies back up for him; between the two halves he must fly up once more, because the lever that arms the upper trapdoor also shuts the lower shaft and may only be turned off once Earth is down." },
});

// Coined while building Wind Storeys (2026-12-26).
Object.assign(IDEAS, {
  'winds-stacked-by-weight': { kind: 'spine', note: "One shaft with three winds stacked in it, 4.0 at the foot, 2.0 above it and the 0.9 breeze at the top (a body feels only the strongest wind it is in), so a single ride sorts the party by weight: each element is carried to the top of the last wind that lifts it and bobs there (measured: Earth's feet at the top row of the 4.0, Fire's at the top row of the 2.0, Air pinned at the roof), and each top is a storey of its own. Nobody but Earth can come back down while it blows (he dives with a ground pound); the light players come down only in a calm. A light passenger gets past their own storey only standing on Air's head in the breeze, and in a one-wide shaft nobody passes anybody, so Fire reaches the roof only if he went up FIRST and Air came up under him: the flier who goes up ahead of him has to be brought back down before he can climb." },
  'the-diver-is-the-calm': { kind: 'twist', note: "The one plate that stills every wind in the shaft is heavy and lies at the foot, so the light players hanging up the shaft come down only when Earth dives onto it, and the calm drops everybody in the shaft at once (whoever has to stay up must step out of it first). The clock that opens the light players' homes at the foot is pressed upstairs by Fire, behind a gate Earth holds from his storey, so Earth has to ride up only so as to come down: he keeps the post until Fire is out of the niche, then dives inside the clock (measured: about 2.25 s from the worst place to wait). Leaving the post early shuts Fire in; diving late costs the whole second round, never the level." },
});
