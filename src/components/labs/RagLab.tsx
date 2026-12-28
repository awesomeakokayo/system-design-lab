"use client";

import { useMemo, useRef, useState } from "react";
import { BookOpen, CircleAlert, FileText, Search, Upload } from "lucide-react";
import { RAG_DEMO_DOCUMENTS, chunkText, cosineSimilarity, generateExtractiveAnswer, lexicalTokens, retrieveChunks, simulateEmbedding, type RagDocument } from "@/lib/rag";
import { recordLabAttempt } from "@/lib/client";

const SAMPLE_QUERIES = [
  "Can I return an opened item for a full refund?",
  "How long do I have to report a damaged item?",
  "How long does an approved warranty repair take?",
  "What is the CEO's salary and holiday allowance?",
];

export default function RagLab({ simulationId, embedded = false }: { simulationId: string; embedded?: boolean }) {
  const [docs, setDocs] = useState<RagDocument[]>(RAG_DEMO_DOCUMENTS);
  const [selectedDocId, setSelectedDocId] = useState(RAG_DEMO_DOCUMENTS[0].id);
  const [chunkSize, setChunkSize] = useState(42);
  const [overlap, setOverlap] = useState(8);
  const [topK, setTopK] = useState(4);
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [customTitle, setCustomTitle] = useState("");
  const [customText, setCustomText] = useState("");
  const [saved, setSaved] = useState<boolean | null>(null);
  const [adding, setAdding] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const chunks = useMemo(() => docs.flatMap((doc) => chunkText(doc, chunkSize, Math.min(overlap, chunkSize - 2))), [docs, chunkSize, overlap]);
  const selectedDoc = docs.find((doc) => doc.id === selectedDocId) ?? docs[0];
  const selectedChunks = chunks.filter((chunk) => chunk.docId === selectedDoc?.id);
  const hasRun = submittedQuery.trim().length > 0;
  const hits = useMemo(() => (hasRun ? retrieveChunks(submittedQuery, chunks, topK) : []), [hasRun, submittedQuery, chunks, topK]);
  const answer = useMemo(() => (hasRun ? generateExtractiveAnswer(submittedQuery, hits) : null), [hasRun, submittedQuery, hits]);
  const queryVector = useMemo(() => (hasRun ? simulateEmbedding(submittedQuery) : []), [hasRun, submittedQuery]);
  const queryTerms = useMemo(() => new Set(lexicalTokens(submittedQuery)), [submittedQuery]);
  const topHit = hits[0];

  async function run(nextQuery?: string) {
    const q = (nextQuery ?? query).trim();
    if (!q) return;
    if (nextQuery !== undefined) setQuery(nextQuery);
    setSubmittedQuery(q);
    const previewHits = retrieveChunks(q, chunks, topK);
    const previewAnswer = generateExtractiveAnswer(q, previewHits);
    const ok = await recordLabAttempt({
      simulationId,
      score: null,
      passed: null,
      summary: `RAG playground: query “${q.slice(0, 80)}”, topK ${topK}, ${chunks.length} chunks, ${previewAnswer.abstained ? "abstained" : `cited ${previewAnswer.citations.length} source(s)`}, best score ${(previewHits[0]?.score ?? 0).toFixed(2)}`,
      result: { query: q, topK, chunkSize, overlap, chunkCount: chunks.length, hits: previewHits.map((h) => ({ id: h.id, score: h.score, doc: h.docTitle })), abstained: previewAnswer.abstained },
    });
    setSaved(ok);
  }

  function addCustomDocument() {
    const text = customText.trim();
    if (text.length < 40) return;
    const id = `custom-${docs.length + 1}`;
    const doc: RagDocument = { id, title: customTitle.trim() || `Custom document ${docs.length}` , text };
    setDocs((current) => [...current, doc]);
    setSelectedDocId(id);
    setCustomTitle("");
    setCustomText("");
    setAdding(false);
    setSubmittedQuery("");
  }

  function onUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (file.size > 200_000) {
      setUploadError("Please use a plain-text file under 200 KB for this browser demo.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "").trim();
      if (text.length < 40) {
        setUploadError("The file does not contain enough text to chunk.");
        return;
      }
      const id = `upload-${docs.length + 1}`;
      setDocs((current) => [...current, { id, title: file.name, text }]);
      setSelectedDocId(id);
      setSubmittedQuery("");
    };
    reader.onerror = () => setUploadError("Could not read that file in the browser.");
    reader.readAsText(file);
    event.target.value = "";
  }

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">RAG playground</span>
          <h2 style={{ marginTop: 8 }}>Chunk it. Retrieve it. See what the answer can — and cannot — support.</h2>
          <p className="muted small" style={{ marginTop: 6 }}>Uses simulated hashing vectors (lexical word-overlap features, not neural embeddings) and an extractive template answerer instead of an LLM. The pipeline mechanics and failure modes are real; the semantic quality is deliberately limited and labelled.</p>
        </div>
      ) : (
        <div className="callout warn"><BookOpen size={17} aria-hidden="true" /><div><b>Simulated RAG:</b> retrieval uses deterministic hashing vectors over words, so synonyms are not recognised the way a trained embedding model would handle them. Answers are assembled from retrieved sentences with citations. No external AI call is made.</div></div>
      )}

      <div className="grid grid-1-2" style={{ alignItems: "start", gap: 18 }}>
        <div className="card stack stack-3">
          <h3 style={{ fontSize: "0.96rem" }}>1 · Choose or upload a document</h3>
          <div className="chips">
            {docs.map((doc) => (
              <button key={doc.id} type="button" className={`btn btn-sm ${doc.id === selectedDocId ? "btn-primary" : "btn-outline"}`} onClick={() => setSelectedDocId(doc.id)}>
                <FileText size={13} aria-hidden="true" /> {doc.title.length > 26 ? `${doc.title.slice(0, 24)}…` : doc.title}
              </button>
            ))}
          </div>
          <div className="row row-wrap">
            <button className="btn btn-outline btn-sm" type="button" onClick={() => fileRef.current?.click()}><Upload size={14} aria-hidden="true" /> Upload .txt or .md</button>
            <input ref={fileRef} type="file" accept=".txt,.md,text/plain,text/markdown" className="sr-only" onChange={onUpload} aria-label="Upload a plain text document" />
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => setAdding((v) => !v)}>{adding ? "Cancel" : "Paste a document"}</button>
          </div>
          {uploadError ? <div className="callout bad"><CircleAlert size={15} aria-hidden="true" /><div>{uploadError}</div></div> : null}
          {adding ? (
            <div className="stack stack-2">
              <input className="input input-sm" placeholder="Document title" value={customTitle} onChange={(event) => setCustomTitle(event.target.value)} maxLength={80} />
              <textarea className="textarea" style={{ minHeight: 110 }} placeholder="Paste a policy, runbook, or notes (at least a paragraph)…" value={customText} onChange={(event) => setCustomText(event.target.value)} maxLength={20_000} />
              <button className="btn btn-primary btn-sm" type="button" onClick={addCustomDocument} disabled={customText.trim().length < 40}>Add to knowledge base</button>
            </div>
          ) : null}
          <hr className="divider" />
          <div className="field">
            <span className="field-label row row-between"><span>Chunk size (words)</span><span className="mono tiny muted">{chunkSize} words</span></span>
            <input type="range" min={20} max={100} step={2} value={chunkSize} onChange={(event) => setChunkSize(Number(event.target.value))} style={{ width: "100%", accentColor: "var(--accent)" }} />
          </div>
          <div className="field">
            <span className="field-label row row-between"><span>Overlap (words)</span><span className="mono tiny muted">{Math.min(overlap, chunkSize - 2)}</span></span>
            <input type="range" min={0} max={30} step={1} value={Math.min(overlap, chunkSize - 2)} onChange={(event) => setOverlap(Number(event.target.value))} style={{ width: "100%", accentColor: "var(--accent)" }} />
          </div>
          <p className="field-hint">{docs.length} document{docs.length === 1 ? "" : "s"} → <b>{chunks.length} chunks</b>. Smaller chunks improve precision but can split an answer; larger chunks preserve context but add noise and tokens. Overlap reduces boundary loss at the cost of duplicate text and index size.</p>
          <div className="callout">
            <FileText size={16} aria-hidden="true" />
            <div><b>{selectedDoc?.title}</b> is split into {selectedChunks.length} chunk{selectedChunks.length === 1 ? "" : "s"}. Preview the first few below.</div>
          </div>
        </div>

        <div className="stack stack-3">
          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.96rem" }}>2 · Inspect chunks</h3>
            <div className="lab-log" style={{ maxHeight: 290 }}>
              {selectedChunks.slice(0, 8).map((chunk) => (
                <div key={chunk.id} className="lab-log-item" style={{ display: "block" }}>
                  <div className="row row-between" style={{ marginBottom: 3 }}><b className="mono" style={{ fontSize: "0.7rem" }}>{chunk.id}</b><span className="mono tiny muted">{chunk.wordCount} words</span></div>
                  <span className="small muted">{chunk.text.length > 260 ? `${chunk.text.slice(0, 260)}…` : chunk.text}</span>
                </div>
              ))}
            </div>
            {selectedChunks.length > 8 ? <p className="tiny muted">Showing 8 of {selectedChunks.length} chunks for this document.</p> : null}
          </div>

          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.96rem" }}>3 · Ask a question</h3>
            <div className="row row-wrap" style={{ gap: 8 }}>
              <input className="input grow" style={{ minWidth: 220 }} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void run(); }} placeholder="Ask something answerable from the documents…" maxLength={300} aria-label="Question to retrieve evidence for" />
              <button className="btn btn-primary" type="button" onClick={() => void run()} disabled={!query.trim()}><Search size={15} aria-hidden="true" /> Retrieve & answer</button>
            </div>
            <div className="chips">
              {SAMPLE_QUERIES.map((sample) => <button key={sample} type="button" className="btn btn-ghost btn-sm" style={{ whiteSpace: "normal", textAlign: "left", height: "auto", padding: "5px 8px" }} onClick={() => void run(sample)}>{sample}</button>)}
            </div>
            <label className="field">
              <span className="field-label row row-between"><span>Top-K chunks to retrieve</span><span className="mono tiny muted">{topK}</span></span>
              <input type="range" min={1} max={Math.min(8, Math.max(1, chunks.length))} step={1} value={Math.min(topK, Math.max(1, chunks.length))} onChange={(event) => setTopK(Number(event.target.value))} style={{ width: "100%", accentColor: "var(--accent)" }} />
              <span className="field-hint">Changing Top-K after a query re-ranks the existing results live, so you can compare what the generator sees.</span>
            </label>
            {saved === false ? <span className="pill pill-bad">Could not save attempt</span> : saved ? <span className="pill pill-good">Query recorded in lab history</span> : null}
          </div>
        </div>
      </div>

      {hasRun && answer ? (
        <>
          <div className="grid grid-2" style={{ alignItems: "start" }}>
            <div className="card stack stack-3">
              <div className="row row-between row-wrap"><h3 style={{ fontSize: "0.98rem" }}>Retrieved chunks <span className="mono tiny muted">(top {hits.length})</span></h3><span className="pill pill-outline">simulated cosine similarity</span></div>
              {hits.map((hit) => {
                const previewTerms = lexicalTokens(hit.text);
                const shared = [...new Set(previewTerms.filter((term) => queryTerms.has(term)))].slice(0, 5);
                return (
                  <div key={hit.id} className={`card card-soft ${hit.rank === 1 ? "card-accent-top" : ""}`} style={{ padding: 13 }}>
                    <div className="row row-between row-wrap" style={{ marginBottom: 6 }}>
                      <b className="mono" style={{ fontSize: "0.72rem" }}>#{hit.rank} · {hit.id} <span className="muted" style={{ fontWeight: 500 }}>· {hit.docTitle}</span></b>
                      <span className={`pill ${hit.score >= 0.25 ? "pill-good" : hit.score >= 0.1 ? "pill-warn" : "pill-outline"}`}>score {hit.score.toFixed(3)}</span>
                    </div>
                    <div className="bar-track" style={{ marginBottom: 8 }}><div className={`bar-fill ${hit.score >= 0.25 ? "" : hit.score >= 0.1 ? "warn" : "bad"}`} style={{ width: `${Math.min(100, hit.score * 180)}%` }} /></div>
                    <p className="small" style={{ color: "var(--ink-2)", lineHeight: 1.55 }}>{hit.text}</p>
                    {shared.length > 0 ? <div className="chips" style={{ marginTop: 8 }}><span className="tiny muted">shared terms:</span>{shared.map((term) => <span key={term} className="pill pill-teal" style={{ fontSize: "0.64rem", padding: "1px 6px" }}>{term}</span>)}</div> : null}
                  </div>
                );
              })}
              {hits.length === 0 ? <p className="small muted">No chunks retrieved.</p> : null}
            </div>

            <div className="stack stack-3">
              <div className={`card ${answer.abstained ? "" : "card-dark"}`}>
                <div className="row row-between row-wrap" style={{ marginBottom: 10 }}>
                  <h3 style={{ fontSize: "0.98rem", color: answer.abstained ? undefined : "#fff" }}>Generated answer <span className="tiny mono" style={{ opacity: 0.65 }}>extractive template</span></h3>
                  <span className={`pill ${answer.abstained ? "pill-warn" : "pill-lime"}`}>{answer.abstained ? "Abstained" : "Grounded in retrieved text"}</span>
                </div>
                <p style={{ whiteSpace: "pre-line", color: answer.abstained ? "var(--ink-2)" : "#edf3f8", fontSize: "0.93rem", lineHeight: 1.65 }}>{answer.answer}</p>
                {answer.citations.length > 0 ? (
                  <div className="stack stack-2" style={{ marginTop: 14 }}>
                    {answer.citations.map((citation) => (
                      <div key={citation.marker} className="row row-start" style={{ gap: 8, fontSize: "0.8rem", color: "#9db2c4" }}>
                        <span className="pill pill-dark">[{citation.marker}]</span>
                        <span>{citation.docTitle} · <span className="mono">{citation.chunkId}</span> · similarity {citation.score.toFixed(3)}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
                <p className="tiny" style={{ color: answer.abstained ? "var(--muted)" : "#9db2c4", marginTop: 12 }}><b>Why this answer:</b> {answer.reason}</p>
              </div>

              <div className="card card-soft">
                <div className="row row-between row-wrap" style={{ marginBottom: 8 }}>
                  <h3 style={{ fontSize: "0.94rem" }}>Simulated vector view <span className="mono tiny muted">({queryVector.length} dims)</span></h3>
                  <span className="pill pill-outline">{topHit ? `top hit cosine = ${topHit.score.toFixed(3)}` : "no hit"}</span>
                </div>
                {topHit ? (
                  <div className="svg-bars" aria-label={`Simulated vector for top chunk ${topHit.id}; value at each dimension, positive or negative`}>
                    {topHit.vector.map((value, index) => (
                      <span key={index} style={{ height: `${Math.max(4, Math.abs(value) * 100)}%`, background: value >= 0 ? "var(--teal)" : "var(--accent)", alignSelf: value >= 0 ? "flex-end" : "flex-start" }} />
                    ))}
                  </div>
                ) : null}
                <p className="field-hint" style={{ marginTop: 8 }}>Each bar is one dimension of a deterministic 64-dimensional hashing vector. Shared words add mass to the same dimensions, making cosine similarity high; synonyms do not, so this is not a substitute for a trained embedding model. A real embedding service would use hundreds or thousands of learned dimensions.</p>
              </div>
            </div>
          </div>

          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.96rem" }}>What to try next</h3>
            <div className="grid grid-3">
              <div><span className="pill pill-accent">Experiment 1</span><p className="small muted" style={{ marginTop: 7 }}>Ask “Can I return an opened item for a full refund?” Then move Top-K from 1 to 4. The top chunk discusses the standard 30-day rule; the 14-day/restocking-fee rule lives nearby. See whether the answer changes with more retrieved evidence.</p></div>
              <div><span className="pill pill-accent">Experiment 2</span><p className="small muted" style={{ marginTop: 7 }}>Ask about the CEO&apos;s salary. A grounded system should abstain when the documents do not support an answer, not invent one. The template generator abstains below a similarity threshold or when no retrieved sentence shares terms with the question.</p></div>
              <div><span className="pill pill-accent">Experiment 3</span><p className="small muted" style={{ marginTop: 7 }}>Paste a short document about a topic you know, ask a question using a synonym that never appears in the text, and notice the limitation of lexical vectors. Real embeddings would capture more semantic similarity; hybrid search and reranking improve retrieval further.</p></div>
            </div>
            <div className="callout"><CircleAlert size={17} aria-hidden="true" /><div><b>Assumptions & limits:</b> chunking by word window with overlap (sentence boundaries are not preserved), no parsing of PDFs/images, no metadata filters, no reranker or hybrid BM25, no neural embeddings, no LLM generation, and English-centric stemming. The production lesson covers all of these and how to evaluate them.</div></div>
          </div>
        </>
      ) : (
        <div className="empty"><div className="empty-icon"><Search size={20} aria-hidden="true" /></div><h3>Nothing retrieved yet</h3><p>Pick a document, inspect how it was chunked, then ask a question or choose a sample. Try the unanswerable question to see abstention in action.</p></div>
      )}
    </div>
  );
}
