"use client"
import { useState } from "react";
import { MessageSquare, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { getQuestions } from "../feed/api";
import type { Question } from "../types";

export default function RightSidebar() {
  const [tab, setTab] = useState<"popular" | "answers">("popular");
  const [items, setItems] = useState<Question[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const sort = tab === "popular" ? "most-voted" : "most-answered";
    const refresh = () => getQuestions(new URLSearchParams({ page: "1", per_page: "4", sort }), controller.signal)
      .then((result) => setItems(result.questions)).catch(() => {});
    void refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 20000);
    return () => { window.clearInterval(timer); controller.abort(); };
  }, [tab]);

  return (
    <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
      <Link href="/questions/new" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-river px-5 py-3.5 font-display text-base font-bold text-white transition-colors hover:bg-ink">
        <Plus className="h-5 w-5" /> Ask a question
      </Link>

      <section className="rounded-panel border border-line bg-white p-2">
        <div role="tablist" className="grid grid-cols-2 gap-1 rounded-2xl bg-mist p-1">
          {(["popular", "answers"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`rounded-xl py-2 text-sm font-medium capitalize transition-colors ${
                tab === t ? "bg-white text-ink shadow-sm" : "text-ink-faint hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <ul className="divide-y divide-line px-3">
          {items.map((q) => (
            <li key={q.id} className="py-4">
              <Link href={`/questions/${q.id}`} className="font-display text-[15px] font-bold leading-snug hover:text-river">
                {q.title}
              </Link>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-faint">
                <MessageSquare className="h-3.5 w-3.5" /> {q.answers} answers
              </p>
            </li>
          ))}
          {!items.length && <li className="py-5 text-sm text-ink-faint">No questions yet.</li>}
        </ul>
      </section>
    </aside>
  );
}
