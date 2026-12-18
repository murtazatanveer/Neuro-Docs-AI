import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import AccountMenu from "../Common/Components/AccountMenu";
import FloatingNavButton from "../Common/Components/FloatingNavButton";
import SetupPanel from "./components/SetupPanel";
import InterviewView from "./components/InterviewView";
import ReportScreen from "./components/ReportScreen";
import { useSpeechRecognition, useTextToSpeech } from "./hooks/useSpeech";

import {
  generateInterviewQuestions,
  evaluateInterviewAnswer,
  getUiMessage,
} from "../Configuration/api";
import { validateDocumentFile } from "../Common/Utils/documentUpload";

const PHASE = {
  setup: "setup",
  interview: "interview",
  report: "report",
};

const ACTIVE_INTERVIEW_KEY = "neurodocs-active-interview";

function normaliseQuestionsList(rawQuestions, fallbackDifficulty) {
  return (rawQuestions ?? [])
    .map((item) => {
      const isObject = item && typeof item === "object";
      return {
        question: String(
          isObject ? item.question ?? "" : item ?? "",
        ).trim(),
        difficulty: isObject
          ? item.difficulty ||
            (fallbackDifficulty === "mixed" ? "medium" : fallbackDifficulty)
          : fallbackDifficulty,
        topic: isObject ? item.topic || "" : "",
      };
    })
    .filter((item) => item.question.length > 0);
}

function buildResumedState(resumeInterview) {
  if (!resumeInterview) return null;
  const diff = resumeInterview.difficulty || "medium";
  const questions = normaliseQuestionsList(resumeInterview.questions, diff);
  if (questions.length === 0) return null;

  const savedEvals = Array.isArray(resumeInterview.evaluations)
    ? resumeInterview.evaluations
    : [];

  const evaluations = savedEvals.map((ev, index) => ({
    question: questions[index] || {
      question: ev.question || "",
      difficulty: diff,
      topic: "",
    },
    userAnswer: ev.userAnswer || "",
    result: {
      score: ev.score,
      maxScore: ev.maxScore ?? 10,
      correctness: ev.correctness,
      feedback: ev.feedback,
      matchedPoints: ev.matchedPoints || [],
      missingPoints: ev.missingPoints || [],
      referenceAnswer: ev.referenceAnswer || "",
    },
  }));

  const isFinished =
    resumeInterview.status === "completed" ||
    evaluations.length >= questions.length;

  return {
    interviewId: resumeInterview.docId || "",
    source: {
      file: null,
      fileName: resumeInterview.fileName || "Your document",
      size: 0,
      sourceType: "document",
    },
    difficulty: diff,
    numQuestions: questions.length,
    questions,
    evaluations,
    currentIndex: isFinished ? questions.length - 1 : evaluations.length,
    phase: isFinished ? PHASE.report : PHASE.interview,
  };
}

export default function MockInterviewPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const resumed = buildResumedState(location.state?.resumeInterview);

  /* ---------- Dedicated source file for this interview ---------- */
  const [source, setSource] = useState(() => resumed?.source || null);
  const [sourceError, setSourceError] = useState("");
  const [interviewId, setInterviewId] = useState(
    () => resumed?.interviewId || "",
  );

  /* ---------- Configuration ---------- */
  const [difficulty, setDifficulty] = useState(
    () => resumed?.difficulty || "medium",
  );
  const [numQuestions, setNumQuestions] = useState(
    () => resumed?.numQuestions || 5,
  );

  /* ---------- Session ---------- */
  const [phase, setPhase] = useState(() => resumed?.phase || PHASE.setup);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState("");

  const [questions, setQuestions] = useState(() => resumed?.questions || []);
  const [currentIndex, setCurrentIndex] = useState(
    () => resumed?.currentIndex || 0,
  );
  const [evaluations, setEvaluations] = useState(
    () => resumed?.evaluations || [],
  );

  const [answer, setAnswer] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [evaluateError, setEvaluateError] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [autoRead, setAutoRead] = useState(true);

  /* ---------- Speech ---------- */
  const tts = useTextToSpeech();
  const {
    speak,
    stop: stopSpeaking,
    supported: ttsSupported,
    speaking,
    spokenCharIndex,
  } = tts;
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

  /* Redirect to /interview if user reloaded the page mid-interview */
  useEffect(() => {
    try {
      if (location.state?.resumeInterview) {
        /* Clear router state so a browser reload won't re-hydrate stale resume state */
        window.history.replaceState({}, "");
        return;
      }
      if (sessionStorage.getItem(ACTIVE_INTERVIEW_KEY) === "1") {
        sessionStorage.removeItem(ACTIVE_INTERVIEW_KEY);
        navigate("/interview", { replace: true });
      }
    } catch {
      /* sessionStorage unavailable */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Track active interview session in sessionStorage so browser reload redirects to /interview */
  useEffect(() => {
    try {
      if (phase === PHASE.interview) {
        sessionStorage.setItem(ACTIVE_INTERVIEW_KEY, "1");
      } else {
        sessionStorage.removeItem(ACTIVE_INTERVIEW_KEY);
      }
    } catch {
      /* ignore */
    }
    return () => {
      try {
        sessionStorage.removeItem(ACTIVE_INTERVIEW_KEY);
      } catch {
        /* ignore */
      }
    };
  }, [phase]);

  /* Auto-read first resumed question on mount if resuming in-progress session */
  useEffect(() => {
    if (resumed?.phase === PHASE.interview && autoRead && currentQuestion) {
      speak(currentQuestion.question);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        throw new Error(
          getUiMessage(
            response,
            "Failed to generate questions. Please try again.",
          ),
        );
      }

      const generated = normaliseQuestionsList(
        response.data?.questions,
        difficulty,
      );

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
        throw new Error(
          getUiMessage(
            response,
            "Couldn't evaluate your answer. Please try again.",
          ),
        );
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
    navigate("/interview");
  };

  const handleNewSession = () => {
    resetSession();
    setSource(null);
    setGenerateError("");
    setPhase(PHASE.setup);
  };

  /* =========================================================
     Render (no top bar — top-right floating nav + account icon)
     ========================================================= */
  return (
    <div className="min-h-dvh w-full bg-bg flex flex-col font-mono">
      <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-40 flex items-center gap-3">
        <FloatingNavButton activeTab="interview" />
        <AccountMenu />
      </div>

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
            tts={{
              supported: ttsSupported,
              speaking,
              spokenCharIndex,
              speak,
              stop: stopSpeaking,
            }}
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
            onPracticeAgain={source?.file ? handleStart : handleNewSession}
            onNewSession={handleNewSession}
            regenerating={generating}
            error={generateError}
          />
        )}
      </main>
    </div>
  );
}
