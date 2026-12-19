import { ArrowRight } from "lucide-react";
import type { PromptTemplate } from "../types";

interface TemplatesViewProps {
  templates: PromptTemplate[];
  selectedId: string;
  onUseTemplate: (template: PromptTemplate) => void;
}

export function TemplatesView({
  templates,
  selectedId,
  onUseTemplate,
}: TemplatesViewProps) {
  return (
    <section aria-label="Prompt Library">
      <div className="mb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink font-display">
            Prompt Library
          </h1>
          <p className="mt-1 text-sm text-ink-secondary max-w-2xl">
            Reusable LinkedIn hook and structure blueprints bound from{" "}
            <span className="font-mono text-[13px] text-ink">application.properties</span> via{" "}
            <span className="font-mono text-[13px] text-ink">@ConfigurationProperties</span>.
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-ink-secondary whitespace-nowrap shrink-0">
          {templates.length} active templates
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => {
          const isActive = template.id === selectedId;
          return (
            <article
              key={template.id}
              className={`bg-surface border rounded-lg p-5 flex flex-col h-full transition-colors ${
                isActive ? "border-linkedin" : "border-hairline"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-semibold text-ink font-display leading-snug">
                  {template.name}
                </h2>
                <span className="text-xs font-mono tabular-nums text-ink-muted whitespace-nowrap shrink-0 pt-0.5">
                  {template.foldTargetChars}c fold
                </span>
              </div>

              <div className="mt-1 flex items-center gap-1.5 text-xs text-ink-secondary">
                <span>{template.hookType}</span>
                <span aria-hidden="true">·</span>
                <span>{template.category}</span>
              </div>

              <p className="mt-3 text-sm text-ink leading-relaxed">
                {template.description}
              </p>

              <div className="mt-4 pt-3 border-t border-hairline/80">
                <p className="text-xs font-medium text-ink-secondary mb-1">Structure</p>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {template.structure}
                </p>
              </div>

              <div className="mt-auto pt-4 flex items-center justify-between gap-3">
                <span className="text-[11px] font-mono text-ink-muted truncate">
                  id: {template.id}
                </span>
                <button
                  type="button"
                  onClick={() => onUseTemplate(template)}
                  className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-linkedin bg-linkedin-tint hover:bg-[#DCEBFA] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin"
                >
                  <span>Use template</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
