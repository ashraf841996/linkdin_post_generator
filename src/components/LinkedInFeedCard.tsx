import { useState } from "react";
import {
  Check,
  Copy,
  Globe,
  MessageSquare,
  Repeat2,
  Send,
  ThumbsUp,
  MoreHorizontal,
} from "lucide-react";
import type { LinkedInPost } from "../types";

const AVATAR_SRC = "/src/assets/images/linkedin_author_avatar_1797673621252.jpg";
const ATTACHMENT_SRC = "/src/assets/images/post_workspace_visual_1797673621131.jpg";

interface LinkedInFeedCardProps {
  post: LinkedInPost;
  isExpanded: boolean;
  onToggleExpand: () => void;
  showImageAttachment: boolean;
  deviceMode: "desktop" | "mobile";
  isGenerating?: boolean;
  onCopy?: () => void;
  copied?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ML";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (Number.isNaN(diffMin) || diffMin < 2) return "Just now";
  if (diffMin < 60) return `${diffMin}m`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function renderPostLine(line: string, lineIndex: number) {
  if (!line.trim()) {
    return <div key={lineIndex} className="h-3" aria-hidden="true" />;
  }

  const tokens = line.split(/(#[A-Za-z0-9_]+)/g);
  return (
    <p key={lineIndex} className="leading-[1.48] text-[14px] text-ink break-words">
      {tokens.map((token, idx) =>
        token.startsWith("#") ? (
          <span key={idx} className="text-linkedin font-semibold hover:underline cursor-pointer">
            {token}
          </span>
        ) : (
          <span key={idx}>{token}</span>
        )
      )}
    </p>
  );
}

export function LinkedInFeedCard({
  post,
  isExpanded,
  onToggleExpand,
  showImageAttachment,
  deviceMode,
  isGenerating = false,
  onCopy,
  copied = false,
}: LinkedInFeedCardProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [liked, setLiked] = useState(false);

  const isTruncatable = post.content.length > post.foldPreview.length;
  const visibleText = isExpanded || !isTruncatable ? post.content : post.foldPreview;
  const lines = visibleText.split("\n");
  const baseLikes = 42 + (post.id % 37);
  const displayedLikes = liked ? baseLikes + 1 : baseLikes;
  const displayedComments = 6 + (post.id % 11);

  return (
    <article
      className={`mx-auto w-full bg-surface border border-hairline rounded-lg overflow-hidden transition-[max-width] duration-200 ${
        deviceMode === "mobile" ? "max-w-[390px]" : "max-w-[560px]"
      }`}
      aria-label="LinkedIn feed post preview"
    >
      {/* Author Header */}
      <div className="px-4 pt-3.5 pb-2.5 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-hairline bg-linkedin-tint flex items-center justify-center">
            {avatarFailed ? (
              <span className="text-sm font-semibold text-linkedin-hover font-display">
                {getInitials(post.authorName)}
              </span>
            ) : (
              <img
                src={AVATAR_SRC}
                alt={`${post.authorName} profile portrait`}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover object-top"
              />
            )}
          </div>

          <div className="min-w-0 pt-0.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[14px] font-semibold text-ink truncate">
                {post.authorName}
              </span>
              <span className="text-xs text-ink-muted shrink-0">· 1st</span>
            </div>
            <p className="text-xs text-ink-secondary truncate max-w-[340px]">
              {post.authorHeadline || "Technology Leader"}
            </p>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
              <span className="font-mono tabular-nums">{formatRelativeTime(post.createdAt)}</span>
              <span aria-hidden="true">·</span>
              <Globe className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
              <span className="sr-only">Visible to anyone on or off LinkedIn</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onCopy}
          title="Copy post text"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#057642]" />
              <span className="text-[#057642]">Copied</span>
            </>
          ) : onCopy ? (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          ) : (
            <MoreHorizontal className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Post Body */}
      <div className={`px-4 pb-3 ${isGenerating ? "opacity-55 transition-opacity" : ""}`}>
        <div>{lines.map((line, index) => renderPostLine(line, index))}</div>

        {isTruncatable && !isExpanded && (
          <button
            type="button"
            onClick={onToggleExpand}
            className="mt-1 text-[14px] text-ink-secondary hover:text-linkedin hover:underline font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin rounded-sm"
          >
            ...see more
          </button>
        )}

        {isTruncatable && isExpanded && (
          <button
            type="button"
            onClick={onToggleExpand}
            className="mt-2.5 inline-block text-xs text-ink-secondary hover:text-linkedin hover:underline font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin rounded-sm"
          >
            Collapse to fold preview
          </button>
        )}
      </div>

      {/* Optional Media Attachment Preview */}
      {showImageAttachment && (
        <div className="border-t border-b border-hairline bg-surface-muted">
          {mediaFailed ? (
            <div className="h-44 flex flex-col items-center justify-center px-6 text-center bg-gradient-to-br from-[#EBF4FD] to-[#F4F2EE]">
              <p className="text-sm font-semibold text-ink font-display">
                Attached Visual Preview
              </p>
              <p className="mt-1 text-xs text-ink-secondary max-w-xs">
                16:9 image slot sized for desktop and mobile LinkedIn feeds.
              </p>
            </div>
          ) : (
            <img
              src={ATTACHMENT_SRC}
              alt="Minimalist architectural engineering workspace desk"
              referrerPolicy="no-referrer"
              onError={() => setMediaFailed(true)}
              className="w-full aspect-[16/9] object-cover block"
            />
          )}
        </div>
      )}

      {/* Reaction Summary */}
      <div className="px-4 py-2 flex items-center justify-between text-xs text-ink-secondary border-b border-hairline/80">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center -space-x-1" aria-hidden="true">
            <span className="w-4 h-4 rounded-full bg-linkedin flex items-center justify-center ring-1 ring-white">
              <ThumbsUp className="w-2.5 h-2.5 text-white fill-white" />
            </span>
            <span className="w-4 h-4 rounded-full bg-[#057642] flex items-center justify-center ring-1 ring-white text-[9px] font-bold text-white">
              C
            </span>
          </span>
          <span className="font-mono tabular-nums">{displayedLikes}</span>
        </div>
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span>{displayedComments} comments</span>
          <span aria-hidden="true">·</span>
          <span>4 reposts</span>
        </div>
      </div>

      {/* LinkedIn Action Bar */}
      <div className="px-2 py-1 grid grid-cols-4 gap-1">
        <button
          type="button"
          onClick={() => setLiked((prev) => !prev)}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin ${
            liked
              ? "text-linkedin bg-linkedin-tint"
              : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
          }`}
        >
          <ThumbsUp className={`w-4 h-4 shrink-0 ${liked ? "fill-linkedin" : ""}`} />
          <span>Like</span>
        </button>

        <button
          type="button"
          onClick={onToggleExpand}
          className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-md text-xs font-semibold text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin"
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span>Comment</span>
        </button>

        <button
          type="button"
          onClick={onCopy}
          className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-md text-xs font-semibold text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin"
        >
          <Repeat2 className="w-4 h-4 shrink-0" />
          <span>Repost</span>
        </button>

        <button
          type="button"
          onClick={onCopy}
          className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-md text-xs font-semibold text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin"
        >
          <Send className="w-4 h-4 shrink-0" />
          <span>Send</span>
        </button>
      </div>
    </article>
  );
}
