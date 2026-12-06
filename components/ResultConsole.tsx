"use client";

import { useEffect, useMemo, useState } from "react";

import {
  formatDateTime,
  formatDuration,
  isTerminalStatus,
  pluralize,
  shortId,
} from "@/lib/format";
import type { ExampleCase, Submission } from "@/lib/types";

import { StatusBadge } from "./StatusBadge";

export interface Notice {
  tone: "info" | "success" | "error";
  message: string;
}

interface ResultConsoleProps {
  problemId: string | null;
  examples: ExampleCase[];
  result: Submission | null;
  busy: boolean;
  notice: Notice | null;
}

type ConsoleTab = "examples" | "result";

export function ResultConsole({
  problemId,
  examples,
  result,
  busy,
  notice,
}: ResultConsoleProps) {
  const [tab, setTab] = useState<ConsoleTab>(result ? "result" : "examples");
  const [selectedExample, setSelectedExample] = useState(0);

  useEffect(() => {
    setTab(result ? "result" : "examples");
    setSelectedExample(0);
  }, [problemId]);

  useEffect(() => {
    if (busy || result) setTab("result");
  }, [busy, result?.id]);

  const example = examples[selectedExample] ?? examples[0];
  const pending = busy && !result;

  return (
    <div className="judge-console">
      <div className="console-tabs" role="tablist" aria-label="Examples and results">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "examples"}
          className={tab === "examples" ? "active" : ""}
          onClick={() => setTab("examples")}
        >
          Examples
          {examples.length ? <span className="tab-count">{examples.length}</span> : null}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "result"}
          className={tab === "result" ? "active" : ""}
          onClick={() => setTab("result")}
        >
          Result
          {result ? <span className="tab-count">{result.results.length || "…"}</span> : null}
        </button>
        {result && !isTerminalStatus(result.status) ? (
          <span className="console-live">
            <span className="spinner" aria-hidden="true" />
            Live
          </span>
        ) : null}
      </div>

      {notice ? (
        <div className={`console-notice tone-${notice.tone}`} role="status" aria-live="polite">
          {notice.message}
        </div>
      ) : null}

      <div className="console-body">
        {tab === "examples" ? (
          examples.length && example ? (
            <div className="examples-console">
              <div className="example-selector" aria-label="Choose an example">
                {examples.map((item, index) => (
                  <button
                    key={`${item.input}-${index}`}
                    type="button"
                    className={selectedExample === index ? "active" : ""}
                    onClick={() => setSelectedExample(index)}
                  >
                    Case {index + 1}
                  </button>
                ))}
              </div>
              <div className="case-grid">
                <div>
                  <span>Input</span>
                  <pre>{example.input}</pre>
                </div>
                <div>
                  <span>Expected output</span>
                  <pre>{example.output}</pre>
                </div>
                <div>
                  <span>Explanation</span>
                  <p>{example.explanation || "No explanation provided."}</p>
                </div>
              </div>
            </div>
          ) : (
            <ConsoleEmpty
              title="No published examples"
              copy="Submit your code to run the full hidden test suite."
            />
          )
        ) : pending ? (
          <div className="console-pending">
            <span className="spinner large" aria-hidden="true" />
            <strong>Sending your solution to the judge…</strong>
            <p>The API will queue the submission and stream the result here.</p>
          </div>
        ) : result ? (
          <ResultView result={result} />
        ) : (
          <ConsoleEmpty
            title="No result yet"
            copy="Submit your solution to see verdicts, runtime, stdout, and stderr for every test."
          />
        )}
      </div>
    </div>
  );
}

function ResultView({ result }: { result: Submission }) {
  const passed = useMemo(
    () => result.results.filter((item) => item.status === "passed").length,
    [result.results],
  );
  const totalDuration = useMemo(
    () => result.results.reduce((sum, item) => sum + item.duration_ms, 0),
    [result.results],
  );
  const complete = isTerminalStatus(result.status);

  return (
    <div className="result-view">
      <div className="result-summary">
        <div className="result-verdict">
          <StatusBadge status={result.status} />
          <span>
            {result.results.length
              ? `${passed} of ${result.results.length} ${pluralize(result.results.length, "test")} passed`
              : complete
                ? "Judging finished"
                : "Waiting for test results"}
          </span>
        </div>
        <div className="result-stats">
          <span>
            <strong>{formatDuration(totalDuration)}</strong>
            total runtime
          </span>
          <span>
            <strong>#{shortId(result.id)}</strong>
            submission
          </span>
          <span>
            <strong>{formatDateTime(result.created_at)}</strong>
            submitted
          </span>
        </div>
      </div>

      {result.results.length ? (
        <div className="result-list">
          {result.results.map((item, index) => (
            <details className="result-row" key={item.id}>
              <summary>
                <span className="result-test-number">Test {index + 1}</span>
                <StatusBadge status={item.status} test subtle />
                <span className="result-row-meta">
                  {formatDuration(item.duration_ms)}
                  <span>exit {item.exit_code ?? "—"}</span>
                </span>
              </summary>
              <div className="result-detail-grid">
                <OutputPanel label="Actual stdout" value={item.actual_stdout} />
                <OutputPanel label="Stderr" value={item.stderr} />
              </div>
            </details>
          ))}
        </div>
      ) : (
        <div className="inline-empty">
          {complete
            ? "The judge finished without returning individual test details."
            : "Results will appear here as the worker finishes each test."}
        </div>
      )}
    </div>
  );
}

function OutputPanel({ label, value }: { label: string; value: string }) {
  return (
    <div className="output-panel">
      <span>{label}</span>
      <pre>{value || "(empty)"}</pre>
    </div>
  );
}

function ConsoleEmpty({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="console-empty">
      <span className="console-empty-mark" aria-hidden="true">
        ✓
      </span>
      <strong>{title}</strong>
      <p>{copy}</p>
    </div>
  );
}
