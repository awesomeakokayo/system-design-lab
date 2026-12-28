"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";

export default function StartButton({
  children,
  className = "btn btn-primary btn-lg",
  next = "/onboarding",
}: {
  children: React.ReactNode;
  className?: string;
  next?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/guest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Could not start a session.");
      }
      router.push(next);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start a session.");
      setLoading(false);
    }
  }

  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: 6 }}>
      <button type="button" className={className} onClick={start} disabled={loading}>
        {loading ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null}
        {loading ? "Opening your studio…" : children}
        {!loading ? <ArrowRight size={17} aria-hidden="true" /> : null}
      </button>
      {error ? (
        <span role="alert" className="small" style={{ color: "var(--red)", maxWidth: 320 }}>
          {error}
        </span>
      ) : null}
    </span>
  );
}
