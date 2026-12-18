import { Check } from "lucide-react";
import { LANDING_BG } from "../utils/helpers";
import { STARTER_PROMPTS } from "../utils/constants";
import BrandMark from "../../Common/Components/BrandMark";
import SourceIcon from "../../Common/Components/SourceIcon";

export function EmptyChatState({ onPickSource }) {
  return (
    <div
      className={`min-h-full flex items-center justify-center px-4 sm:px-6 py-12 ${LANDING_BG}`}
    >
      <div className="w-full max-w-xl text-center animate-fade-up">
        <BrandMark
          textClassName="text-3xl sm:text-4xl"
          logoSize={64}
          stacked
          className="mb-5 justify-center"
        />
        <h2 className="text-2xl font-bold text-brand leading-normal text-balance">
          Add a source to begin
        </h2>
        <p className="mt-2 text-sm font-normal text-text-secondary leading-normal">
          NeuroDocs AI answers from the source attached to this chat
        </p>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
          <SourceCard
            type="document"
            title="Document"
            desc="PDF, DOCX, TXT, MD"
            onClick={() => onPickSource("document")}
          />
          <SourceCard
            type="website"
            title="Website"
            desc="Paste a website URL"
            onClick={() => onPickSource("website")}
          />
          <SourceCard
            type="youtube"
            title="YouTube"
            desc="Paste a video link"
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
      className={`min-h-full flex items-center justify-center px-4 sm:px-6 py-12 ${LANDING_BG}`}
    >
      <div className="w-full max-w-md text-center animate-fade-up">
        <div
          className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center mx-auto mb-4"
          aria-hidden="true"
        >
          <Check className="w-5 h-5" strokeWidth={1.5} />
        </div>
        <h2 className="text-xl font-bold leading-normal text-brand text-balance">
          Source ready
        </h2>
        <p className="mt-2 text-sm font-normal leading-normal text-text-secondary">
          Ask a question below, or start with one of these
        </p>
        <div className="mt-6 flex flex-col gap-2">
          {STARTER_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPickPrompt(p)}
              className="px-4 py-3 rounded-xl bg-card shadow-card border border-border-default text-sm font-normal text-text-primary text-left hover:border-primary hover:text-brand transition-[border-color,color] duration-150 cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SourceCard({ type, title, desc, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group p-5 rounded-xl bg-card shadow-card border border-border-default hover:border-primary transition-colors duration-150 text-left cursor-pointer"
    >
      <SourceIcon type={type} size={40} className="w-10 h-10 rounded-lg mb-3" />
      <div className="text-sm font-bold leading-normal text-text-primary">
        {title}
      </div>
      <div className="text-xs font-normal leading-normal text-text-secondary mt-1">
        {desc}
      </div>
    </button>
  );
}
