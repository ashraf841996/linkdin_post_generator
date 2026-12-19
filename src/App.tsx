import { useEffect, useState } from "react";
import { Check, Copy, Monitor, Smartphone } from "lucide-react";
import { ApiError, fetchPosts, fetchTemplates, generatePost } from "./api";
import { ComposerPanel, type ComposerFormState } from "./components/ComposerPanel";
import { HistoryView } from "./components/HistoryView";
import { LinkedInFeedCard } from "./components/LinkedInFeedCard";
import { TemplatesView } from "./components/TemplatesView";
import { TemplateStrip } from "./components/TemplateStrip";
import type { LinkedInPost, PromptTemplate } from "./types";

type ActiveTab = "composer" | "templates" | "history";
type PreviewFormat = "feed" | "raw";
type DeviceMode = "desktop" | "mobile";

const DEFAULT_POST: LinkedInPost = {
  id: 1,
  templateId: "contrarian-insight",
  templateName: "Contrarian Insight",
  hookType: "Pattern Interrupt",
  topic: "Why platform teams should measure cognitive load instead of ticket velocity",
  audience: "Engineering Managers & Staff Engineers",
  tone: "Crisp, candid, and authoritative",
  authorName: "Maya Lin",
  authorHeadline: "VP of Engineering · Cloud Infrastructure & Developer Experience",
  hookLine: "Closing 40% more Jira tickets made our engineering org noticeably slower.",
  content: `Closing 40% more Jira tickets made our engineering org noticeably slower.

For two quarters we celebrated platform velocity charts while product engineers quietly took longer to ship basic features.

Every metric looked green. Here is what the dashboard missed:

- Each new service still required 6 manual config files to run locally.
- Onboarding a senior engineer to their first production PR took 9 days.
- Docs answered how our tools were built, not what to do when a deploy stalled.

When we switched our north star from ticket throughput to onboarding time and local setup friction, the roadmap inverted overnight.

Six months later, PR turnaround dropped from 9 days to 2 days—with half the ceremony.

What single metric hides real developer friction on your team?

#PlatformEngineering #DeveloperExperience #EngineeringLeadership #SoftwareDelivery`,
  foldPreview:
    "Closing 40% more Jira tickets made our engineering org noticeably slower.\n\nFor two quarters we celebrated platform velocity charts while product engineers quietly took longer to ship basic",
  callToAction: "What single metric hides real developer friction on your team?",
  hashtags: [
    "#PlatformEngineering",
    "#DeveloperExperience",
    "#EngineeringLeadership",
    "#SoftwareDelivery",
  ],
  characterCount: 842,
  createdAt: new Date().toISOString(),
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("composer");
  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [posts, setPosts] = useState<LinkedInPost[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [previewPost, setPreviewPost] = useState<LinkedInPost>(DEFAULT_POST);

  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);

  const [isExpanded, setIsExpanded] = useState(false);
  const [previewFormat, setPreviewFormat] = useState<PreviewFormat>("feed");
  const [deviceMode, setDeviceMode] = useState<DeviceMode>("desktop");
  const [showImageAttachment, setShowImageAttachment] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [form, setForm] = useState<ComposerFormState>({
    topic: "Why platform teams should measure cognitive load instead of ticket velocity",
    audience: "Engineering Managers & Staff Engineers",
    tone: "Crisp, candid, and authoritative",
    keyTakeaway:
      "Switching from ticket velocity to onboarding time cut first-PR turnaround from 9 days to 2 days.",
    authorName: "Maya Lin",
    authorHeadline: "VP of Engineering · Cloud Infrastructure & Developer Experience",
    includeCallToAction: true,
    includeHashtags: true,
  });

  useEffect(() => {
    let active = true;
    async function loadInitialData() {
      try {
        const [loadedTemplates, loadedPosts] = await Promise.all([
          fetchTemplates(),
          fetchPosts(),
        ]);
        if (!active) return;

        setTemplates(loadedTemplates);
        if (loadedTemplates.length > 0) {
          setSelectedTemplateId(loadedTemplates[0].id);
        }
        setPosts(loadedPosts);
        if (loadedPosts.length > 0) {
          setPreviewPost(loadedPosts[0]);
        }
      } catch (err) {
        if (!active) return;
        setBootstrapError(
          err instanceof Error
            ? err.message
            : "Unable to load templates and posts from the API."
        );
      } finally {
        if (active) setIsLoadingTemplates(false);
      }
    }
    loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  const selectedTemplate =
    templates.find((item) => item.id === selectedTemplateId) ?? null;

  const updateForm = (patch: Partial<ComposerFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    if (patch.topic !== undefined && fieldErrors.topic) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.topic;
        return next;
      });
    }
  };

  const handleCopyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      setErrorMessage("Clipboard copy is unavailable in this browser context.");
    }
  };

  const handleGenerate = async () => {
    if (!selectedTemplate) return;
    setErrorMessage(null);
    setFieldErrors({});

    if (form.topic.trim().length < 5) {
      setFieldErrors({ topic: "Enter at least 5 characters for the post topic." });
      return;
    }

    setIsGenerating(true);
    try {
      const created = await generatePost({
        templateId: selectedTemplate.id,
        topic: form.topic.trim(),
        audience: form.audience.trim() || undefined,
        tone: form.tone,
        keyTakeaway: form.keyTakeaway.trim() || undefined,
        authorName: form.authorName.trim() || undefined,
        authorHeadline: form.authorHeadline.trim() || undefined,
        includeCallToAction: form.includeCallToAction,
        includeHashtags: form.includeHashtags,
      });
      setPreviewPost(created);
      setPosts((prev) => [created, ...prev]);
      setIsExpanded(false);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
        setFieldErrors(err.fieldErrors);
      } else {
        setErrorMessage(
          err instanceof Error ? err.message : "Failed to generate post."
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUseTemplateFromLibrary = (template: PromptTemplate) => {
    setSelectedTemplateId(template.id);
    setActiveTab("composer");
  };

  const characterLimit = 3000;
  const charCount = previewPost.content.length;
  const overLimit = charCount > characterLimit;

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-20 bg-surface border-b border-hairline">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab("composer")}
            className="text-lg font-bold tracking-tight text-linkedin font-display whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin rounded-sm"
          >
            PostCraft
          </button>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab("composer")}
              className={`h-14 border-b-2 px-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none ${
                activeTab === "composer"
                  ? "border-linkedin text-ink font-semibold"
                  : "border-transparent text-ink-secondary hover:text-ink"
              }`}
            >
              Composer
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("templates")}
              className={`h-14 border-b-2 px-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none ${
                activeTab === "templates"
                  ? "border-linkedin text-ink font-semibold"
                  : "border-transparent text-ink-secondary hover:text-ink"
              }`}
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className={`h-14 border-b-2 px-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none ${
                activeTab === "history"
                  ? "border-linkedin text-ink font-semibold"
                  : "border-transparent text-ink-secondary hover:text-ink"
              }`}
            >
              History
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleCopyText(previewPost.content, "header-copy")}
              className="inline-flex items-center gap-1.5 rounded-md bg-linkedin px-4 py-2 text-xs font-semibold text-white hover:bg-linkedin-hover transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-linkedin focus-visible:ring-offset-2"
            >
              {copiedKey === "header-copy" ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Post</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-6">
        {bootstrapError && (
          <div
            role="alert"
            className="mb-4 rounded-md border border-[#F0B4AE] bg-[#FEF3F2] px-4 py-2.5 text-sm text-[#8A1C13]"
          >
            {bootstrapError}
          </div>
        )}

        {activeTab === "composer" && (
          <div className="flex flex-col gap-5">
            {/* Template Selector Strip */}
            <TemplateStrip
              templates={templates}
              selectedId={selectedTemplateId}
              onSelect={(template) => setSelectedTemplateId(template.id)}
              isLoading={isLoadingTemplates}
            />

            {/* Two-Column Split: Composer + Realistic Feed Card Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-5">
                <ComposerPanel
                  selectedTemplate={selectedTemplate}
                  form={form}
                  onChange={updateForm}
                  showImageAttachment={showImageAttachment}
                  onToggleImageAttachment={() =>
                    setShowImageAttachment((prev) => !prev)
                  }
                  onSubmit={handleGenerate}
                  isGenerating={isGenerating}
                  errorMessage={errorMessage}
                  fieldErrors={fieldErrors}
                />
              </div>

              <section
                aria-label="Live post preview"
                className="lg:col-span-7 flex flex-col gap-3"
              >
                {/* Preview Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                  <div className="inline-flex items-center gap-1 p-1 bg-[#E9E6E0] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setPreviewFormat("feed")}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        previewFormat === "feed"
                          ? "bg-surface text-ink"
                          : "text-ink-secondary hover:text-ink"
                      }`}
                    >
                      Feed Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewFormat("raw")}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        previewFormat === "raw"
                          ? "bg-surface text-ink"
                          : "text-ink-secondary hover:text-ink"
                      }`}
                    >
                      Plain Text
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    {previewFormat === "feed" && (
                      <>
                        <div className="inline-flex items-center gap-1 p-1 bg-[#E9E6E0] rounded-lg">
                          <button
                            type="button"
                            onClick={() => setIsExpanded(false)}
                            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                              !isExpanded
                                ? "bg-surface text-ink"
                                : "text-ink-secondary hover:text-ink"
                            }`}
                          >
                            Folded
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsExpanded(true)}
                            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                              isExpanded
                                ? "bg-surface text-ink"
                                : "text-ink-secondary hover:text-ink"
                            }`}
                          >
                            Expanded
                          </button>
                        </div>

                        <div className="hidden sm:inline-flex items-center gap-1 p-1 bg-[#E9E6E0] rounded-lg">
                          <button
                            type="button"
                            aria-label="Desktop feed width"
                            onClick={() => setDeviceMode("desktop")}
                            className={`p-1.5 rounded-md transition-colors ${
                              deviceMode === "desktop"
                                ? "bg-surface text-ink"
                                : "text-ink-secondary hover:text-ink"
                            }`}
                          >
                            <Monitor className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Mobile feed width"
                            onClick={() => setDeviceMode("mobile")}
                            className={`p-1.5 rounded-md transition-colors ${
                              deviceMode === "mobile"
                                ? "bg-surface text-ink"
                                : "text-ink-secondary hover:text-ink"
                            }`}
                          >
                            <Smartphone className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Preview Canvas */}
                <div className="flex-1 flex flex-col justify-start">
                  {previewFormat === "feed" ? (
                    <LinkedInFeedCard
                      post={{
                        ...previewPost,
                        authorName: form.authorName || previewPost.authorName,
                        authorHeadline: form.authorHeadline || previewPost.authorHeadline,
                      }}
                      isExpanded={isExpanded}
                      onToggleExpand={() => setIsExpanded((prev) => !prev)}
                      showImageAttachment={showImageAttachment}
                      deviceMode={deviceMode}
                      isGenerating={isGenerating}
                      onCopy={() => handleCopyText(previewPost.content, "card-copy")}
                      copied={copiedKey === "card-copy"}
                    />
                  ) : (
                    <div className="bg-surface border border-hairline rounded-lg p-5">
                      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-hairline">
                        <span className="text-xs font-medium text-ink-secondary">
                          Ready-to-paste text · {previewPost.templateName}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyText(previewPost.content, "raw-copy")}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-linkedin hover:underline"
                        >
                          {copiedKey === "raw-copy" ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy text
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-ink">
                        {previewPost.content}
                      </pre>
                    </div>
                  )}

                  {/* Quiet Fold & Length Metadata */}
                  <div
                    className={`mx-auto mt-3 w-full flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-ink-secondary px-1 ${
                      deviceMode === "mobile" && previewFormat === "feed"
                        ? "max-w-[390px]"
                        : "max-w-[560px]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>Template: {previewPost.templateName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        Fold at {previewPost.foldPreview.length} chars
                      </span>
                    </div>
                    <span
                      className={`font-mono tabular-nums ${
                        overLimit ? "text-[#B42318] font-medium" : "text-ink-secondary"
                      }`}
                    >
                      {charCount.toLocaleString()} / {characterLimit.toLocaleString()} chars
                    </span>
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === "templates" && (
          <TemplatesView
            templates={templates}
            selectedId={selectedTemplateId}
            onUseTemplate={handleUseTemplateFromLibrary}
          />
        )}

        {activeTab === "history" && (
          <HistoryView
            posts={posts}
            templates={templates}
            onStartNew={() => setActiveTab("composer")}
            onCopyText={handleCopyText}
            copiedKey={copiedKey}
          />
        )}
      </main>

      <footer className="border-t border-hairline bg-surface mt-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-secondary">
          <span>PostCraft · LinkedIn Post Generator</span>
          <span className="font-mono tabular-nums">
            Templates bound from application.properties
          </span>
        </div>
      </footer>
    </div>
  );
}
