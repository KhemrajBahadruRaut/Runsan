"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { profileImageUrl } from "../feed/api";

const links = ["Home", "About", "Contact"];
const apiBase = (process.env.NEXT_PUBLIC_RUNSAN_API_URL || "http://localhost/runsen").replace(/\/$/, "");

export default function Navbar() {
  const [profileName, setProfileName] = useState("");
  const [profileImage, setProfileImage] = useState("");

  useEffect(() => {
    const syncProfile = () => {
      setProfileName(localStorage.getItem("user_name") || "");
      const userToken = localStorage.getItem("user_token");
      if (!userToken) { setProfileImage(""); return; }

      fetch(`${apiBase}/api/admin/auth/me.php`, { headers: { Authorization: `Bearer ${userToken}` } })
        .then(async (response) => {
          const result = await response.json();
          if (!response.ok || result.status !== "success") throw new Error("Session expired");
          setProfileName(result.user.full_name);
          setProfileImage(result.user.profile_image_url || "");
          localStorage.setItem("user_name", result.user.full_name);
        })
        .catch(() => {
          localStorage.removeItem("user_token");
          localStorage.removeItem("user_name");
          setProfileName("");
          setProfileImage("");
        });
    };

    syncProfile();
    window.addEventListener("runsan-auth-change", syncProfile);
    window.addEventListener("runsan-profile-change", syncProfile);
    return () => {
      window.removeEventListener("runsan-auth-change", syncProfile);
      window.removeEventListener("runsan-profile-change", syncProfile);
    };
  }, []);

  async function signOut() {
    const userToken = localStorage.getItem("user_token");
    try {
      if (userToken) {
        await fetch(`${apiBase}/api/admin/auth/logout.php`, {
          method: "POST",
          headers: { Authorization: `Bearer ${userToken}` },
        });
      }
    } finally {
      localStorage.removeItem("user_token");
      localStorage.removeItem("user_name");
      setProfileName("");
      setProfileImage("");
    }
  }

  return (
    <header className="site-header sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 lg:px-6">
        <a href="/" className="flex items-center gap-2.5">
          <span className="brand-mark grid h-9 w-9 place-items-center font-display text-lg font-extrabold">R</span>
          <span className="brand-name font-display text-xl font-extrabold tracking-tight">Runsan</span>
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((link, index) => (
            <a
              key={link}
              href={index === 0 ? "/" : "#"}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${index === 0 ? "bg-ink text-white!" : "text-ink-soft hover:bg-mist"}`}
            >
              {link}
            </a>
          ))}
        </nav>

        <form role="search" className="relative ml-auto hidden w-full max-w-sm sm:block">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input
            type="search"
            placeholder="Search questions, tags, people"
            className="w-full rounded-full border border-line bg-mist py-2 pl-10 pr-4 text-sm placeholder:text-ink-faint focus:border-river focus:bg-white focus:outline-none"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          {profileName ? (
            <>
              <a href="/profile" className="flex max-w-52 items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-semibold text-ink transition-colors hover:bg-mist" aria-label={`Open ${profileName}'s profile`}>
                {profileImage ? <img src={profileImageUrl(profileImage)} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover"/> : <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-river-wash text-xs font-extrabold text-river">{profileName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span>}
                <span className="truncate">{profileName}</span>
              </a>
              <button onClick={signOut} className="rounded-full border border-line px-3.5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-mist hover:text-ink">Sign out</button>
            </>
          ) : (
            <>
              <a href="/signin" className="rounded-full px-4 py-2 text-sm font-bold text-ink hover:bg-mist">Sign in</a>
              <a href="/signup" className="rounded-full bg-ink px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-river">Sign up</a>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
