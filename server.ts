import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const FOLD_CHARACTER_LIMIT = 210;
const MAX_HASHTAGS = 5;

const promptTemplates = [
  {
    id: "contrarian-insight",
    name: "Contrarian Insight",
    hookType: "Pattern Interrupt",
    category: "Thought Leadership",
    description:
      "Opens by challenging a widely accepted industry habit, explains why it breaks at scale, and presents a practical alternative.",
    foldTargetChars: 195,
    structure:
      "1. Bold 1-line contrarian hook (above fold) -> 2. Common assumption -> 3. Why it failed in practice (3 concise bullets) -> 4. Better framework -> 5. Sharp discussion question -> 6. 3-4 hashtags.",
    systemPrompt:
      'Write an authentic, high-signal LinkedIn post that opens with a specific, non-clickbait contrarian statement under 18 words. Use crisp 1-2 sentence paragraphs with generous white space. Avoid emoji spam, buzzwords like "game-changer", or synthetic cheerleading. End with one concrete question practitioners want to answer.',
  },
  {
    id: "story-lesson",
    name: "Story & Lesson",
    hookType: "Narrative Tension",
    category: "Founder & Engineering",
    description:
      "Walks through a real operational mistake or turning point, shows the exact metric or shift, and distills one memorable rule.",
    foldTargetChars: 205,
    structure:
      "1. Specific moment & stakes (above fold) -> 2. What went wrong -> 3. The turning point decision -> 4. What changed afterward -> 5. One-line takeaway -> 6. Reflective question.",
    systemPrompt:
      'Write a grounded first-person LinkedIn narrative. Start directly in the scene with concrete context (time, team size, or obstacle). Keep paragraphs short so mobile readers stay past the "...see more" fold. Deliver one practical takeaway instead of vague motivation.',
  },
  {
    id: "tactical-playbook",
    name: "Tactical Playbook",
    hookType: "Outcome Promise",
    category: "How-To Guide",
    description:
      "Packages a repeatable 5-step process readers can bookmark and run with their team the same week.",
    foldTargetChars: 190,
    structure:
      "1. Clear promise with scope (above fold) -> 2. Brief framing line -> 3. Five numbered concrete steps -> 4. Single pitfall to avoid -> 5. Save/share CTA + hashtags.",
    systemPrompt:
      "Write a crisp, save-worthy LinkedIn playbook. Open with what the reader will be able to execute right away. Format the core into 5 numbered, action-verb steps with concrete specifics. Keep sentences tight and scannable with zero filler intro.",
  },
  {
    id: "before-after",
    name: "Before / After",
    hookType: "Contrast Shift",
    category: "Case Study",
    description:
      "Contrasts an outdated workflow against a modern system side by side so the ROI and craft difference stand out instantly.",
    foldTargetChars: 200,
    structure:
      "1. Contrast hook (above fold) -> 2. Before (3 friction points) -> 3. After (3 outcomes) -> 4. The single lever that drove the shift -> 5. Closing question.",
    systemPrompt:
      "Write a high-contrast LinkedIn breakdown comparing Before and After states clearly. Use clean typographic markers (Before: / After:) without excessive emojis. Highlight the single architectural or behavioral lever that caused the improvement.",
  },
  {
    id: "hard-truths",
    name: "Field Notes List",
    hookType: "Curiosity Gap",
    category: "Career & Leadership",
    description:
      "Shares 4 to 6 candid, hard-won lessons from real experience without sounding preachy or rehearsed.",
    foldTargetChars: 185,
    structure:
      "1. Candid opener with count (above fold) -> 2. 5 concise one-liner lessons with brief rationale -> 3. Final synthesis line -> 4. Open question.",
    systemPrompt:
      "Write an understated, sharp LinkedIn list post reflecting real field experience. Every bullet must express a concrete observation rather than generic career advice. Maintain a peer-to-peer tone suited for senior engineers, product leaders, and operators.",
  },
  {
    id: "debate-starter",
    name: "Healthy Debate",
    hookType: "Open Tension",
    category: "Community",
    description:
      "Presents two defensible viewpoints fairly and invites thoughtful trade-off commentary from experienced peers.",
    foldTargetChars: 200,
    structure:
      "1. Framing dilemma (above fold) -> 2. Argument for Option A -> 3. Argument for Option B -> 4. Where you lean and why -> 5. Invite readers to pick a side with context.",
    systemPrompt:
      "Write a balanced LinkedIn conversation starter around a genuine trade-off. Steel-man both sides in 2 concise sentences each, share a nuanced personal stance, and invite readers to explain which constraint tips the scale for their team.",
  },
];

let nextId = 103;
const savedPosts = [
  {
    id: 102,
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
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: 101,
    templateId: "before-after",
    templateName: "Before / After",
    hookType: "Contrast Shift",
    topic: "Moving prompt templates out of scattered Java strings into typed @ConfigurationProperties",
    audience: "Java & Spring Boot Engineers",
    tone: "Direct, thoughtful, and practical",
    authorName: "Maya Lin",
    authorHeadline: "VP of Engineering · Cloud Infrastructure & Developer Experience",
    hookLine: "We removed 400 lines of inline prompt strings without redeploying a single service change.",
    content: `We removed 400 lines of inline prompt strings without redeploying a single service change.

Before:
- Hook instructions buried inside three different controller methods.
- Copy tweaks required a full code review and production build.
- No validation when someone renamed a template key.

After:
- Every hook structure lives in application.properties under one typed prefix.
- @Validated @ConfigurationProperties catches missing fields at startup.
- Product writers review plain-text prompt changes in seconds.

The single lever was treating prompts like versioned configuration rather than hardcoded string literals.

Where does your team keep reusable AI prompt templates today?

#SpringBoot #Java21 #SoftwareArchitecture #PromptEngineering`,
    foldPreview:
      "We removed 400 lines of inline prompt strings without redeploying a single service change.\n\nBefore:\n- Hook instructions buried inside three different controller methods.",
    callToAction: "Where does your team keep reusable AI prompt templates today?",
    hashtags: ["#SpringBoot", "#Java21", "#SoftwareArchitecture", "#PromptEngineering"],
    characterCount: 749,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
  },
];

function extractHookLine(content: string): string {
  const first = content
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .find(Boolean);
  return first ? first.slice(0, 480) : "";
}

function buildFoldPreview(content: string, limit: number): string {
  if (content.length <= limit) {
    return content;
  }
  let slice = content.slice(0, limit);
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace > Math.floor(limit / 2)) {
    slice = slice.slice(0, lastSpace);
  }
  return slice.trimEnd();
}

function extractHashtags(content: string, maxTags: number): string[] {
  const matches = content.match(/#[A-Za-z0-9_]+/g) || [];
  const unique: string[] = [];
  for (const tag of matches) {
    if (!unique.includes(tag) && unique.length < maxTags) {
      unique.push(tag);
    }
  }
  return unique;
}

function extractCallToAction(content: string): string {
  const lines = content
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));
  return lines.length > 0 ? lines[lines.length - 1].slice(0, 480) : "";
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  const ai = process.env.GEMINI_API_KEY
    ? new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      })
    : null;

  app.get("/api/v1/linkedin/templates", (_req, res) => {
    res.json(
      promptTemplates.map((t) => ({
        id: t.id,
        name: t.name,
        hookType: t.hookType,
        category: t.category,
        description: t.description,
        structure: t.structure,
        foldTargetChars: t.foldTargetChars,
      }))
    );
  });

  app.get("/api/v1/linkedin/posts", (_req, res) => {
    res.json(savedPosts);
  });

  app.post("/api/v1/linkedin/posts", async (req, res) => {
    const body = req.body || {};
    const templateId = typeof body.templateId === "string" ? body.templateId.trim() : "";
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    const audience =
      typeof body.audience === "string" && body.audience.trim()
        ? body.audience.trim().slice(0, 200)
        : "Engineering, product, and leadership peers";
    const tone =
      typeof body.tone === "string" && body.tone.trim()
        ? body.tone.trim().slice(0, 120)
        : "Crisp, candid, and authoritative";
    const keyTakeaway =
      typeof body.keyTakeaway === "string" ? body.keyTakeaway.trim().slice(0, 600) : "";
    const authorName =
      typeof body.authorName === "string" && body.authorName.trim()
        ? body.authorName.trim().slice(0, 120)
        : "Maya Lin";
    const authorHeadline =
      typeof body.authorHeadline === "string" && body.authorHeadline.trim()
        ? body.authorHeadline.trim().slice(0, 220)
        : "VP of Engineering · Cloud Infrastructure & Developer Experience";
    const includeCallToAction = body.includeCallToAction !== false;
    const includeHashtags = body.includeHashtags !== false;

    const fieldErrors: Record<string, string> = {};
    if (!templateId) {
      fieldErrors.templateId = "templateId is required";
    }
    if (topic.length < 5 || topic.length > 300) {
      fieldErrors.topic = "topic must be between 5 and 300 characters";
    }

    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        error: "Bad Request",
        message: "Validation failed for request payload",
        path: req.path,
        fieldErrors,
      });
    }

    const template = promptTemplates.find(
      (item) => item.id.toLowerCase() === templateId.toLowerCase()
    );
    if (!template) {
      return res.status(404).json({
        timestamp: new Date().toISOString(),
        status: 404,
        error: "Not Found",
        message: `Prompt template not found: ${templateId}`,
        path: req.path,
        fieldErrors: {},
      });
    }

    if (!ai) {
      return res.status(503).json({
        timestamp: new Date().toISOString(),
        status: 503,
        error: "Service Unavailable",
        message:
          "GEMINI_API_KEY is not configured in the server environment. Set it in Settings > Secrets to generate new posts.",
        path: req.path,
        fieldErrors: {},
      });
    }

    const systemInstruction = [
      "You are an experienced LinkedIn ghostwriter.",
      template.systemPrompt,
      `Follow this post structure: ${template.structure}`,
      `Tone: ${tone}.`,
      `Keep the opening hook crisp and compelling within the first ${template.foldTargetChars} characters so readers click '...see more'.`,
      "Write plain text ready to paste directly into LinkedIn—no Markdown bold (**), no surrounding quotes, and no preamble.",
      includeCallToAction
        ? "End the body with one specific, natural closing question before any hashtags."
        : "Do not add a closing call-to-action question.",
      includeHashtags
        ? `Finish with 3 to ${MAX_HASHTAGS} focused hashtags on the final line.`
        : "Do not include any hashtags.",
    ].join(" ");

    const userPrompt = [
      `Template: ${template.name} (${template.hookType})`,
      `Topic: ${topic}`,
      `Target Audience: ${audience}`,
      keyTakeaway ? `Concrete Detail / Takeaway to weave in: ${keyTakeaway}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: userPrompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const content = interaction.output_text?.trim();
      if (!content) {
        return res.status(502).json({
          timestamp: new Date().toISOString(),
          status: 502,
          error: "Bad Gateway",
          message: "The AI model returned an empty response. Please try again.",
          path: req.path,
          fieldErrors: {},
        });
      }

      const foldLimit = Math.min(template.foldTargetChars, FOLD_CHARACTER_LIMIT);
      const hashtags = includeHashtags ? extractHashtags(content, MAX_HASHTAGS) : [];
      const created = {
        id: nextId++,
        templateId: template.id,
        templateName: template.name,
        hookType: template.hookType,
        topic,
        audience,
        tone,
        authorName,
        authorHeadline,
        hookLine: extractHookLine(content),
        content,
        foldPreview: buildFoldPreview(content, foldLimit),
        callToAction: includeCallToAction ? extractCallToAction(content) : "",
        hashtags,
        characterCount: content.length,
        createdAt: new Date().toISOString(),
      };

      savedPosts.unshift(created);
      return res.status(201).json(created);
    } catch (error) {
      const errMessage =
        error instanceof Error ? error.message : "Failed to generate post with Gemini.";
      console.error("Error generating LinkedIn post:", errMessage);
      return res.status(502).json({
        timestamp: new Date().toISOString(),
        status: 502,
        error: "Bad Gateway",
        message: errMessage,
        path: req.path,
        fieldErrors: {},
      });
    }
  });

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (req, res) => {
      if (req.path.startsWith("/api/")) {
        return res.status(404).json({ message: "API route not found" });
      }
      const indexHtml = path.join(distDir, "index.html");
      if (fs.existsSync(indexHtml)) {
        return res.sendFile(indexHtml);
      }
      return res.status(404).send("Build not found");
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LinkedIn Post Generator server listening on http://localhost:${PORT}`);
  });
}

startServer();
