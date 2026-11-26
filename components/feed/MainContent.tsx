"use client";

import { useEffect, useState } from "react";
import type { FeedTab, Question } from "../types";
import FeedTabs from "./FeedTabs";
import QuestionList, { QuestionSkeleton } from "./QuestionList";
import { getQuestions } from "./api";

export default function MainContent() {
  const [sort, setSort] = useState<FeedTab>("newest");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [debouncedTag, setDebouncedTag] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => { const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300); return () => clearTimeout(timer); }, [search]);
  useEffect(() => { const timer = setTimeout(() => setDebouncedTag(tag.trim()), 300); return () => clearTimeout(timer); }, [tag]);
  useEffect(() => { const initialTag = new URLSearchParams(window.location.search).get("tag"); if (initialTag) setTag(initialTag.replace(/^#/, "")); }, []);
  useEffect(() => {
    const refresh = () => setRevision((current) => current + 1);
    window.addEventListener("runsan-question-pinned", refresh);
    return () => window.removeEventListener("runsan-question-pinned", refresh);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(""); setPage(1);
    const params = new URLSearchParams({ page: "1", sort, search: debouncedSearch, category, tag: debouncedTag });
    getQuestions(params, controller.signal).then((result) => {
      setQuestions(result.questions); setCategories(result.categories); setPages(result.pagination.pages);
    }).catch((reason) => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Could not load questions."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [sort, category, debouncedSearch, debouncedTag, revision]);

  useEffect(() => {
    let polling = false;
    const controller = new AbortController();
    const refreshFeed = async () => {
      if (polling || document.visibilityState !== "visible") return;
      polling = true;
      try {
        const params = new URLSearchParams({
          page: "1",
          per_page: String(Math.min(page * 8, 30)),
          sort,
          search: debouncedSearch,
          category,
          tag: debouncedTag,
        });
        const result = await getQuestions(params, controller.signal);
        setQuestions((current) => [
          ...result.questions,
          ...(page * 8 > 30 ? current.slice(30) : []),
        ]);
        setPages(Math.ceil(result.pagination.total / 8));
        setCategories(result.categories);
      } catch {
        // Keep the current feed visible if a background refresh fails.
      } finally {
        polling = false;
      }
    };
    const timer = window.setInterval(() => void refreshFeed(), 15000);
    return () => { window.clearInterval(timer); controller.abort(); };
  }, [sort, category, debouncedSearch, debouncedTag, page]);

  async function loadMore() {
    const nextPage = page + 1;
    setLoadingMore(true); setError("");
    try {
      const params = new URLSearchParams({ page: String(nextPage), sort, search: debouncedSearch, category, tag: debouncedTag });
      const result = await getQuestions(params);
      setQuestions((current) => [...current, ...result.questions]); setPage(nextPage); setPages(result.pagination.pages);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load more questions."); }
    finally { setLoadingMore(false); }
  }

  useEffect(() => {
    const showError = (event: Event) => setError((event as CustomEvent<string>).detail);
    window.addEventListener("runsan-feed-error", showError);
    return () => window.removeEventListener("runsan-feed-error", showError);
  }, []);

  return <main className="min-w-0 space-y-5">
    <FeedTabs active={sort} onChange={setSort} category={category} categories={categories} onCategory={setCategory} search={search} onSearch={setSearch} tag={tag} onTag={setTag} />
    {error && <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><span>{error}</span><button onClick={() => setError("")} className="font-bold">Dismiss</button></div>}
    {loading ? <div className="space-y-4"><QuestionSkeleton /><QuestionSkeleton /></div> : questions.length ? <>
      <QuestionList questions={questions} />
      {page < pages && <button onClick={() => void loadMore()} disabled={loadingMore} className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm font-bold text-ink-soft transition-colors hover:bg-mist disabled:opacity-60">{loadingMore ? "Loading…" : "Load more questions"}</button>}
    </> : <div className="rounded-panel border border-dashed border-line bg-white p-10 text-center"><p className="font-bold text-ink">No questions found</p><p className="mt-2 text-sm text-ink-soft">Try changing your search or filters, or ask the first question.</p></div>}
  </main>;
}
