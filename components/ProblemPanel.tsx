"use client";

import { useState } from "react";

import { formatSeconds } from "@/lib/format";
import { difficultyClass } from "@/lib/problems";
import type { ExampleCase, HistoryEntry, Problem } from "@/lib/types";

import { SubmissionHistory } from "./SubmissionHistory";

interface ProblemPanelProps {
  problem: Problem | null;
  history: HistoryEntry[];
  catalogState: "loading" | "ready" | "fallback";
  catalogError: string;
  activeSubmissionId: string | null;
  loadingHistoryId: string | null;
  onRetryCatalog: () => void;
  onOpenHistory: (entry: HistoryEntry) => void;
  onClearHistory: () => void;
}

type ProblemTab = "statement" | "history";

export function ProblemPanel({
  problem,
  history,
  catalogState,
  catalogError,
  activeSubmissionId,
  loadingHistoryId,
  onRetryCatalog,
  onOpenHistory,
  onClearHistory,
}: ProblemPanelProps) {
  const [tab, setTab] = useState<ProblemTab>("statement");

  if (!problem && catalogState === "loading") {
    return (
      <section className="problem-pane">
        <div className="problem-loading">
          <div className="loading-heading" />
          <div className="loading-line wide" />
          <div className="loading-line" />
          <div className="loading-card" />
        </div>
      </section>
    );
  }

  if (!problem) {
    return (
      <section className="problem-pane">
        <div className="pane-empty">
          <span className="empty-mark">{"{ }"}</span>
          <h2>No problems available</h2>
          <p>
            The API did not return any published problems. Check that the database has been
            seeded and try again.
          </p>
          <button className="secondary-button" type="button" onClick={onRetryCatalog}>
            Retry catalog
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="problem-pane">
      <div className="pane-tabs" role="tablist" aria-label="Problem and history">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "statement"}
          className={tab === "statement" ? "active" : ""}
          onClick={() => setTab("statement")}
        >
          Statement
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "history"}
          className={tab === "history" ? "active" : ""}
          onClick={() => setTab("history")}
        >
          History
          {history.length ? <span className="tab-count">{history.length}</span> : null}
        </button>
      </div>

      {catalogState === "fallback" ? (
        <div className="catalog-banner" role="status">
          <div>
            <strong>Showing the offline catalog</strong>
            <span>{catalogError || "The problem API could not be reached."}</span>
          </div>
          <button className="text-button" type="button" onClick={onRetryCatalog}>
            Retry
          </button>
        </div>
      ) : null}

      {tab === "statement" ? (
        <div className="problem-content">
          <div className="problem-heading">
            <span className="eyebrow">Problem {String(problem.number).padStart(2, "0")}</span>
            <h1>{problem.title}</h1>
            <div className="problem-meta">
              <span className={`difficulty-badge ${difficultyClass(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
              <span className="meta-chip">{formatSeconds(problem.time_limit_ms)}</span>
              <span className="meta-chip">{problem.memory_limit_mb} MB</span>
              <span className="meta-chip">
                {problem.output_mode === "normalized" ? "Normalized output" : problem.output_mode}
              </span>
            </div>
          </div>

          <div className="statement-body">
            {problem.description.map((paragraph, index) => (
              <p key={`${problem.id}-${index}`}>{paragraph}</p>
            ))}
          </div>

          <section className="content-section">
            <div className="section-heading-row">
              <h2>Examples</h2>
              <span>{problem.examples.length ? `${problem.examples.length} published` : "Hidden"}</span>
            </div>

            {problem.examples.length ? (
              <div className="example-stack">
                {problem.examples.map((example, index) => (
                  <ExampleCard example={example} index={index} key={`${example.input}-${index}`} />
                ))}
              </div>
            ) : (
              <div className="inline-empty">
                Sample tests are not published for this problem. Submitting still runs the full
                hidden test suite.
              </div>
            )}
          </section>

          <section className="content-section">
            <div className="section-heading-row">
              <h2>Constraints</h2>
            </div>
            <ul className="constraint-list">
              {problem.constraints.map((constraint) => (
                <li key={constraint}>{constraint}</li>
              ))}
            </ul>
          </section>

          <div className="tag-row">
            {problem.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
      ) : (
        <SubmissionHistory
          entries={history}
          activeSubmissionId={activeSubmissionId}
          loadingId={loadingHistoryId}
          onOpen={onOpenHistory}
          onClear={onClearHistory}
        />
      )}
    </section>
  );
}

function ExampleCard({ example, index }: { example: ExampleCase; index: number }) {
  return (
    <article className="example-card">
      <div className="example-card-heading">
        <strong>Example {index + 1}</strong>
        <CopyButton value={`${example.input.trim()} -> ${example.output.trim()}`} label="Copy" />
      </div>

      <div className="example-grid">
        <div className="example-block">
          <span>Input</span>
          <pre>{example.input}</pre>
        </div>
        <div className="example-block">
          <span>Output</span>
          <pre>{example.output}</pre>
        </div>
      </div>

      {example.explanation ? <p>{example.explanation}</p> : null}
    </article>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1_400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button className="copy-button" type="button" onClick={copy}>
      {copied ? "Copied" : label}
    </button>
  );
}
