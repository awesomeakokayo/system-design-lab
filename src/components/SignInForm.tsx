"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, LoaderCircle, LockKeyhole } from "lucide-react";
import GoogleIcon from "@/components/GoogleIcon";

export default function SignInForm({
  isGuest,
  googleEnabled = false,
  initialError = null,
}: {
  isGuest: boolean;
  googleEnabled?: boolean;
  initialError?: string | null;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(initialError);
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "signin" ? "/api/auth/signin" : "/api/auth/signup";
      const payload = mode === "signin" ? { email, password } : { name, email, password };
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error || "That did not work. Check the fields and try again.");
      router.push(mode === "signin" ? "/dashboard" : "/onboarding");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <form className="auth-form auth-card" onSubmit={submit}>
      <div className="segmented" role="tablist" aria-label="Account action">
        <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "active" : ""} onClick={() => { setMode("signin"); setError(null); }}>
          Sign in
        </button>
        <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "active" : ""} onClick={() => { setMode("signup"); setError(null); }}>
          Create account
        </button>
      </div>

      <div>
        <h1 style={{ fontSize: "clamp(1.9rem, 3vw, 2.5rem)" }}>{mode === "signin" ? "Welcome back." : "Create your account."}</h1>
        <p className="muted" style={{ marginTop: 8, fontSize: "0.95rem", lineHeight: 1.55 }}>
          {mode === "signin"
            ? isGuest
              ? "We'll move your guest progress into your account."
              : "Pick up your lessons, reviews, and interview reports."
            : isGuest
              ? "Your guest progress moves with you."
              : "Keep your progress across devices."}
        </p>
      </div>

      {googleEnabled ? (
        <>
          <a href="/api/auth/google/start" className="btn btn-outline btn-lg btn-block">
            <GoogleIcon />
            Continue with Google
          </a>
          <div className="auth-divider"><span>or use email and password</span></div>
        </>
      ) : null}

      {mode === "signup" ? (
        <label className="field">
          <span className="field-label">Name</span>
          <input className="input" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required maxLength={80} placeholder="How should we address you?" />
        </label>
      ) : null}
      <label className="field">
        <span className="field-label">Email</span>
        <input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required maxLength={254} placeholder="you@example.com" />
      </label>
      <label className="field">
        <span className="field-label">Password</span>
        <input className="input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signin" ? "current-password" : "new-password"} required minLength={8} maxLength={200} placeholder={mode === "signup" ? "At least 8 characters" : "Your password"} />
        {mode === "signup" ? <span className="field-hint">At least 8 characters. Stored as a salted hash.</span> : null}
      </label>

      {error ? <div className="callout bad" role="alert"><LockKeyhole size={17} aria-hidden="true" /><div>{error}</div></div> : null}

      <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={loading}>
        {loading ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null}
        {loading ? "Working…" : mode === "signin" ? "Sign in" : "Create account"}
        {!loading ? <ArrowRight size={17} aria-hidden="true" /> : null}
      </button>

      <div className="row row-between" style={{ flexWrap: "wrap" }}>
        <Link href="/" className="small">← Back to home</Link>
        <span className="tiny muted">{googleEnabled ? "Google sign-in creates an account with no password to remember." : "No password reset email in this build."}</span>
      </div>
      {mode === "signin" ? (
        <p className="tiny muted">
          New here? <button type="button" className="link-button" onClick={() => { setMode("signup"); setError(null); }}>Create an account</button>, or start as a guest from the home page.
        </p>
      ) : null}
    </form>
  );
}
