"use client";

import dynamic from "next/dynamic";

const Workspace = dynamic(() => import("./Workspace"), {
    ssr: false,
    loading: () => (
        <div className="flex h-screen items-center justify-center bg-zinc-950 text-sm text-zinc-500">
            Loading Workspace...
        </div>
    ),
});

export default function ClientWorkspace(){
    return <Workspace />;
}