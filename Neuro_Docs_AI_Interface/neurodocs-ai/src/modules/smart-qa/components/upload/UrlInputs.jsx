import { useState } from "react";
import { CirclePlay, Globe, Link2, Plus } from "lucide-react";

export default function UrlInputs({ onAddUrl }) {
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");

  const handleWebsiteSubmit = (event) => {
    event.preventDefault();
    const trimmed = websiteUrl.trim();

    if (!trimmed) {
      return;
    }

    onAddUrl(trimmed, "url");
    setWebsiteUrl("");
  };

  const handleYoutubeSubmit = (event) => {
    event.preventDefault();
    const trimmed = youtubeUrl.trim();

    if (!trimmed) {
      return;
    }

    onAddUrl(trimmed, "youtube");
    setYoutubeUrl("");
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <form onSubmit={handleWebsiteSubmit} className="space-y-2">
        <label
          htmlFor="website-url"
          className="flex items-center gap-2 text-sm font-medium text-light-text-primary dark:text-dark-text-primary"
        >
          <Globe size={16} className="text-primary-accent" />
          Website URL
        </label>
        <div className="flex gap-2">
          <input
            id="website-url"
            type="url"
            value={websiteUrl}
            onChange={(event) => setWebsiteUrl(event.target.value)}
            placeholder="https://example.com/article"
            className="h-10 min-w-0 flex-1 rounded-xl border border-light-border bg-light-bg-input px-3 text-sm text-light-text-primary transition-all duration-200 placeholder:text-light-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 dark:border-dark-border dark:bg-dark-bg-input dark:text-dark-text-primary dark:placeholder:text-dark-text-tertiary"
          />
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-primary-dark px-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-primary-dark-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 dark:bg-transparent dark:text-primary-accent dark:ring-1 dark:ring-primary-accent dark:hover:bg-primary-accent/10"
          >
            <Plus size={16} />
            Add
          </button>
        </div>
      </form>

      <form onSubmit={handleYoutubeSubmit} className="space-y-2">
        <label
          htmlFor="youtube-url"
          className="flex items-center gap-2 text-sm font-medium text-light-text-primary dark:text-dark-text-primary"
        >
          <CirclePlay size={16} className="text-status-error" />
          YouTube URL
        </label>
        <div className="flex gap-2">
          <input
            id="youtube-url"
            type="url"
            value={youtubeUrl}
            onChange={(event) => setYoutubeUrl(event.target.value)}
            placeholder="https://youtube.com/watch?v=..."
            className="h-10 min-w-0 flex-1 rounded-xl border border-light-border bg-light-bg-input px-3 text-sm text-light-text-primary transition-all duration-200 placeholder:text-light-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 dark:border-dark-border dark:bg-dark-bg-input dark:text-dark-text-primary dark:placeholder:text-dark-text-tertiary"
          />
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-primary-dark px-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-primary-dark-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 dark:bg-transparent dark:text-primary-accent dark:ring-1 dark:ring-primary-accent dark:hover:bg-primary-accent/10"
          >
            <Link2 size={16} />
            Add
          </button>
        </div>
      </form>
    </div>
  );
}
