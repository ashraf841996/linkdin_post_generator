export interface PromptTemplate {
  id: string;
  name: string;
  hookType: string;
  category: string;
  description: string;
  structure: string;
  foldTargetChars: number;
}

export interface LinkedInPost {
  id: number;
  templateId: string;
  templateName: string;
  hookType: string;
  topic: string;
  audience: string;
  tone: string;
  authorName: string;
  authorHeadline: string;
  hookLine: string;
  content: string;
  foldPreview: string;
  callToAction: string;
  hashtags: string[];
  characterCount: number;
  createdAt: string;
}

export interface CreatePostRequest {
  templateId: string;
  topic: string;
  audience?: string;
  tone?: string;
  keyTakeaway?: string;
  authorName?: string;
  authorHeadline?: string;
  includeCallToAction: boolean;
  includeHashtags: boolean;
}

export interface ApiErrorResponse {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}
