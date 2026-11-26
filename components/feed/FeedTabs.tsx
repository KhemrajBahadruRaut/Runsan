import type { FeedTab } from "../types";

const tabs: { id: FeedTab; label: string }[] = [
  { id: "newest", label: "Recent" },
  { id: "most-answered", label: "Most answered" },
  { id: "most-voted", label: "Most voted" },
];

interface Props { active: FeedTab; onChange: (tab: FeedTab) => void; category: string; categories: string[]; onCategory: (category: string) => void; search: string; onSearch: (search: string) => void; tag: string; onTag: (tag: string) => void }

export default function FeedTabs({ active, onChange, category, categories, onCategory, search, onSearch, tag, onTag }: Props) {
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div role="tablist" aria-label="Sort questions" className="feed-tabs flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-white p-1">
        {tabs.map((tab) => <button key={tab.id} role="tab" aria-selected={active === tab.id} onClick={() => onChange(tab.id)} className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${active === tab.id ? "bg-ink text-white" : "text-ink-soft hover:bg-mist"}`}>{tab.label}</button>)}
      </div>
      <select aria-label="Filter by category" value={category} onChange={(event) => onCategory(event.target.value)} className="rounded-full border border-line bg-white px-4 py-2 text-sm text-ink-soft focus:border-river focus:outline-none"><option value="">All categories</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select>
    </div>
    <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,220px)]">
      <input type="search" value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search questions…" aria-label="Search questions" className="min-w-0 rounded-xl border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-river" />
      <input type="search" value={tag} onChange={(event) => onTag(event.target.value.replace(/^#/, ""))} placeholder="Filter by tag" aria-label="Filter by tag" className="min-w-0 rounded-xl border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-river" />
    </div>
  </div>;
}
