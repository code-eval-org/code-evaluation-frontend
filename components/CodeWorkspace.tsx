"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import {
  ApiError,
  checkReadiness,
  createSubmission,
  getSubmission,
  listProblems,
  normalizeApiBase,
  runSampleTests,
} from "@/lib/api";
import { isTerminalStatus, pluralize, statusLabel } from "@/lib/format";
import { fallbackProblems, mergeProblems } from "@/lib/problems";
import {
  clearStoredHistory,
  loadHistory,
  saveHistory,
} from "@/lib/storage";
import type {
  HistoryEntry,
  Problem,
  ServiceStatus,
  Submission,
} from "@/lib/types";

import { ApiStatus } from "./ApiStatus";
import { CodeEditor } from "./CodeEditor";
import { ProblemList } from "./ProblemList";
import { ProblemPanel } from "./ProblemPanel";
import { ResultConsole, type Notice } from "./ResultConsole";
import { ThemeToggle } from "./ThemeToggle";

const POLL_INTERVAL_MS = 600;
const POLL_ATTEMPTS = 100;
const MAX_CODE_BYTES = 65_536;

type CatalogState = "loading" | "ready" | "fallback";
type MobilePane = "problems" | "problem" | "code";
type BusyMode = "sample" | "submission";
type ResultSource = "sample" | "submission";

interface CodeWorkspaceProps {
  initialApiBaseUrl: string;
}

export function CodeWorkspace({ initialApiBaseUrl }: CodeWorkspaceProps) {
  const configuredBase = useMemo(
    () => normalizeApiBase(initialApiBaseUrl),
    [initialApiBaseUrl],
  );

  const [apiBase, setApiBase] = useState(configuredBase);
  const [health, setHealth] = useState<ServiceStatus>({
    state: "checking",
    detail: "Checking API",
    checkedAt: null,
  });
  const [problems, setProblems] = useState<Problem[]>([]);
  const [catalogState, setCatalogState] = useState<CatalogState>("loading");
  const [catalogError, setCatalogError] = useState("");
  const [catalogReload, setCatalogReload] = useState(0);
  const [activeProblemId, setActiveProblemId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [resultSource, setResultSource] = useState<ResultSource | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [busyMode, setBusyMode] = useState<BusyMode | null>(null);
  const [loadingHistoryId, setLoadingHistoryId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [mobilePane, setMobilePane] = useState<MobilePane>("problem");

  const draftsRef = useRef<Record<string, string>>({});
  const activeProblemIdRef = useRef<string | null>(null);
  const runTokenRef = useRef(0);
  const historyLoadTokenRef = useRef(0);

  const activeProblem = useMemo(
    () => problems.find((problem) => problem.id === activeProblemId) ?? null,
    [activeProblemId, problems],
  );
  const lineCount = code ? code.split("\n").length : 1;
  const busy = busyMode !== null;
  const canSubmit = Boolean(activeProblem) && !busy && health.state === "ready";

  useEffect(() => {
    activeProblemIdRef.current = activeProblemId;
  }, [activeProblemId]);

  useEffect(() => {
    const loaded = loadHistory();
    setHistory(loaded);
    setHistoryLoaded(true);
  }, []);

  useEffect(() => {
    if (historyLoaded) saveHistory(history);
  }, [history, historyLoaded]);

  useEffect(() => {
    return () => {
      runTokenRef.current += 1;
      historyLoadTokenRef.current += 1;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function run(showChecking: boolean) {
      if (showChecking) {
        setHealth({ state: "checking", detail: "Checking API", checkedAt: null });
      }
      const next = await checkReadiness(apiBase);
      if (!cancelled) setHealth(next);
    }

    void run(true);
    const interval = window.setInterval(() => void run(false), 30_000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [apiBase]);

  useEffect(() => {
    let cancelled = false;
    setCatalogState("loading");
    setCatalogError("");

    listProblems(apiBase)
      .then((apiProblems) => {
        if (cancelled) return;
        setProblems(mergeProblems(apiProblems));
        setCatalogState("ready");
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setProblems(fallbackProblems);
        setCatalogState("fallback");
        setCatalogError(
          error instanceof Error ? error.message : "The problem catalog could not be loaded.",
        );
      });

    return () => {
      cancelled = true;
    };
  }, [apiBase, catalogReload]);

  useEffect(() => {
    if (!problems.length) {
      setActiveProblemId(null);
      setSubmission(null);
      setResultSource(null);
      return;
    }

    if (activeProblemId && problems.some((problem) => problem.id === activeProblemId)) {
      return;
    }

    const first = problems[0];
    setActiveProblemId(first.id);
    activeProblemIdRef.current = first.id;
    setCode(draftsRef.current[first.id] ?? first.starterCode);
    setSubmission(null);
    setResultSource(null);
    setNotice(null);
  }, [activeProblemId, problems]);

  async function refreshHealth() {
    setHealth({ state: "checking", detail: "Checking API", checkedAt: null });
    setHealth(await checkReadiness(apiBase));
  }

  function retryCatalog() {
    setCatalogReload((current) => current + 1);
    void refreshHealth();
  }

  function applyApiBase(value: string) {
    const nextBase = normalizeApiBase(value);
    runTokenRef.current += 1;
    historyLoadTokenRef.current += 1;
    setBusyMode(null);
    setLoadingHistoryId(null);
    setSubmission(null);
    setResultSource(null);
    setNotice({
      tone: "info",
      message: nextBase
        ? `Using API endpoint ${nextBase}.`
        : "Using same-origin API routing.",
    });

    if (nextBase === apiBase) {
      setCatalogReload((current) => current + 1);
      void refreshHealth();
      return;
    }

    setApiBase(nextBase);
  }

  function selectProblem(problem: Problem) {
    setMobilePane("problem");
    if (problem.id === activeProblemId) return;

    setActiveProblemId(problem.id);
    activeProblemIdRef.current = problem.id;
    setCode(draftsRef.current[problem.id] ?? problem.starterCode);
    setSubmission(null);
    setResultSource(null);
    setNotice(null);
  }

  function changeCode(value: string) {
    setCode(value);
    if (activeProblemId) {
      draftsRef.current[activeProblemId] = value;
    }
  }

  function resetCode() {
    if (!activeProblem) return;
    delete draftsRef.current[activeProblem.id];
    setCode(activeProblem.starterCode);
    setNotice({ tone: "info", message: "Editor reset to the starter code." });
  }

  function updateHistoryStatus(id: string, status: string) {
    setHistory((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, status } : entry)),
    );
  }

  function finalNotice(result: Submission, problemTitle: string): Notice {
    const label = statusLabel(result.status);
    return {
      tone: result.status === "passed" ? "success" : result.status === "failed" ? "error" : "info",
      message:
        result.status === "passed"
          ? `${problemTitle}: ${label}.`
          : `${problemTitle}: ${label}. Open Result for details.`,
    };
  }

  function resultNotice(result: Submission, problemTitle: string): Notice {
    if (result.status === "error") {
      return {
        tone: "error",
        message: "The sample run could not be completed. Check the API status and retry.",
      };
    }
    return finalNotice(result, problemTitle);
  }

  async function submitCode() {
    if (!activeProblem) {
      setNotice({ tone: "error", message: "Select a problem before submitting." });
      return;
    }

    if (busy) return;

    if (!code.trim()) {
      setNotice({ tone: "error", message: "Write a solution before submitting." });
      return;
    }

    if (new TextEncoder().encode(code).length > MAX_CODE_BYTES) {
      setNotice({
        tone: "error",
        message: `Code must be ${MAX_CODE_BYTES / 1024} KiB or smaller.`,
      });
      return;
    }

    if (health.state !== "ready") {
      setNotice({
        tone: "error",
        message: "The submission service is not ready. Check the API status and retry.",
      });
      return;
    }

    const token = runTokenRef.current + 1;
    runTokenRef.current = token;

    const submissionId = crypto.randomUUID();
    const problemId = activeProblem.id;
    const problemTitle = activeProblem.title;
    const submittedCode = code;
    const entry: HistoryEntry = {
      id: submissionId,
      problemId,
      problemTitle,
      status: "queued",
      createdAt: new Date().toISOString(),
      code: submittedCode,
    };

    setHistory((current) => [entry, ...current]);
    setSubmission(null);
    setResultSource("submission");
    setNotice({ tone: "info", message: `Submitting ${problemTitle} to the judge…` });
    setBusyMode("submission");
    setMobilePane("code");

    try {
      let latest = await createSubmission(apiBase, {
        submission_id: submissionId,
        problem_id: problemId,
        code: submittedCode,
      });

      if (token !== runTokenRef.current) return;
      if (activeProblemIdRef.current === problemId) setSubmission(latest);
      updateHistoryStatus(submissionId, latest.status);

      let attempts = 0;
      while (!isTerminalStatus(latest.status) && attempts < POLL_ATTEMPTS) {
        await delay(POLL_INTERVAL_MS);
        if (token !== runTokenRef.current) return;

        latest = await getSubmission(apiBase, submissionId);
        if (token !== runTokenRef.current) return;

        if (activeProblemIdRef.current === problemId) setSubmission(latest);
        updateHistoryStatus(submissionId, latest.status);
        attempts += 1;
      }

      if (!isTerminalStatus(latest.status)) {
        throw new ApiError(
          "Judging is taking longer than expected. Open the submission from History to check again.",
        );
      }

      setNotice(finalNotice(latest, problemTitle));
    } catch (error) {
      if (token !== runTokenRef.current) return;
      updateHistoryStatus(submissionId, "error");
      setNotice({
        tone: "error",
        message: error instanceof Error ? error.message : "Submission failed.",
      });
    } finally {
      if (token === runTokenRef.current) setBusyMode(null);
    }
  }

  async function runSamples() {
    if (!activeProblem) {
      setNotice({ tone: "error", message: "Select a problem before running samples." });
      return;
    }

    if (busy) return;

    if (!code.trim()) {
      setNotice({ tone: "error", message: "Write a solution before running samples." });
      return;
    }

    if (new TextEncoder().encode(code).length > MAX_CODE_BYTES) {
      setNotice({
        tone: "error",
        message: `Code must be ${MAX_CODE_BYTES / 1024} KiB or smaller.`,
      });
      return;
    }

    if (health.state !== "ready") {
      setNotice({
        tone: "error",
        message: "The submission service is not ready. Check the API status and retry.",
      });
      return;
    }

    const token = runTokenRef.current + 1;
    runTokenRef.current = token;

    const problemId = activeProblem.id;
    const problemTitle = activeProblem.title;
    const submittedCode = code;

    setSubmission(null);
    setResultSource("sample");
    setNotice({
      tone: "info",
      message: `Running ${problemTitle} against the published examples…`,
    });
    setBusyMode("sample");
    setMobilePane("code");

    try {
      const result = await runSampleTests(apiBase, {
        problem_id: problemId,
        code: submittedCode,
      });

      if (token !== runTokenRef.current) return;
      if (activeProblemIdRef.current === problemId) setSubmission(result);

      setNotice(
        result.message
          ? {
              tone: result.status === "passed" ? "success" : "error",
              message: result.message,
            }
          : resultNotice(result, problemTitle),
      );
    } catch (error) {
      if (token !== runTokenRef.current) return;
      setNotice({
        tone: "error",
        message: error instanceof Error ? error.message : "Sample run failed.",
      });
    } finally {
      if (token === runTokenRef.current) setBusyMode(null);
    }
  }

  async function openHistory(entry: HistoryEntry) {
    runTokenRef.current += 1;
    const token = historyLoadTokenRef.current + 1;
    historyLoadTokenRef.current = token;

    const problem = problems.find((item) => item.id === entry.problemId);
    if (problem) {
      setActiveProblemId(problem.id);
      activeProblemIdRef.current = problem.id;
    }

    setBusyMode(null);
    setCode(entry.code);
    draftsRef.current[entry.problemId] = entry.code;
    setSubmission(null);
    setResultSource("submission");
    setNotice({ tone: "info", message: "Loading the saved submission result…" });
    setLoadingHistoryId(entry.id);
    setMobilePane("code");

    try {
      const latest = await getSubmission(apiBase, entry.id);
      if (token !== historyLoadTokenRef.current) return;
      setSubmission(latest);
      updateHistoryStatus(entry.id, latest.status);
      setNotice(null);
    } catch (error) {
      if (token !== historyLoadTokenRef.current) return;
      setNotice({
        tone: "error",
        message: error instanceof Error ? error.message : "Could not load that submission.",
      });
    } finally {
      if (token === historyLoadTokenRef.current) setLoadingHistoryId(null);
    }
  }

  function clearHistory() {
    setHistory([]);
    clearStoredHistory();
    setNotice({ tone: "info", message: "Local submission history cleared." });
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path
                d="M8.2 7.5 4.7 12l3.5 4.5M15.8 7.5l3.5 4.5-3.5 4.5M13.8 5.5l-3.6 13"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
          </span>
          <span className="brand-copy">
            <strong>CodeEval</strong>
            <small>Python workspace</small>
          </span>
        </div>

        <div className="workspace-context" aria-hidden="true">
          <span>Workspace</span>
          <i>/</i>
          <strong>{activeProblem?.title ?? "Loading problems"}</strong>
        </div>

        <nav className="mobile-pane-tabs" aria-label="Workspace panes">
          {(
            [
              ["problems", "Problems"],
              ["problem", "Problem"],
              ["code", "Code"],
            ] as const
          ).map(([pane, label]) => (
            <button
              key={pane}
              type="button"
              className={mobilePane === pane ? "active" : ""}
              aria-current={mobilePane === pane ? "page" : undefined}
              onClick={() => setMobilePane(pane)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="topbar-right">
          <ThemeToggle />
          <ApiStatus
            apiBase={apiBase}
            configuredBase={configuredBase}
            status={health}
            onApply={applyApiBase}
            onRefresh={() => void refreshHealth()}
          />
        </div>
      </header>

      <div className={`workspace mobile-${mobilePane}`}>
        <ProblemList
          problems={problems}
          activeId={activeProblemId}
          loading={catalogState === "loading" && !problems.length}
          onSelect={selectProblem}
        />

        <ProblemPanel
          problem={activeProblem}
          history={history}
          catalogState={catalogState}
          catalogError={catalogError}
          activeSubmissionId={
            resultSource === "submission" ? submission?.id ?? null : null
          }
          loadingHistoryId={loadingHistoryId}
          onRetryCatalog={retryCatalog}
          onOpenHistory={(entry) => void openHistory(entry)}
          onClearHistory={clearHistory}
        />

        <section className="solution-pane">
          <div className="editor-toolbar">
            <div className="editor-toolbar-left">
              <span className="language-pill">Python 3</span>
              <span className="editor-context">
                {activeProblem ? activeProblem.title : "No problem selected"}
              </span>
            </div>
            <div className="editor-toolbar-right">
              <span className="shortcut-hint">
                <kbd>Ctrl</kbd>
                <span>/</span>
                <kbd>⌘</kbd>
                <span>+</span>
                <kbd>Enter</kbd>
              </span>
              <button
                className="ghost-button"
                type="button"
                onClick={resetCode}
                disabled={!activeProblem || busy}
              >
                Reset
              </button>
            </div>
          </div>

          <div className="editor-frame">
            <CodeEditor value={code} onChange={changeCode} onSubmit={() => void submitCode()} />
          </div>

          <div className="editor-actions">
            <div className="editor-status">
              <span>{lineCount} {pluralize(lineCount, "line")}</span>
              <span className="editor-status-dot" aria-hidden="true" />
              <span>
                {health.state === "ready"
                  ? "Judge ready"
                  : health.state === "checking"
                    ? "Checking judge"
                    : "Judge unavailable"}
              </span>
            </div>
            <div className="editor-action-buttons">
              <button
                className="run-button"
                type="button"
                onClick={() => void runSamples()}
                disabled={!canSubmit}
                title={
                  !canSubmit && health.state !== "ready"
                    ? "The submission service is not ready"
                    : "Run only the published sample tests"
                }
              >
                {busyMode === "sample" ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    Running…
                  </>
                ) : (
                  <>
                    <span className="run-icon" aria-hidden="true">
                      ▷
                    </span>
                    Run samples
                  </>
                )}
              </button>
              <button
                className="submit-button"
                type="button"
                onClick={() => void submitCode()}
                disabled={!canSubmit}
                title={
                  !canSubmit && health.state !== "ready"
                    ? "The submission service is not ready"
                    : undefined
                }
              >
                {busyMode === "submission" ? (
                  <>
                    <span className="spinner on-button" aria-hidden="true" />
                    Judging…
                  </>
                ) : (
                  <>
                    Submit solution
                    <span className="button-arrow" aria-hidden="true">
                      →
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          <ResultConsole
            problemId={activeProblem?.id ?? null}
            examples={activeProblem?.examples ?? []}
            result={submission}
            busyMode={busyMode}
            resultSource={resultSource}
            notice={notice}
          />
        </section>
      </div>
    </div>
  );
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
