import type { ExecutionResult, ExecutionStatus } from "@/types";

const JUDGE0_URL = process.env.JUDGE0_URL ?? "https://ce.judge0.com";
const CPP_LANGUAGUE_ID = 105;
const CPU_TIME_LIMIT_SECONDS = 2;
const POLL_INTERVAL_MS = 700;
const MAX_WAIT_MS = 25_000;

function toBase64(text: string): string {
    return Buffer.from(text, "utf-8").toString("base64");
}

function fromBase64(text: string | null | undefined): string {
    return text ? Buffer.from(text, "base64").toString("utf-8") : ""; 
}

function mapStatus(id: number): ExecutionStatus {
    if(id===3) return "ok";
    if(id===5) return "time-limit";
    if(id===6) return "compile-error";
    if(id>=7 && id<=12) return "runtime-error";
    return "service-error";
}

export function serviceError(message: string): ExecutionResult {
    return{
        status: "service-error",
        stdout: "",
        stderr: "",
        compileOutput: "",
        message,
        timeSeconds: null,
        memoryKb: null,
    };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface Judge0Submission {
    stdout: string | null;
    stderr: string | null;
    compile_output: string | null;
    message: string | null;
    time: string | null;
    memory: number | null;
    status: { id: number; description: string };
}

export async function runCpp(code: string, stdin: string): Promise<ExecutionResult> {
    let token: string;
    try {
        const res = await fetch(`${JUDGE0_URL}/submissions?base64_encoded=true&wait=false`, {
            method: "POST",
            headers: { "Content-Type": "application/json"},
            body: JSON.stringify({
                language_id: CPP_LANGUAGUE_ID,
                source_code: toBase64(code),
                stdin: toBase64(stdin),
                cpu_time_limit: CPU_TIME_LIMIT_SECONDS,
            }),
        });
        if (res.status === 429) return serviceError("Judge0 is rate-limiting us. Wait a minute and try again.");
        if (!res.ok) return serviceError(`Judge0 rejected the submission (HTTP ${res.status}).`);
        token = (await res.json()).token;
    }
    catch{
        return serviceError("Could not reach Judge0. Check your internet connection.");
    }
    const started = Date.now();
    while (Date.now() - started < MAX_WAIT_MS) {
        await sleep(POLL_INTERVAL_MS);
        let sub: Judge0Submission;
        try {
            const res = await fetch(`${JUDGE0_URL}/submissions/${token}?base64_encoded=true&fields=stdout,stderr,compile_output,message,time,memory,status`,);
            if (!res.ok) return serviceError(`Judge0 returned HTTP ${res.status} while checking the result.`);
            sub = await res.json();
        }
        catch{
            return serviceError("Lost connection to Judge0 while waiting for the result.");
        }
        if (sub.status.id <= 2) continue;

        const status = mapStatus (sub.status.id);
        return {
            status,
            stdout: fromBase64(sub.stdout),
            stderr: fromBase64(sub.stdout),
            compileOutput: fromBase64( sub.compile_output),
            message:
                status === "service-error"
                ? `Judge0 problem: ${sub.status.description}`
                : fromBase64(sub.message) || sub.status.description,
            timeSeconds: sub.time ? Number(sub.time) : null,
            memoryKb: sub.memory ?? null,
        };
    }
    return  serviceError("Judge0 took too long to answer. It may be busy; try again.");
}