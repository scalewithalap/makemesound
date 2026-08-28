"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface UseSpeechToTextProps {
  onTranscriptChange?: (text: string) => void;
  onFinalTranscript?: (text: string) => void;
}

/**
 * Speech-to-text hook using MediaRecorder + server-side Whisper API
 * (openai/whisper-large-v3 via OpenRouter).
 *
 * Recording persists until the user explicitly stops it — no auto-stop
 * from browser silence detection like the old Web Speech API path.
 */
export function useSpeechToText({
  onTranscriptChange,
  onFinalTranscript,
}: UseSpeechToTextProps = {}) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [engineUsed, setEngineUsed] = useState<
    "web-speech" | "whisper" | null
  >(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const latestTranscriptRef = useRef("");
  // Track whether recording is active for pointer handlers that
  // fire after React state updates
  const isRecordingRef = useRef(false);

  const isSupported =
    typeof window !== "undefined" &&
    !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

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
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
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
    setEngineUsed("whisper");

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error(
          "Microphone access is not supported in this browser.",
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
        },
      });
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

      const recorder = new MediaRecorder(stream, {
        mimeType: selectedType.mime,
      });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        // Stop all audio tracks immediately so the browser mic indicator goes away
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }

        const chunks = audioChunksRef.current;
        if (chunks.length === 0) {
          setIsTranscribing(false);
          return;
        }

        setIsTranscribing(true);

        try {
          const audioBlob = new Blob(chunks, {
            type: selectedType.mime,
          });

          // Convert blob to base64
          const base64String = await new Promise<string>(
            (resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => {
                const result = reader.result as string;
                resolve(result.split(",")[1]);
              };
              reader.onerror = reject;
              reader.readAsDataURL(audioBlob);
            },
          );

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
          const errorMessage =
            err instanceof Error
              ? err.message
              : "Failed to transcribe audio.";
          console.error("Whisper API transcription error:", err);
          setError(errorMessage);
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start(250); // Slice every 250ms for reliable chunk capture
      setIsRecording(true);
      isRecordingRef.current = true;
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to start microphone recording.";
      console.error("Failed to start MediaRecorder:", err);
      if (
        err instanceof Error &&
        (err.name === "NotAllowedError" ||
          err.name === "PermissionDeniedError")
      ) {
        setError("Microphone permission denied.");
      } else {
        setError(errorMessage);
      }
      setIsRecording(false);
      isRecordingRef.current = false;
    }
  }, [onTranscriptChange, onFinalTranscript]);

  const stopRecording = useCallback(() => {
    if (!isRecordingRef.current) return;

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }

    setIsRecording(false);
    isRecordingRef.current = false;
  }, []);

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
