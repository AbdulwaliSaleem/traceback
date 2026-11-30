export type ComparisonMode = "exact" | "ignore-whitespace";

export type GeneratorKind = "integer" | "array" | "string";

export interface TestSettings {
    generator: GeneratorKind;
    testCount: number;
    minValue: number;
    maxValue: number;
    minLength: number;
    maxLength: number;
    seed: string;
    comparison: ComparisonMode;
    alphabet?: string;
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

export type Verdict = 
    | "pass"
    | "mismatch"
    | "optimized-error"
    | "reference-error"
    | "service-error";

export interface TestCaseResult {
    index: number;
    testSeed: string;
    input: string;
    verdict: Verdict;
    optimized: ExecutionResult;
    reference: ExecutionResult;
}

export interface RunReport {
    totalTests: number;
    completed: number;
    passed: number;
    finished: boolean;
    stoppedByUser: boolean;
    comparison: ComparisonMode;
    failure: TestCaseResult | null;
}

export type RowVerdict = Verdict | "not-run";

export interface TestRow { 
    index: number;
    testSeed: string;
    input: string;
    verdict: RowVerdict;
}

export interface SavedSession { 
    id: string;
    projectId: string;
    createdAt: number;
    optimizedCode: string;
    referenceCode: string;
    settings: TestSettings;
    report: RunReport | null;
    rows: TestRow[];
    minimized?: MinimizeResult | null;
}

export interface MinimizeResult{
    originalInput: string;
    minimizedInput: string;
    originalLength: number;
    minimizedLength: number;
    attempts: number;
    verdict: Verdict;
    optimized:ExecutionResult;
    reference: ExecutionResult;
    finished: boolean;
    stopReason: string;
    /** "value": integer input, where the lengths hold the integer itself. */
    unit?: "numbers" | "characters" | "value";
}

export interface MinimizeState {
    status: "idle" | "running" | "done" | "unsupported";
    result: MinimizeResult | null;
}