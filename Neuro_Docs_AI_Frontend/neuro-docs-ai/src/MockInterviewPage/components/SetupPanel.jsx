import { X } from "lucide-react";

import BrandMark from "../../Common/Components/BrandMark";
import SourceIcon from "../../Common/Components/SourceIcon";
import TextType from "../../Common/Components/TextType/TextType";
import UploadDropzone from "../../Common/Components/UploadDropzone";
import { formatFileSize } from "../../Common/Utils/documentUpload";

const INTRO_TEXT =
  "Upload the document you want to be interviewed on, pick your difficulty, and practice answering questions read aloud by your browser.";

const DIFFICULTIES = [
  {
    id: "easy",
    label: "Easy",
    desc: "Fundamentals and definitions",
  },
  {
    id: "medium",
    label: "Medium",
    desc: "Applied understanding",
  },
  {
    id: "hard",
    label: "Hard",
    desc: "Deep reasoning and trade-offs",
  },
  {
    id: "mixed",
    label: "Mixed",
    desc: "A balanced blend of all levels",
  },
];

const QUESTION_PRESETS = [3, 5, 10, 15];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Grounded in your upload",
    desc: "Questions are built strictly from the document you upload here",
  },
  {
    step: "02",
    title: "Listen to each question",
    desc: "Questions are read aloud automatically using your browser's voice",
  },
  {
    step: "03",
    title: "Answer by voice or text",
    desc: "Speak naturally or type — your answer is scored right away",
  },
  {
    step: "04",
    title: "Get a final report",
    desc: "Review your overall score and clear feedback for every answer",
  },
];

export default function SetupPanel({
  source,
  sourceError,
  onUploadFile,
  onClearSource,
  difficulty,
  onChangeDifficulty,
  numQuestions,
  onChangeNumQuestions,
  onStart,
  generating,
  error,
}) {
  const busy = generating;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-10 sm:py-12">
      {/* Project logo + project name + typewriter intro card */}
      <div className="flex flex-col items-center text-center animate-fade-up">
        <BrandMark
          stacked
          logoFirst
          logoSize={96}
          textClassName="text-4xl sm:text-5xl"
          className="justify-center"
        />

        <div className="mt-6 w-full max-w-2xl rounded-xl border border-border-default bg-card shadow-card px-6 py-5 text-left">
          <TextType
            text={INTRO_TEXT}
            as="p"
            loop={false}
            typingSpeed={24}
            showCursor
            cursorStyle="bar"
            className="text-sm font-normal leading-normal text-text-secondary min-h-[3rem]"
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 items-start">
        {/* ================= Configuration ================= */}
        <div className="rounded-xl border border-border-default bg-card shadow-card p-5 sm:p-6">
          {/* ---- 1. Source ---- */}
          <SectionHeading step="1" title="Add your document" />

          {source ? (
            <div className="mt-3">
              <div className="rounded-xl border border-primary/30 bg-primary-fade p-4">
                <div className="flex items-center gap-3">
                  <SourceIcon
                    type="document"
                    size={28}
                    className="w-7 h-7 rounded-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold leading-normal text-text-primary">
                      {source.fileName}
                    </p>
                    <p className="truncate text-xs font-normal leading-normal text-text-secondary tabular-nums">
                      {formatFileSize(source.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClearSource}
                    disabled={generating}
                    aria-label="Remove source"
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-text-light hover:text-error hover:bg-error-bg active:scale-[0.97] transition-[background-color,color,transform] duration-150 disabled:opacity-50 cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={onClearSource}
                disabled={generating}
                className="mt-2 text-xs font-medium text-brand hover:underline transition-colors duration-150 disabled:opacity-50 cursor-pointer"
              >
                Choose a different document
              </button>
            </div>
          ) : (
            <div className="mt-3">
              <UploadDropzone
                onFiles={(files) => onUploadFile(files[0])}
                disabled={busy}
                multiple={false}
                compact
                title="Drop your document here, or click to browse"
                hint="Supports PDF, DOCX, TXT, and MD (up to 12 MB)"
                icon={
                  <SourceIcon
                    type="document"
                    size={40}
                    className="w-10 h-10 rounded-lg mx-auto mb-3"
                  />
                }
              />
            </div>
          )}

          {sourceError && (
            <div
              role="alert"
              aria-live="polite"
              className="mt-3 rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
            >
              {sourceError}
            </div>
          )}

          {/* ---- 2. Difficulty ---- */}
          <div className="mt-6">
            <SectionHeading step="2" title="Difficulty level" />
            <div className="mt-3 grid grid-cols-2 gap-3">
              {DIFFICULTIES.map((item) => {
                const active = item.id === difficulty;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeDifficulty(item.id)}
                    aria-pressed={active}
                    className={`rounded-lg border px-4 py-3 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                      active
                        ? "border-primary bg-primary-fade"
                        : "border-border-default bg-bg hover:border-primary/40"
                    }`}
                  >
                    <span
                      className={`block text-sm font-bold leading-normal ${
                        active ? "text-brand" : "text-text-primary"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="mt-1 block text-xs font-normal leading-normal text-text-secondary">
                      {item.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ---- 3. Number of questions ---- */}
          <div className="mt-6">
            <div className="flex items-center justify-between gap-3">
              <SectionHeading step="3" title="Number of questions" />
              <span className="text-sm font-bold text-brand tabular-nums">
                {numQuestions}
              </span>
            </div>

            <input
              type="range"
              min={1}
              max={20}
              step={1}
              value={numQuestions}
              onChange={(e) => onChangeNumQuestions(Number(e.target.value))}
              aria-label="Number of questions"
              className="mt-3 w-full accent-primary cursor-pointer"
            />

            <div className="mt-3 flex flex-wrap gap-2">
              {QUESTION_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChangeNumQuestions(preset)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium leading-none border tabular-nums transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] cursor-pointer ${
                    numQuestions === preset
                      ? "border-primary bg-primary text-white"
                      : "border-border-default bg-bg text-text-secondary hover:border-primary hover:text-brand"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="mt-5 rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
            >
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={onStart}
            disabled={!source || generating}
            className={`mt-6 w-full inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-medium leading-none transition-[background-color,transform] duration-150 ${
              !source || generating
                ? "bg-disabled-bg text-disabled-text cursor-not-allowed"
                : "bg-primary hover:bg-primary-dark text-white active:scale-[0.97] cursor-pointer"
            }`}
          >
            {generating
              ? "Generating questions from your document…"
              : "Start mock interview"}
          </button>

          {source && !generating && (
            <p className="mt-3 text-xs font-normal text-text-light text-center truncate">
              Questions will come only from &ldquo;{source.fileName}&rdquo;
            </p>
          )}
        </div>

        {/* ================= How it works ================= */}
        <aside className="rounded-xl border border-border-default bg-card shadow-card p-5 sm:p-6">
          <h2 className="text-sm font-bold leading-normal text-text-primary">
            How the session works
          </h2>

          <ol className="mt-4 space-y-4">
            {HOW_IT_WORKS.map((item) => (
              <li key={item.title} className="flex gap-3">
                <span className="text-xs font-bold text-brand tabular-nums shrink-0 mt-0.5">
                  {item.step}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold leading-normal text-text-primary">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs font-normal leading-normal text-text-secondary">
                    {item.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-5 rounded-xl border border-primary/25 bg-primary-fade px-4 py-3">
            <p className="text-xs font-normal leading-normal text-brand">
              <span className="font-bold">Tip:</span> Voice features work best
              in Chrome or Edge with microphone permission allowed. You can
              always fall back to typing.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SectionHeading({ step, title }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-5 h-5 rounded bg-house text-white text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
        {step}
      </span>
      <h2 className="text-sm font-bold leading-normal text-text-primary">
        {title}
      </h2>
    </div>
  );
}
