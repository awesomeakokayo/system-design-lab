"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, CircleAlert, Download, KeyRound, LogIn, LogOut, RotateCcw, Save, ShieldCheck, UserRound } from "lucide-react";
import { postJson } from "@/lib/client";
import GoogleIcon from "@/components/GoogleIcon";

type SettingsUser = { name: string | null; email: string | null; isGuest: boolean; goal: string | null; experience: string | null; dailyMinutes: number; startLessonId: string };

const GOALS = [
  { id: "interview", label: "System design interviews" },
  { id: "backend", label: "Stronger backend engineering" },
  { id: "ai", label: "Production AI applications" },
  { id: "all", label: "Complete architectural confidence" },
];
const EXPERIENCE = [
  { id: "student", label: "Student / career switcher" },
  { id: "early", label: "Early-career developer" },
  { id: "mid", label: "Backend / full-stack developer" },
  { id: "senior", label: "Senior engineer / tech lead" },
];

export default function SettingsForm({
  user,
  aiStatus,
  lessonOptions,
  googleEnabled = false,
}: {
  user: SettingsUser;
  aiStatus: { configured: boolean; provider: string | null; model: string | null; dailyLimit: number; usedToday: number };
  lessonOptions: { id: string; title: string; week: number }[];
  googleEnabled?: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState(user.name ?? "");
  const [goal, setGoal] = useState(user.goal ?? "all");
  const [experience, setExperience] = useState(user.experience ?? "early");
  const [dailyMinutes, setDailyMinutes] = useState(user.dailyMinutes);
  const [startLessonId, setStartLessonId] = useState(user.startLessonId);
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ tone: "good" | "bad"; text: string } | null>(null);

  const [accountName, setAccountName] = useState(user.name ?? "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountMsg, setAccountMsg] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const [resetOpen, setResetOpen] = useState(false);
  const [resetText, setResetText] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setProfileBusy(true);
    setProfileMsg(null);
    try {
      await postJson("/api/profile", { name: name.trim() || undefined, goal, experience, dailyMinutes, startLessonId }, "PATCH");
      setProfileMsg({ tone: "good", text: "Preferences saved. Your dashboard recommendation and pacing now use these settings." });
      router.refresh();
    } catch (caught) {
      setProfileMsg({ tone: "bad", text: caught instanceof Error ? caught.message : "Could not save preferences." });
    } finally {
      setProfileBusy(false);
    }
  }

  async function createAccount(event: React.FormEvent) {
    event.preventDefault();
    setAccountBusy(true);
    setAccountMsg(null);
    try {
      await postJson("/api/auth/signup", { name: accountName.trim(), email: email.trim(), password });
      setPassword("");
      setAccountMsg({ tone: "good", text: "Account created. Your progress was upgraded in place." });
      router.refresh();
    } catch (caught) {
      setAccountMsg({ tone: "bad", text: caught instanceof Error ? caught.message : "Could not create the account." });
    } finally {
      setAccountBusy(false);
    }
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await postJson("/api/auth/signout", {});
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  async function resetProgress() {
    if (resetText !== "RESET") return;
    setResetBusy(true);
    setResetError(null);
    try {
      await postJson("/api/profile/reset", { confirm: "RESET" });
      router.push("/onboarding");
      router.refresh();
    } catch (caught) {
      setResetError(caught instanceof Error ? caught.message : "Could not reset progress.");
      setResetBusy(false);
    }
  }

  return (
    <div className="stack stack-5">
      <div className="grid grid-sidebar">
        <div className="stack stack-5">
          <section className="card">
            <div className="row row-between row-wrap" style={{ marginBottom: 14 }}>
              <div><span className="eyebrow"><UserRound size={12} aria-hidden="true" /> Profile &amp; pace</span><h2 style={{ marginTop: 10, fontSize: "1.4rem" }}>Your goal and pace.</h2></div>
            </div>
            <form className="stack stack-4" onSubmit={saveProfile}>
              <div className="grid grid-2" style={{ gap: 14 }}>
                <label className="field"><span className="field-label">Display name</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Your name" autoComplete="name" /></label>
                <label className="field"><span className="field-label">Primary goal</span><select className="select" value={goal} onChange={(e) => setGoal(e.target.value)}>{GOALS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
                <label className="field"><span className="field-label">Experience</span><select className="select" value={experience} onChange={(e) => setExperience(e.target.value)}>{EXPERIENCE.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
                <label className="field"><span className="field-label">Typical session length: <b>{dailyMinutes} min</b></span><input type="range" min={15} max={120} step={5} value={dailyMinutes} onChange={(e) => setDailyMinutes(Number(e.target.value))} style={{ accentColor: "var(--accent)", width: "100%" }} /></label>
              </div>
              <label className="field">
                <span className="field-label">Recommended starting point for the dashboard</span>
                <select className="select" value={startLessonId} onChange={(e) => setStartLessonId(e.target.value)}>
                  {lessonOptions.map((lesson) => <option key={lesson.id} value={lesson.id}>Week {lesson.week} · {lesson.title}</option>)}
                </select>
                <span className="field-hint">Your dashboard&apos;s next lesson starts here. Any lesson stays open from the curriculum.</span>
              </label>
              {profileMsg ? <div className={`callout ${profileMsg.tone}`} role="status"><CircleAlert size={16} aria-hidden="true" /><div>{profileMsg.text}</div></div> : null}
              <div className="row"><button type="submit" className="btn btn-primary" disabled={profileBusy}><Save size={15} aria-hidden="true" /> {profileBusy ? "Saving…" : "Save preferences"}</button></div>
            </form>
          </section>

          <section className="card" id="account">
            <div className="row row-between row-wrap" style={{ marginBottom: 12 }}>
              <div><span className="eyebrow"><KeyRound size={12} aria-hidden="true" /> Account</span><h2 style={{ marginTop: 10, fontSize: "1.4rem" }}>{user.isGuest ? "Save your progress with an account" : "Your account"}</h2></div>
              <span className={`pill ${user.isGuest ? "pill-warn" : "pill-good"}`}>{user.isGuest ? "Guest session" : "Registered"}</span>
            </div>
            {accountMsg ? <div className={`callout ${accountMsg.tone}`} role="status" style={{ marginBottom: 14 }}><CircleAlert size={16} aria-hidden="true" /><div>{accountMsg.text}</div></div> : null}
            {user.isGuest ? (
              <>
                <p className="small muted" style={{ marginBottom: 16, maxWidth: "62ch" }}>Creating an account upgrades this guest session in place. Nothing is lost.</p>
                {googleEnabled ? (
                  <div className="stack stack-3" style={{ marginBottom: 18, maxWidth: 420 }}>
                    <a href="/api/auth/google/start" className="btn btn-outline btn-block">
                      <GoogleIcon size={17} />
                      Continue with Google
                    </a>
                    <div className="auth-divider"><span>or create an account with email</span></div>
                  </div>
                ) : null}
                <form className="stack stack-4" onSubmit={createAccount}>
                  <div className="grid grid-3" style={{ gap: 12 }}>
                    <label className="field"><span className="field-label">Name</span><input className="input" value={accountName} onChange={(e) => setAccountName(e.target.value)} required maxLength={80} autoComplete="name" /></label>
                    <label className="field"><span className="field-label">Email</span><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={254} autoComplete="email" placeholder="you@example.com" /></label>
                    <label className="field"><span className="field-label">Password</span><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} maxLength={200} autoComplete="new-password" placeholder="At least 8 characters" /></label>
                  </div>
                  <div className="row row-wrap">
                    <button type="submit" className="btn btn-primary" disabled={accountBusy}><LogIn size={15} aria-hidden="true" /> {accountBusy ? "Creating account…" : "Create account & keep my progress"}</button>
                    <span className="tiny muted">Already have an account? <Link href="/signin">Sign in</Link> and this guest record will be merged.</span>
                  </div>
                </form>
              </>
            ) : (
              <>
                <div className="kv" style={{ marginTop: 0 }}><span className="k">Email</span><span className="v">{user.email}</span></div>
                <p className="small muted" style={{ margin: "12px 0 16px", maxWidth: "62ch" }}>Your account is protected with an HTTP-only session cookie. Your records are visible only to you.</p>
                <button type="button" className="btn btn-outline" onClick={signOut} disabled={signingOut}><LogOut size={15} aria-hidden="true" /> {signingOut ? "Signing out…" : "Sign out of this browser"}</button>
              </>
            )}
          </section>
        </div>

        <aside className="stack stack-4">
          <section className="card card-soft">
            <div className="row row-between" style={{ marginBottom: 8 }}><h2 style={{ fontSize: "1.04rem" }}>Optional AI provider</h2><Bot size={17} style={{ color: "var(--teal)" }} aria-hidden="true" /></div>
            <span className={`pill ${aiStatus.configured ? "pill-good" : "pill-outline"}`}>{aiStatus.configured ? `Configured · ${aiStatus.provider}` : "Not configured"}</span>
            {aiStatus.configured ? (
              <div className="stack stack-2" style={{ marginTop: 10 }}>
                <div className="kv"><span className="k">Model</span><span className="v mono" style={{ fontSize: "0.8rem" }}>{aiStatus.model}</span></div>
                <div className="kv"><span className="k">Actions today (UTC)</span><span className="v">{aiStatus.usedToday} / {aiStatus.dailyLimit}</span></div>
                <div className="progress thin"><span className="teal" style={{ width: `${Math.min(100, (aiStatus.usedToday / aiStatus.dailyLimit) * 100)}%` }} /></div>
              </div>
            ) : (
              <p className="small muted" style={{ marginTop: 9 }}>Core learning works without an AI key. Optional feedback activates when server variables are configured.</p>
            )}
            <div className="callout" style={{ marginTop: 12 }}>
              <ShieldCheck size={16} aria-hidden="true" />
              <div><b>Keys stay on the server</b> — never in the browser or local storage.</div>
            </div>
            <Link href="/resources#ai-usage" className="btn btn-outline btn-sm btn-block" style={{ marginTop: 12 }}>View AI usage ledger</Link>
          </section>

          <section className="card">
            <div className="row row-between" style={{ marginBottom: 8 }}><h2 style={{ fontSize: "1.04rem" }}>Your data</h2><Download size={16} style={{ color: "var(--teal)" }} aria-hidden="true" /></div>
            <p className="small muted">Export your profile, progress, reviews, lab runs, and interview reports as JSON.</p>
            <a href="/api/profile/export" className="btn btn-outline btn-sm" style={{ marginTop: 10 }}><Download size={14} aria-hidden="true" /> Download my data (JSON)</a>
          </section>

          <section className="card" style={{ background: "var(--red-soft)", borderColor: "transparent", boxShadow: "none" }}>
            <div className="row row-between" style={{ marginBottom: 8 }}><h2 style={{ fontSize: "1.08rem", color: "var(--red)" }}>Reset progress</h2><RotateCcw size={16} style={{ color: "var(--red)" }} aria-hidden="true" /></div>
            <p className="small muted">Deletes your lessons, reviews, lab runs, and interview reports. Your account stays. This cannot be undone.</p>
            {!resetOpen ? (
              <button type="button" className="btn btn-danger btn-sm" style={{ marginTop: 10 }} onClick={() => setResetOpen(true)}>Reset my progress…</button>
            ) : (
              <div className="stack stack-2" style={{ marginTop: 10 }}>
                <label className="field"><span className="field-label" style={{ fontSize: "0.8rem" }}>Type RESET to confirm</span><input className="input input-sm" value={resetText} onChange={(e) => setResetText(e.target.value)} placeholder="RESET" autoComplete="off" /></label>
                {resetError ? <span className="small" style={{ color: "var(--red)" }}>{resetError}</span> : null}
                <div className="row"><button type="button" className="btn btn-danger btn-sm" onClick={resetProgress} disabled={resetText !== "RESET" || resetBusy}>{resetBusy ? "Resetting…" : "Permanently reset"}</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => { setResetOpen(false); setResetText(""); }}>Cancel</button></div>
              </div>
            )}
          </section>

          <p className="tiny muted">“System Design Lab” is a working title; no external integration depends on it.</p>
        </aside>
      </div>
    </div>
  );
}
