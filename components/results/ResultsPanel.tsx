"use client";

import type { ExecutionResult, RunState } from "@/types";
import StatusBadge from "./StatusBadge";

export type Which = "optimized" | "reference";

interface ResultsPanelProps {
    runState: RunState;
    log: string[];
    stdin: string;
    onStdinChange: (value: string) => void;
    onRunOnce: (which: Which) => void;
    runningWhich: Which | null;
    result: { which: Which; result: ExecutionResult } | null;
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

export default function ResultsPanel({
    runState,
    log,
    stdin,
    onStdinChange,
    onRunOnce,
    runningWhich,
    result,
}: ResultsPanelProps) {
    const busy = runningWhich !== null;
    const label =
        runState=== "running" ? "Running..." : runState === "stopped" ? "Stopped" : "Idle";
    return (
        <section className="flex h-72 shrink-0 border-t border-zinc-800 bg-zinc-950">
           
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
                        disabled={busy}
                        className="flex-1 rounded-md border border-emerald-700 px-2 py-1.5 text-xs text-emerald-300 hover:bg-emerald-950 disabled:opacity-50"
                    >
                        {runningWhich === "optimized" ? "Running…" : "Run optimized"}
                    </button>
                    
                    <button
                        onClick={() => onRunOnce("reference")}
                        disabled={busy}
                        className="flex-1 rounded-md border border-sky-700 px-2 py-1.5 text-xs text-sky-300 hover:bg-sky-950 disabled:opacity-50"
                    >
                        {runningWhich === "reference" ? "Running…" : "Run reference"}
                    </button>
                </div>
            </div>
            
            <div className="flex min-w-0 flex-1 flex-col gap-2 overflow-y-auto p-3 font-mono text-xs">
                <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Output
                </h2>
                {busy && <p className="text-amber-400">Compiling and running on Judge0...</p>}
                {!busy && !result && (
                    <p className="text-zinc-600">Type some input on the left and press a Run button.</p>
                )}
                {!busy && result && (
                    <>
                        <div className="flex flex-wrap items-center gap-3 font-sans">
                        <span className="text-xs text-zinc-400">
                            {result.which === "optimized" ? "Optimized" : "Reference"} solution
                        </span>
                        <StatusBadge status={result.result.status} />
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
                        <Block title="Compiler output" text={result.result.compileOutput} tone="error" />
                        <Block title="stdout" text={result.result.stdout} />
                        <Block title="stderr" text={result.result.stderr} tone="error" />
                    </>
                )}
            </div>
            <div className="flex w-72 shrink-0 flex-col border-zinc-800">
                <header className="flex items-center gap-3 border-b border-zinc-800 px-3 py-2">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Log</h2>
                    <span className="text-xs text-zinc-500">. {label}</span>
                </header>
                <div className="flex-1 overflow-y-auto px-3 py-2 font-mono text-xs text-zinc-400">
                    {log.length === 0 ? <p className="text-zinc-600">Nothing yet.</p> : log.map((l, i) => <p key={i}>{l}</p>)}
                </div>
            </div>
        </section>
    );
}