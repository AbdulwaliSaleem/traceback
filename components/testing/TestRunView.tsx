"use client";

import type { ExecutionResult, RunReport, Verdict } from "@/types";
import StatusBadge from "../results/StatusBadge";

interface TestRunViewProps {
    report: RunReport | null;
    running: boolean;
    onUseAsInput: (input: string) => void;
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
  
export default function TestRunView({ report, running, onUseAsInput}: TestRunViewProps) {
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
                        style={{width: `${percent} %`}}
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
                </div>
            )}
        </div>
    );
}