"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface UseSpeechToTextProps {
  onTranscriptChange?: (text: string) => void;
  onFinalTranscript?: (text: string) => void;
}

interface IWindowSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: (event: any) => void;
  onerror: (event: any) => void;
  onend: () => void;
}

const MAX_RECORDING_SECONDS = 300; // 5 minutes hard cap
const SILENCE_TIMEOUT_SECONDS = 30; // 30 seconds continuous silence auto-stop
const SPEECH_RMS_THRESHOLD = 0.015; // Minimum RMS amplitude for human speech

/**
 * Speech-to-text hook using MediaRecorder + Web Audio silence detection + server-side Deepgram Nova-3 API,
 * with concurrent Web Speech API streaming and zero-latency local fallback.
 *
 * Enforces async start/stop race-condition safety, buffers flushed on stop, and seamless fallback.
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
  const webSpeechTranscriptRef = useRef("");
  const isRecordingRef = useRef(false);
  const isStartingRef = useRef(false);
  const stopRequestedRef = useRef(false);
  const cancelRequestedRef = useRef(false);
  const recognitionRef = useRef<IWindowSpeechRecognition | null>(null);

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
      if (isStartingRef.current) {
        stopRequestedRef.current = true;
        return;
      }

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
        setNotice("Maximum recording limit reached.");
      }

      // Stop Web Speech Recognition if active
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }

      // Flush and stop MediaRecorder
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        try {
          mediaRecorderRef.current.requestData();
        } catch {}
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
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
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
    if (isRecordingRef.current || isStartingRef.current) return;

    isStartingRef.current = true;
    stopRequestedRef.current = false;
    cancelRequestedRef.current = false;
    webSpeechTranscriptRef.current = "";

    setError(null);
    setNotice(null);
    setTranscript("");
    latestTranscriptRef.current = "";
    setIsTranscribing(false);
    setEngineUsed("deepgram");
    hasSpokenRef.current = false;
    continuousSilenceMsRef.current = 0;
    shouldDiscardRef.current = false;

    // Start Web Speech API in parallel for instant streaming + zero-latency fallback
    const SpeechRecognitionConstructor =
      typeof window !== "undefined"
        ? (window as any).SpeechRecognition ||
          (window as any).webkitSpeechRecognition
        : null;

    if (SpeechRecognitionConstructor) {
      try {
        const recognition: IWindowSpeechRecognition =
          new SpeechRecognitionConstructor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event: any) => {
          let interim = "";
          let final = "";
          for (let i = 0; i < event.results.length; ++i) {
            const res = event.results[i];
            if (res[0]?.transcript) {
              if (res.isFinal) {
                final += res[0].transcript + " ";
              } else {
                interim += res[0].transcript;
              }
            }
          }
          const full = (final + interim).trim();
          if (full) {
            hasSpokenRef.current = true;
            webSpeechTranscriptRef.current = full;
            setTranscript(full);
            latestTranscriptRef.current = full;
            onTranscriptChange?.(full);
          }
        };

        recognition.onerror = (e: any) => {
          console.debug("WebSpeech non-fatal error:", e?.error);
        };

        recognition.onend = () => {
          recognitionRef.current = null;
        };

        recognition.start();
        recognitionRef.current = recognition;
      } catch (wsErr) {
        console.debug("WebSpeech recognition unavailable:", wsErr);
      }
    }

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

      if (cancelRequestedRef.current) {
        isStartingRef.current = false;
        cancelRequestedRef.current = false;
        stream.getTracks().forEach((track) => track.stop());
        if (recognitionRef.current) {
          try {
            recognitionRef.current.abort();
          } catch {}
          recognitionRef.current = null;
        }
        return;
      }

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
        { mime: "audio/webm;codecs=opus", ext: "webm" },
        { mime: "audio/webm", ext: "webm" },
        { mime: "audio/ogg;codecs=opus", ext: "ogg" },
        { mime: "audio/ogg", ext: "ogg" },
        { mime: "audio/wav", ext: "wav" },
        { mime: "audio/mp4", ext: "m4a" },
      ];

      let selectedType = types[1];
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
        const fallbackText = (
          webSpeechTranscriptRef.current ||
          latestTranscriptRef.current ||
          ""
        ).trim();

        if (chunks.length === 0) {
          setIsTranscribing(false);
          if (fallbackText) {
            setTranscript(fallbackText);
            latestTranscriptRef.current = fallbackText;
            onFinalTranscript?.(fallbackText);
          }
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
          let text = (result.text || "").trim();

          // If Deepgram returned empty but Web Speech had results, use fallback
          if (!text && fallbackText) {
            text = fallbackText;
          }

          if (text) {
            setTranscript(text);
            latestTranscriptRef.current = text;
            onTranscriptChange?.(text);
            onFinalTranscript?.(text);
          }
        } catch (err) {
          console.error("Transcription error:", err);
          if (fallbackText) {
            setTranscript(fallbackText);
            latestTranscriptRef.current = fallbackText;
            onTranscriptChange?.(fallbackText);
            onFinalTranscript?.(fallbackText);
          } else {
            const errorMessage =
              err instanceof Error ? err.message : "Failed to transcribe audio.";
            setError(errorMessage);
          }
        } finally {
          setIsTranscribing(false);
        }
      };

      // Start recorder with 250ms timeslice to stream audio chunks continuously
      recorder.start(250);
      setIsRecording(true);
      isRecordingRef.current = true;
      isStartingRef.current = false;

      // Handle race condition: user released key/button while getting stream
      if (stopRequestedRef.current) {
        stopRequestedRef.current = false;
        setTimeout(() => {
          stopRecordingInternal("manual");
        }, 350);
      }
    } catch (err) {
      isStartingRef.current = false;
      stopRequestedRef.current = false;
      cancelRequestedRef.current = false;

      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
        recognitionRef.current = null;
      }

      const isPermissionError =
        err instanceof Error &&
        (err.name === "NotAllowedError" ||
          err.name === "PermissionDeniedError" ||
          err.message?.toLowerCase().includes("permission") ||
          err.message?.toLowerCase().includes("dismissed"));

      if (isPermissionError) {
        console.warn("Microphone access was dismissed or denied by the user.");
        setError(
          "Microphone permission was dismissed or blocked. Please allow microphone access in your browser to dictate.",
        );
      } else {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Failed to start microphone recording.";
        console.error("Failed to start MediaRecorder:", err);
        setError(errorMessage);
      }
      setIsRecording(false);
      isRecordingRef.current = false;
      setIsTranscribing(false);
    }
  }, [onTranscriptChange, onFinalTranscript, stopRecordingInternal]);

  const stopRecording = useCallback(() => {
    stopRecordingInternal("manual");
  }, [stopRecordingInternal]);

  const cancelRecording = useCallback(() => {
    if (isStartingRef.current) {
      cancelRequestedRef.current = true;
      return;
    }

    shouldDiscardRef.current = true;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
    isRecordingRef.current = false;
    setIsTranscribing(false);
  }, []);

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
    cancelRecording,
  };
}
