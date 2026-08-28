"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface UseSpeechToTextProps {
  onTranscriptChange?: (text: string) => void;
  onFinalTranscript?: (text: string) => void;
}

const MAX_RECORDING_SECONDS = 300; // 5 minutes hard cap
const SILENCE_TIMEOUT_SECONDS = 30; // 30 seconds continuous silence auto-stop
const SPEECH_RMS_THRESHOLD = 0.015; // Minimum RMS amplitude for human speech

/**
 * Speech-to-text hook using MediaRecorder + Web Audio silence detection + server-side Deepgram Nova-3 API.
 *
 * Automatically stops and transcribes if 30 seconds of continuous silence is detected (or cancels if no speech ever occurred).
 * Enforces a 300-second hard cap on total recording duration.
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
  const [notice, setNotice] = useState<string | null>(null);
  const [engineUsed, setEngineUsed] = useState<
    "web-speech" | "deepgram" | "whisper" | null
  >(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const vadIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const latestTranscriptRef = useRef("");
  const isRecordingRef = useRef(false);

  // VAD tracking refs
  const hasSpokenRef = useRef(false);
  const continuousSilenceMsRef = useRef(0);
  const shouldDiscardRef = useRef(false);

  const isSupported =
    typeof window !== "undefined" &&
    !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  // Stop recording internal helper
  const stopRecordingInternal = useCallback(
    (reason?: "silence_timeout" | "max_duration" | "manual") => {
      if (!isRecordingRef.current) return;

      if (reason === "silence_timeout") {
        if (!hasSpokenRef.current) {
          // Discard recording if completely silent from the start
          shouldDiscardRef.current = true;
          setNotice("Recording stopped due to inactivity.");
        } else {
          setNotice("Dictation stopped after 30s of silence.");
        }
      } else if (reason === "max_duration") {
        setNotice("Maximum 2-minute recording limit reached.");
      }

      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }

      setIsRecording(false);
      isRecordingRef.current = false;
    },
    [],
  );

  // Timer & Hard cap effect
  useEffect(() => {
    if (isRecording) {
      setElapsedSeconds(0);
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => {
          const next = prev + 1;
          if (next >= MAX_RECORDING_SECONDS) {
            stopRecordingInternal("max_duration");
          }
          return next;
        });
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
  }, [isRecording, stopRecordingInternal]);

  // Clean up AudioContext & media on unmount
  useEffect(() => {
    return () => {
      if (vadIntervalRef.current) {
        clearInterval(vadIntervalRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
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
    setNotice(null);
    setTranscript("");
    latestTranscriptRef.current = "";
    setIsTranscribing(false);
    setEngineUsed("deepgram");
    hasSpokenRef.current = false;
    continuousSilenceMsRef.current = 0;
    shouldDiscardRef.current = false;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Microphone access is not supported in this browser.");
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

      // Setup Web Audio VAD AnalyserNode
      try {
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioContextClass) {
          const audioCtx = new AudioContextClass();
          audioContextRef.current = audioCtx;
          const sourceNode = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 512;
          sourceNode.connect(analyser);

          const timeData = new Float32Array(analyser.fftSize);

          // Check RMS every 250ms
          vadIntervalRef.current = setInterval(() => {
            if (!isRecordingRef.current) return;

            analyser.getFloatTimeDomainData(timeData);
            let sumSquares = 0;
            for (let i = 0; i < timeData.length; i++) {
              sumSquares += timeData[i] * timeData[i];
            }
            const rms = Math.sqrt(sumSquares / timeData.length);

            if (rms >= SPEECH_RMS_THRESHOLD) {
              hasSpokenRef.current = true;
              continuousSilenceMsRef.current = 0;
            } else {
              continuousSilenceMsRef.current += 250;
              if (
                continuousSilenceMsRef.current >=
                SILENCE_TIMEOUT_SECONDS * 1000
              ) {
                stopRecordingInternal("silence_timeout");
              }
            }
          }, 250);
        }
      } catch (vadErr) {
        console.warn(
          "Web Audio VAD initialization failed, continuing without silence detection:",
          vadErr,
        );
      }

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
        // Clear VAD interval and close audio context
        if (vadIntervalRef.current) {
          clearInterval(vadIntervalRef.current);
          vadIntervalRef.current = null;
        }
        if (audioContextRef.current) {
          audioContextRef.current.close().catch(() => {});
          audioContextRef.current = null;
        }

        // Stop all audio tracks immediately
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }

        if (shouldDiscardRef.current) {
          setIsTranscribing(false);
          return;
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
          const base64String = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = reader.result as string;
              resolve(result.split(",")[1]);
            };
            reader.onerror = reject;
            reader.readAsDataURL(audioBlob);
          });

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
            const errJson = await response.json().catch(() => ({}));
            throw new Error(
              errJson.message || errJson.error || "Transcription failed.",
            );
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
            err instanceof Error ? err.message : "Failed to transcribe audio.";
          console.error("Deepgram API transcription error:", err);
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
        (err.name === "NotAllowedError" || err.name === "PermissionDeniedError")
      ) {
        setError("Microphone permission denied.");
      } else {
        setError(errorMessage);
      }
      setIsRecording(false);
      isRecordingRef.current = false;
    }
  }, [onTranscriptChange, onFinalTranscript, stopRecordingInternal]);

  const stopRecording = useCallback(() => {
    stopRecordingInternal("manual");
  }, [stopRecordingInternal]);

  return {
    isRecording,
    isTranscribing,
    transcript,
    elapsedSeconds,
    isSupported,
    engineUsed,
    error,
    notice,
    startRecording,
    stopRecording,
  };
}
