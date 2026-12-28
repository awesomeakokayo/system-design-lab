"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import BrandMark from "@/components/BrandMark";
import {
  BarChart3,
  BookOpen,
  Brain,
  LayoutDashboard,
  Library,
  LogIn,
  LogOut,
  Menu,
  MessagesSquare,
  Settings,
  SlidersHorizontal,
  X,
} from "lucide-react";

export type ShellUser = {
  name: string | null;
  email: string | null;
  isGuest: boolean;
};

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/learn", label: "Learn", icon: BookOpen },
  { href: "/practice", label: "Practice", icon: Brain },
  { href: "/lab", label: "Labs", icon: SlidersHorizontal },
  { href: "/interview", label: "Interview room", icon: MessagesSquare },
];

const SECONDARY_NAV = [
  { href: "/progress", label: "Progress", icon: BarChart3 },
  { href: "/resources", label: "Resources", icon: Library },
  { href: "/settings", label: "Settings", icon: Settings },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AppShell({
  user,
  dueCount,
  children,
}: {
  user: ShellUser;
  dueCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function signOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/signout", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const displayName = user.name || (user.isGuest ? "Guest learner" : user.email?.split("@")[0] || "Learner");
  const initial = displayName.trim().charAt(0).toUpperCase() || "L";

  const sidebar = (
    <>
      <Link className="brand" href="/dashboard" aria-label="System Design Lab dashboard">
        <BrandMark />
        <span className="brand-text">
          <span className="brand-name">System Design Lab</span>
          <span className="brand-sub">Practice studio</span>
        </span>
      </Link>

      <nav className="nav-group" aria-label="Learning workspace">
        <span className="nav-label">Learn</span>
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} className={`nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}>
              <Icon size={17} strokeWidth={2} aria-hidden="true" />
              <span>{item.label}</span>
              {item.href === "/practice" && dueCount > 0 ? <span className="nav-badge" aria-label={`${dueCount} reviews due`}>{dueCount}</span> : null}
            </Link>
          );
        })}
      </nav>

      <nav className="nav-group" aria-label="Progress and settings">
        <span className="nav-label">You</span>
        {SECONDARY_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} className={`nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}>
              <Icon size={17} strokeWidth={2} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-spacer" />

      <div className="sidebar-card">
        <div className="who">
          <span className="avatar" aria-hidden="true">{initial}</span>
          <div className="grow">
            <div className="who-name">{displayName}</div>
            <div className="who-sub">{user.isGuest ? "Guest session" : user.email}</div>
          </div>
        </div>
        {user.isGuest ? (
          <Link className="btn btn-primary btn-sm" href="/settings#account">
            <LogIn size={14} aria-hidden="true" /> Save your progress
          </Link>
        ) : (
          <button className="btn btn-outline btn-sm" type="button" onClick={signOut} disabled={signingOut}>
            <LogOut size={14} aria-hidden="true" /> {signingOut ? "Signing out…" : "Sign out"}
          </button>
        )}
      </div>
    </>
  );

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? "open" : ""}`} id="app-sidebar" aria-label="Sidebar">
        {sidebar}
      </aside>
      {open ? <button className="sidebar-overlay" type="button" aria-label="Close navigation" onClick={() => setOpen(false)} /> : null}
      <div className="main">
        <header className="mobile-topbar">
          <Link className="brand" href="/dashboard">
            <BrandMark />
            <span className="brand-text">
              <span className="brand-name">System Design Lab</span>
              <span className="brand-sub">Practice studio</span>
            </span>
          </Link>
          <div className="mobile-topbar-actions">
            <button className="mobile-menu-btn" type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="app-sidebar" onClick={() => setOpen((value) => !value)}>
              {open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
            </button>
          </div>
        </header>
        <main id="main-content" className="grow">{children}</main>
      </div>
    </div>
  );
}
