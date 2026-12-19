import type { PromptTemplate } from "../types";

interface TemplateStripProps {
  templates: PromptTemplate[];
  selectedId: string;
  onSelect: (template: PromptTemplate) => void;
  isLoading: boolean;
}

export function TemplateStrip({
  templates,
  selectedId,
  onSelect,
  isLoading,
}: TemplateStripProps) {
  if (isLoading) {
    return (
      <div className="bg-surface border border-hairline rounded-lg p-3">
        <div className="flex gap-3 overflow-x-auto pb-1">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[68px] min-w-[196px] rounded-md bg-surface-muted border border-hairline/60 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Prompt template selector"
      className="bg-surface border border-hairline rounded-lg px-4 py-3"
    >
      <div className="flex items-baseline justify-between gap-4 mb-2.5">
        <h2 className="text-sm font-semibold text-ink font-display">
          Hook &amp; Structure Templates
        </h2>
        <span className="text-xs text-ink-secondary font-mono tabular-nums whitespace-nowrap shrink-0">
          {templates.length} loaded from properties
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Choose a post template"
        className="template-strip flex gap-2.5 overflow-x-auto pb-1.5"
      >
        {templates.map((template) => {
          const active = template.id === selectedId;
          return (
            <button
              key={template.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(template)}
              className={`group text-left min-w-[198px] shrink-0 rounded-md px-3.5 py-2.5 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin focus-visible:ring-offset-1 ${
                active
                  ? "bg-linkedin-tint border-linkedin text-ink"
                  : "bg-surface border-hairline hover:bg-surface-muted hover:border-[#C5C2BC] text-ink"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-sm font-semibold leading-tight whitespace-nowrap truncate ${
                    active ? "text-linkedin-hover" : "text-ink"
                  }`}
                >
                  {template.name}
                </span>
                <span
                  className={`text-[11px] font-mono tabular-nums whitespace-nowrap shrink-0 ${
                    active ? "text-linkedin" : "text-ink-muted"
                  }`}
                >
                  {template.foldTargetChars}c
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-ink-secondary truncate">
                <span className="truncate">{template.hookType}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{template.category}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
