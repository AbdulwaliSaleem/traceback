"use client";

import Link from "next/link";
import type { RunState } from "@/types";

interface TopBarProps {
    projectName: string;
    onRename: (name: string) => void;
    runState: RunState;
    onRun: () => void;
    onStop: () => void;
    onSave: () => void;
}

export default function TopBar({
    projectName,
    onRename,
    runState,
    onRun,
    onStop,
    onSave,
}: TopBarProps) {
    const running = runState === "running";

    return (
        <header className="flex h-14 shrink-0 items-center gap-4 border-b border-zinc-800 bg-zinc-950 px-4">
            <Link href="/" className="font-mono text-sm font-bold tracking-widest text-emerald-400">
                TRACEBACK
            </Link>

            <input
               value={projectName}
               onChange={(e) => onRename(e.target.value)}
               aria-label="Project name"
               className="w-64 rounded-md border border-transparent bg-transparent px-2 py-1 text-sm text-zinc-200 hover:border-zinc-700 focus:border-emerald-500 focus:outline-none"
            />

            <div className="ml-auto flex items-center gap-2">
                <button
                    disabled
                    title="Voice commands arrive on Day 4"
                    className="rounded-md border border-zinc-800 px-3 py-1.5 text-sm text-zinc-500"
                    >
                    🎙 Voice
                </button>
                <button
                    onClick={onSave}
                    className="rounded-md border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-800"
                    >
                    💾 Save
                </button>
                    {running ? (
                        <button
                            onClick={onStop}
                            className="rounded-md bg-red-500 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-400"
                            >
                            ⏹ Stop
                        </button>
                    ) : (
                        <button
                            onClick={onRun}
                            className="rounded-md bg-emerald-500 px-4 py-1.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
                            >
                            ▶ Run tests
                        </button>
                    )}
                    </div>
                </header>
    );
}