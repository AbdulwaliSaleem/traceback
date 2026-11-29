"use client";
import {useMemo, useState} from "react";
import type { RowVerdict, TestRow } from "@/types";
import VirtualList from "./VirtualList";

interface TestExplorerProps {
    rows: TestRow[];
    selectedIndex: number | null;
    onSelect: (row: TestRow) => void;
    onPreview: () => void;
    previewDisabled: boolean; 
}

const VERDICT_STYLE: Record<RowVerdict, { text: string; className: string }> ={
    pass: { text: "pass", className: "text-emerald-400" },
    mismatch: { text: "mismatch", className: "text-red-400" },
    "optimized-error": {text: "opt error", className: "text-orange-400" },
    "reference-error": { text: "ref error", className: "text-amber-400" },
    "service-error": { text: "service", className: "text-zinc-300" },
    "not-run": { text: "not run", className: "text-zinc-600" },
};
const  ROW_HEIGHT = 28;

export default function TestExplorer({
    rows,
    selectedIndex,
    onSelect,
    onPreview,
    previewDisabled,
}: TestExplorerProps){
    const [onlyProblems, setOnlyProblems] = useState(false);

    const visibleRows = useMemo(
        () => (onlyProblems ? rows.filter((r) => r.verdict !== "pass" && r.verdict !== "not-run"): rows ),
        [rows,onlyProblems],
    );
    
    return(
        <div className="flex min-h-0 flex-1 flex-col gap-2">
            <div className="flex items-center gap-3 font-sans text-xs">
                <label className="flex items-center gap-1 text-zinc-400">
                    <input
                        type="checkbox"
                        checked={onlyProblems}
                        onChange={(e) => setOnlyProblems(e.target.checked)}
                    />
                    Only problems
                </label>
                <button
                    onClick={onPreview}
                    disabled={previewDisabled}
                    className="ml-auto rounded border border-zinc-700 px-2 py-0.5 text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
                >
                    Preview 10,000 inputs
                </button>
            </div>
            {rows.length === 0 ? (
                <p className="text-zinc-600">
                    No tests yet. Run tests, or press &quot;Preview 10,000 inputs&quot; to see what the generator makes.
                </p>
            ) : (
                <VirtualList
                    items={visibleRows}
                    rowHeight={ROW_HEIGHT}
                    getKey={(row) => row.index}
                    renderRow={(row) => {
                        const style = VERDICT_STYLE[row.verdict];
                        return (
                            <button
                                onClick={() => onSelect(row)}
                                className={`flex h-full w-full items-center gap-3 border-b border-zinc-900 px-2 text-left hover:bg-zinc-900 ${row.index === selectedIndex ? "bg-zinc-800" : ""}`}
                            >
                                <span className="w-14 shrink-0 text-zinc-500">#{row.index}</span>
                                <span className={`w-20 shrink-0 ${style.className}`}>{style.text}</span>
                                <span className="truncate text-zinc-300">{row.input.replace(/\n/g, " ⏎ ")}</span>                            
                            </button>
                        );
                    }}
                />
            )}
        </div>
    );
}