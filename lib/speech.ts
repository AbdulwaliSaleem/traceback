export type VoiceCommand = "run-tests" | "stop-testing" | "save-session" | "resume-testing";

const COMMANDS: { command: VoiceCommand; phrases: string[] }[] = [
    {command: "run-tests", phrases: ["run tests", "run test", "run the tests"]},
    {command: "stop-testing", phrases: ["stop testing", "stop tests", "stop test"]},
    {command: "resume-testing", phrases: ["resume testing", "resume tests", "resume test", "resume the tests", "continue testing"]},
    {command: "save-session", phrases: ["save session", "save the session"]},
];

export const COMMAND_HELP ='"run tests", "stop testing", "resume testing", "save session"';

export function matchCommand(transcript: string): VoiceCommand | null {    
    const text = transcript.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
    for (const {command,phrases} of COMMANDS) {
        if (phrases.some((p) => text.includes(p))) return command;
    }
    return null;
}

export interface SpeechRecognitionLike {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start: () => void;
    stop: () => void;
    onresult: ((event: SpeechResultEventLike) => void) | null;
    onerror: ((event: { error: string }) => void) |null;
    onend: (() => void) | null;    
}

export interface SpeechResultEventLike {
    resultIndex: number;
    results: ArrayLike<{ isFinal: boolean; 0: {transcript: string} }>;
}

type RecognitionConstructor = new () => SpeechRecognitionLike;

export function getSpeechRecognition(): RecognitionConstructor | null {
    if (typeof window === "undefined") return null;
    const w=window as unknown as {
        SpeechRecognition?: RecognitionConstructor;
        webkitSpeechRecognition?: RecognitionConstructor;
    };
    return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}