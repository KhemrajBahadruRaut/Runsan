import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { apiRequest } from "./api";

export default function VoteControl({ questionId, initial, initialVote }: { questionId: number; initial: number; initialVote: -1 | 0 | 1 }) {
  const [count, setCount] = useState(initial);
  const [vote, setVote] = useState<-1 | 0 | 1>(initialVote);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setCount(initial); setVote(initialVote); }, [initial, initialVote]);
  const changeVote = async (value: 1 | -1) => {
    if (busy) return;
    const next = vote === value ? 0 : value;
    setBusy(true);
    try {
      const result = await apiRequest<{ voteCount: number; myVote: -1 | 0 | 1 }>("index.php?action=vote", {
        method: "POST", body: JSON.stringify({ question_id: questionId, vote: next }),
      });
      setCount(result.voteCount);
      setVote(result.myVote);
    } catch (error) {
      window.dispatchEvent(new CustomEvent("runsan-feed-error", { detail: error instanceof Error ? error.message : "Could not save vote." }));
    } finally { setBusy(false); }
  };

  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white">
      <button
        aria-label="Upvote"
        aria-pressed={vote === 1}
        disabled={busy}
        onClick={() => void changeVote(1)}
        className={`rounded-l-full p-2 transition-colors hover:bg-mist disabled:opacity-50 ${vote === 1 ? "text-river" : "text-ink-faint"}`}
      >
        <ChevronUp className="h-4 w-4" strokeWidth={3} />
      </button>
      <span className="min-w-6 text-center text-sm font-bold tabular-nums">{count}</span>
      <button
        aria-label="Downvote"
        aria-pressed={vote === -1}
        disabled={busy}
        onClick={() => void changeVote(-1)}
        className={`rounded-r-full p-2 transition-colors hover:bg-mist disabled:opacity-50 ${vote === -1 ? "text-rhodo" : "text-ink-faint"}`}
      >
        <ChevronDown className="h-4 w-4" strokeWidth={3} />
      </button>
    </div>
  );
}
