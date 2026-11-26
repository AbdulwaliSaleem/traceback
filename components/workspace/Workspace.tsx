"use client";

import { useState } from "react";
import TopBar from "@/components/layout/TopBar";
import ProjectSidebar from "@/components/dashboard/ProjectSidebar";
import CodeEditor from "@/components/editor/CodeEditor";
import TestSettingsPanel from "@/components/testing/TestSettingsPanel";
import ResultsPanel from "@/components/results/ResultsPanel";
import { createProject } from "@/lib/defaults";
import type { Project, RunState } from "@/types";
import { finishAccumulatingVaryParams } from "next/dist/server/app-render/vary-params";

export default function Workspace() {
    const [projects, setProjects] = useState<Project[]>(() => [createProject("Array sum")]);
    const [activeId, setActiveId] = useState<string>(() => projects[0].id);
    const [runState, setRunState] = useState<RunState>("idle");
    const [log, setLog] = useState<string[]>([]);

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
    function handleCreate(){
        const project = createProject(`Project ${projects.length + 1}`);
        setProjects((all) => [...all, project]);
        setActiveId(project.id);
    }
    function handleRun(){
        setRunState("running");
        addLog(`Started run: ${active.settings.testCount} tests, seed "${active.settings.seed}"`);
        addLog("(The real testing engine arrives on Day 3.)");
    }
    function handleStop(){
        setRunState("stopped");
        addLog("Run stopped by user.");
    }
    function handleSave(){
        addLog(`"${active.name}" kept in memory. (IndexedDB saving arrives on Day4.)`);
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
                        subtitle="brute force, trusted"
                        accent="sky"
                        value={active.referenceCode}
                        onChange={(referenceCode) => updateActive({ referenceCode })}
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

            <ResultsPanel runState={runState} log={log}/>
        </div>
    );
}