import { Plus, Sparkles, Check, FileText, Link2, Video } from "lucide-react";
import { LANDING_BG } from "../utils/helpers";
import { STARTER_PROMPTS } from "../utils/constants";

export function NoChatState({ onNewChat }) {
  return (
    <div
      className={`min-h-full flex items-center justify-center px-6 py-10 ${LANDING_BG}`}
    >
      <div className="max-w-md text-center animate-fade-up">
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-5 shadow-brand-md">
          <Sparkles className="w-7 h-7 text-white" />
        </div>
        <h2 className="text-xl sm:text-2xl font-semibold text-primary">
          Chat with your own content
        </h2>
        <p className="mt-2 text-sm text-text-secondary leading-relaxed">
          Upload a document, paste a website link or add a YouTube video, then
          ask questions in plain language. Answers come only from what you
          provide.
        </p>
        <button
          onClick={onNewChat}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark active:scale-[0.98] text-white text-sm font-semibold transition-all duration-150 shadow-brand-sm hover:shadow-brand-md"
        >
          <Plus className="w-4 h-4" />
          Start a new chat
        </button>
      </div>
    </div>
  );
}

export function EmptyChatState({ onPickSource }) {
  return (
    <div
      className={`min-h-full flex items-center justify-center px-4 sm:px-6 py-10 ${LANDING_BG}`}
    >
      <div className="w-full max-w-lg text-center animate-fade-up">
        <div className="w-16 h-16 rounded-2xl bg-primary-fade border border-primary/20 flex items-center justify-center mx-auto mb-5">
          <Sparkles className="w-7 h-7 text-primary" />
        </div>
        <h2 className="text-xl sm:text-2xl font-semibold text-primary">
          Add a source to begin
        </h2>
        <p className="mt-2 text-sm text-text-secondary leading-relaxed">
          NeuroDocs AI answers only from{" "}
          <span className="text-primary font-medium">your content</span>. Pick
          how you'd like to add it.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
          <SourceCard
            icon={FileText}
            title="Document"
            desc="PDF, DOCX, TXT"
            onClick={() => onPickSource("document")}
          />
          <SourceCard
            icon={Link2}
            title="Website"
            desc="Paste a URL"
            onClick={() => onPickSource("website")}
          />
          <SourceCard
            icon={Video}
            title="YouTube"
            desc="Video link"
            onClick={() => onPickSource("youtube")}
          />
        </div>
      </div>
    </div>
  );
}

export function ReadyEmptyState({ onPickPrompt }) {
  return (
    <div
      className={`min-h-full flex items-center justify-center px-4 sm:px-6 py-10 ${LANDING_BG}`}
    >
      <div className="w-full max-w-md text-center animate-fade-up">
        <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4 shadow-brand-md">
          <Check className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-lg sm:text-xl font-semibold text-primary">
          Source ready
        </h2>
        <p className="mt-1.5 text-sm text-text-secondary">
          You can now ask questions in plain language.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          {STARTER_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => onPickPrompt(p)}
              className="px-4 py-2.5 rounded-xl border border-border-default bg-bg text-sm text-text-primary text-left hover:border-primary hover:bg-primary-fade hover:text-primary active:scale-[0.99] transition-all duration-150"
            >
              {p}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SourceCard({ icon: Icon, title, desc, onClick }) {
  return (
    <button
      onClick={onClick}
      className="group p-3.5 rounded-xl border border-border-default bg-bg hover:border-primary hover:bg-primary-fade hover:-translate-y-0.5 hover:shadow-brand-md active:translate-y-0 transition-all duration-150 text-left"
    >
      <span className="w-9 h-9 rounded-lg bg-primary-fade group-hover:bg-white flex items-center justify-center mb-2.5 transition-colors">
        <Icon className="w-5 h-5 text-primary" />
      </span>
      <div className="text-sm font-medium text-text-primary">{title}</div>
      <div className="text-xs text-text-secondary mt-0.5">{desc}</div>
    </button>
  );
}
