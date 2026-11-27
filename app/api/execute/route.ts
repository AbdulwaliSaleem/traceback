import { runCpp, serviceError } from "@/lib/judge0";

const MAX_CODE_BYTES = 64 * 1024;
const MAX_INPUT_BYTES = 64 * 1024;  
const MAX_IN_FLIGHT = 4;

let inFlight = 0;

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } 
    catch {
        return Response.json(serviceError("Request body must be JSON."), { status: 400 });
    }
    const { code, stdin } = (body ?? {}) as { code?: unknown; stdin?: unknown };
    if (typeof code !== "string" || code.trim() === "") {
        return Response.json(serviceError("Missing C++ source code."), { status: 400 });
    }
    if (typeof stdin !== "string") {
        return Response.json(serviceError("stdin must be a string."), { status: 400 });
    }
    if (code.length > MAX_CODE_BYTES || stdin.length > MAX_INPUT_BYTES) {
        return Response.json(serviceError("Code or input is too large (max 64 KB each)."), { status: 413 });
    }

    if (inFlight >= MAX_IN_FLIGHT){
        return Response.json(serviceError("Too many runs at once. Slow down."), { status: 429 });
    }

    inFlight++;
    try {
        const result = await runCpp(code, stdin);
        return Response.json(result);
    }
    finally {
        inFlight--;
    }
}