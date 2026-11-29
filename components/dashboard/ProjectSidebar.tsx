"use client";

import type { Project, SavedSession } from "@/types";

interface ProjectSidebarProps {
    projects: Project[];
    activeId: string;
    onSelect: (id: string) => void;
    onCreate: () => void;
    onDeleteProject: (project: Project) => void;
    sessions: SavedSession[];
    onOpenSession: (session: SavedSession) => void;
    onDeleteSession: (session: SavedSession) => void;
}

function describe(session: SavedSession): string{
    const r = session.report;
    if (!r) return `${session.rows.length} previewed inputs`;
    if (r.failure)  return `#${r.failure.index} ${r.failure.verdict}`;
    return `${r.passed}/${r.totalTests} passed`;
}   


export default function ProjectSidebar({
    projects,
    activeId,
    onSelect,
    onCreate,
    onDeleteProject,
    sessions,
    onOpenSession,
    onDeleteSession,
}: ProjectSidebarProps) {
    return (
        <aside className="flex w-56 shrink-0 flex-col border-r border-zinc-800 bg-zinc-950">
            <div className="flex items-center justify-between px-3 py-3">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Projects
                </h2>    
                <button
                    onClick={onCreate}
                    className="rounded px-2 text-lg leading-none text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                    aria-label="New project"
                >
                    +
                </button>
            </div>   
            <ul className="flex-1 overflow-y-auto px-2"> 
                {projects.map((p) => (
                    <li key={p.id} className="flex items-center gap-1">
                        <button
                        onClick={() => onSelect(p.id)}
                        className={`min-w-0 flex-1 truncate rounded-md px-2 py-1.5 text-left text-sm ${
                            p.id === activeId
                            ? "bg-zinc-800 text-zinc-100"
                            : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                        }`}
                        >
                        {p.name || "Untitled project"}
                        </button>
                        <button
                            onClick={() => onDeleteProject(p)}
                            aria-label="Delete project"
                            title="Delete project"
                            className="rounded px-1 text-zinc-600 hover:bg-zinc-800 hover:text-red-400"
                        >
                            x
                        </button>
                    </li>
                ))}
            </ul>
            <div className="flex max-h-64 flex-col border-t border-zinc-800 px-3 py-3">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Recent sessions
                </h2>
                {sessions.length === 0? (
                    <p className="text-xs text-zinc-600">No saved sessions for this project.</p>
                ) : (
                    <ul className="flex flex-col gap-1 overflow-y-auto">
                        {sessions.map((s) => (
                            <li key={s.id} className="group flex items-center gap-1">
                                <button
                                    onClick={() => onOpenSession(s)}
                                    className="min-w-0 flex-1 rounded px-1 py-1 text-left hover:bg-zinc-900"
                                >
                                    <span className="block truncate text-xs text-zinc-300">{describe(s)}</span>
                                    <span className="block text-[11px] text-zinc-600">
                                        {new Date(s.createdAt).toLocaleString()}
                                    </span>
                                </button>
                                <button
                                    onClick={() => onDeleteSession(s)}
                                    aria-label="Delete session"
                                    className="rounded px-1 text-zinc-600 hover:bg-zinc-800 hover:text-red-400"
                                >
                                    x
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </aside>
    );
}