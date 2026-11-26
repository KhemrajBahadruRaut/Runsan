"use client";

import { useEffect, useState } from "react";

const apiBase = (process.env.NEXT_PUBLIC_RUNSAN_API_URL || "http://localhost/runsen").replace(/\/$/, "");

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userToken = localStorage.getItem("user_token");
    if (!userToken) {
      setLoading(false);
      return;
    }

    fetch(`${apiBase}/api/admin/auth/me.php`, { headers: { Authorization: `Bearer ${userToken}` } })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || result.status !== "success") throw new Error("Your sign-in session has expired.");
        setProfile(result.user);
        localStorage.setItem("user_name", result.user.full_name);
      })
      .catch(() => {
        localStorage.removeItem("user_token");
        localStorage.removeItem("user_name");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <section className="rounded-2xl border border-line bg-white p-7 shadow-sm sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-wide text-river">Your profile</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-ink">Profile</h1>
        {loading ? (
          <p className="mt-6 text-sm text-ink-soft">Loading profile...</p>
        ) : profile ? (
          <dl className="mt-7 space-y-5">
            <div>
              <dt className="text-sm font-semibold text-ink-faint">Full name</dt>
              <dd className="mt-1 text-lg font-bold text-ink">{profile.full_name}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-ink-faint">Email</dt>
              <dd className="mt-1 text-ink">{profile.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-ink-faint">Email status</dt>
              <dd className="mt-1 text-sm font-semibold text-green-700">Verified</dd>
            </div>
          </dl>
        ) : (
          <div className="mt-6">
            <p className="text-sm text-ink-soft">Sign in with your verified email and password.</p>
            <div className="mt-5 flex gap-3">
              <a href="/signin" className="inline-block rounded-xl bg-ink px-5 py-3 font-bold text-white hover:bg-river">Sign in</a>
              <a href="/signup" className="inline-block rounded-xl border border-line px-5 py-3 font-bold text-ink hover:bg-mist">Create account</a>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
