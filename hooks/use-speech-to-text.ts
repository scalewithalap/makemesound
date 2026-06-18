"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: (event: SpeechRecognitionEvent) => void;
  onend: () => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type WindowWithSpeech = typeof window & {
  SpeechRecognition?: new () => SpeechRecognition;
  webkitSpeechRecognition?: new () => SpeechRecognition;
};

interface UseSpeechToTextProps {
  onTranscriptChange?: (text: string) => void;
  onFinalTranscript?: (text: string) => void;
}

export function useSpeechToText({
  onTranscriptChange,
  onFinalTranscript,
}: UseSpeechToTextProps = {}) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [engineUsed, setEngineUsed] = useState<"web-speech" | "whisper" | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const latestTranscriptRef = useRef("");

  // Check if Web Speech API is supported
  const isWebSpeechSupported = useCallback(() => {
    if (typeof window === "undefined") return false;
    const windowWithSpeech = window as WindowWithSpeech;
    return !!(windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition);
  }, []);

  const isSupported = typeof window !== "undefined" && (isWebSpeechSupported() || !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia));

  // Timer effect
  useEffect(() => {
    if (isRecording) {
      setElapsedSeconds(0);
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startRecording = useCallback(async () => {
    setError(null);
    setTranscript("");
    latestTranscriptRef.current = "";
    setIsTranscribing(false);

    if (isWebSpeechSupported()) {
      // Use Web Speech API
      setEngineUsed("web-speech");
      try {
        const windowWithSpeech = window as WindowWithSpeech;
        const SpeechRecognition = windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition;
        if (!SpeechRecognition) {
          throw new Error("Speech Recognition API not found");
        }
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;

        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          let interimTranscript = "";
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const result = event.results[i];
            const transcriptSegment = result[0].transcript;
            if (result.isFinal) {
              finalTranscript += transcriptSegment;
            } else {
              interimTranscript += transcriptSegment;
            }
          }

          const currentResult = (finalTranscript + interimTranscript).trim();
          setTranscript(currentResult);
          latestTranscriptRef.current = currentResult;
          
          if (onTranscriptChange) {
            onTranscriptChange(currentResult);
          }
        };

        recognition.onend = () => {
          setIsRecording(false);
          if (onFinalTranscript) {
            onFinalTranscript(latestTranscriptRef.current);
          }
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
          console.error("Web Speech API error:", event.error);
          if (event.error === "not-allowed") {
            setError("Microphone permission denied.");
          } else {
            setError(`Speech recognition error: ${event.error}`);
          }
          setIsRecording(false);
        };

        recognition.start();
        setIsRecording(true);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to start speech recognition.";
        console.error("Failed to start Web Speech API:", err);
        setError(errorMessage);
        setIsRecording(false);
      }
    } else {
      // Fallback to Whisper
      setEngineUsed("whisper");
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("Microphone access is not supported in this browser.");
        }

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        audioChunksRef.current = [];

        // Find supported mimetype
        const types = [
          { mime: "audio/webm", ext: "webm" },
          { mime: "audio/ogg", ext: "ogg" },
          { mime: "audio/wav", ext: "wav" },
          { mime: "audio/mp4", ext: "m4a" },
        ];
        
        let selectedType = types[0];
        if (typeof MediaRecorder !== "undefined") {
          for (const type of types) {
            if (MediaRecorder.isTypeSupported(type.mime)) {
              selectedType = type;
              break;
            }
          }
        }

        const recorder = new MediaRecorder(stream, { mimeType: selectedType.mime });
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        recorder.onstop = async () => {
          setIsTranscribing(true);
          try {
            const audioBlob = new Blob(audioChunksRef.current, { type: selectedType.mime });
            
            // Convert blob to base64
            const reader = new FileReader();
            reader.readAsDataURL(audioBlob);
            reader.onloadend = async () => {
              try {
                const base64data = reader.result as string;
                const base64String = base64data.split(",")[1];

                const response = await fetch("/api/transcribe", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    audioData: base64String,
                    format: selectedType.ext,
                  }),
                });

                if (!response.ok) {
                  const errJson = await response.json();
                  throw new Error(errJson.error || "Transcription failed.");
                }

                const result = await response.json();
                const text = (result.text || "").trim();
                setTranscript(text);
                latestTranscriptRef.current = text;
                
                if (onTranscriptChange) {
                  onTranscriptChange(text);
                }
                if (onFinalTranscript) {
                  onFinalTranscript(text);
                }
              } catch (err) {
                const errorMessage = err instanceof Error ? err.message : "Failed to transcribe audio.";
                console.error("Whisper API transcription error:", err);
                setError(errorMessage);
              } finally {
                setIsTranscribing(false);
              }
            };
          } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Failed to process audio.";
            console.error("Error preparing audio blob:", err);
            setError(errorMessage);
            setIsTranscribing(false);
          }

          // Stop all audio tracks
          if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
          }
        };

        recorder.start(250); // Slice every 250ms
        setIsRecording(true);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to start microphone recording.";
        console.error("Failed to start MediaRecorder:", err);
        if (err instanceof Error && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError")) {
          setError("Microphone permission denied.");
        } else {
          setError(errorMessage);
        }
        setIsRecording(false);
      }
    }
  }, [isWebSpeechSupported, onTranscriptChange, onFinalTranscript]);

  const stopRecording = useCallback(() => {
    if (!isRecording) return;

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  return {
    isRecording,
    isTranscribing,
    transcript,
    elapsedSeconds,
    isSupported,
    engineUsed,
    error,
    startRecording,
    stopRecording,
  };
}
