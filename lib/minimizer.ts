import type { ExecutionResult, MinimizeResult, TestSettings, Verdict } from "@/types";
import { executeCpp } from "./execute-client";
import { classify } from "./testing-engine";

export const MAX_MINIMIZE_ATTEMPTS=40;

export function parseArrayInput(input: string): number[] | null {
    const tokens = input.trim().split(/\s+/);
    const n = Number(tokens[0]);
    if (!Number.isInteger(n) || n<1 || tokens.length !== n+1)   return null;
    const values = tokens.slice(1).map(Number);
    return values.every(Number.isFinite) ? values : null;
}

export function formatArrayInput(values: number[]): string{
    return `${values.length}\n${values.join(" ")}\n`;
}

interface MinimizeOptions {
    input: string;
    target: Verdict;
    optimized: ExecutionResult;
    reference: ExecutionResult;
    optimizedCode: string;
    referenceCode: string;
    settings: TestSettings;
    onProgress: (result: MinimizeResult) => void;
    shouldStop: () => boolean;
}

export async function minimizeArrayInput(opts: MinimizeOptions): Promise<MinimizeResult | null> {
    const original = parseArrayInput(opts.input);
    if (!original) return null;

    let current = original;
    let attempts = 0;
    let optimized = opts.optimized;
    let reference = opts.reference;

    const snapshot = (finished: boolean, stopReason: string): MinimizeResult => ({
        originalInput: opts.input,
        minimizedInput: formatArrayInput(current),
        originalLength: original.length,
        minimizedLength: current.length,
        attempts,
        verdict: opts.target,
        optimized,
        reference,
        finished,
        stopReason,
    });
    
    let chunk = Math.ceil(current.length/2);
    while(chunk >= 1 && current.length > 1){
        let start = 0;
        while (start < current.length && current.length > 1){
            if (opts.shouldStop()) return snapshot(true, "Cancelled by you.");
            if (attempts >= MAX_MINIMIZE_ATTEMPTS) {
                return snapshot(true, `Stopped after ${MAX_MINIMIZE_ATTEMPTS} attempts.`);
            }
            const candidate = [...current.slice(0, start), ...current.slice(start + chunk)];
            if (candidate.length === 0) {
                start += chunk;
                continue;
            }
            attempts++;
            const stdin = formatArrayInput(candidate);
            const [o, r] = await Promise.all([
                executeCpp({ code:opts.optimizedCode, stdin }),
                executeCpp({ code:opts.referenceCode, stdin }),
            ]);
            const verdict = classify (o, r, opts.settings);

            if (verdict === "service-error"){
                return snapshot(true, "Judge0 had a problem, so minimizing stopped early.");
            }
            if (verdict === opts.target) {
                current = candidate;
                optimized = o;
                reference = r;
            }
            else {
                start += chunk;
            }
            opts.onProgress(snapshot(false, ""));
        }
        chunk = Math.floor(chunk/2);
    }
    return snapshot(true, current.length === original.length ? "No smaller failing input found." : "");
}