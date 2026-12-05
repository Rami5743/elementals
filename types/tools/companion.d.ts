/**
 * Computer partners ("companions"): the characters a solo player isn't playing, played by the
 * computer in the live game.
 *
 * A companion is one character's part in a level as a list of steps. Each step says what it is
 * doing, how to tell from the game that it is already done, and how to do it (a script fragment
 * built from the director's helpers). Every tick the runner works on the first step that isn't
 * done, so a companion never depends on what happened before: it picks up after a death, a
 * restart, a slow or surprising partner, or a character the player has just handed back.
 * Partners are waited for through the game itself (a gate opening, someone standing on a plate),
 * never through flags another script sets.
 */
import { type Element } from '../shared/src/constants.js';
import type { LevelDef } from '../shared/src/level.js';
import { type GameState } from '../shared/src/sim.js';
import { type World } from '../shared/src/world.js';
import { Ctl, type Script, type Stage } from './director.js';
export interface Step {
    /** What the character is doing, shown over its head: "Holding the plate for you". */
    say: string;
    /**
     * Already done (or no longer needed), read from the game: the step is skipped. Once the runner
     * has moved past a step it stays done (until a restart, a death, or the player handing the
     * character back), so the check only has to be right at the moment the step finishes: "up on
     * the ledge" is enough, without "or anything after that". Steps change only with feet on
     * something, so a check that flickers mid-jump is fine. Every `run` should end by itself when
     * its step is done, so hovering in a fan never strands a step.
     */
    done(c: Ctl): boolean;
    /**
     * The level can undo this step, and the companion should then go back and do it again (a plate
     * let go, a lift sent back down): it is looked at again every so often instead of staying done.
     */
    undoable?: boolean;
    /** How to do it: input bits tick by tick, like a solution script. */
    run(c: Ctl): Generator<number, void, void>;
}
/** One character's part: its steps in order. */
export type Companion = Step[];
/** One group's computer partners. */
export interface CompanionSet {
    elements: Element[];
    /** A companion for every character in the group. */
    companions: Partial<Record<Element, Companion>>;
    /**
     * The level can't be finished any more from here (someone stranded where nobody can help),
     * read from the game. The game then suggests a restart; the tests restart, as a player would.
     */
    stuck?: (c: Ctl) => boolean;
}
/** A level's companions: for each group, a companion for every character in it. */
export interface Companions {
    level: string;
    sets: CompanionSet[];
}
/** Plays one character from its companion's steps. */
export declare class CompanionRunner {
    readonly steps: Companion;
    /** The steps the companion has moved past: they stay done until the level starts over. */
    /** The level's clock last tick: going back means the level restarted. */
    readonly ctl: Ctl;
    constructor(steps: Companion, slot: number, stage: Stage);
    /** Every step is done: the character is home. */
    get finished(): boolean;
    /** The step being worked on, if any. */
    get current(): Step | null;
    /** Forget the step in progress: the next tick starts from what the game says. */
    reset(): void;
    /** Done: reached before (unless the level can undo it), or done now by the game. */
    /** This tick's input. */
    next(): number;
}
/** The computer partners of one game: a runner for each character that has a companion. */
export declare class CompanionTeam implements Stage {
    readonly world: World;
    readonly flags: Set<string>;
    state: GameState;
    constructor(world: World, state: GameState, companions: Partial<Record<Element, Companion>>, stuckCheck?: ((c: Ctl) => boolean) | undefined);
    /** Does the computer know how to play this character? */
    plays(slot: number): boolean;
    /**
     * Each character's input this tick from the computer. `mine` says which characters the player
     * has (or has brought along): those get 0 here, and start over from the game once handed back.
     */
    inputs(state: GameState, mine: (slot: number) => boolean): number[];
    /** What a computer-played character is doing, for its speech bubble. */
    say(slot: number): string | null;
    /** The level can't be finished from here any more: time to restart. */
    stuck(state: GameState): boolean;
    /** Back to the start of the level. */
    reset(): void;
}
/**
 * A companion as an ordinary solution script, for the director: a level's solution can be written
 * as companion steps, and the same steps then play it for the replay, the solo test and `check`.
 */
export declare function companionScript(steps: Companion): Script;
/** One of the test games: who the player holds when, and its result. */
export interface CompanionGame {
    name: string;
    /** The tick it was won on, or null. */
    won: number | null;
    /** Every step change of every character, with positions; deaths and restarts. */
    story: string[];
}
/**
 * The three test games for a group's companions: the computer on everyone; a player who idles for
 * 10 s at the start (each character in turn); a player who keeps taking characters and handing
 * them back. When the companions say nobody can finish, the game restarts, as a player would.
 * `watch` names entities whose state the story shows.
 */
export declare function companionGames(level: LevelDef, elements: Element[], set: CompanionSet, watch?: readonly string[], maxTicks?: number): CompanionGame[];
/** The start and end of a long story: the bug is usually where the steps stop changing. */
export declare function storyExcerpt(story: readonly string[], head?: number, tail?: number): string[];
/** A group's companions as solution scripts (see companionScript). */
export declare function companionScripts(companions: Partial<Record<Element, Companion>>): Partial<Record<Element, Script>>;
/**
 * A solution set's scripts: its own, or its companions played as scripts. So a level's solution
 * can be written once, as companion steps, and serve as the co-op solution, the solo test's
 * scripts and the computer partners.
 */
export declare function setScripts(set: {
    scripts?: Partial<Record<Element, Script>>;
    companions?: Partial<Record<Element, Companion>>;
}): Partial<Record<Element, Script>>;
/** The companions in a solution file written as companion steps, for the companions registry. */
export declare function solutionCompanions(sol: {
    level: string;
    sets: {
        elements: Element[];
        companions?: Partial<Record<Element, Companion>>;
        stuck?: (c: Ctl) => boolean;
    }[];
}): Companions;
