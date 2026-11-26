"use client";

import { useEffect, useState } from "react";
import {
  Award,
  Bell,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  CircleHelp,
  FileText,
  FolderOpen,
  Heart,
  Home,
  MessageCircleQuestion,
  PlusCircle,
  Search,
  Settings,
  Star,
  Tag,
  UserRound,
  Users,
  Vote,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface SidebarItem {
  id: number;
  label: string;
  icon: string;
  href: string;
}

const iconMap: Record<string, LucideIcon> = {
  Award,
  Bell,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  CircleHelp,
  FileText,
  FolderOpen,
  Heart,
  Home,
  MessageCircleQuestion,
  PlusCircle,
  Search,
  Settings,
  Star,
  Tag,
  UserRound,
  Users,
  Vote,
};

const apiBase = (process.env.NEXT_PUBLIC_RUNSAN_API_URL || "http://localhost/runsen").replace(/\/$/, "");

export default function LeftSidebar({ active = "Home" }: { active?: string }) {
  const [items, setItems] = useState<SidebarItem[]>([]);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    fetch(`${apiBase}/api/sidebar/sidebar_items.php`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || result.status !== "success") {
          setLoadError(true);
          return;
        }
        setItems(result.items);
      })
      .catch(() => setLoadError(true));
  }, []);

  return (
    <nav aria-label="Browse" className="sticky top-20 hidden self-start lg:block">
      <ul className="space-y-1">
        {loadError && <li className="px-3.5 py-2.5 text-sm text-ink-faint">Sidebar items unavailable.</li>}
        {items.map((item) => {
          const Icon = iconMap[item.icon] || FolderOpen;
          const isActive = item.label === active;
          return (
            <li key={item.id}>
              <a
                href={item.href || "#"}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-marigold-wash text-marigold-dark"
                    : "text-ink-soft hover:bg-white hover:text-ink"
                }`}
              >
                <Icon className="h-4.5 w-4.5" strokeWidth={isActive ? 2.5 : 2} />
                {item.label}
              </a>
              {item.label === "Questions" && (
                <ul className="ml-5.5 mt-1 space-y-0.5 border-l border-line pl-4">
                  {["New questions", "Most answered"].map((child) => (
                    <li key={child}>
                      <a href="#" className="block rounded-lg px-2 py-1.5 text-sm text-ink-faint hover:text-ink">
                        {child}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
