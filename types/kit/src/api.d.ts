/**
 * What solution scripts (and probe scripts) can import from kit.mjs: the game's constants,
 * level types and simulation, and the director helpers that drive players tick by tick.
 * Imports name the modules they need: the kit's type files are generated from everything
 * imported here, and must not include online play (shared/src/net.ts).
 */
export { ELEMENTS, LEVEL_H, LEVEL_W, PHYSIQUE, TICK_RATE, TILE, IN_DOWN, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, type Element } from '../../shared/src/constants.js';
export { validateLevel, type EntityDef, type LevelDef } from '../../shared/src/level.js';
export { buildWorld, type World } from '../../shared/src/world.js';
export { createState, stepGame, type GameState, type PlayerState } from '../../shared/src/sim.js';
export { runReplay, type Replay } from '../../shared/src/replay.js';
export { checkSolution } from '../../shared/src/bundle.js';
export { SOLO_SWITCH_TICKS, TOGETHER_BITS, checkSolo, soloShape, type SoloCheck, type SoloShape } from '../../shared/src/solo.js';
export { BITS, Ctl, Director, TURN_IDLE, drop, go, holdAt, interact, jump, leap, pound, run, runJump, steerTo, until, wait, waitFlag, type Detour, type Script } from '../../tools/director.js';
export { CompanionTeam, companionGames, companionScript, companionScripts, type Companion, type CompanionGame, type CompanionSet, type Step } from '../../tools/companion.js';
export { FOREVER, climbOnto, gone, goHome, toFloor, waitFor } from '../../tools/companions/common.js';
import type { Element } from '../../shared/src/constants.js';
import type { Companion } from '../../tools/companion.js';
import type { Ctl, Script } from '../../tools/director.js';
/** A way to cheat that must not work: scripts that try it. `check` fails if they finish the level. */
export interface Shortcut {
    /** What it tries, e.g. "Earth holds the plate itself instead of the boulder". */
    name: string;
    scripts: Partial<Record<Element, Script>>;
    /** How long to let it try (default 6000 ticks, 100 s). */
    maxTicks?: number;
}
/** What a level's solution.mjs exports as `solutions`. */
export interface Solutions {
    /** One entry per supported element set: a script (or companion) for each player, and any shortcuts to rule out. */
    sets: {
        elements: Element[];
        /** A script per player. Leave them out when `companions` are given: those play the solution too. */
        scripts?: Partial<Record<Element, Script>>;
        /**
         * Computer partners (optional): each player's part as steps (docs/SOLUTIONS.md). Without
         * `scripts` they are also the solution. `check` tests them with a slow or absent-minded player.
         */
        companions?: Partial<Record<Element, Companion>>;
        /** With `companions`: true when nobody can finish from here any more, so a restart is needed. */
        stuck?: (c: Ctl) => boolean;
        shortcuts?: Shortcut[];
        /** Scripts for the solo test, played turn by turn (see docs/SOLUTIONS.md); without them the co-op `scripts` are tried. */
        soloScripts?: Partial<Record<Element, Script>>;
    }[];
    /** Per element set ("fire,water"), what each player contributes (shown to reviewers). */
    roles?: Record<string, Partial<Record<Element, string>>>;
}
export declare const KIT_VERSION = 5;
