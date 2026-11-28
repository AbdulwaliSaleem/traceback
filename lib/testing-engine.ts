import type { ExecutionResult, RunReport, TestCaseResult, TestSettings, Verdict } from "@/types";
import { createRng } from "./random";
import { generateInput } from "./generator";
import { outputsMatch } from "./compare";
import { executeCpp } from "./execute-client";

interface RunOptions {
    optimizedCode: string;
    referenceCode: string;
    settings: TestSettings;
    onUpdate: (report: RunReport) => void;
    shouldStop: () => boolean;
}

function classify(
    optimized: ExecutionResult,
    reference: ExecutionResult,
    settings: TestSettings,
): Verdict {
    if (optimized.status === "service-error" || reference.status === "service-error")
        return "service-error";
    if (optimized.status !== "ok") return "optimized-error";
    if (reference.status !== "ok") return "reference-error";
    return outputsMatch(optimized.stdout, reference.stdout, settings.comparison)
        ? "pass"
        : "mismatch";
}
export function testSeedFor(seed: string, index: number): string{
    return `${seed}#${index}`;
}

export async function runDifferentialTests(opts: RunOptions): Promise<RunReport> {
    const { optimizedCode, referenceCode, settings, onUpdate,shouldStop } = opts;
    let report: RunReport = {
        totalTests: settings.testCount,
        completed: 0,
        passed: 0,
        finished: false,
        stoppedByUser: false,
        comparison: settings.comparison,
        failure: null,
    };
    onUpdate (report);
    for (let index = 1; index <= settings.testCount; index++) {
        if (shouldStop()){
            report = { ...report, finished: true, stoppedByUser: true };
            onUpdate(report);
            return report;
        }
        const testSeed= testSeedFor(settings.seed, index);
        const input = generateInput(settings, createRng(testSeed));

        const [optimized, reference] = await Promise.all([
            executeCpp({ code: optimizedCode, stdin: input }),
            executeCpp({ code: referenceCode, stdin: input }),
        ]);

        const verdict = classify(optimized, reference, settings);
        const result: TestCaseResult = { index, testSeed, input, verdict, optimized, reference };

        if (verdict === "pass") {
            report = { ...report, completed: index, passed: report.passed + 1};
            onUpdate(report);
            continue;
        }
        report = { ...report, completed: index, finished: true, failure: result };
        onUpdate(report);
        return report;
    }
    report = { ...report, finished: true };
    onUpdate(report);
    return report;
}