"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const apiBase = (process.env.NEXT_PUBLIC_RUNSAN_API_URL || "http://localhost/runsen").replace(/\/$/, "");

async function readApiResult(response) {
  const body = await response.text();
  let result;
  try {
    result = JSON.parse(body);
  } catch {
    throw new Error("The backend returned an invalid response. Check the XAMPP PHP error log.");
  }
  if (!response.ok || result.status !== "success") {
    throw new Error(result.message || "Could not sign in.");
  }
  return result;
}

export default function SigninPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch(`${apiBase}/api/admin/auth/login.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const result = await readApiResult(response);
      localStorage.setItem("user_token", result.access_token);
      localStorage.setItem("user_name", result.user.full_name);
      window.dispatchEvent(new Event("runsan-auth-change"));
      router.replace("/");
    } catch (submitError) {
      setError(submitError.message || "Could not sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center px-4 py-10">
      <section className="w-full rounded-2xl border border-line bg-white p-7 shadow-sm sm:p-9">
        <h1 className="font-display text-3xl font-extrabold text-ink">Sign in</h1>
        <p className="mt-2 text-sm text-ink-soft">Sign in with the email address you verified.</p>
        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="signin-email" className="mb-1.5 block text-sm font-semibold text-ink">Email</label>
            <input id="signin-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-river" placeholder="you@example.com" />
          </div>
          <div>
            <label htmlFor="signin-password" className="mb-1.5 block text-sm font-semibold text-ink">Password</label>
            <input id="signin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-river" placeholder="Your password" />
          </div>
          <button type="submit" disabled={submitting} className="w-full rounded-xl bg-ink px-4 py-3 font-bold text-white transition-colors hover:bg-river disabled:cursor-not-allowed disabled:opacity-50">
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-ink-soft">
          Don’t have an account? <a href="/signup" className="font-semibold text-river hover:underline">Sign up</a>
        </p>
      </section>
    </main>
  );
}
