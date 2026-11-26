import type { Question } from "../types";

export const apiBase = (process.env.NEXT_PUBLIC_RUNSAN_API_URL || "http://localhost/runsen").replace(/\/$/, "");

export function profileImageUrl(path?: string | null) {
  if (!path) return "";
  if (/^(https?:)?\/\//i.test(path)) return path;
  return `${apiBase}${path.startsWith("/") ? "" : "/"}${path}`;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body) headers.set("Content-Type", "application/json");
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("user_token");
    if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
  }
  const response = await fetch(`${apiBase}/api/questions/${path}`, { ...init, headers, cache: "no-store" });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.status !== "success") {
    throw new Error(result?.message || "Could not connect to the question service.");
  }
  return result as T;
}

export type QuestionPage = { questions: Question[]; pagination: { page: number; perPage: number; total: number; pages: number }; categories: string[] };

export async function getQuestions(params: URLSearchParams, signal?: AbortSignal) {
  return apiRequest<QuestionPage>(`index.php?${params.toString()}`, { signal });
}

export function getQuestion(id: number, signal?: AbortSignal) {
  return apiRequest<{ question: Question; answers: { id: number; author: { name: string; image?: string | null }; body: string; createdAt: string; accepted: boolean }[] }>(`index.php?id=${id}`, { signal });
}

export function getViewKey() {
  const key = "runsan_question_viewer";
  let viewer = localStorage.getItem(key);
  if (!viewer) {
    viewer = crypto.randomUUID();
    localStorage.setItem(key, viewer);
  }
  return viewer;
}
