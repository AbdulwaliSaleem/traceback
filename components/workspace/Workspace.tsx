"use client";

import { useEffect, useRef, useState } from "react";
import TopBar from "@/components/layout/TopBar";
import ProjectSidebar from "@/components/dashboard/ProjectSidebar";
import CodeEditor from "@/components/editor/CodeEditor";
import TestSettingsPanel from "@/components/testing/TestSettingsPanel";
import ResultsPanel, { type ResultsTab, type Which } from "@/components/results/ResultsPanel";
import { createProject } from "@/lib/defaults";
import { executeCpp } from "@/lib/execute-client";
import { generateInput, validateSettings } from "@/lib/generator";
import { createRng } from "@/lib/random";
import { runDifferentialTests, testSeedFor } from "@/lib/testing-engine";
import { minimizeInput } from "@/lib/minimizer";
import {
    deleteProject,
    deleteSession,
    getAllProjects,
    getSessionsForProject,
    saveProject,
    saveSession,
} from "@/lib/database";
import type { VoiceCommand } from "@/lib/speech";
import type {
    ExecutionResult,
    MinimizeState,
    Project,
    RunReport,
    RunState,
    SavedSession,
    TestRow,
} from "@/types";

const PREVIEW_COUNT = 10_000;

export default function Workspace() {
    const [projects, setProjects] = useState<Project[] | null>(null);
    const [activeId, setActiveId] = useState<string>("");
    const [storageError, setStorageError] = useState<string>("");
    const [sessions, setSessions] = useState<SavedSession[]>([]);

    const [runState, setRunState] = useState<RunState>("idle");
    const [log, setLog] = useState<string[]>([]);

    const [stdin, setStdin] = useState("5\n1000000000 1000000000 1000000000 1 2\n");
    const [runningWhich, setRunningWhich] = useState<Which | null>(null);
    const [lastResult, setLastResult] = useState<{ which: Which; result: ExecutionResult } | null>(
        null,
    );

    const [report, setReport] = useState<RunReport | null>(null);
    const [tab, setTab] = useState<ResultsTab>("tests");
    const stopRequested = useRef(false);
    const [lastRunKey, setLastRunKey] = useState("");

    const [rows, setRows] = useState<TestRow[]>([]);
    const [selectedRow, setSelectedRow] = useState<number | null>(null);

    const [minimize, setMinimize] = useState<MinimizeState>({ status: "idle", result: null });
    const cancelMinimize = useRef(false);

    useEffect(() => {
        let cancelled = false;
        getAllProjects()
            .then(async (saved) => {
                if (cancelled) return;
                if (saved.length === 0) {
                    const first = createProject("Array sum");
                    await saveProject(first);
                    saved = [first];
                }
                setProjects(saved);
                setActiveId(saved[0].id);
            })
            .catch((err: Error) => {
                if (cancelled) return;
                const first = createProject("Array sum");
                setProjects([first]);
                setActiveId(first.id);
                setStorageError(err.message);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const dirtyIds = useRef(new Set<string>());
    useEffect(() => {
        if (!projects || dirtyIds.current.size === 0) return;
        const timer = setTimeout(() => {
            const toSave = projects.filter((p) => dirtyIds.current.has(p.id));
            dirtyIds.current.clear();
            Promise.all(toSave.map(saveProject)).catch((err: Error) =>
                setStorageError(`Could not save project: ${err.message}`),
            );
        }, 600);
        return () => clearTimeout(timer);
    }, [projects]);

    useEffect(() => {
        if (!activeId) return;
        getSessionsForProject(activeId)
            .then(setSessions)
            .catch(() => setSessions([]));
    }, [activeId]);

    if (!projects) {
        return (
            <div className="flex h-screen items-center justify-center bg-zinc-950 text-sm text-zinc-500">
                Loading saved projects…
            </div>
        );
    }

    const active= projects.find((p) => p.id === activeId) ?? projects[0];

    function updateActive(changes: Partial<Project>) {
        dirtyIds.current.add(active.id);
        setProjects((all) =>
            (all ?? []).map((p) => (p.id === active.id ? { ...p, ...changes, updatedAt: Date.now() } : p)),
        );
    }

    function addLog(line: string) {
        const time = new Date().toLocaleTimeString();
        setLog((old) => [...old, `[${time}] ${line}`]);
    }

    function handleCreate() {
        const project = createProject(`Project ${projects!.length + 1}`);
        dirtyIds.current.add(project.id);
        setProjects((all) => [...(all ?? []), project]);
        setActiveId(project.id);
    }

    function handleSelectProject(id: string) {
        setActiveId(id);
        setReport(null);
        setRows([]);
      setSelectedRow(null);
    }

    const currentRunKey = JSON.stringify([active.optimizedCode, active.referenceCode, active.settings]);
    const canResume =
        runState === "stopped" &&
        report !== null &&
        report.stoppedByUser &&
        report.failure === null &&
        report.completed < report.totalTests &&
        lastRunKey === currentRunKey;

    async function handleRun() {
        if (runState === "running") return;
        if (minimize.status === "running") {
            addLog("Wait for minimizing to finish, or cancel it.");
            return;
        }
        const problem = validateSettings(active.settings);
        if (problem) {
            addLog(`Can't start: ${problem}`);
            setTab("tests");
            return;
        }

        const resuming = canResume;
        stopRequested.current = false;
        setRunState("running");
        setTab("tests");
        setLastRunKey(currentRunKey);
        if (resuming) {
            addLog(`Resuming from test #${report!.completed + 1} of ${report!.totalTests}`);
        } else {
            setRows([]);
            setSelectedRow(null);
            setMinimize({ status: "idle", result: null });
            addLog(`Started: ${active.settings.testCount} tests, seed "${active.settings.seed}"`);
        }

        const final = await runDifferentialTests({
            optimizedCode: active.optimizedCode,
            referenceCode: active.referenceCode,
            settings: active.settings,
            onUpdate: setReport,
            onTest: (r) =>
                setRows((old) => [
                    ...old,
                    { index: r.index, testSeed: r.testSeed, input: r.input, verdict: r.verdict },
                ]),
            shouldStop: () => stopRequested.current,
            resumeFrom: resuming ? report : null,
        });

        setRunState(final.stoppedByUser ? "stopped" : "idle");
        if (final.failure) {
            addLog(`Test #${final.failure.index}: ${final.failure.verdict}`);
        } else if (final.stoppedByUser) {
            addLog(`Stopped after ${final.completed} tests.`);
        } else {
            addLog(`All ${final.totalTests} tests passed.`);
        }
    }

    function handleStop() {
        if (runState !== "running") return;
        stopRequested.current = true;
        addLog("Stopping after the current test…");
    }

    async function handleRunOnce(which: Which) {
        const code = which === "optimized" ? active.optimizedCode : active.referenceCode;
        setRunningWhich(which);
        addLog(`Running ${which} solution on Judge0…`);
        const result = await executeCpp({ code, stdin });
        setLastResult({ which, result });
        setTab("single");
          setRunningWhich(null);
        addLog(`${which}: ${result.status}${result.timeSeconds !== null ? ` (${result.timeSeconds}s)` : ""}`);
    }

    function handlePreview() {
        const problem = validateSettings(active.settings);
        if (problem) {
            addLog(`Can't preview: ${problem}`);
            return;
        }
        const preview: TestRow[] = [];
        for (let i = 1; i <= PREVIEW_COUNT; i++) {
            const testSeed = testSeedFor(active.settings.seed, i);
            preview.push({
                index: i,
                testSeed,
                input: generateInput(active.settings, createRng(testSeed)),
                verdict: "not-run",
            });
        }
        setRows(preview);
        setSelectedRow(null);
           setTab("explorer");
        addLog(`Previewed ${PREVIEW_COUNT.toLocaleString()} inputs.`);
    }

    function handleSelectRow(row: TestRow){
        setSelectedRow(row.index);
        setStdin(row.input);
    }

    async function handleSave() {
        if (!report && rows.length === 0) {
            addLog("Nothing to save yet. Run tests first.");
            return;
        }
        const session: SavedSession = {
            id: crypto.randomUUID(),
            projectId: active.id,
            createdAt: Date.now(),
            optimizedCode: active.optimizedCode,
            referenceCode: active.referenceCode,
            settings: active.settings,
            report,
            rows,
            minimized: minimize.result,
        };
        try {
            await saveSession(session);
            setSessions((old) => [session, ...old]);
            addLog("Session saved in this browser.");
        } catch (err) {
            addLog(`Could not save session: ${(err as Error).message}`);
        }
    }

    function handleOpenSession(session: SavedSession) {
        setReport(session.report);
        setMinimize(
            session.minimized
                ?{ status: "done", result: session.minimized }
                : { status: "idle", result: null },
        );
        setRows(session.rows);
        setSelectedRow(null);
        setTab(session.report ? "tests" : "explorer");
        addLog(`Opened session from ${new Date(session.createdAt).toLocaleString()}.`);
    }

    async function handleMinimize() {
        if (minimize.status === "running"){
            cancelMinimize.current = true;
            addLog("Cancelling minimizing after the current attempt...");
            return;
        }
        const failure = report?.failure;
        if (!failure || runState === "running") return;

        cancelMinimize.current = false;
        setMinimize({ status: "running", result: null });
        addLog(`Minimizing the input of test #${failure.index}...`);

        const result = await minimizeInput ({
            input: failure.input,
            target: failure.verdict,
            optimized: failure.optimized,
            reference: failure.reference,
            optimizedCode: active.optimizedCode,
            referenceCode: active.referenceCode,
            settings: active.settings,
            onProgress: (r) => setMinimize({ status: "running", result: r }),
            shouldStop: () => cancelMinimize.current,
        });
        if (!result) {
            setMinimize({ status: "unsupported", result: null });
            addLog ("Couldn't read the failing input in the expected format, so it can't be minimized.");
            return;
        }
        setMinimize ({ status: "done", result });
        const change = result.unit === "value"
            ? `value ${result.originalLength} → ${result.minimizedLength}`
            : `${result.originalLength} → ${result.minimizedLength} ${result.unit}`;
        addLog (`Minimized: ${change} in ${result.attempts} attempts.${result.stopReason ? " " + result.stopReason : ""}`);
    }

    async function handleDeleteProject(project: Project) {
        if (runState === "running") {
            addLog("Stop the test run before deleting a project.");
            return;
        }
        const name = project.name || "Untitled project";
        if (!window.confirm(`Delete "${name}" and its saved sessions? This cannot be undone.`)) return;
        try {
            await deleteProject(project.id);
        } catch (err) {
            addLog(`Could not delete project: ${(err as Error).message}`);
            return;
        }
        dirtyIds.current.delete(project.id);
        let remaining = projects!.filter((p) => p.id !== project.id);
        if (remaining.length === 0) {
            const fresh = createProject("Array sum");
            dirtyIds.current.add(fresh.id);
            remaining = [fresh];
        }
        setProjects(remaining);
        if (project.id === active.id) handleSelectProject(remaining[0].id);
        addLog(`Deleted project "${name}".`);
    }

    async function handleDeleteSession(session: SavedSession) {
        try {
            await deleteSession(session.id);
            setSessions((old) => old.filter((s) => s.id !== session.id));
             addLog("Session deleted.");
        } catch (err) {
            addLog(`Could not delete session: ${(err as Error).message}`);
        }
    }

    function handleVoiceCommand(command: VoiceCommand) {
        addLog(`Voice: ${command}`);
        if (command === "run-tests") handleRun();
        if (command === "stop-testing") handleStop();
          if (command === "save-session") handleSave();
        if (command === "resume-testing") {
            if (canResume) handleRun();
            else addLog("Nothing to resume. Stop a test run first, without changing the code or settings.");
        }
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
                onVoiceCommand={handleVoiceCommand}
                canResume={canResume}
            />

            {storageError && (
                <p className="bg-amber-500/10 px-4 py-1 text-xs text-amber-300">
                    ⚠ {storageError} Your work is only kept until you close this tab.
                </p>
            )}

            <div className="flex min-h-0 flex-1">
                <ProjectSidebar
                    projects={projects}
                    activeId={active.id}
                    onSelect={handleSelectProject}
                    onCreate={handleCreate}
                    onDeleteProject={handleDeleteProject}
                    sessions={sessions}
                    onOpenSession={handleOpenSession}
                    onDeleteSession={handleDeleteSession}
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
                tab={tab}
                onTabChange={setTab}
                report={report}
                rows={rows}
                selectedRow={selectedRow}
                onSelectRow={handleSelectRow}
                onPreview={handlePreview}
                minimize={minimize}
                onMinimize={handleMinimize}
            />
        </div>
    );
}
