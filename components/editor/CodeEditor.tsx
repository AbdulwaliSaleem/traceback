"use client";

import Editor from "@monaco-editor/react";

interface CodeEditorProps {
    title: string;
    subtitle: string;
    accent: "emerald" | "sky";
    value: string;
    onChange: (value: string) => void;
}

export default function CodeEditor({
    title,
    subtitle,
    accent,
    value,
    onChange,
}: CodeEditorProps) {
    const dot = accent === "emerald" ? "bg-emerald-400" : "bg-sky-400";

    return(
        <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
            <header className="flex items-center justify-between border-b border-zinc-800 px-3 py-2">
                <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${dot}`} />
                    <h2 className="text-sm font-semibold text-zinc-100">{title}</h2>
                    <span className="text-xs text-zinc-500">{subtitle}</span>
                </div>
                <span className="font-mono text-xs text-zinc-500">C++</span>
      </header>
      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          language="cpp"
          theme="vs-dark"
          value={value}
          onChange={(v) => onChange(v ?? "")}
          loading={<p className="p-4 text-sm text-zinc-500">Loading editor…</p>}
          options={{
            fontSize: 13,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
          }}
        />
      </div>
    </section>
  );
}