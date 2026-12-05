import { type Element } from './constants.js';
import { type LevelDef } from './level.js';
import { type Replay } from './replay.js';
/** What a character brought along copies of the active one's input: moving and jumping (gliding as Air). */
export declare const TOGETHER_BITS: number;
/**
 * The shortest gap, in ticks, between the last press of one character and the first press of
 * the next: the time a player needs to switch (0.2 s). Solo solutions must leave it.
 */
export declare const SOLO_SWITCH_TICKS = 12;
/**
 * Solo play: one set of controls plays every character in the level, one at a time.
 *
 * The active character gets the controls' input; the others stand still (so they keep holding
 * plates and waiting in their doors), unless they are brought along, in which case they copy the
 * active character's moves and jumps (never Down or Interact, so nobody ground-pounds or pulls a
 * lever by accident).
 */
export declare class SoloControl {
    readonly count: number;
    active: number;
    constructor(count: number);
    /** Make another character the active one: `+1` / `-1` step through them, wrapping around. */
    step(dir: 1 | -1): void;
    /** Make this character the active one (out-of-range slots are ignored). */
    select(slot: number): void;
    /** Is this character copying the active one's moves? */
    isTogether(slot: number): boolean;
    /**
     * Bring every other character along, or, if they all already come along, leave them all.
     * Returns whether they come along now.
     */
    toggleTogether(): boolean;
    /** Back to the start of a level: the first character, nobody brought along. */
    reset(): void;
    /** Each character's input for one tick, given the controls' input. */
    inputs(bits: number): number[];
}
/** The level's solo groups of this size (every size when left out). A level without "solo" has none. */
export declare function soloGroups(level: LevelDef, size?: number): Element[][];
export declare function isSoloGroup(level: LevelDef, elements: readonly Element[]): boolean;
export type SoloShape = {
    ok: true;
    switches: number;
} | {
    ok: false;
    tick: number;
    reason: string;
};
/**
 * Could one player have pressed these inputs with solo controls? Each tick, one character (the
 * active one) has its own input and every other character either stands still or copies the
 * active one's moves and jumps. Switching to another character leaves SOLO_SWITCH_TICKS between
 * the last press of one and the first press of the next.
 */
export declare function soloShape(replay: Replay): SoloShape;
export interface SoloCheck {
    elements: Element[];
    /** Finished, with no deaths. */
    won: boolean;
    ticks: number;
    deaths: number;
    shape: SoloShape;
}
/** Play a solo solution: does it finish the level with no deaths, and could one player have pressed it? */
export declare function checkSolo(level: LevelDef, replay: Replay, grace?: number): SoloCheck;
/** A solo check passed: finished cleanly by inputs one player can press. */
export declare function soloOk(c: SoloCheck): boolean;
