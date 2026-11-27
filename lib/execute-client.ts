import type { ExecuteRequest, ExecutionResult } from "@/types";

export async function executeCpp(request: ExecuteRequest): Promise<ExecutionResult> {
    try {
        const res = await fetch("/api/execute", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(request),
        });

        return (await res.json()) as ExecutionResult;
    }
    catch {
        return {
            status: "service-error",
            stdout: "",
            stderr: "",
            compileOutput: "",
            message: "Could not reach the TRACEBACK server.",
            timeSeconds: null,
            memoryKb: null,
        };
    }
    
}