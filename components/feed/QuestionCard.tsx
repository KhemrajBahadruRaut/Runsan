import Link from "next/link";
import { Eye, MessageSquare, Pin } from "lucide-react";
import { useEffect, useState } from "react";
import type { Question } from "../types";
import VoteControl from "./VoteControl";
import { apiRequest, profileImageUrl } from "./api";

const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

export default function QuestionCard({ q }: { q: Question }) {
  const [pinned, setPinned] = useState(q.pinned);
  const [myPinned, setMyPinned] = useState(q.myPinned);
  const [userToken, setUserToken] = useState("");
  const [adminToken, setAdminToken] = useState("");
  const [pinBusy, setPinBusy] = useState(false);
  useEffect(() => {
    setUserToken(localStorage.getItem("user_token") || "");
    setAdminToken(localStorage.getItem("admin_token") || "");
  }, []);
  useEffect(() => setPinned(q.pinned), [q.pinned]);
  useEffect(() => setMyPinned(q.myPinned), [q.myPinned]);
  async function toggleMyPin() {
    if (pinBusy) return;
    setPinBusy(true);
    try {
      const result = await apiRequest<{ pinned: boolean }>("index.php?action=personal-pin", { method: "POST", body: JSON.stringify({ question_id: q.id, pinned: !myPinned }) });
      setMyPinned(result.pinned);
      window.dispatchEvent(new Event("runsan-question-pinned"));
    } catch (error) {
      window.dispatchEvent(new CustomEvent("runsan-feed-error", { detail: error instanceof Error ? error.message : "Could not update your pin." }));
    } finally { setPinBusy(false); }
  }
  async function togglePin() {
    if (pinBusy) return;
    setPinBusy(true);
    try {
      const result = await apiRequest<{ pinned: boolean }>("index.php", { method: "PUT", headers: { Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ id: q.id, action: "pin", pinned: !pinned }) });
      setPinned(result.pinned);
      window.dispatchEvent(new Event("runsan-question-pinned"));
    } catch (error) {
      window.dispatchEvent(new CustomEvent("runsan-feed-error", { detail: error instanceof Error ? error.message : "Could not update pin." }));
    } finally { setPinBusy(false); }
  }
  return (
    <article className="question-card relative rounded-panel border border-line bg-white p-5 sm:p-6">
      <div className="absolute right-5 top-4 flex flex-col items-end gap-1">
        {(pinned || myPinned) && <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${pinned ? "bg-rhodo/10 text-rhodo" : "bg-river-wash text-river"}`}><Pin className="h-3 w-3" /> Pinned</span>}
        {userToken && <button type="button" aria-label={myPinned ? "Unpin question" : "Pin question"} title={myPinned ? "Unpin question" : "Pin question"} disabled={pinBusy} onClick={() => void toggleMyPin()} className={`rounded-lg p-1.5 transition-colors hover:bg-river-wash disabled:opacity-50 ${myPinned ? "text-river" : "text-ink-faint"}`}><Pin className="h-4 w-4" fill={myPinned ? "currentColor" : "none"}/></button>}
        {adminToken && !userToken && <button type="button" aria-label={pinned ? "Unpin question" : "Pin question"} title={pinned ? "Unpin question" : "Pin question"} disabled={pinBusy} onClick={() => void togglePin()} className={`rounded-lg p-1.5 transition-colors hover:bg-rhodo/10 disabled:opacity-50 ${pinned ? "text-rhodo" : "text-ink-faint"}`}><Pin className="h-4 w-4" fill={pinned ? "currentColor" : "none"}/></button>}
      </div>
      <header className="flex items-center gap-3 pr-24">
        {q.author.image ? <img src={profileImageUrl(q.author.image)} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" /> : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-river-wash text-sm font-bold text-river">{initials(q.author.name)}</span>}
        <div className="min-w-0 text-sm">
          <p className="flex flex-wrap items-center gap-x-2"><span className="font-bold">{q.author.name}</span>{q.author.role && <span className="rounded-md bg-ink px-1.5 py-0.5 text-[11px] font-medium text-white">{q.author.role}</span>}</p>
          <p className="text-ink-faint">Asked {new Date(q.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })} in <span className="text-river">{q.category}</span></p>
        </div>
      </header>
      <h2 className="question-title mt-4 font-display text-xl font-bold leading-snug sm:text-[22px]"><Link href={`/questions/${q.id}`} className="hover:text-river">{q.title}</Link></h2>
      <p className="mt-2 max-w-prose whitespace-pre-line leading-relaxed text-ink-soft">{q.description}</p>
      {q.tags.length > 0 && <ul className="mt-4 flex flex-wrap gap-2">{q.tags.map((tag) => <li key={tag}><Link href={`/?tag=${encodeURIComponent(tag)}`} className="rounded-md bg-mist px-2.5 py-1 text-xs font-medium text-ink-soft hover:bg-river-wash hover:text-river">#{tag}</Link></li>)}</ul>}
      <footer className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <VoteControl questionId={q.id} initial={q.votes} initialVote={q.myVote} />
        <span className="inline-flex items-center gap-1.5 text-sm text-ink-soft"><MessageSquare className="h-4 w-4" /> {q.answers} {q.answers === 1 ? "answer" : "answers"}</span>
        <span className="inline-flex items-center gap-1.5 text-sm text-ink-faint"><Eye className="h-4 w-4" /> {q.views.toLocaleString()} views</span>
        <Link href={`/questions/${q.id}`} className="ml-auto rounded-full bg-ink px-5 py-2 text-center text-sm font-bold text-white transition-colors hover:bg-river">Answer</Link>
      </footer>
    </article>
  );
}
