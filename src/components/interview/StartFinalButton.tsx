"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, LoaderCircle, Timer } from "lucide-react";
import { postJson } from "@/lib/client";

export default function StartFinalButton({ scenarioId }: { scenarioId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setLoading(true);
    setError(null);
    try {
      const data = await postJson<{ sessionId: string }>("/api/interview/start", { scenarioId, mode: "timed" });
      router.push(`/interview/session/${data.sessionId}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start the final assessment.");
      setLoading(false);
    }
  }

  return (
    <div className="stack stack-2">
      <button type="button" className="btn btn-accent btn-lg" onClick={start} disabled={loading}>
        {loading ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : <Timer size={17} aria-hidden="true" />} {loading ? "Preparing assessment…" : "Begin the 60-minute final assessment"} {!loading ? <ArrowRight size={17} aria-hidden="true" /> : null}
      </button>
      {error ? <span className="small" role="alert" style={{ color: "var(--red)" }}>{error}</span> : null}
    </div>
  );
}
