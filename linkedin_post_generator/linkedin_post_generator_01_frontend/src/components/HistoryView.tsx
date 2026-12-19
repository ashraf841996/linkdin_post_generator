import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { LinkedInPost, PromptTemplate } from "../types";
import { LinkedInFeedCard } from "./LinkedInFeedCard";

interface HistoryViewProps {
  posts: LinkedInPost[];
  templates: PromptTemplate[];
  onStartNew: () => void;
  onCopyText: (text: string, key: string) => void;
  copiedKey: string | null;
}

export function HistoryView({
  posts,
  templates,
  onStartNew,
  onCopyText,
  copiedKey,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [templateFilter, setTemplateFilter] = useState("all");
  const [selectedPostId, setSelectedPostId] = useState<number | null>(
    posts[0]?.id ?? null
  );
  const [expanded, setExpanded] = useState(true);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (templateFilter !== "all" && post.templateId !== templateFilter) {
        return false;
      }
      if (!query) return true;
      return (
        post.topic.toLowerCase().includes(query) ||
        post.content.toLowerCase().includes(query) ||
        post.templateName.toLowerCase().includes(query)
      );
    });
  }, [posts, searchQuery, templateFilter]);

  const activePost =
    filteredPosts.find((p) => p.id === selectedPostId) ?? filteredPosts[0] ?? null;

  return (
    <section aria-label="Generated Post History">
      <div className="mb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink font-display">
            Saved Drafts
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Review, filter, and copy previously generated LinkedIn posts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topic or text"
              aria-label="Search saved drafts"
              className="w-52 rounded-md border border-hairline bg-surface pl-9 pr-3 py-1.5 text-sm text-ink placeholder:text-ink-muted/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin"
            />
          </div>

          <select
            value={templateFilter}
            onChange={(e) => setTemplateFilter(e.target.value)}
            aria-label="Filter by template"
            className="rounded-md border border-hairline bg-surface px-3 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin"
          >
            <option value="all">All templates</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="bg-surface border border-hairline rounded-lg px-6 py-12 text-center">
          <h2 className="text-base font-semibold text-ink font-display">
            No matching posts found
          </h2>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Try clearing your filter or generate a new LinkedIn draft from the Composer.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-4 inline-flex items-center justify-center rounded-md bg-linkedin px-4 py-2 text-sm font-semibold text-white hover:bg-linkedin-hover transition-colors whitespace-nowrap"
          >
            Open Composer
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 bg-surface border border-hairline rounded-lg divide-y divide-hairline overflow-hidden">
            {filteredPosts.map((post) => {
              const selected = activePost?.id === post.id;
              return (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => setSelectedPostId(post.id)}
                  className={`w-full text-left px-4 py-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-linkedin ${
                    selected ? "bg-linkedin-tint" : "bg-surface hover:bg-surface-muted"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-linkedin truncate">
                      {post.templateName}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-ink-muted whitespace-nowrap shrink-0">
                      {post.characterCount} chars
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-ink line-clamp-2 leading-snug">
                    {post.hookLine || post.topic}
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary truncate">
                    {post.audience}
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    {new Date(post.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            {activePost && (
              <LinkedInFeedCard
                post={activePost}
                isExpanded={expanded}
                onToggleExpand={() => setExpanded((prev) => !prev)}
                showImageAttachment={false}
                deviceMode="desktop"
                onCopy={() => onCopyText(activePost.content, `history-${activePost.id}`)}
                copied={copiedKey === `history-${activePost.id}`}
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
