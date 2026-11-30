import type { ExecutionResult, MinimizeResult, TestSettings, Verdict } from "@/types";
import { executeCpp } from "./execute-client";
import { classify } from "./testing-engine";

export const MAX_MINIMIZE_ATTEMPTS = 40;

type InputKind = "array" | "string";

export function parseArrayInput(input: string): number[] | null {
    const tokens = input.trim().split(/\s+/);
    const n = Number(tokens[0]);
    if (!Number.isInteger(n) || n < 1 || tokens.length !== n + 1) return null;
    const values = tokens.slice(1).map(Number);
    return values.every(Number.isFinite) ? values : null;
}

export function formatArrayInput(values: number[]): string {
    return `${values.length}\n${values.join(" ")}\n`;
}

export function parseStringInput(input: string): string[] | null {
    const lines = input.trim().split(/\r?\n/);
    if (lines.length !== 2) return null;
    const n = Number(lines[0].trim());
    const chars = Array.from(lines[1].trim());
    if (!Number.isInteger(n) || n < 1 || chars.length !== n) return null;
    return chars;
}

export function parseIntegerInput(input: string): number | null {
    const tokens = input.trim().split(/\s+/);
    if (tokens.length !== 1) return null;
    const value = Number(tokens[0]);
    return Number.isSafeInteger(value) ? value : null;
}

export function formatIntegerInput(value: number): string {
    return `${value}\n`;
}

export function formatStringInput(chars: string[]): string {
    return `${chars.length}\n${chars.join("")}\n`;
}

function parseItems(input: string, kind: InputKind): string[] | null {
    if (kind === "string") return parseStringInput(input);
    const values = parseArrayInput(input);
    return values ? values.map(String) : null;
}

function formatItems(items: string[], kind: InputKind): string {
    return kind === "string" ? formatStringInput(items) : `${items.length}\n${items.join(" ")}\n`;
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

// For a single integer there is nothing to remove, so we shrink the value
// itself toward the simplest number allowed by the settings (0, or the bound
// closest to it). Like QuickCheck: try the goal first, then values ever closer
// to the current one, and restart from any candidate that still fails.
async function minimizeInteger(opts: MinimizeOptions): Promise<MinimizeResult | null> {
    const original = parseIntegerInput(opts.input);
    if (original === null) return null;

    const { minValue, maxValue } = opts.settings;
    const goal = Math.min(Math.max(0, minValue), maxValue);

    let current = original;
    let attempts = 0;
    let optimized = opts.optimized;
    let reference = opts.reference;

    const snapshot = (finished: boolean, stopReason: string): MinimizeResult => ({
        originalInput: opts.input,
        minimizedInput: formatIntegerInput(current),
        originalLength: original,
        minimizedLength: current,
        attempts,
        verdict: opts.target,
        optimized,
        reference,
        finished,
        stopReason,
        unit: "value",
    });

    let improved = true;
    while (improved && current !== goal) {
        improved = false;
        const diff = current - goal;
        const candidates: number[] = [goal];
        for (let step = Math.trunc(diff / 2); step !== 0; step = Math.trunc(step / 2)) {
            candidates.push(current - step);
        }
        for (const candidate of candidates) {
            if (candidate === current) continue;
            if (opts.shouldStop()) return snapshot(true, "Cancelled by you.");
            if (attempts >= MAX_MINIMIZE_ATTEMPTS) {
                return snapshot(true, `Stopped after ${MAX_MINIMIZE_ATTEMPTS} attempts.`);
            }

            attempts++;
            const stdin = formatIntegerInput(candidate);
            const [o, r] = await Promise.all([
                executeCpp({ code: opts.optimizedCode, stdin }),
                executeCpp({ code: opts.referenceCode, stdin }),
            ]);
            const verdict = classify(o, r, opts.settings);

            if (verdict === "service-error") {
                return snapshot(true, "Judge0 had a problem, so minimizing stopped early.");
            }
            const keep = verdict === opts.target;
            if (keep) {
                current = candidate;
                optimized = o;
                reference = r;
            }
            opts.onProgress(snapshot(false, ""));
            if (keep) {
                improved = true;
                break;
            }
        }
    }
    return snapshot(true, current === original ? "No simpler failing value found." : "");
}

export async function minimizeInput(opts: MinimizeOptions): Promise<MinimizeResult | null> {
    if (opts.settings.generator === "integer") return minimizeInteger(opts);
    const kind: InputKind = opts.settings.generator === "string" ? "string" : "array";
    const original = parseItems(opts.input, kind);
    if (!original) return null;

    let current = original;
    let attempts = 0;
    let optimized = opts.optimized;
    let reference = opts.reference;

    const snapshot = (finished: boolean, stopReason: string): MinimizeResult => ({
        originalInput: opts.input,
        minimizedInput: formatItems(current, kind),
        originalLength: original.length,
        minimizedLength: current.length,
        attempts,
        verdict: opts.target,
        optimized,
        reference,
        finished,
        stopReason,
        unit: kind === "string" ? "characters" : "numbers",
    });

    let chunk = Math.ceil(current.length / 2);
    while (chunk >= 1 && current.length > 1) {
        let start = 0;
        while (start < current.length && current.length > 1) {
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
            const stdin = formatItems(candidate, kind);
            const [o, r] = await Promise.all([
                executeCpp({ code: opts.optimizedCode, stdin }),
                executeCpp({ code: opts.referenceCode, stdin }),
            ]);
            const verdict = classify(o, r, opts.settings);

            if (verdict === "service-error") {
                return snapshot(true, "Judge0 had a problem, so minimizing stopped early.");
            }
            if (verdict === opts.target) {
                current = candidate;
                optimized = o;
                reference = r;
            } else {
                start += chunk;
            }
            opts.onProgress(snapshot(false, ""));
        }
        chunk = Math.floor(chunk / 2);
    }
    return snapshot(true, current.length === original.length ? "No smaller failing input found." : "");
}
