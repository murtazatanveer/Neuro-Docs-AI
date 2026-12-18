import { useCallback, useEffect, useRef, useState } from "react";

/* =========================================================
   Text-to-Speech (Web Speech API)
   Tracks the currently spoken word character index via onboundary
   (with a gentle fallback cadence if a voice doesn't fire boundary events).
   ========================================================= */
export function useTextToSpeech() {
  const supported =
    typeof window !== "undefined" && "speechSynthesis" in window;
  const [speaking, setSpeaking] = useState(false);
  const [spokenCharIndex, setSpokenCharIndex] = useState(-1);
  const utterRef = useRef(null);
  const fallbackTimerRef = useRef(null);
  const fallbackStartRef = useRef(null);

  const clearFallback = useCallback(() => {
    if (fallbackStartRef.current) {
      clearTimeout(fallbackStartRef.current);
      fallbackStartRef.current = null;
    }
    if (fallbackTimerRef.current) {
      clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const detachUtterance = useCallback(() => {
    const prev = utterRef.current;
    if (prev) {
      prev.onstart = null;
      prev.onend = null;
      prev.onerror = null;
      prev.onboundary = null;
      utterRef.current = null;
    }
  }, []);

  /* Prime the voice list — some browsers load it asynchronously */
  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => synth.getVoices();
    loadVoices();
    synth.onvoiceschanged = loadVoices;

    return () => {
      synth.onvoiceschanged = null;
      clearFallback();
      detachUtterance();
      synth.cancel();
    };
  }, [supported, clearFallback, detachUtterance]);

  const stop = useCallback(() => {
    if (!supported) return;
    clearFallback();
    detachUtterance();
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setSpokenCharIndex(-1);
  }, [supported, clearFallback, detachUtterance]);

  const speak = useCallback(
    (text) => {
      if (!supported || !text) return;

      const synth = window.speechSynthesis;
      clearFallback();
      detachUtterance();
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.98;
      utterance.pitch = 1;

      const voices = synth.getVoices();
      const preferred =
        voices.find(
          (v) =>
            v.lang?.toLowerCase().startsWith("en") &&
            /natural|google|samantha|aria|zira|female/i.test(v.name),
        ) || voices.find((v) => v.lang?.toLowerCase().startsWith("en"));
      if (preferred) utterance.voice = preferred;

      /* Precompute word start offsets for fallback cadence if voice lacks boundary events */
      const wordStarts = [];
      for (const match of text.matchAll(/\S+/g)) {
        if (typeof match.index === "number") wordStarts.push(match.index);
      }
      let boundarySeen = false;

      utterance.onstart = () => {
        setSpeaking(true);
        setSpokenCharIndex(wordStarts[0] ?? 0);

        fallbackStartRef.current = setTimeout(() => {
          if (boundarySeen || wordStarts.length <= 1) return;
          let step = 1;
          fallbackTimerRef.current = setInterval(() => {
            if (boundarySeen || step >= wordStarts.length) {
              clearFallback();
              return;
            }
            setSpokenCharIndex(wordStarts[step]);
            step += 1;
          }, 340);
        }, 480);
      };

      utterance.onboundary = (event) => {
        if (
          typeof event.charIndex === "number" &&
          (!event.name || event.name === "word")
        ) {
          boundarySeen = true;
          clearFallback();
          setSpokenCharIndex(event.charIndex);
        }
      };

      const finish = () => {
        clearFallback();
        detachUtterance();
        setSpeaking(false);
        setSpokenCharIndex(-1);
      };

      utterance.onend = finish;
      utterance.onerror = finish;

      utterRef.current = utterance;
      synth.speak(utterance);
    },
    [supported, clearFallback, detachUtterance],
  );

  return { supported, speaking, spokenCharIndex, speak, stop };
}

/* =========================================================
   Speech-to-Text (Web Speech Recognition)
   Continuous dictation merged with the text already in the box.
   ========================================================= */
export function useSpeechRecognition({ onResult, onError }) {
  const supported =
    typeof window !== "undefined" &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const baseRef = useRef("");
  const finalRef = useRef("");

  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const stop = useCallback(() => {
    const rec = recRef.current;
    recRef.current = null;
    if (rec) {
      try {
        rec.stop();
      } catch {
        /* already stopped */
      }
    }
    setListening(false);
  }, []);

  const start = useCallback(
    (baseText = "") => {
      const RecognitionClass =
        typeof window !== "undefined" &&
        (window.SpeechRecognition || window.webkitSpeechRecognition);

      if (!RecognitionClass) {
        onErrorRef.current?.(
          "Voice input isn't supported in this browser. Please type your answer.",
        );
        return;
      }

      if (recRef.current) {
        try {
          recRef.current.abort();
        } catch {
          /* ignore */
        }
        recRef.current = null;
      }

      const recognition = new RecognitionClass();
      recognition.lang = "en-US";
      recognition.continuous = true;
      recognition.interimResults = true;

      baseRef.current = baseText.trim();
      finalRef.current = "";

      recognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalRef.current += `${transcript.trim()} `;
          } else {
            interim += transcript;
          }
        }

        const spoken = `${finalRef.current}${interim}`.trim();
        const merged = [baseRef.current, spoken].filter(Boolean).join(" ");
        onResultRef.current?.(merged);
      };

      recognition.onerror = (event) => {
        if (event.error === "no-speech" || event.error === "aborted") return;

        const messages = {
          "not-allowed":
            "Microphone access was blocked. Allow it in your browser settings.",
          "service-not-allowed":
            "Speech recognition isn't available in this browser.",
          "audio-capture":
            "No microphone was found. Please check your device.",
        };
        onErrorRef.current?.(
          messages[event.error] || "Voice input stopped. Please try again.",
        );
        setListening(false);
      };

      recognition.onend = () => {
        recRef.current = null;
        setListening(false);
      };

      try {
        recognition.start();
        recRef.current = recognition;
        setListening(true);
      } catch {
        onErrorRef.current?.("Couldn't start the microphone. Please try again.");
        setListening(false);
      }
    },
    [],
  );

  useEffect(
    () => () => {
      try {
        recRef.current?.abort();
      } catch {
        /* ignore */
      }
    },
    [],
  );

  return { supported, listening, start, stop };
}
