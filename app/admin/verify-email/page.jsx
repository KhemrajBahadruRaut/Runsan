"use client";

import { useEffect, useRef, useState } from "react";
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
    throw new Error(result.message || "The request could not be completed.");
  }
  return result;
}

export default function VerifyEmailPage() {
  const router = useRouter();
  const verificationStarted = useRef(false);
  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("Verifying your email address...");

  useEffect(() => {
    if (verificationStarted.current) return;
    verificationStarted.current = true;
    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) {
      setStatus("error");
      setMessage("This verification link is missing its token.");
      return;
    }

    fetch(`${apiBase}/api/admin/auth/verify_email.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (response) => {
        const result = await readApiResult(response);
        localStorage.setItem("user_token", result.access_token);
        localStorage.setItem("user_name", result.user.full_name);
        window.dispatchEvent(new Event("runsan-auth-change"));
        setStatus("success");
        setMessage(result.message || "Your email is verified. You are signed in.");
        router.replace("/");
      })
      .catch((error) => {
        setStatus("error");
        setMessage(error.message || "Could not verify your email.");
      });
  }, [router]);

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center px-4 py-10">
      <section className="w-full rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
        <h1 className="font-display text-3xl font-extrabold text-ink">Email verification</h1>
        <p role="status" className={`mt-4 text-sm ${status === "error" ? "text-red-700" : status === "success" ? "text-green-700" : "text-ink-soft"}`}>{message}</p>
        {status === "success" && <a href="/" className="mt-6 inline-block rounded-xl bg-ink px-5 py-3 font-bold text-white hover:bg-river">Go to Runsan</a>}
        {status === "error" && <a href="/signup" className="mt-6 inline-block rounded-xl bg-ink px-5 py-3 font-bold text-white hover:bg-river">Back to sign up</a>}
      </section>
    </main>
  );
}
