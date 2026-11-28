import type { ComparisonMode } from "@/types";

export function outputsMatch(a: string, b: string, mode: ComparisonMode): boolean {
    if (mode === "exact") return a === b;
    const tokens = (text: string) => text.split(/\s+/).filter((t) => t !== "");
    const ta = tokens(a);
    const tb = tokens(b);
    return ta.length === tb.length && ta.every((t, i) => t === tb[i]);
}