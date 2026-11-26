"use client";

import { useEffect, useState } from "react";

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
    throw new Error(result.message || "The request could not be completed.");
  }
  return result;
}

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [nameStatus, setNameStatus] = useState("idle");
  const [nameMessage, setNameMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const name = fullName.trim();
    if (name.length < 2) {
      setNameStatus("idle");
      setNameMessage("");
      return;
    }

    setNameStatus("checking");
    const timeout = setTimeout(async () => {
      try {
        const response = await fetch(`${apiBase}/api/admin/auth/check_name.php`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ full_name: name }),
        });
        const result = await readApiResult(response);
        setNameStatus(result.available ? "available" : "taken");
        setNameMessage(result.available ? "Name is available." : "Name is taken.");
      } catch {
        setNameStatus("error");
        setNameMessage("Could not check name availability.");
      }
    }, 350);

    return () => clearTimeout(timeout);
  }, [fullName]);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (nameStatus === "taken") {
      setError("That name is already taken. Choose another name.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiBase}/api/admin/auth/register.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName.trim(), email: email.trim(), password, confirm_password: confirmPassword }),
      });
      const result = await readApiResult(response);
      setMessage(result.message || "Check your email for a verification link.");
      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setNameStatus("idle");
      setNameMessage("");
    } catch (submitError) {
      setError(submitError.message || "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  }

  const nameColor = nameStatus === "taken" || nameStatus === "error" ? "text-red-600" : nameStatus === "available" ? "text-green-700" : "text-ink-faint";

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center px-4 py-10">
      <section className="w-full rounded-2xl border border-line bg-white p-7 shadow-sm sm:p-9">
        <h1 className="font-display text-3xl font-extrabold text-ink">Create your account</h1>
        <p className="mt-2 text-sm text-ink-soft">We’ll email you a link to verify your address.</p>

        {message && <p role="status" className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-800">{message}</p>}
        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="full-name" className="mb-1.5 block text-sm font-semibold text-ink">Full name</label>
            <input
              id="full-name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={120}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm outline-none focus:border-river"
              placeholder="Your full name"
            />
            {nameMessage && <p aria-live="polite" className={`mt-1.5 text-xs ${nameColor}`}>{nameStatus === "checking" ? "Checking name..." : nameMessage}</p>}
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ink">Email</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-river" placeholder="you@example.com" />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-ink">Password</label>
            <input id="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-river" placeholder="8 to 72 characters" />
          </div>

          <div>
            <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-semibold text-ink">Confirm password</label>
            <input id="confirm-password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-river" placeholder="Enter your password again" />
          </div>

          <button type="submit" disabled={submitting || nameStatus === "taken"} className="w-full rounded-xl bg-ink px-4 py-3 font-bold text-white transition-colors hover:bg-river disabled:cursor-not-allowed disabled:opacity-50">
            {submitting ? "Creating account..." : "Sign up"}
          </button>
        </form>
      </section>
    </main>
  );
}
