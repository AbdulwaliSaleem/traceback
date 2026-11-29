"use client";

import { useEffect, useRef, useState } from "react";
import {
    COMMAND_HELP,
    getSpeechRecognition,
    matchCommand,
    type SpeechRecognitionLike,
    type VoiceCommand
}   from "@/lib/speech";

interface VoiceButtonProps {
    onCommand: (command: VoiceCommand) => void;
}

type VoiceStatus = "off" | "listening" | "error";
const COOLDOWN_MS = 2000;

export default function VoiceButton({ onCommand }: VoiceButtonProps){
    const [supported] = useState(()=> getSpeechRecognition() !== null);
    const [status, setStatus] = useState<VoiceStatus>("off");
    const [heard, setHeard] = useState("");
    const [error, setError] = useState("");
    
    const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
    const wantListening = useRef(false);
    const lastFired = useRef<{ command: VoiceCommand | null; at: number }>({ command: null, at: 0 });

    const onCommandRef = useRef(onCommand);
    useEffect (()=> {
        onCommandRef.current = onCommand;
    }, [onCommand]);

    useEffect (() =>{
        return () => {
            wantListening.current = false;
            recognitionRef.current?.stop();
        };
    }, []);

    function start(){
        const Recognition = getSpeechRecognition();
        if (!Recognition)   return;

        const recognition = new Recognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = "en-US";

        recognition.onresult = (event) => {
            for (let i= event.resultIndex; i< event.results.length;i++){
                const result = event.results[i];
                if (!result.isFinal) continue;
                const transcript = result[0].transcript.trim();
                const command = matchCommand(transcript);
                setHeard(command ? `"${transcript}"` : `"${transcript}" (not a command)`);
                if (!command) continue;

                const now = Date.now();
                if (lastFired.current.command === command && now - lastFired.current.at < COOLDOWN_MS){
                    continue;
                }
                lastFired.current = { command, at:now };
                onCommandRef.current(command);
            }
        };
        recognition.onerror = (event) => {
            if (event.error === "no-speech" || event.error === "aborted") return; // harmless
            wantListening.current = false;
            setStatus("error");
            setError(
                event.error === "not-allowed" || event.error === "service-not-allowed" ? "Microphone permission was denied."
                : event.error === "network" ? "Speech service unreachable (it needs internet)." : `Speech error: ${event.error}`,
            );
        };

        recognition.onend = () => {
            if (wantListening.current){
                recognition.start();
            }
            else {
                setStatus((s)=> (s === "error" ? s: "off"));
            }
        };
        recognitionRef.current = recognition;
        wantListening.current = true;
        setError("");
        setHeard("");
        setStatus("listening");
        recognition.start();
    }

    function stop (){
        wantListening.current = false;
        recognitionRef.current?.stop();
        setStatus("off");
    }

    if (!supported) {
        return (
            <span
                title="Your browser does not support speech recognition. Try Chrome or Edge. All buttons still work."
                className="rounded-md border border-zinc-800 px-3 py-1.5 text-sm text-zinc-600"
            >
                🎙 Voice unavailable
            </span>
        );
    }

    const listening = status === "listening";

    return (
        <div className="flex items-center gap-2">
            {(heard || error) && (
                <span className={`max-w-56 truncate text-xs ${error ? "text-red-400" : "text-zinc-400"}`}>
                    {error || heard}
                </span>
            )}
            <button
                onClick={listening ? stop : start}
                title={`Say ${COMMAND_HELP}`}
                className={`rounded-md border px-3 py-1.5 text-sm ${listening ? "animate-pulse border-red-500 bg-red-500/10 text-red-300" : "border-zinc-700 text-zinc-200 hover:bg-zinc-800"}`}
            >
                {listening ? "🎙 Listening…" : "🎙 Voice"}
            </button>
        </div>
    );
}
