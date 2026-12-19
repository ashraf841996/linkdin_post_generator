import type { ApiErrorResponse, CreatePostRequest, LinkedInPost, PromptTemplate } from "./types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function parseError(response: Response): Promise<ApiError> {
  try {
    const data = (await response.json()) as ApiErrorResponse;
    return new ApiError(
      data.message || `Request failed with status ${response.status}`,
      response.status,
      data.fieldErrors || {}
    );
  } catch {
    return new ApiError(`Request failed with status ${response.status}`, response.status);
  }
}

export async function fetchTemplates(): Promise<PromptTemplate[]> {
  const response = await fetch(`${API_BASE}/api/v1/linkedin/templates`, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw await parseError(response);
  }
  return response.json() as Promise<PromptTemplate[]>;
}

export async function fetchPosts(): Promise<LinkedInPost[]> {
  const response = await fetch(`${API_BASE}/api/v1/linkedin/posts`, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw await parseError(response);
  }
  return response.json() as Promise<LinkedInPost[]>;
}

export async function generatePost(payload: CreatePostRequest): Promise<LinkedInPost> {
  const response = await fetch(`${API_BASE}/api/v1/linkedin/posts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw await parseError(response);
  }
  return response.json() as Promise<LinkedInPost>;
}
