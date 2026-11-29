"use client";

import Link from "next/link";
import type { RunState } from "@/types";
import VoiceButton from "../voice/voiceButton";
import type { VoiceCommand } from "@/lib/speech";

interface TopBarProps {
    projectName: string;
    onRename: (name: string) => void;
    runState: RunState;
    onRun: () => void;
    onStop: () => void;
    onSave: () => void;
    onVoiceCommand: (command: VoiceCommand) => void;
    canResume: boolean;
}

export default function TopBar({
    projectName,
    onRename,
    runState,
    onRun,
    onStop,
    onSave,
    onVoiceCommand,
    canResume,
}: TopBarProps) {
    const running = runState === "running";

    return (
        <header className="flex h-14 shrink-0 items-center gap-4 border-b border-zinc-800 bg-zinc-950 px-4">
            <Link href="/" className="flex shrink-0 items-center" aria-label="traceback home">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/traceback-logo.svg" alt="traceback" className="h-6 w-auto" />
            </Link>

            <input
               value={projectName}
               onChange={(e) => onRename(e.target.value)}
               aria-label="Project name"
               className="w-64 rounded-md border border-transparent bg-transparent px-2 py-1 text-sm text-zinc-200 hover:border-zinc-700 focus:border-emerald-500 focus:outline-none"
            />
            
            <div className="ml-auto flex items-center gap-2">
                <VoiceButton onCommand={onVoiceCommand}/>
                <button
                    onClick={onSave}
                    className="rounded-md border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-800"
                >
                    Save session
                </button>
                {running ? (
                    <button
                        onClick={onStop}
                        className="rounded-md bg-red-500 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-400"
                    >
                        Stop
                    </button>
                ): (
                    <button
                        onClick={onRun}
                        className="rounded-md bg-emerald-500 px-4 py-1.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"                    
                    >
                        {canResume ? "Resume tests" : "Run tests"}
                    </button>
                )}
            </div>
        </header>
    );
}