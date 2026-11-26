"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, ChevronRight, KeyRound, Mail, Pin, ShieldCheck, UserRound } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import QuestionCard from "@/components/feed/QuestionCard";
import { apiBase, apiRequest, profileImageUrl } from "@/components/feed/api";

async function profileRequest(action = "", options = {}) {
  const token = localStorage.getItem("user_token");
  const headers = new Headers(options.headers || {});
  headers.set("Accept", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const url = `${apiBase}/api/profile/account.php${action ? `?action=${encodeURIComponent(action)}` : ""}`;
  const response = await fetch(url, { ...options, headers, cache: "no-store" });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.status !== "success") throw new Error(result?.message || "Could not complete this request.");
  return result;
}

function Notice({ message, error = false }) {
  if (!message) return null;
  return <p role={error ? "alert" : "status"} className={`mt-4 rounded-xl px-4 py-3 text-sm ${error ? "bg-red-50 text-red-800" : "bg-green-50 text-green-800"}`}>{message}</p>;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [pinnedQuestions, setPinnedQuestions] = useState([]);
  const [pinsLoading, setPinsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [photoStatus, setPhotoStatus] = useState({ message: "", error: false, busy: false });
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [emailStep, setEmailStep] = useState(false);
  const [emailStatus, setEmailStatus] = useState({ message: "", error: false, busy: false });
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [passwordStatus, setPasswordStatus] = useState({ message: "", error: false, busy: false });
  const fileInput = useRef(null);

  useEffect(() => {
    if (!localStorage.getItem("user_token")) { setLoading(false); return; }
    profileRequest().then((result) => {
      setProfile(result.user);
      localStorage.setItem("user_name", result.user.full_name);
    }).catch((error) => {
      setPageError(error.message || "Could not load your account.");
      if (/session|sign in/i.test(error.message || "")) {
        localStorage.removeItem("user_token");
        localStorage.removeItem("user_name");
      }
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!profile?.id) return;
    let active = true;
    const loadPins = () => {
      setPinsLoading(true);
      apiRequest("index.php?action=my-pins&page=1&per_page=30")
        .then((result) => { if (active) setPinnedQuestions(result.questions); })
        .catch(() => { if (active) setPinnedQuestions([]); })
        .finally(() => { if (active) setPinsLoading(false); });
    };
    loadPins();
    window.addEventListener("runsan-question-pinned", loadPins);
    return () => { active = false; window.removeEventListener("runsan-question-pinned", loadPins); };
  }, [profile?.id]);

  async function uploadPhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoStatus({ message: "", error: false, busy: true });
    if (file.size > 5 * 1024 * 1024) {
      setPhotoStatus({ message: "Choose an image smaller than 5 MB.", error: true, busy: false });
      event.target.value = "";
      return;
    }
    try {
      const body = new FormData();
      body.append("avatar", file);
      const result = await profileRequest("avatar", { method: "POST", body });
      setProfile(result.user);
      setPhotoStatus({ message: "Profile photo updated.", error: false, busy: false });
      window.dispatchEvent(new Event("runsan-profile-change"));
    } catch (error) {
      setPhotoStatus({ message: error.message || "Could not upload the photo.", error: true, busy: false });
    } finally { event.target.value = ""; }
  }

  async function requestEmailCode(event) {
    event.preventDefault();
    setEmailStatus({ message: "", error: false, busy: true });
    try {
      const result = await profileRequest("email-request", { method: "POST", body: JSON.stringify({ new_email: newEmail.trim(), current_password: emailPassword }) });
      setEmailStep(true);
      setEmailStatus({ message: `A six-digit code was sent to ${result.email}.`, error: false, busy: false });
    } catch (error) { setEmailStatus({ message: error.message || "Could not send the verification code.", error: true, busy: false }); }
  }

  async function verifyEmail(event) {
    event.preventDefault();
    setEmailStatus({ message: "", error: false, busy: true });
    try {
      const result = await profileRequest("email-verify", { method: "POST", body: JSON.stringify({ otp }) });
      setProfile(result.user);
      setEmailStep(false); setNewEmail(""); setEmailPassword(""); setOtp("");
      setEmailStatus({ message: result.message || "Email updated successfully.", error: false, busy: false });
    } catch (error) { setEmailStatus({ message: error.message || "Could not verify that code.", error: true, busy: false }); }
  }

  async function changePassword(event) {
    event.preventDefault();
    setPasswordStatus({ message: "", error: false, busy: true });
    try {
      const result = await profileRequest("password", { method: "POST", body: JSON.stringify({ current_password: passwords.current, new_password: passwords.next, confirm_password: passwords.confirm }) });
      setPasswords({ current: "", next: "", confirm: "" });
      setPasswordStatus({ message: result.message || "Password updated.", error: false, busy: false });
    } catch (error) { setPasswordStatus({ message: error.message || "Could not update your password.", error: true, busy: false }); }
  }

  const initials = profile?.full_name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return <><Navbar/><main className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-12">
    <div className="mb-7"><p className="text-sm font-bold uppercase tracking-[0.14em] text-river">Account</p><h1 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">Profile & security</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">Manage your public profile and keep your Runsan account details up to date.</p></div>
    {loading ? <div className="animate-pulse rounded-3xl border border-line bg-white p-8"><div className="h-5 w-48 rounded bg-mist"/><div className="mt-5 h-24 rounded bg-mist"/></div> : profile ? <>
      <section className="mb-6 flex flex-wrap items-center gap-4 rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-7">
        {profile.profile_image_url ? <img src={profileImageUrl(profile.profile_image_url)} alt={`${profile.full_name} profile`} className="h-20 w-20 rounded-full object-cover ring-4 ring-river-wash"/> : <div className="grid h-20 w-20 place-items-center rounded-full bg-river-wash font-display text-2xl font-extrabold text-river ring-4 ring-river-wash">{initials}</div>}
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate font-display text-xl font-bold text-ink">{profile.full_name}</h2><span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-800"><ShieldCheck className="h-3.5 w-3.5"/> Verified</span></div><p className="mt-1 truncate text-sm text-ink-soft">{profile.email}</p><p className="mt-1 text-xs text-ink-faint">{profile.role || "Member"}</p></div>
      </section>
      <div className="grid items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav aria-label="Profile settings" className="rounded-2xl border border-line bg-white p-2 lg:sticky lg:top-24">
          {[{ id: "photo", label: "Profile photo", icon: UserRound }, { id: "email", label: "Email address", icon: Mail }, { id: "password", label: "Password & security", icon: KeyRound }, { id: "pinned", label: "Pinned questions", icon: Pin }].map(({ id, label, icon: Icon }) => <a key={id} href={`#${id}`} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-ink-soft transition-colors hover:bg-mist hover:text-ink"><Icon className="h-4 w-4"/>{label}<ChevronRight className="ml-auto h-4 w-4 opacity-50"/></a>)}
        </nav>
        <div className="space-y-5">
          <section id="photo" className="scroll-mt-24 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-river-wash text-river"><Camera className="h-5 w-5"/></div><div><h2 className="font-display text-lg font-bold text-ink">Profile photo</h2><p className="mt-1 text-sm text-ink-soft">Your photo appears beside your questions and answers.</p></div></div>
            <div className="mt-5 flex flex-wrap items-center gap-4"><button type="button" onClick={() => fileInput.current?.click()} disabled={photoStatus.busy} className="rounded-xl bg-ink px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-river disabled:opacity-60">{photoStatus.busy ? "Uploading…" : "Upload a photo"}</button><input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadPhoto} className="sr-only"/><span className="text-xs text-ink-faint">JPG, PNG or WebP · up to 5 MB</span></div>
            <Notice message={photoStatus.message} error={photoStatus.error}/>
          </section>

          <section id="email" className="scroll-mt-24 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-marigold-wash text-marigold-dark"><Mail className="h-5 w-5"/></div><div><h2 className="font-display text-lg font-bold text-ink">Email address</h2><p className="mt-1 text-sm text-ink-soft">We’ll send a one-time code to verify your new address.</p></div></div>
            <div className="mt-5 rounded-xl bg-mist px-4 py-3"><p className="text-xs font-semibold text-ink-faint">CURRENT EMAIL</p><p className="mt-1 break-all text-sm font-semibold text-ink">{profile.email}</p></div>
            {!emailStep ? <form onSubmit={requestEmailCode} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="new-email" className="mb-1.5 block text-sm font-semibold text-ink">New email</label><input id="new-email" type="email" autoComplete="email" required value={newEmail} onChange={(event) => setNewEmail(event.target.value)} className="w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-river" placeholder="you@example.com"/></div>
              <div><label htmlFor="email-current-password" className="mb-1.5 block text-sm font-semibold text-ink">Current password</label><input id="email-current-password" type="password" autoComplete="current-password" required value={emailPassword} onChange={(event) => setEmailPassword(event.target.value)} className="w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-river" placeholder="Confirm your password"/></div>
              <div className="sm:col-span-2"><button disabled={emailStatus.busy} className="rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-river disabled:opacity-60">{emailStatus.busy ? "Sending code…" : "Send verification code"}</button></div>
            </form> : <form onSubmit={verifyEmail} className="mt-5 max-w-md space-y-4">
              <div><label htmlFor="email-otp" className="mb-1.5 block text-sm font-semibold text-ink">Verification code</label><input id="email-otp" inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={6} pattern="[0-9]{6}" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} className="w-full rounded-xl border border-line px-3.5 py-3 text-lg font-bold tracking-[0.3em] outline-none focus:border-river" placeholder="000000"/><p className="mt-1.5 text-xs text-ink-faint">The code expires in 10 minutes. Check your inbox for {newEmail}.</p></div>
              <div className="flex flex-wrap gap-3"><button disabled={emailStatus.busy || otp.length !== 6} className="rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-river disabled:opacity-60">{emailStatus.busy ? "Verifying…" : "Verify and update email"}</button><button type="button" onClick={() => { setEmailStep(false); setOtp(""); setEmailStatus({ message: "", error: false, busy: false }); }} className="rounded-xl border border-line px-4 py-3 text-sm font-semibold text-ink-soft hover:bg-mist">Cancel</button></div>
            </form>}
            <Notice message={emailStatus.message} error={emailStatus.error}/>
          </section>

          <section id="password" className="scroll-mt-24 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-river-wash text-river"><KeyRound className="h-5 w-5"/></div><div><h2 className="font-display text-lg font-bold text-ink">Password & security</h2><p className="mt-1 text-sm text-ink-soft">Use a unique password you don’t use on other sites.</p></div></div>
            <form onSubmit={changePassword} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label htmlFor="current-password" className="mb-1.5 block text-sm font-semibold text-ink">Current password</label><input id="current-password" type="password" autoComplete="current-password" required value={passwords.current} onChange={(event) => setPasswords({ ...passwords, current: event.target.value })} className="w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-river sm:max-w-md"/></div>
              <div><label htmlFor="new-password" className="mb-1.5 block text-sm font-semibold text-ink">New password</label><input id="new-password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required value={passwords.next} onChange={(event) => setPasswords({ ...passwords, next: event.target.value })} className="w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-river"/><p className="mt-1 text-xs text-ink-faint">Use 8 to 72 characters.</p></div>
              <div><label htmlFor="confirm-password" className="mb-1.5 block text-sm font-semibold text-ink">Confirm new password</label><input id="confirm-password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required value={passwords.confirm} onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })} className="w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-river"/></div>
              <div className="sm:col-span-2"><button disabled={passwordStatus.busy} className="rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-river disabled:opacity-60">{passwordStatus.busy ? "Updating…" : "Update password"}</button></div>
            </form>
            <Notice message={passwordStatus.message} error={passwordStatus.error}/>
          </section>

          <section id="pinned" className="scroll-mt-24 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-river-wash text-river"><Pin className="h-5 w-5"/></div><div><h2 className="font-display text-lg font-bold text-ink">Pinned questions</h2><p className="mt-1 text-sm text-ink-soft">Questions you pin are saved here for your account.</p></div></div>
            {pinsLoading ? <div className="mt-5 animate-pulse space-y-3"><div className="h-20 rounded-xl bg-mist"/><div className="h-20 rounded-xl bg-mist"/></div> : pinnedQuestions.length ? <div className="mt-5 space-y-4">{pinnedQuestions.map((question) => <QuestionCard key={question.id} q={question}/>)}</div> : <div className="mt-5 rounded-xl border border-dashed border-line bg-mist/60 p-6 text-center"><p className="text-sm font-semibold text-ink">No pinned questions yet</p><p className="mt-1 text-sm text-ink-soft">Use Pin on a question to save it to this profile.</p><a href="/" className="mt-4 inline-flex rounded-xl bg-ink px-4 py-2.5 text-sm font-bold text-white hover:bg-river">Browse questions</a></div>}
          </section>
        </div>
      </div>
    </> : <div className="rounded-3xl border border-line bg-white p-7 shadow-sm"><h2 className="font-display text-xl font-bold text-ink">{pageError ? "Your session needs attention" : "Sign in to manage your profile"}</h2><p className="mt-2 text-sm text-ink-soft">{pageError || "Sign in to update your photo, email address, and password."}</p><a href="/signin" className="mt-5 inline-flex rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white hover:bg-river">Sign in</a></div>}
  </main></>;
}
