import type { ExecutionStatus } from "@/types";

const LABELS: Record<ExecutionStatus, { text: string; className: string}> = {
    ok: { text: "OK", className: "bg-emerald-500/15 text-emerald-400" },
    "compile-error": { text: "Compilation error", className: "bg-orange-500/15 text-orange-400"},
    "runtime-error": { text: "Runtime error", className: "bg-red-500/15 text-red-400" },
    "time-limit": { text: "Time limit exceeded", className: "bg-amber-500/15 text-amber-400" },
    "service-error": { text: "Service error", className: "bg-zinc-500/20 text-zinc-300" },
};

export default function StatusBadge({ status }: {status: ExecutionStatus }) {
    const { text, className } = LABELS[status];
    return <span className={`rounded px-2 py-0.5 text-xs font-medium ${className}`}>{text}</span>;
}