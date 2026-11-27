"use client";

import { useState } from "react";
import TopBar from "@/components/layout/TopBar";
import ProjectSidebar from "@/components/dashboard/ProjectSidebar";
import CodeEditor from "@/components/editor/CodeEditor";
import TestSettingsPanel from "@/components/testing/TestSettingsPanel";
import ResultsPanel, { type Which } from "@/components/results/ResultsPanel";
import { createProject } from "@/lib/defaults";
import { executeCpp } from "@/lib/execute-client";
import type { ExecutionResult, Project, RunState } from "@/types";

export default function Workspace() {
    const [projects, setProjects] = useState<Project[]>(() => [createProject("Array sum")]);
    const [activeId, setActiveId] = useState<string>(() => projects[0].id);
    const [runState, setRunState] = useState<RunState>("idle");
    const [log, setLog] = useState<string[]>([]);

    const [stdin, setStdin] = useState("5\n1000000000 1000000000 1000000000 1 2\n");
    const [runningWhich, setRunningWhich] = useState<Which | null>(null);
    const [lastResult, setLastResult] = useState<{ which: Which; result: ExecutionResult } | null>(
        null,
    );

    const active = projects.find((p) => p.id === activeId) ?? projects[0];

    function updateActive(changes: Partial<Project>) {
        setProjects((all) =>
            all.map((p) => (p.id === active.id ? { ...p, ...changes, updatedAt: Date.now() } : p)),
        );
    }

    function addLog(line: string) {
        const time = new Date().toLocaleTimeString();
        setLog((old) => [...old, `[${time}] ${line}`]);
    }

    function handleCreate() {
        const project = createProject(`Project ${projects.length + 1}`);
        setProjects((all) => [...all, project]);
        setActiveId(project.id);
    }

    function handleRun() {
        setRunState("running");
        addLog(`Started run: ${active.settings.testCount} tests, seed "${active.settings.seed}"`);
        addLog("(The real testing engine arrives on Day 3.)");
    }

    function handleStop() {
        setRunState("stopped");
        addLog("Run stopped by user.");
    }

    async function handleRunOnce(which: Which) {
        const code = which === "optimized" ? active.optimizedCode : active.referenceCode;
        setRunningWhich(which);
        addLog(`Running ${which} solution on Judge0…`);
        const result = await executeCpp({ code, stdin });
        setLastResult({ which, result });
        setRunningWhich(null);
        addLog(`${which}: ${result.status}${result.timeSeconds !== null ? ` (${result.timeSeconds}s)` : ""}`);
    }

    function handleSave() {
        addLog(`"${active.name}" kept in memory. (IndexedDB saving arrives on Day 4.)`);
    }

    return (
        <div className="flex h-screen flex-col bg-zinc-950 text-zinc-100">
            <TopBar
                projectName={active.name}
                onRename={(name) => updateActive({ name })}
                runState={runState}
                onRun={handleRun}
                onStop={handleStop}
                onSave={handleSave}
            />

            <div className="flex min-h-0 flex-1">
                <ProjectSidebar
                    projects={projects}
                    activeId={active.id}
                    onSelect={setActiveId}
                    onCreate={handleCreate}
                />

                <main className="flex min-w-0 flex-1 flex-col gap-3 p-3">
                    <CodeEditor
                        key={`opt-${active.id}`}
                        title="Optimized solution"
                        subtitle="the one you want to test"
                        accent="emerald"
                        value={active.optimizedCode}
                        onChange={(optimizedCode) => updateActive({ optimizedCode })}
                    />
                        <CodeEditor
                        key={`ref-${active.id}`}
                        title="Reference solution"
                        subtitle="brute force, trusted"
                        accent="sky"
                        value={active.referenceCode}
                        onChange={(referenceCode) => updateActive({ referenceCode })}
                    />
                </main>

                <TestSettingsPanel
                    settings={active.settings}
                    onChange={(settings) => updateActive({ settings })}
                    disabled={runState === "running"}
                />
            </div>
            <ResultsPanel
                runState={runState}
                log={log}
                stdin={stdin}
                onStdinChange={setStdin}
                onRunOnce={handleRunOnce}
                runningWhich={runningWhich}
                result={lastResult}
            />
        </div>
    );
}