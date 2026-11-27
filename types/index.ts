export type ComparisonMode = "exact" | "ignore-whitespace";

export type GeneratorKind = "integer" | "array" | "string";

export interface TestSettings {
    generator: GeneratorKind;
    testCount: number;
    minValue: number;
    maxValue: number;
    minLength: number;
    maxLength: number;
    alphabet: string;
    seed: string;
    comparison: ComparisonMode;
}
                      
export interface Project {
    id :string;
    name: string;
    optimizedCode: string;
    referenceCode: string;
    settings: TestSettings;
    createdAt: number;
    updatedAt: number;   
}

export type RunState = "idle" | "running" | "stopped";

export type ExecutionStatus =
    | "ok"
    | "compile-error"
    | "runtime-error"
    | "time-limit"
    | "service-error";

export interface ExecutionResult {
    status: ExecutionStatus;
    stdout: string;
    stderr: string;
    compileOutput: string;
    message: string;
    timeSeconds: number | null;
    memoryKb: number | null;
}

export interface ExecuteRequest {
    code: string;
    stdin: string;
}