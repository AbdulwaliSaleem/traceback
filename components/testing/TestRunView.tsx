"use client";

import type { ExecutionResult, MinimizeState, RunReport, Verdict } from "@/types";
import StatusBadge from "../results/StatusBadge";
// import { runInNewContext } from "vm";

interface TestRunViewProps {
    report: RunReport | null;
    running: boolean;
    onUseAsInput: (input: string) => void;
    minimize: MinimizeState;
    onMinimize: () => void;
}

const HEADLINES: Record<Exclude<Verdict, "pass">, { text: string; hint: string; color: string }>= {
    mismatch: {
        text: "Outputs differ",
        hint: "Both programs ran fine but printed different answers. This input breaks your optimized solution.",
        color: "text-red-400",
    },
    "optimized-error": {
        text: "Optimized solution failed",
        hint: "It did not finish normally (compile error, crash or time limit). See the details below.",
        color: "text-orange-400",
    },
    "reference-error": {
        text: "Reference solution failed",
        hint: "Your trusted solution failed, so the result can't be judged. Check the reference code or the test settings (maybe the input is too big for brute force).",
        color: "text-amber-400",
    },
    "service-error": {
        text: "Execution service problem",
        hint: "Judge0 or the network failed. This says nothing about your code. Wait a moment and run again.",
        color: "text-zinc-300",
    },
};

function SideResult({ title, dot, result }: { title: string; dot: string; result: ExecutionResult }){
    const body=
        result.status === "ok" 
            ? result.stdout || "(no output)"
            : [result.message, result.compileOutput, result.stderr].filter(Boolean).join("\n\n");
    return (
        <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center gap-2 font-sans">
                <span className={`h-2 w-2 rounded-full ${dot}`} />
                <span className="text-xs text-zinc-300">{title}</span>
                <StatusBadge status={result.status} />
                {result.timeSeconds !== null && (
                    <span className="text-xs text-zinc-500">{result.timeSeconds}s</span>
                )}
            </div>
            <pre className="max-h-32 overflow-auto whitespace-pre-wrap rounded bg-zinc-900 p-2 text-zinc-200">
                {body}
            </pre>
        </div>
    );
}
function MinimizePanel({
    minimize,
    onMinimize,
    onUseAsInput,
    canMinimize,
}:{
    minimize: MinimizeState;
    onMinimize: () => void;
    onUseAsInput: (input: string) => void;
    canMinimize: boolean; 
}) {
    if (!canMinimize) return null;
    const r = minimize.result;
    const running = minimize.status === "running";

    return (
        <div className="flex flex-col gap-2 rounded border border-zinc-800 p-2">
            <div className="flex items-center gap-3 font-sans">
                <span className="text-xs font-semibold text-zinc-300">Minimized counterexample</span>
                { r && (
                    <span className="text-xs text-zinc-500">
                        {r.unit === "value"
                            ? `value ${r.originalLength} → ${r.minimizedLength}`
                            : `${r.originalLength} → ${r.minimizedLength} ${r.unit ?? "numbers"}`} • {r.attempts} attempts
                    </span>
                )}
                <button
                    onClick={onMinimize}
                    className={`ml-auto rounded border px-2 py-0.5 text-xs ${
                        running
                            ? "border-red-700 text-red-300 hover:bg-red-950"
                            : "border-violet-700 text-violet-300 hover:bg-violet-950"
                    }`}
                >
                    {running ? "Cancel" : r ? "Minimize again" : "Minimize"}
                </button>
            </div>
            {minimize.status === "idle" && (
                <p className="font-sans text-xs text-zinc-500">
                    Shrinks the failing input (removes chunks of an array or string, or moves a single integer toward 0), keeping each change only if it still fails.
                </p>
            )}
            {minimize.status === "unsupported" && (
                <p className="font-sans text-xs text-amber-400">
                    Could not read the failing input in the format the input type expects, so it cannot be minimized.
                </p>
            )}
                {running && <p className="font-sans text-xs text-amber-400">Minimizing… each attempt runs both programs.</p>}
                {r && r.stopReason && <p className="font-sans text-xs text-zinc-400">{r.stopReason}</p>}
                {r && (
                    <>
                        <div className="flex items-center gap-3 font-sans">
                            <span className="text-xs text-zinc-500">Smallest failing input so far</span>
                            <button
                                onClick={() => onUseAsInput(r.minimizedInput)}
                                className="ml-auto rounded border border-zinc-700 px-2 py-0.5 text-xs text-zinc-300 hover:bg-zinc-800"
                            >
                                Use as custom input
                            </button>
                        </div>
                        <pre className="max-h-24 overflow-auto whitespace-pre-wrap rounded bg-zinc-900 p-2 text-zinc-100">
                            {r.minimizedInput}
                        </pre>
                        <div className="flex gap-3">
                            <SideResult title="Optimized" dot="bg-emerald-400" result={r.optimized}/>
                            <SideResult title="Reference" dot="bg-sky-400" result={r.reference}/>
                        </div>
                    </>
                )}
        </div>
    );
}
export default function TestRunView({ report, running, onUseAsInput, minimize, onMinimize}: TestRunViewProps) {
    if (!report){
        return (
            <p className="text-zinc-600">
                Press <span className="text-emerald-400">Run tests</span> to generate inputs and compare both solutions.
            </p>
        );
    }
    const percent = Math.round((report.completed / report.totalTests) * 100);
    const failure = report.failure;
    
    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1 font-sans">
                <div className="flex justify-between text-xs text-zinc-400">
                    <span>
                        {running ? "Testing..." : "Finished"} {report.completed} / {report.totalTests} tests ·{" "} {report.passed} passed
                    </span>
                    <span className="text-zinc-500">comparison: {report.comparison}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded bg-zinc-800">
                    <div
                        className={`h-full ${failure ? "bg-red-500" : "bg-emerald-500"}`}
                        style={{width: `${percent}%`}}
                    />
                </div>
            </div>

            {report.finished && report.stoppedByUser && !failure && (
                <p className="font-sans text-sm text-zinc-400">
                    Stopped by you after {report.completed} tests. No difference found so far.
                </p>
            )}
            {report.finished && !report.stoppedByUser && !failure && (
                <p className="font-sans text-sm text-emerald-400">
                    All {report.totalTests} tests passed. No difference found. Try a different seed, bigger values or longer arrays.
                </p>
            )}
            {failure && failure.verdict !== "pass" &&(
                <div className="flex flex-col gap-3">
                    <div className="font-sans">
                        <p className={`text-sm font-semibold ${HEADLINES[failure.verdict].color}`}>
                            {HEADLINES[failure.verdict].text} on test #{failure.index}
                        </p>
                        <p className="text-xs text-zinc-400">{HEADLINES[failure.verdict].hint}</p>
                    </div>
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-3 font-sans">
                            <span className="text-xs text-zinc-500"> Failing input</span>
                            <span className="text-xs text-zinc-600">seed {failure.testSeed}</span>
                            <button
                                onClick={() => onUseAsInput(failure.input)}
                                className="ml-auto rounded border border-zinc-700 px-2 py-0.5 text-xs text-zinc-300 hover:bg-zinc-800"
                            >
                                Use as custom input    
                            </button>
                        </div>
                        <pre className="max-h-32 overflow-auto whitespace-pre-wrap rounded bg-zinc-900 p-2 text-zinc-100">
                            {failure.input}
                        </pre>
                    </div>
                    <div className="flex gap-3">
                        <SideResult title="Optimized" dot="bg-emerald-400" result={failure.optimized}/>
                        <SideResult title="Reference" dot="bg-sky-400" result={failure.reference}/>
                    </div>
                    <MinimizePanel
                        minimize={minimize}
                        onMinimize={onMinimize}
                        onUseAsInput={onUseAsInput}
                        canMinimize={failure.verdict === "mismatch" || failure.verdict === "optimized-error"}
                    />
                </div>
            )}
        </div>
    );
}