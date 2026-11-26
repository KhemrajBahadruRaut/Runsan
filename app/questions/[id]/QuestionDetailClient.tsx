"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import QuestionCard from "@/components/feed/QuestionCard";
import { apiRequest, getQuestion, getViewKey } from "@/components/feed/api";
import type { Question } from "@/components/types";

type Answer = { id: number; author: { name: string; image?: string | null }; body: string; createdAt: string; accepted: boolean };

export default function QuestionDetailClient({ id: rawId }: { id: string }) {
  const id = Number(rawId);
  const [question, setQuestion] = useState<Question | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);
  const [answerBody, setAnswerBody] = useState("");
  const [answering, setAnswering] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!Number.isInteger(id) || id < 1) { setError("Question not found."); setLoading(false); return; }
    const controller = new AbortController();
    getQuestion(id, controller.signal).then((result) => { setQuestion(result.question); setAnswers(result.answers); })
      .catch((reason) => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Could not load this question."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (!Number.isInteger(id) || id < 1) return;
    let polling = false;
    const controller = new AbortController();
    const refresh = async () => {
      if (polling || document.visibilityState !== "visible") return;
      polling = true;
      try {
        const result = await getQuestion(id, controller.signal);
        setQuestion(result.question);
        setAnswers(result.answers);
      } catch {
        // Keep the last successful question and answers visible.
      } finally { polling = false; }
    };
    const timer = window.setInterval(() => void refresh(), 15000);
    return () => { window.clearInterval(timer); controller.abort(); };
  }, [id]);

  useEffect(() => { setSignedIn(Boolean(localStorage.getItem("user_token"))); }, []);

  async function submitAnswer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setAnswering(true);
    try {
      const result = await apiRequest<{ answer: Answer }>("index.php?action=answer", { method: "POST", body: JSON.stringify({ question_id: id, body: answerBody }) });
      setAnswers((current) => current.some((answer) => answer.id === result.answer.id) ? current : [...current, result.answer]);
      setQuestion((current) => current ? { ...current, answers: Math.max(current.answers, answers.length + 1) } : current);
      setAnswerBody("");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not submit your answer."); }
    finally { setAnswering(false); }
  }

  useEffect(() => {
    if (!question) return;
    const seenKey = `runsan_viewed_${question.id}`;
    if (localStorage.getItem(seenKey)) return;
    localStorage.setItem(seenKey, "1");
    apiRequest<{ views: number }>("index.php?action=view", { method: "POST", body: JSON.stringify({ question_id: question.id, viewer_key: getViewKey() }) })
      .then((result) => setQuestion((current) => current ? { ...current, views: result.views } : current))
      .catch(() => localStorage.removeItem(seenKey));
  }, [question?.id]);

  return <><Navbar/><main className="mx-auto w-full max-w-4xl space-y-5 px-4 py-6 sm:py-9">
    <Link href="/" className="text-sm font-semibold text-river hover:underline">← Back to questions</Link>
    {loading && <div className="animate-pulse rounded-panel border border-line bg-white p-8"><div className="h-5 w-2/3 rounded bg-mist"/><div className="mt-4 h-4 w-full rounded bg-mist"/></div>}
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    {question && <><QuestionCard q={question}/><section className="rounded-panel border border-line bg-white p-5 sm:p-6"><h2 className="font-display text-xl font-bold">{answers.length} {answers.length === 1 ? "Answer" : "Answers"}</h2>
      {answers.length ? <ul className="mt-4 divide-y divide-line">{answers.map((answer) => <li key={answer.id} className="py-5 first:pt-0"><div className="flex items-center justify-between gap-3"><p className="font-bold">{answer.author.name}{answer.accepted && <span className="ml-2 rounded-full bg-green-50 px-2 py-1 text-xs text-green-800">Accepted answer</span>}</p><time className="text-xs text-ink-faint">{new Date(answer.createdAt).toLocaleDateString()}</time></div><p className="mt-3 whitespace-pre-line leading-relaxed text-ink-soft">{answer.body}</p></li>)}</ul> : <p className="mt-3 text-sm text-ink-soft">No answers yet. Sign in and share what you know.</p>}
      {signedIn ? <form onSubmit={submitAnswer} className="mt-5 space-y-3"><label htmlFor="answer-body" className="block text-sm font-semibold">Your answer</label><textarea id="answer-body" required minLength={2} maxLength={20000} rows={5} value={answerBody} onChange={(event) => setAnswerBody(event.target.value)} className="w-full rounded-xl border border-line px-4 py-3 text-sm outline-none focus:border-river" placeholder="Share a helpful answer…"/><button disabled={answering} className="rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-river disabled:opacity-60">{answering ? "Posting…" : "Post answer"}</button></form> : <Link href="/signin" className="mt-5 inline-flex rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-river">Sign in to answer</Link>}
    </section></>}
  </main></>;
}
