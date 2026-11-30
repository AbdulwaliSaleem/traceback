import type { TestSettings } from "@/types";
import type { Rng } from "./random";

export const MAX_TESTS = 200;
export const MAX_ARRAY_LENGTH = 10_000;
export const DEFAULT_ALPHABET = "abc";

export function alphabetOf(s: TestSettings): string[] {
    const raw = s.alphabet ?? DEFAULT_ALPHABET;
    return Array.from(new Set(Array.from(raw).filter((c) => c.trim() !== "")));
}

export function validateSettings(s: TestSettings): string | null {
    const ints = [s.testCount, s.minValue, s.maxValue, s.minLength, s.maxLength];
    if (ints.some((x) => !Number.isSafeInteger(x)))     return "All numbers must be whole numbers.";
    if (s.testCount < 1 || s.testCount > MAX_TESTS)
        return `number of tests must be between 1 and ${MAX_TESTS}.`;
    if (s.generator !== "string" && s.minValue > s.maxValue)    return "Min value must be <= max value.";
    if (s.generator === "array" || s.generator === "string"){
        if(s.minLength < 1) return "Min length must be at least 1.";
        if (s.minLength > s.maxLength)  return "min length must be <= max length.";
        if (s.maxLength > MAX_ARRAY_LENGTH) return `Max length must be <= ${MAX_ARRAY_LENGTH}.`;
    }
    if (s.generator === "string" && alphabetOf(s).length === 0)
        return "Alphabet needs at least one character (spaces don't count).";
    if (s.seed.trim() === "") return "Random seed cannot be empty.";
    return null;
}

export function generateInput(s: TestSettings, rng: Rng): string {
    if (s.generator === "integer"){
        return `${rng.int(s.minValue, s.maxValue)}\n`;
    }
    const n = rng.int(s.minLength, s.maxLength);
    if (s.generator === "string"){
        const letters = alphabetOf(s);
        let text = "";
        for (let i=0;i<n;i++)   text += letters[rng.int(0, letters.length - 1)];
        return `${n}\n${text}\n`;
    }
    const values: number[] = [];
    for (let i=0;i<n;i++)   values.push(rng.int(s.minValue, s.maxValue));
    return `${n}\n${values.join(" ")}\n`;
}
