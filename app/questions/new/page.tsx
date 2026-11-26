"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import { apiRequest, getQuestions } from "@/components/feed/api";

export default function NewQuestionPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [tags, setTags] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => { getQuestions(new URLSearchParams({ page: "1" })).then((result) => setCategories(result.categories)).catch(() => {}); }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    if (!localStorage.getItem("user_token")) { router.push("/signin"); return; }
    setSaving(true);
    try {
      const result = await apiRequest<{ question: { id: number } }>("index.php", { method: "POST", body: JSON.stringify({ title, description, category, tags: tags.split(",").map((tag) => tag.trim().replace(/^#/, "")).filter(Boolean) }) });
      router.push(`/questions/${result.question.id}`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not create the question."); }
    finally { setSaving(false); }
  }

  return <><Navbar/><main className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12"><Link href="/" className="text-sm font-semibold text-river hover:underline">← Back to feed</Link><section className="mt-4 rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-9"><h1 className="font-display text-3xl font-extrabold">Ask a question</h1><p className="mt-2 text-sm text-ink-soft">Give the community enough detail to help you.</p>
    {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <form onSubmit={submit} className="mt-7 space-y-5">
      <div><label htmlFor="question-title" className="mb-1.5 block text-sm font-semibold">Title</label><input id="question-title" required maxLength={255} value={title} onChange={(event) => setTitle(event.target.value)} className="w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-river" placeholder="What would you like to know?"/></div>
      <div><label htmlFor="question-description" className="mb-1.5 block text-sm font-semibold">Details</label><textarea id="question-description" required rows={7} value={description} onChange={(event) => setDescription(event.target.value)} className="w-full resize-y rounded-xl border border-line px-4 py-3 outline-none focus:border-river" placeholder="Add context, what you have tried, and what kind of answer would help."/></div>
      <div><label htmlFor="question-category" className="mb-1.5 block text-sm font-semibold">Category</label><input id="question-category" required maxLength={80} list="question-categories" value={category} onChange={(event) => setCategory(event.target.value)} className="w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-river" placeholder="e.g. Technology"/><datalist id="question-categories">{categories.map((item) => <option key={item} value={item}/>)}</datalist></div>
      <div><label htmlFor="question-tags" className="mb-1.5 block text-sm font-semibold">Tags</label><input id="question-tags" value={tags} onChange={(event) => setTags(event.target.value)} className="w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-river" placeholder="Separate tags with commas"/></div>
      <button disabled={saving} className="rounded-xl bg-ink px-6 py-3 font-bold text-white hover:bg-river disabled:opacity-60">{saving ? "Publishing…" : "Publish question"}</button>
    </form></section></main></>;
}
