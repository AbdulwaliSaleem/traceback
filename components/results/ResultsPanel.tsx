"use client";

import type { RunState } from "@/types";

interface ResultPanelProps {
    runState: RunState;
    log: string[];
}

export default function ResultPanel({ runState, log }: ResultPanelProps) {
    const label=
        runState === "running" ? "Running…" : runState === "stopped" ? "Stopped" : "Idle";
    const color=
        runState === "running"
            ? "text-amber-400"
            : runState === "stopped"
                ? "text-red-400"
                : "text-zinc-500";
    return (
        <section className="flex h-48 shrink-0 flex-col border-t border-zinc-800 bg-zinc-950">
            <header className="flex items-center gap-4 border-b border-zinc-800 px-4 py-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Results
                </h2>
                <span className={`text-xs ${color}`}>● {label}</span>
            </header>
            <div className="flex-1 overflow-y-auto px-4 py-2 font-mono text-xs text-zinc-400">
                {log.length === 0 ? (
                    <p className="text-zinc-600">
                        No tests run yet. Press <span className="text-emerald-400">Run tests</span> to start.
                    </p>
                ) : (
                    log.map((line, i) => <p key={i}>{line}</p>)
                )}
            </div>
        </section>
    )    
}