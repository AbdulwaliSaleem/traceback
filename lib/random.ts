import { hash } from "crypto";
import { stat } from "fs";

function hashSeed(seed: string): number{
    let h = 2166136261;
    for (let i=0;i<seed.length;i++){
        h ^= seed.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>>0;
}  

export interface Rng {
    next: () => number;
    int: (min: number, max: number) => number;
}

export function createRng(seed: string): Rng {
    let state = hashSeed(seed);
    function next(): number {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t^ (t>>>15), t | 1);
        t ^= t + Math.imul(t ^ (t>>>7), t | 61);
        return ((t^(t>>>14))>>>0) / 4294967296;
    }

    function int (min: number, max: number): number {
        return min + Math.floor(next() * (max - min + 1));
    }
    return { next, int };
}