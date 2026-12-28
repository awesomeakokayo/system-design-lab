import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import SignInForm from "@/components/SignInForm";
import BrandMark from "@/components/BrandMark";
import { getCurrentUser } from "@/lib/auth";
import { isGoogleAuthConfigured } from "@/lib/googleAuth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

const GOOGLE_ERRORS: Record<string, string> = {
  google_not_configured: "Google sign-in is not configured on this server. Use email and password instead.",
  google_cancelled: "Google sign-in was cancelled.",
  google_state: "Google sign-in expired or the security check failed. Try again.",
  google_email_unverified: "Your Google email is not verified, so an account can't be created with it.",
  google_conflict: "That email is already linked to a different Google account. Sign in with email and password instead.",
  google_rate_limited: "Too many Google sign-in attempts. Wait a few minutes and try again.",
  google_failed: "Google sign-in could not be completed. Try again.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const user = await getCurrentUser();
  if (user?.profile.onboarding_completed) redirect("/dashboard");
  const params = await searchParams;
  const errorCode = typeof params.error === "string" ? params.error : "";
  const initialError = errorCode ? (GOOGLE_ERRORS[errorCode] ?? GOOGLE_ERRORS.google_failed) : null;
  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <Link className="brand" href="/">
          <BrandMark />
          <span className="brand-text">
            <span className="brand-name" style={{ color: "var(--ink)" }}>System Design Lab</span>
            <span className="brand-sub">Practice studio for engineers</span>
          </span>
        </Link>

        <div className="stack stack-4" style={{ maxWidth: 440 }}>
          <span className="eyebrow">Your learning record</span>
          <h2 className="display" style={{ fontSize: "clamp(2.15rem, 3.6vw, 3.2rem)", lineHeight: 1.02 }}>
            Pick up where you left off.
          </h2>
          <p style={{ color: "var(--ink-2)", lineHeight: 1.65, fontSize: "1.02rem", maxWidth: "38ch" }}>
            Your lessons, reviews, labs, and interview reports stay in one private place.
          </p>
        </div>

        <img
          className="auth-aside-photo"
          src="/images/people/focus-window.jpg"
          alt="A developer working on a laptop beside a bright window"
          width={1600}
          height={1067}
        />

        <div className="row" style={{ color: "var(--muted)", fontSize: "0.8rem", gap: 8 }}>
          <ShieldCheck size={16} aria-hidden="true" /> Core learning works without an AI provider.
        </div>
      </aside>

      <main className="auth-main" id="main-content">
        <div style={{ width: "100%", maxWidth: 460 }}>
          <SignInForm isGuest={Boolean(user?.isGuest)} googleEnabled={isGoogleAuthConfigured()} initialError={initialError} />
        </div>
      </main>
    </div>
  );
}
