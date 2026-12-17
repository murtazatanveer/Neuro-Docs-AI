import { useEffect, useRef } from "react";
import { FileText, X } from "lucide-react";

import AnswerBox from "./AnswerBox";
import FeedbackCard from "./FeedbackCard";
import QuestionCard from "./QuestionCard";
import { prettyDifficulty } from "../utils/format";

export default function InterviewView({
  docName,
  difficulty,
  questions,
  currentIndex,
  answer,
  onAnswerChange,
  onSubmit,
  evaluating,
  evaluateError,
  evaluation,
  onNext,
  onExit,
  tts,
  stt,
  voiceError,
  onToggleMic,
  autoRead,
  onToggleAutoRead,
}) {
  const topRef = useRef(null);
  const question = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [currentIndex]);

  return (
    <div
      ref={topRef}
      className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-5 sm:py-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-primary-fade flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 text-primary" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-text-primary truncate max-w-[220px] sm:max-w-sm">
              {docName}
            </p>
            <p className="text-[11px] text-text-light">
              {prettyDifficulty(difficulty)} difficulty · {questions.length}{" "}
              questions
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-text-secondary hover:text-error hover:bg-error/10 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          End session
        </button>
      </div>

      <QuestionCard
        index={currentIndex}
        total={questions.length}
        question={question}
        tts={tts}
        autoRead={autoRead}
        onToggleAutoRead={onToggleAutoRead}
      />

      {evaluation ? (
        <FeedbackCard
          evaluation={evaluation}
          isLast={isLast}
          onNext={onNext}
        />
      ) : (
        <AnswerBox
          answer={answer}
          onChange={onAnswerChange}
          onSubmit={onSubmit}
          evaluating={evaluating}
          error={evaluateError}
          stt={stt}
          voiceError={voiceError}
          onToggleMic={onToggleMic}
          onStopSpeaking={tts.stop}
        />
      )}
    </div>
  );
}
