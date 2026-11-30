"use client";

import type { ExecutionResult, MinimizeState, RunReport, RunState, TestRow } from "@/types";
import StatusBadge from "./StatusBadge";
import TestRunView from "../testing/TestRunView";
import TestExplorer from "../testing/TestExplorer";

export type Which = "optimized" | "reference";
export type ResultsTab = "tests" | "explorer" | "single";

interface ResultsPanelProps {
    runState: RunState;
    log: string[];
    stdin: string;
    onStdinChange: (value: string) => void;
    onRunOnce: (which: Which) => void;
    runningWhich: Which | null;
    result: { which: Which; result: ExecutionResult } | null;
    tab: ResultsTab;
    onTabChange: (tab: ResultsTab) => void;
    report: RunReport | null;
    rows: TestRow[];
    selectedRow: number | null;
    onSelectRow: (row: TestRow) => void;
    onPreview: () => void;
    minimize: MinimizeState;
    onMinimize: () => void;
}

function Block({ title, text, tone}: {title: string; text: string; tone?: "error"}) {
    if (!text)  return null;
    return (
        <div>
            <h3 className="mb-1 text-xs text-zinc-500">{title}</h3>
            <pre
                className={`max-h-40 overflow-auto whitespace-pre-wrap rounded bg-zinc-900 p-2 ${
                tone === "error" ? "text-red-300" : "text-zinc-200"
                }`}
            >
                {text}
            </pre>
        </div>
    );

}

function SingleRunView({
    busy,
    result,
}: {
    busy: boolean;
    result: { which: Which; result: ExecutionResult } | null;
})  {
    if (busy) return <p className="text-amber-400">Compiling and running on Judge0…</p>;
    if (!result)
        return <p className="text-zinc-600">Type some input on the left and press the Run button.</p>;
    return(
        <>
            <div className="flex flex-wrap items-center gap-3 font-sans">
                <span className="text-xs text-zinc-400">
                    {result.which === "optimized" ? "Optimized" : "Reference"} solution
                </span>
                <StatusBadge status={result.result.status}/>
                {result.result.timeSeconds !== null && (
                    <span className="text-xs text-zinc-500">{result.result.timeSeconds}s</span>
                )}
                {result.result.memoryKb !== null && (
                    <span className="text-xs text-zinc-500">{result.result.memoryKb} KB</span>
                )}
            </div>
            {result.result.status !== "ok" && (
                <p className="font-sans text-xs text-zinc-400">{result.result.message}</p>
            )}
            <Block title="Compiler output" text={result.result.compileOutput} tone="error"/>
            <Block title="stdout" text={result.result.stdout}/>
            <Block title="stderr" text={result.result.stderr} tone="error"/>
        </>
    );
}

export default function ResultsPanel({
    runState,
    log,
    stdin,
    onStdinChange,
    onRunOnce,
    runningWhich,
    result,
    tab,
    onTabChange,
    report,
    rows,
    selectedRow,
    onSelectRow,
    onPreview,
    minimize,
    onMinimize,
}: ResultsPanelProps) {
    const busy = runningWhich !== null;
    const running = runState === "running";
    const label = runState=== "running" ? "Running..." : runState === "stopped" ? "Stopped" : "Idle";
    
    const tabClass = (t: ResultsTab) =>
        `rounded px-2 py-1 text-xs font-semibold uppercase tracking-wider ${
            tab === t ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-300" 
        }`;
    return (
        <section className="flex h-80 shrink-0 border-t border-zinc-800 bg-zinc-950">
           
            <div className="flex w-80 shrink-0 flex-col gap-2 border-r border-zinc-800 p-3">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Custom input (stdin)
                </h2>
                <textarea
                    value={stdin}
                    onChange={(e) => onStdinChange(e.target.value)}
                    spellCheck={false}
                    className="min-h-0 flex-1 resize-none rounded-md border border-zinc-800 bg-zinc-900 p-2 font-mono text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
                />
                <div className="flex gap-2">
                    <button
                        onClick={() => onRunOnce("optimized")}
                        disabled={busy || running}
                        className="flex-1 rounded-md border border-emerald-700 px-2 py-1.5 text-xs text-emerald-300 hover:bg-emerald-950 disabled:opacity-50"
                    >
                        {runningWhich === "optimized" ? "Running…" : "Run optimized"}
                    </button>
                    
                    <button
                        onClick={() => onRunOnce("reference")}
                        disabled={busy || running}
                        className="flex-1 rounded-md border border-sky-700 px-2 py-1.5 text-xs text-sky-300 hover:bg-sky-950 disabled:opacity-50"
                    >
                        {runningWhich === "reference" ? "Running…" : "Run reference"}
                    </button>
                </div>
            </div>
            <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 overflow-y-auto p-3 font-mono text-xs">
                <div className="flex gap-1 font-sans">
                <button className={tabClass("tests")} onClick={() => onTabChange("tests")}>
                    Test run
                </button>
                <button className={tabClass("explorer")} onClick={() => onTabChange("explorer")}>
                    Explorer ({rows.length.toLocaleString()})
                </button>
                <button className={tabClass("single")} onClick={() => onTabChange("single")}>
                    Single run
                </button>
                </div>
                {tab === "tests" && (
                    <TestRunView report={report} running={running} onUseAsInput={onStdinChange} minimize={minimize} onMinimize={onMinimize} />
                )}
                {tab === "explorer" && (
                    <TestExplorer
                        rows={rows}
                        selectedIndex={selectedRow}
                        onSelect={onSelectRow}
                        onPreview={onPreview}
                        previewDisabled={running}
                    />
                )}
                {tab === "single" && <SingleRunView busy={busy} result={result} />}
            </div>

            <div className="flex w-72 shrink-0 flex-col border-l border-zinc-800">
                <header className="flex items-center gap-3 border-b border-zinc-800 px-3 py-2">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Log</h2>
                    <span className="text-xs text-zinc-500">● {label}</span>
                </header>
                <div className="flex-1 overflow-y-auto px-3 py-2 font-mono text-xs text-zinc-400">
                {log.length === 0 ? (
                    <p className="text-zinc-600">Nothing yet.</p>
                ) : (
                    log.map((l, i) => <p key={i}>{l}</p>)
                )}
                </div>
            </div>
        </section>
    );
}