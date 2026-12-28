"use client";

import { useState } from "react";
import { Check, CircleAlert, CircleCheck, RotateCcw } from "lucide-react";
import { recordLabAttempt } from "@/lib/client";

type Item = { id: string; prompt: string; options: { id: string; text: string }[]; correct: string; why: Record<string, string>; takeaway: string };

const ITEMS: Item[] = [
  {
    id: "create",
    prompt: "A client creates a payment. Which HTTP contract is the clearest starting point?",
    options: [
      { id: "a", text: "GET /createPayment?amount=4200&currency=USD" },
      { id: "b", text: "POST /payments with a JSON body and a 201 Created response containing the payment resource" },
      { id: "c", text: "POST /payments/create — always return 200 OK with { success: true }" },
      { id: "d", text: "PUT /payments — the server assigns the payment id" },
    ],
    correct: "b",
    why: {
      a: "GET must be safe and have no side effects. Creating a payment through GET can be triggered by prefetchers, crawlers, or link scanners.",
      b: "Correct. POST creates a subordinate resource under the collection /payments. 201 with a Location header (and the created representation) tells the client what exists now.",
      c: "The RPC-style path and 200 envelope hide the outcome and are inconsistent with HTTP semantics. A created resource should return 201 unless there is a specific reason not to.",
      d: "PUT is idempotent replacement at a client-known URI. The server assigns the payment id and each submission is a new payment, so POST /payments fits better.",
    },
    takeaway: "Use POST on a collection to create; return 201 with the new resource; don't hide failures behind 200.",
  },
  {
    id: "retry",
    prompt: "The client times out waiting for POST /payments and retries. What should make the retry safe?",
    options: [
      { id: "a", text: "A longer client timeout and HTTPS" },
      { id: "b", text: "An Idempotency-Key header chosen per logical payment; the server stores the key and original response and replays it for a matching retry" },
      { id: "c", text: "HTTP 202 Accepted on every retry" },
      { id: "d", text: "A rate limit of one request per customer per minute" },
    ],
    correct: "b",
    why: {
      a: "TLS protects bytes in transit, and a longer timeout reduces spurious timeouts, but neither prevents a second charge when the first request actually succeeded.",
      b: "Correct. The key identifies the logical operation across retries. Store it with the request fingerprint and resulting status/body; a duplicate key with the same parameters returns the original result, while a different body under the same key is rejected.",
      c: "202 says “accepted for processing”, not “we recognised your retry and did not charge again”. It does not make creation safe.",
      d: "Rate limiting reduces abuse and load but does not make a business operation idempotent: a legitimate retry inside the window would still be blocked or duplicated.",
    },
    takeaway: "Idempotency is a business-operation property enforced by the server, usually via a client-supplied key stored atomically with the effect.",
  },
  {
    id: "invalid",
    prompt: "The request body is valid JSON, but currency is missing and amount is negative. What is the best response?",
    options: [
      { id: "a", text: "400 Bad Request" },
      { id: "b", text: "422 Unprocessable Content with a machine-readable list of field errors, or 400 if your API consistently uses 400 for validation" },
      { id: "c", text: "500 Internal Server Error" },
      { id: "d", text: "200 OK with { success: false }" },
    ],
    correct: "b",
    why: {
      a: "400 is defensible for validation errors and many APIs use it consistently. However, the body is syntactically valid JSON, so many APIs prefer 422 for semantic validation. The key is documented, consistent semantics and useful field-level detail.",
      b: "Best. 422 signals the syntax was understood but the content violates business validation. Return a stable error code and fields, and never blame the server for a client mistake. Consistency with 400 across the API also matters.",
      c: "500 tells the client the server failed unexpectedly, which may trigger retries and false alerts. Validation failures are expected client errors.",
      d: "Returning 200 for a rejected request breaks HTTP semantics, monitoring, and generic client error handling.",
    },
    takeaway: "Client errors stay in the 4xx range with structured, non-sensitive detail. 500 is for unexpected server failures.",
  },
  {
    id: "list",
    prompt: "A customer may have millions of payments. Which list endpoint is most robust for a mobile client scrolling through them?",
    options: [
      { id: "a", text: "GET /payments?limit=50&offset=0 and increment offset" },
      { id: "b", text: "GET /payments?limit=50&cursor=<opaque> returning data and next_cursor, ordered by a stable key such as (created_at, id)" },
      { id: "c", text: "GET /customers/{id}/payments/all returning every payment in one response" },
      { id: "d", text: "POST /payments/search with a page number" },
    ],
    correct: "b",
    why: {
      a: "Offset pagination is simple for small, static lists, but deep offsets get slower and rows inserted or deleted during scrolling cause duplicates or skipped items.",
      b: "Correct. A cursor encodes the last seen position in a stable order. It stays efficient at depth and avoids duplicates or gaps when new payments arrive. Treat the cursor as opaque to clients.",
      c: "Unbounded responses blow memory, latency, and bandwidth, especially on mobile. Paginate by default.",
      d: "Search is a valid use case for complex filters, but simple listing does not need POST, and page-number offset has the same drift and depth problems.",
    },
    takeaway: "Cursor pagination over a stable, indexed ordering is the safer default for large or changing collections.",
  },
];

export default function ApiDesignLab({ simulationId, embedded = false }: { simulationId: string; embedded?: boolean }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState<boolean | null>(null);
  const correctCount = ITEMS.filter((item) => answers[item.id] === item.correct).length;
  const allAnswered = ITEMS.every((item) => answers[item.id]);

  async function submit() {
    if (!allAnswered) return;
    setSubmitted(true);
    const score = Math.round((correctCount / ITEMS.length) * 100);
    const ok = await recordLabAttempt({
      simulationId,
      score,
      passed: score >= 75,
      summary: `API design drill: ${correctCount}/${ITEMS.length} contracts selected correctly`,
      result: { answers, correctCount, score },
    });
    setSaved(ok);
  }

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">API design drill</span>
          <h2 style={{ marginTop: 8 }}>Choose the contract you would defend in review.</h2>
          <p className="muted small" style={{ marginTop: 6 }}>A payments API: create, retry, validate, and paginate. Every choice has a reason.</p>
        </div>
      ) : (
        <div className="callout"><CircleAlert size={17} aria-hidden="true" /><div><b>Payments API review:</b> answer all four contract questions, then submit to see option-by-option reasoning.</div></div>
      )}

      {ITEMS.map((item, index) => (
        <fieldset key={item.id} className="card card-soft" style={{ border: 0, margin: 0 }}>
          <legend className="field-label" style={{ float: "left", width: "100%", marginBottom: 10 }}>
            <span className="mono tiny muted" style={{ display: "block", marginBottom: 3 }}>CONTRACT {String(index + 1).padStart(2, "0")}</span>
            {item.prompt}
          </legend>
          <div className="stack stack-2" style={{ clear: "both" }}>
            {item.options.map((option) => {
              const chosen = answers[item.id] === option.id;
              const state = submitted ? (option.id === item.correct ? "correct" : chosen ? "incorrect" : "") : chosen ? "selected" : "";
              return (
                <div key={option.id}>
                  <button type="button" className={`answer-option ${state}`} disabled={submitted} onClick={() => setAnswers((current) => ({ ...current, [item.id]: option.id }))} aria-pressed={chosen}>
                    <span className="marker" aria-hidden="true">{chosen ? <Check size={13} /> : option.id.toUpperCase()}</span>
                    <span>{option.text}</span>
                  </button>
                  {submitted && (chosen || option.id === item.correct) ? (
                    <div className={`option-feedback ${option.id === item.correct ? "good" : "bad"}`}>{item.why[option.id]}</div>
                  ) : null}
                </div>
              );
            })}
          </div>
          {submitted ? <p className="small" style={{ marginTop: 10, color: "var(--ink-2)" }}><b>Remember:</b> {item.takeaway}</p> : null}
        </fieldset>
      ))}

      {submitted ? (
        <div className={`feedback-panel ${correctCount >= 3 ? "good" : "bad"}`} role="status">
          <div className="feedback-head">{correctCount >= 3 ? <CircleCheck size={18} aria-hidden="true" /> : <CircleAlert size={18} aria-hidden="true" />}{correctCount} / {ITEMS.length} contracts chosen as an experienced API designer would</div>
          <div className="feedback-body"><p>API design is partly convention and partly product judgement. These answers reflect widely used REST and reliability practices, not the only possible style. What matters is that your methods, status codes, idempotency, errors, and pagination are consistent and documented.</p><p className="tiny muted">{saved === false ? "Could not record attempt." : saved ? "Attempt recorded in lab history." : ""}</p></div>
        </div>
      ) : null}

      <div className="row row-wrap">
        {!submitted ? <button className="btn btn-primary btn-lg" type="button" onClick={submit} disabled={!allAnswered}>Review my contracts <Check size={17} aria-hidden="true" /></button> : <button className="btn btn-outline" type="button" onClick={() => { setAnswers({}); setSubmitted(false); setSaved(null); }}><RotateCcw size={15} aria-hidden="true" /> Try again</button>}
        {!submitted && !allAnswered ? <span className="small muted">{ITEMS.length - Object.keys(answers).length} unanswered</span> : null}
      </div>
    </div>
  );
}
