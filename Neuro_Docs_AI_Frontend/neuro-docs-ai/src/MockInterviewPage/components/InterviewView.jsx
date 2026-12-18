import { useEffect, useRef } from "react";

import SourceIcon from "../../Common/Components/SourceIcon";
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
      className="mx-auto w-full max-w-3xl px-4 sm:px-6 pt-16 pb-8 sm:py-12"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <SourceIcon
            type="document"
            size={28}
            className="w-7 h-7 rounded-lg"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold leading-normal text-text-primary truncate max-w-56 sm:max-w-sm">
              {docName}
            </p>
            <p className="text-xs font-normal leading-normal text-text-light tabular-nums">
              {prettyDifficulty(difficulty)} difficulty · {questions.length}{" "}
              questions
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="px-4 py-1.5 rounded-full border border-border-default bg-card text-xs font-medium leading-none text-text-secondary hover:text-error hover:border-error/40 hover:bg-error-bg active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 cursor-pointer"
        >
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
          key={currentIndex}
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
