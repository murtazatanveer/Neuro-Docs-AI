import {
  AlertCircle,
  BarChart3,
  Check,
  FileText,
  ListChecks,
  Loader2,
  Mic,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";

import UploadDropzone from "../../Common/UploadDropzone";
import { formatFileSize } from "../../Common/documentUpload";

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
    icon: FileText,
    title: "Grounded in your upload",
    desc: "Questions are built only from the document or web page you provide here.",
  },
  {
    icon: Volume2,
    title: "Listen to each question",
    desc: "Questions are read aloud automatically using your browser's voice.",
  },
  {
    icon: Mic,
    title: "Answer by voice or text",
    desc: "Speak naturally or type — your answer is scored instantly.",
  },
  {
    icon: BarChart3,
    title: "Get a final report",
    desc: "See your overall score and detailed feedback for every answer.",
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
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-7 sm:py-10">
      <div className="animate-fade-up">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fade border border-primary/20 text-primary text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          Document-grounded practice
        </div>
        <h1 className="mt-3 text-2xl sm:text-3xl font-semibold text-forest">
          Set up your mock interview
        </h1>
        <p className="mt-1.5 text-sm text-text-secondary max-w-2xl leading-relaxed">
          Upload the document you want to be interviewed on, or ingest a web
          page. Then choose a difficulty and practice answering questions read
          aloud by your browser.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-4 sm:gap-5 items-start">
        {/* ================= Configuration ================= */}
        <div className="rounded-2xl border border-border-default bg-card shadow-brand-sm p-4 sm:p-6">
          {/* ---- 1. Source ---- */}
          <SectionHeading step="1" title="Add your document" />

          {source ? (
            <div className="mt-3">
              <div className="rounded-xl border border-primary/30 bg-primary-fade p-3.5">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text-primary">
                      {source.fileName}
                    </p>
                    <p className="truncate text-[11px] text-text-secondary">
                      Ready to upload · {formatFileSize(source.size)}
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-primary/25 bg-white px-2 py-0.5 text-[10px] font-semibold text-primary shrink-0">
                    <Check className="w-3 h-3" />
                    Ready
                  </span>
                  <button
                    type="button"
                    onClick={onClearSource}
                    disabled={generating}
                    aria-label="Remove source"
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-text-light hover:text-error hover:bg-error/10 transition-colors disabled:opacity-50"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={onClearSource}
                disabled={generating}
                className="mt-2 text-[11px] font-semibold text-primary hover:text-primary-dark transition-colors disabled:opacity-50"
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
                title="Drop your document here"
                hint="or click to browse · PDF, DOCX, TXT, MD · up to 12 MB"
              />
            </div>
          )}

          {sourceError && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{sourceError}</span>
            </div>
          )}

          {/* ---- 2. Difficulty ---- */}
          <div className="mt-6">
            <SectionHeading step="2" title="Difficulty level" />
            <div className="mt-3 grid grid-cols-2 gap-2">
              {DIFFICULTIES.map((item) => {
                const active = item.id === difficulty;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeDifficulty(item.id)}
                    aria-pressed={active}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-all duration-150 ${
                      active
                        ? "border-primary/40 bg-primary-fade shadow-brand-sm"
                        : "border-border-default bg-bg hover:border-primary/30 hover:bg-bg-light"
                    }`}
                  >
                    <span
                      className={`block text-sm font-semibold ${
                        active ? "text-primary" : "text-text-primary"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-text-secondary">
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
              <span className="text-sm font-semibold text-primary">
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

            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUESTION_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChangeNumQuestions(preset)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    numQuestions === preset
                      ? "border-primary bg-primary text-white"
                      : "border-border-default bg-bg text-text-secondary hover:border-primary/40 hover:text-primary"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={onStart}
            disabled={!source || generating}
            className={`mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all duration-150 ${
              !source || generating
                ? "bg-disabled-bg text-disabled-text cursor-not-allowed"
                : "bg-primary hover:bg-primary-dark text-white shadow-brand-sm hover:shadow-brand-md active:scale-[0.99]"
            }`}
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating questions from your document…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Start Mock Interview
              </>
            )}
          </button>

          {source && !generating && (
            <p className="mt-2 text-[11px] text-text-light text-center truncate">
              Questions will come only from “{source.fileName}”
            </p>
          )}
        </div>

        {/* ================= How it works ================= */}
        <aside className="rounded-2xl border border-border-default bg-bg-light p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-fade flex items-center justify-center">
              <ListChecks className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-sm font-semibold text-text-primary">
              How the session works
            </h2>
          </div>

          <ol className="mt-4 space-y-4">
            {HOW_IT_WORKS.map((item, index) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex gap-3">
                  <div className="relative shrink-0">
                    <span className="w-8 h-8 rounded-lg bg-white border border-border-default flex items-center justify-center">
                      <Icon className="w-4 h-4 text-primary" />
                    </span>
                    {index < HOW_IT_WORKS.length - 1 && (
                      <span className="absolute left-1/2 top-9 -translate-x-1/2 w-px h-4 bg-border-default" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-text-primary">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-text-secondary">
                      {item.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-5 rounded-xl border border-tea-200 bg-tea-50 px-3 py-2.5">
            <p className="text-[11px] leading-relaxed text-text-secondary">
              <span className="font-semibold text-forest">Tip:</span> voice
              features work best in Chrome or Edge with microphone permission
              allowed. You can always fall back to typing.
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
      <span className="w-5 h-5 rounded-md bg-forest text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
        {step}
      </span>
      <h2 className="text-sm font-semibold text-text-primary">{title}</h2>
    </div>
  );
}
