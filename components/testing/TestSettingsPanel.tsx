"use client";

import type { TestSettings, GeneratorKind, ComparisonMode } from "@/types";
import { INTERCEPTION_ROUTE_REWRITE_MANIFEST } from "next/dist/shared/lib/constants";

interface TestSettingsPanelProps{
    settings: TestSettings;
    onChange: (settings: TestSettings) => void;
    disabled: boolean;
}

function Field({ label, children}: {label: string, children: React.ReactNode}) {
    return (
        <label className="flex flex-col gap-1">
            <span className="text-xs text-zinc-400">{label}</span>
            {children}
        </label>
    );
}

const inputClass = "rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none disabled:opacity-50";

export default function TestSettingsPanel({
    settings,
    onChange,
    disabled,
}: TestSettingsPanelProps){
    function set<K extends keyof TestSettings>(key: K, value: TestSettings[K]) {
        onChange({ ...settings, [key]: value });
    }
    const usesLength = settings.generator !== "integer";

    return (
        <aside className="flex w-64 shrink-0 flex-col gap-4 overflow-y-auto border-l border-zinc-800 bg-zinc-950 p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Test Settings
            </h2>
            <Field label="Input type">
                <select
                    className={inputClass}
                    disabled={disabled}
                    value={settings.generator}
                    onChange={(e) => set("generator", e.target.value as GeneratorKind)}
                >
                    <option value="integer">Single integer</option>
                    <option value="array">Array of integers</option>
                    <option value="string">String</option>
                </select>
            </Field>
            <Field label="Number of tests">
                <input
                    type="number"
                    min={1}
                    max={1000}
                    className={inputClass}
                    disabled={disabled}
                    value={settings.testCount}
                    onChange={(e) => set("testCount", Number(e.target.value))}
                />
            </Field>
            {settings.generator !== "string" && (
                <div className="grid grid-cols-2 gap-2">
                    <Field label="Min value">
                        <input
                        type="number"
                        className={inputClass}
                        disabled={disabled}
                        value={settings.minValue}
                        onChange={(e) => set("minValue", Number(e.target.value))}
                        />
                    </Field>
                    <Field label="Max value">
                        <input
                        type="number"
                        className={inputClass}
                        disabled={disabled}
                        value={settings.maxValue}
                        onChange={(e) => set("maxValue", Number(e.target.value))}
                        />
                    </Field>
                </div>
            )}
            {usesLength && (
                    <div className="grid grid-cols-2 gap-2">
                        <Field label="Min length">
                            <input
                                type="number"
                                min={0}
                                className={inputClass}
                                disabled={disabled}
                                value={settings.minLength}
                                onChange={(e) => set("minLength", Number(e.target.value))}
                            />
                        </Field>
                        <Field label="Max length">
                            <input
                                type="number"
                                min={0}
                                className={inputClass}
                                disabled={disabled}
                                value={settings.maxLength}
                                onChange={(e) => set("maxLength", Number(e.target.value))}
                            />
                        </Field>
                    </div>
                )}

                {settings.generator === "string" && (
                    <Field label="Alphabet">
                        <input
                            className={`${inputClass} font-mono`}
                            disabled={disabled}
                            value={settings.alphabet}
                            onChange={(e) => set("alphabet", e.target.value)}
                        />
                    </Field>
                )}
                    <Field label="Random seed">
                        <input
                        className={`${inputClass} font-mono`}
                        disabled={disabled}
                        value={settings.seed}
                        onChange={(e) => set("seed", e.target.value)}
                        />
                    </Field>
                    <Field label="Output comparison">
                        <select
                            className={inputClass}
                            disabled={disabled}
                            value={settings.comparison}
                            onChange={(e) => set("comparison", e.target.value as ComparisonMode)}
                            >
                            <option value="exact">Exact match</option>
                            <option value="ignore-whitespace">Ignore extra whitespace</option>
                        </select>
                    </Field>
        </aside>
    );
}