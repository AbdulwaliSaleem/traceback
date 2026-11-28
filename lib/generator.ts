import type { TestSettings } from "@/types";
import type { Rng } from "./random";

export const MAX_TESTS = 200;
export const MAX_ARRAY_LENGTH = 10_000;

export function validateSettings(s: TestSettings): string | null {
    const ints = [s.testCount, s.minValue, s.maxValue, s.minLength, s.maxLength];
    if (ints.some((x) => !Number.isSafeInteger(x)))     return "All numbers must be whole numbers.";
    if (s.testCount < 1 || s.testCount > MAX_TESTS)
        return `number of tests must be between 1 and ${MAX_TESTS}.`;
    if (s.minValue > s.maxValue)    return "Min value must be <= max value.";
    if (s.generator === "array"){
        if(s.minLength < 1) return "Min length must be at least 1.";
        if (s.minLength > s.maxLength)  return "min length must be <= max length.";
        if (s.maxLength > MAX_ARRAY_LENGTH) return `Max length must be <= ${MAX_ARRAY_LENGTH}.`;
    }
    if (s.seed.trim() === "") return "Random seed cannot be empty.";
    return null;
} 

export function generateInput(s: TestSettings, rng: Rng): string {
    if (s.generator === "integer"){
        return `${rng.int(s.minValue, s.maxValue)}\n`;
    }
    const n = rng.int(s.minLength, s.maxLength);
    const values: number[] = [];
    for (let i=0;i<n;i++)   values.push(rng.int(s.minValue, s.maxValue));
    return `${n}\n${values.join(" ")}\n`;
}