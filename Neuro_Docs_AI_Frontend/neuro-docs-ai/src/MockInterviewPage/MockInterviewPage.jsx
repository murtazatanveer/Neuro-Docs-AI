import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Mic } from "lucide-react";

import SetupPanel from "./components/SetupPanel";
import InterviewView from "./components/InterviewView";
import ReportScreen from "./components/ReportScreen";
import { useSpeechRecognition, useTextToSpeech } from "./hooks/useSpeech";

import {
  generateInterviewQuestions,
  evaluateInterviewAnswer,
} from "../Config/api";
import { validateDocumentFile } from "../Common/documentUpload";

const PHASE = {
  setup: "setup",
  interview: "interview",
  report: "report",
};

export default function MockInterviewPage() {
  const navigate = useNavigate();

  /* ---------- Dedicated source file for this interview ---------- */
  const [source, setSource] = useState(null);
  const [sourceError, setSourceError] = useState("");
  const [interviewId, setInterviewId] = useState("");

  /* ---------- Configuration ---------- */
  const [difficulty, setDifficulty] = useState("medium");
  const [numQuestions, setNumQuestions] = useState(5);

  /* ---------- Session ---------- */
  const [phase, setPhase] = useState(PHASE.setup);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState("");

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [evaluations, setEvaluations] = useState([]);

  const [answer, setAnswer] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [evaluateError, setEvaluateError] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [autoRead, setAutoRead] = useState(true);

  /* ---------- Speech ---------- */
  const tts = useTextToSpeech();
  const { speak, stop: stopSpeaking, supported: ttsSupported, speaking } = tts;
  const stt = useSpeechRecognition({
    onResult: setAnswer,
    onError: (message) => setVoiceError(message),
  });
  const { stop: stopListening } = stt;

  const currentQuestion = questions[currentIndex] || null;
  const currentEvaluation = evaluations[currentIndex]?.result || null;
  const completedEvaluations = evaluations.filter(
    (item) => item && item.result,
  );

  /* Stop audio / mic when leaving the page */
  useEffect(
    () => () => {
      stopSpeaking();
      stopListening();
    },
    [stopSpeaking, stopListening],
  );

  /* =========================================================
     Dedicated source file selection (uploaded on Start)
     ========================================================= */
  const handleSelectSourceFile = (file) => {
    if (generating || !file) return;

    setSourceError("");

    const validationError = validateDocumentFile(file);
    if (validationError) {
      setSourceError(`${file.name}: ${validationError}`);
      return;
    }

    setSource({
      file,
      fileName: file.name,
      size: file.size,
      sourceType: "document",
    });
  };

  const handleClearSource = () => {
    if (generating) return;
    setSource(null);
    setSourceError("");
  };

  /* =========================================================
     Start a new session (POST /mock-interview/generate)
     ========================================================= */
  const handleStart = async () => {
    if (!source?.file || generating) return;

    setGenerating(true);
    setGenerateError("");
    stopSpeaking();
    stopListening();
    setVoiceError("");

    try {
      const response = await generateInterviewQuestions({
        file: source.file,
        difficulty,
        numQuestions,
      });

      if (!response?.success || !response.data?.interviewId) {
        throw new Error(response?.message || "Failed to generate questions.");
      }

      const generated = (response.data?.questions ?? [])
        .map((item) => {
          const isObject = item && typeof item === "object";
          return {
            question: String(
              isObject ? item.question ?? "" : item ?? "",
            ).trim(),
            difficulty: isObject
              ? item.difficulty || (difficulty === "mixed" ? "medium" : difficulty)
              : difficulty,
            topic: isObject ? item.topic || "" : "",
          };
        })
        .filter((item) => item.question.length > 0);

      if (generated.length === 0) {
        throw new Error(
          "No questions were generated. Try a larger document or a different difficulty.",
        );
      }

      setInterviewId(response.data.interviewId);
      setQuestions(generated);
      setEvaluations([]);
      setCurrentIndex(0);
      setAnswer("");
      setEvaluateError("");
      setPhase(PHASE.interview);

      if (autoRead) speak(generated[0].question);
    } catch (err) {
      setGenerateError(
        err?.message || "Failed to generate questions. Please try again.",
      );
    } finally {
      setGenerating(false);
    }
  };

  /* =========================================================
     Evaluate the current answer (POST /mock-interview/evaluate)
     ========================================================= */
  const handleSubmit = async () => {
    if (!currentQuestion || !interviewId || !answer.trim() || evaluating) return;

    const submittedAnswer = answer.trim();

    stopListening();
    stopSpeaking();
    setVoiceError("");
    setEvaluating(true);
    setEvaluateError("");

    try {
      const response = await evaluateInterviewAnswer({
        interviewId,
        question: currentQuestion.question,
        userAnswer: submittedAnswer,
      });

      if (!response?.success) {
        throw new Error(response?.message || "Failed to evaluate answer.");
      }

      setEvaluations((prev) => {
        const next = [...prev];
        next[currentIndex] = {
          question: currentQuestion,
          userAnswer: submittedAnswer,
          result: response.data,
        };
        return next;
      });
    } catch (err) {
      setEvaluateError(
        err?.message || "Couldn't evaluate your answer. Please try again.",
      );
    } finally {
      setEvaluating(false);
    }
  };

  /* =========================================================
     Move to the next question / final report
     ========================================================= */
  const handleNext = () => {
    stopSpeaking();
    stopListening();

    if (currentIndex >= questions.length - 1) {
      setPhase(PHASE.report);
      return;
    }

    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);
    setAnswer("");
    setEvaluateError("");
    setVoiceError("");

    if (autoRead && questions[nextIndex]) {
      speak(questions[nextIndex].question);
    }
  };

  /* =========================================================
     Voice + text controls
     ========================================================= */
  const handleAnswerChange = (value) => {
    if (stt.listening) stt.stop();
    setAnswer(value);
  };

  const handleToggleMic = () => {
    setVoiceError("");
    if (stt.listening) {
      stt.stop();
      return;
    }
    stopSpeaking();
    stt.start(answer);
  };

  const handleToggleAutoRead = () => {
    setAutoRead((prev) => {
      if (prev) stopSpeaking();
      return !prev;
    });
  };

  /* =========================================================
     Session navigation
     ========================================================= */
  const resetSession = () => {
    stopSpeaking();
    stopListening();
    setQuestions([]);
    setEvaluations([]);
    setCurrentIndex(0);
    setAnswer("");
    setEvaluateError("");
    setVoiceError("");
  };

  const handleExit = () => {
    resetSession();
    setGenerateError("");
    setPhase(PHASE.setup);
  };

  const handleNewSession = () => {
    resetSession();
    setGenerateError("");
    setPhase(PHASE.setup);
  };

  /* =========================================================
     Render
     ========================================================= */
  return (
    <div className="min-h-dvh w-full bg-bg flex flex-col">
      <header className="sticky top-0 z-30 shrink-0 h-14 sm:h-16 px-3 sm:px-5 flex items-center justify-between gap-3 border-b border-border-default bg-bg/90 backdrop-blur">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center shadow-brand-sm shrink-0">
            <Mic className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-semibold text-forest truncate">
              Mock Interview
            </h1>
            <p className="text-[11px] text-text-light truncate">
              Voice practice grounded in your document
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/chats")}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-border-default bg-bg text-[11px] sm:text-xs font-medium text-text-secondary hover:text-primary hover:border-primary/40 hover:bg-primary-fade transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Back to chats</span>
          <span className="sm:hidden">Chats</span>
        </button>
      </header>

      <main className="flex-1 min-h-0">
        {phase === PHASE.setup && (
          <SetupPanel
            source={source}
            sourceError={sourceError}
            onUploadFile={handleSelectSourceFile}
            onClearSource={handleClearSource}
            difficulty={difficulty}
            onChangeDifficulty={setDifficulty}
            numQuestions={numQuestions}
            onChangeNumQuestions={setNumQuestions}
            onStart={handleStart}
            generating={generating}
            error={generateError}
          />
        )}

        {phase === PHASE.interview && currentQuestion && (
          <InterviewView
            docName={source?.fileName || "Your document"}
            difficulty={difficulty}
            questions={questions}
            currentIndex={currentIndex}
            answer={answer}
            onAnswerChange={handleAnswerChange}
            onSubmit={handleSubmit}
            evaluating={evaluating}
            evaluateError={evaluateError}
            evaluation={currentEvaluation}
            onNext={handleNext}
            onExit={handleExit}
            tts={{ supported: ttsSupported, speaking, speak, stop: stopSpeaking }}
            stt={stt}
            voiceError={voiceError}
            onToggleMic={handleToggleMic}
            autoRead={autoRead}
            onToggleAutoRead={handleToggleAutoRead}
          />
        )}

        {phase === PHASE.report && (
          <ReportScreen
            evaluations={completedEvaluations}
            docName={source?.fileName || "Your document"}
            difficulty={difficulty}
            onPracticeAgain={handleStart}
            onNewSession={handleNewSession}
            regenerating={generating}
            error={generateError}
          />
        )}
      </main>
    </div>
  );
}
