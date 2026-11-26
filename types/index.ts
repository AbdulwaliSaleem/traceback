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