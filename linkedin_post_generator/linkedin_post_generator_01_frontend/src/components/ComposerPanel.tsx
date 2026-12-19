import { useState } from "react";
import { AlertCircle, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import type { PromptTemplate } from "../types";

export interface ComposerFormState {
  topic: string;
  audience: string;
  tone: string;
  keyTakeaway: string;
  authorName: string;
  authorHeadline: string;
  includeCallToAction: boolean;
  includeHashtags: boolean;
}

interface ComposerPanelProps {
  selectedTemplate: PromptTemplate | null;
  form: ComposerFormState;
  onChange: (patch: Partial<ComposerFormState>) => void;
  showImageAttachment: boolean;
  onToggleImageAttachment: () => void;
  onSubmit: () => void;
  isGenerating: boolean;
  errorMessage: string | null;
  fieldErrors: Record<string, string>;
}

const TONE_OPTIONS = [
  "Crisp, candid, and authoritative",
  "Warm, grounded, and conversational",
  "Analytical and data-backed",
  "Short, punchy, and pragmatic",
];

export function ComposerPanel({
  selectedTemplate,
  form,
  onChange,
  showImageAttachment,
  onToggleImageAttachment,
  onSubmit,
  isGenerating,
  errorMessage,
  fieldErrors,
}: ComposerPanelProps) {
  const [showAuthorOptions, setShowAuthorOptions] = useState(false);

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="bg-surface border border-hairline rounded-lg p-5 flex flex-col gap-4 h-full"
    >
      <div className="flex items-start justify-between gap-3 border-b border-hairline pb-3.5">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-ink font-display">
            Compose Post
          </h2>
          {selectedTemplate ? (
            <p className="mt-0.5 text-xs text-ink-secondary leading-relaxed">
              {selectedTemplate.name}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              {selectedTemplate.hookType}
            </p>
          ) : (
            <p className="mt-0.5 text-xs text-ink-secondary">
              Select a template above to shape your hook and structure.
            </p>
          )}
        </div>
        {selectedTemplate && (
          <span className="text-xs font-mono tabular-nums text-ink-muted whitespace-nowrap shrink-0 pt-0.5">
            Fold ~{selectedTemplate.foldTargetChars} chars
          </span>
        )}
      </div>

      {selectedTemplate && (
        <div className="bg-surface-muted border border-hairline/80 rounded-md px-3.5 py-2.5">
          <p className="text-xs font-medium text-ink">Template blueprint</p>
          <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
            {selectedTemplate.structure}
          </p>
        </div>
      )}

      {/* Topic */}
      <div>
        <div className="flex items-baseline justify-between gap-2 mb-1.5">
          <label htmlFor="post-topic" className="text-sm font-medium text-ink">
            Topic or core thesis
          </label>
          <span className="text-[11px] font-mono tabular-nums text-ink-muted">
            {form.topic.length}/300
          </span>
        </div>
        <textarea
          id="post-topic"
          rows={3}
          maxLength={300}
          value={form.topic}
          onChange={(e) => onChange({ topic: e.target.value })}
          placeholder="e.g., Why platform teams should measure cognitive load instead of ticket velocity"
          className={`w-full rounded-md border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin resize-y ${
            fieldErrors.topic ? "border-[#B42318]" : "border-hairline"
          }`}
        />
        {fieldErrors.topic && (
          <p className="mt-1 text-xs text-[#B42318]">{fieldErrors.topic}</p>
        )}
      </div>

      {/* Audience & Tone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="post-audience" className="block text-sm font-medium text-ink mb-1.5">
            Target audience
          </label>
          <input
            id="post-audience"
            type="text"
            maxLength={200}
            value={form.audience}
            onChange={(e) => onChange({ audience: e.target.value })}
            placeholder="Engineering Managers & Staff Engineers"
            className="w-full rounded-md border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin"
          />
        </div>

        <div>
          <label htmlFor="post-tone" className="block text-sm font-medium text-ink mb-1.5">
            Voice &amp; tone
          </label>
          <select
            id="post-tone"
            value={form.tone}
            onChange={(e) => onChange({ tone: e.target.value })}
            className="w-full rounded-md border border-hairline bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin"
          >
            {TONE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Concrete Detail */}
      <div>
        <div className="flex items-baseline justify-between gap-2 mb-1.5">
          <label htmlFor="post-takeaway" className="text-sm font-medium text-ink">
            Specific proof or takeaway <span className="text-ink-muted font-normal">(optional)</span>
          </label>
          <span className="text-[11px] font-mono tabular-nums text-ink-muted">
            {form.keyTakeaway.length}/600
          </span>
        </div>
        <textarea
          id="post-takeaway"
          rows={2}
          maxLength={600}
          value={form.keyTakeaway}
          onChange={(e) => onChange({ keyTakeaway: e.target.value })}
          placeholder="Add a real metric, team lesson, or concrete constraint to ground the draft."
          className="w-full rounded-md border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin resize-y"
        />
      </div>

      {/* Options Row */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-0.5 text-sm text-ink">
        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.includeCallToAction}
            onChange={(e) => onChange({ includeCallToAction: e.target.checked })}
            className="w-4 h-4 rounded border-hairline accent-linkedin"
          />
          <span>Closing question</span>
        </label>

        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.includeHashtags}
            onChange={(e) => onChange({ includeHashtags: e.target.checked })}
            className="w-4 h-4 rounded border-hairline accent-linkedin"
          />
          <span>Hashtags</span>
        </label>

        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showImageAttachment}
            onChange={onToggleImageAttachment}
            className="w-4 h-4 rounded border-hairline accent-linkedin"
          />
          <span>Sample image</span>
        </label>
      </div>

      {/* Collapsible Author Header Fields */}
      <div className="border-t border-hairline pt-3">
        <button
          type="button"
          onClick={() => setShowAuthorOptions((prev) => !prev)}
          className="w-full flex items-center justify-between text-xs font-medium text-ink-secondary hover:text-ink transition-colors py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin rounded-sm"
        >
          <span>Author header settings ({form.authorName || "Default"})</span>
          {showAuthorOptions ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showAuthorOptions && (
          <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="author-name" className="block text-xs font-medium text-ink-secondary mb-1">
                Display name
              </label>
              <input
                id="author-name"
                type="text"
                maxLength={120}
                value={form.authorName}
                onChange={(e) => onChange({ authorName: e.target.value })}
                className="w-full rounded-md border border-hairline bg-surface px-2.5 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin"
              />
            </div>
            <div>
              <label htmlFor="author-headline" className="block text-xs font-medium text-ink-secondary mb-1">
                Headline
              </label>
              <input
                id="author-headline"
                type="text"
                maxLength={220}
                value={form.authorHeadline}
                onChange={(e) => onChange({ authorHeadline: e.target.value })}
                className="w-full rounded-md border border-hairline bg-surface px-2.5 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin"
              />
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-[#F0B4AE] bg-[#FEF3F2] px-3.5 py-2.5 text-xs text-[#8A1C13]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B42318]" />
          <p className="leading-relaxed">{errorMessage}</p>
        </div>
      )}

      {/* Submit */}
      <div className="mt-auto pt-2 flex items-center justify-between gap-3">
        <p className="text-xs text-ink-muted">
          Output opens directly in the feed card preview.
        </p>
        <button
          type="submit"
          disabled={isGenerating || !selectedTemplate}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-linkedin px-5 py-2.5 text-sm font-semibold text-white hover:bg-linkedin-hover disabled:opacity-55 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin focus-visible:ring-offset-2"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Generating…</span>
            </>
          ) : (
            <span>Generate Post</span>
          )}
        </button>
      </div>
    </form>
  );
}
