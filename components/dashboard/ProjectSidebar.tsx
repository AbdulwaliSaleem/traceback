"use client";

import type { Project } from "@/types";

interface ProjectSidebarProps {
    projects: Project[];
    activeId: string;
    onSelect: (id: string) => void;
    onCreate: () => void;
} 

export default function ProjectSidebar({
    projects,
    activeId,
    onSelect,
    onCreate,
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
                    <li key={p.id}>
                        <button
                        onClick={() => onSelect(p.id)}
                        className={`w-full truncate rounded-md px-2 py-1.5 text-left text-sm ${
                            p.id === activeId
                            ? "bg-zinc-800 text-zinc-100"
                            : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                        }`}
                        >
                        {p.name || "Untitled project"}
                        </button>
                    </li>
                ))}
            </ul>
            <div className="border-t border-zinc-800 px-3 py-3">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Recent sessions
                </h2>
                <p className="text-xs text-zinc-600">No sessions yet.</p>
            </div>
        </aside>
    );
}