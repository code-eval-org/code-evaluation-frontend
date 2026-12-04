"use client";

import { useMemo, useState } from "react";

import { problems, type Problem } from "@/lib/problems";

interface ResultRecord {
  id: string;
  test_case_id: string | null;
  status: string;
  actual_stdout: string;
  stderr: string;
  exit_code: number | null;
  duration_ms: number;
}

interface SubmissionResult {
  id: string;
  problem_id: string;
  status: string;
  created_at: string;
  finished_at: string | null;
  results: ResultRecord[];
}

interface HistoryRow {
  id: string;
  problem: string;
  status: string;
  time: string;
}

type BusyMode = "run" | "submit" | null;

const terminalStatuses = new Set(["passed", "failed", "error", "timed_out"]);

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function statusLabel(status: string) {
  if (status === "passed") return "Accepted";
  if (status === "failed") return "Wrong Answer";
  if (status === "error") return "Runtime Error";
  if (status === "timed_out") return "Time Limit Exceeded";
  if (status === "running") return "Judging";
  if (status === "queued") return "Pending";
  return status;
}

function statusClass(status: string) {
  if (status === "passed") return "accepted";
  if (status === "failed") return "wrong";
  if (status === "error") return "error";
  if (status === "timed_out") return "timeout";
  return "pending";
}

export function CodeWorkspace() {
  const [apiBase, setApiBase] = useState(
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000",
  );
  const [activeProblemId, setActiveProblemId] = useState(problems[0].id);
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<"All" | "Easy" | "Medium">("All");
  const [problemTab, setProblemTab] = useState<"description" | "submissions">("description");
  const [resultTab, setResultTab] = useState<"testcase" | "result">("testcase");
  const [selectedExample, setSelectedExample] = useState(0);
  const [code, setCode] = useState(problems[0].starterCode);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState<BusyMode>(null);

  const activeProblem = problems.find((item) => item.id === activeProblemId) ?? problems[0];
  const lineCount = code.split("\n").length;

  const visibleProblems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return problems.filter((problem) => {
      const matchesQuery = problem.title.toLowerCase().includes(query);
      const matchesDifficulty = difficulty === "All" || problem.difficulty === difficulty;
      return matchesQuery && matchesDifficulty;
    });
  }, [search, difficulty]);

  function selectProblem(problem: Problem) {
    setActiveProblemId(problem.id);
    setCode(problem.starterCode);
    setResult(null);
    setSelectedExample(0);
    setProblemTab("description");
    setResultTab("testcase");
    setNotice("");
  }

  async function pollResult(base: string, submissionId: string) {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      await delay(500);
      const response = await fetch(`${base}/api/v1/submissions/${submissionId}`);
      if (!response.ok) {
        throw new Error(`Result request failed with ${response.status}`);
      }
      const latest = (await response.json()) as SubmissionResult;
      setResult(latest);
      if (terminalStatuses.has(latest.status)) {
        return latest;
      }
    }
    throw new Error("Judging did not finish in time.");
  }

  async function judge(mode: "run" | "submit") {
    const base = apiBase.replace(/\/$/, "");
    const submissionId = crypto.randomUUID();
    const timestamp = new Date().toLocaleTimeString();

    setBusy(mode);
    setNotice(mode === "run" ? "Running sample tests..." : "Submitting solution...");
    setResult(null);
    setResultTab("testcase");
    setHistory((current) => [
      {
        id: submissionId,
        problem: activeProblem.title,
        status: "Pending",
        time: timestamp,
      },
      ...current,
    ]);

    try {
      const response = await fetch(`${base}/api/v1/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submission_id: submissionId,
          problem_id: activeProblem.id,
          code,
        }),
      });
      if (!response.ok) {
        throw new Error(`Submission failed with ${response.status}: ${await response.text()}`);
      }

      const created = (await response.json()) as SubmissionResult;
      setResult(created);
      const finalResult = await pollResult(base, submissionId);
      setHistory((current) =>
        current.map((row) =>
          row.id === submissionId ? { ...row, status: finalResult.status } : row,
        ),
      );
      setResultTab(mode === "run" ? "testcase" : "result");
      setNotice(
        mode === "run"
          ? `Run complete: ${statusLabel(finalResult.status)}`
          : `Submission complete: ${statusLabel(finalResult.status)}`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Request failed.";
      setNotice(message);
      setHistory((current) =>
        current.map((row) =>
          row.id === submissionId ? { ...row, status: "error" } : row,
        ),
      );
    } finally {
      setBusy(null);
    }
  }

  const example = activeProblem.examples[selectedExample] ?? activeProblem.examples[0];
  const matchingResult = result?.results.find(
    (item) => item.actual_stdout.trim() === example.output.trim(),
  );
  const firstResult = result?.results[0] ?? null;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">{"{}"}</span>
          <span>CodeJudge</span>
        </div>
        <nav className="main-nav">
          <button className="nav-active">Problems</button>
          <button>Contest</button>
          <button>Discuss</button>
        </nav>
        <div className="topbar-right">
          <label className="api-field">
            API
            <input value={apiBase} onChange={(event) => setApiBase(event.target.value)} />
          </label>
          <span className="api-status">
            <span className="api-dot" />
            Connected to submission service
          </span>
        </div>
      </header>

      <div className="workspace">
        <aside className="problem-sidebar">
          <div className="sidebar-title">Problems</div>
          <input
            className="search-input"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search questions"
          />
          <div className="difficulty-filters">
            {(["All", "Easy", "Medium"] as const).map((option) => (
              <button
                key={option}
                className={difficulty === option ? "filter-active" : ""}
                onClick={() => setDifficulty(option)}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="problem-list">
            {visibleProblems.map((problem) => (
              <button
                key={problem.id}
                className={`problem-list-item ${problem.id === activeProblem.id ? "selected" : ""}`}
                onClick={() => selectProblem(problem)}
              >
                <span className="problem-number">{problem.number}</span>
                <span className="problem-name">{problem.title}</span>
                <span className={`difficulty ${problem.difficulty.toLowerCase()}`}>
                  {problem.difficulty}
                </span>
              </button>
            ))}
          </div>
        </aside>

        <section className="problem-pane">
          <div className="pane-tabs">
            <button
              className={problemTab === "description" ? "active" : ""}
              onClick={() => setProblemTab("description")}
            >
              Description
            </button>
            <button
              className={problemTab === "submissions" ? "active" : ""}
              onClick={() => setProblemTab("submissions")}
            >
              Submissions
            </button>
          </div>

          {problemTab === "description" ? (
            <div className="problem-content">
              <div className="problem-heading">
                <h1>
                  {activeProblem.number}. {activeProblem.title}
                </h1>
                <div className="problem-meta">
                  <span className={`difficulty ${activeProblem.difficulty.toLowerCase()}`}>
                    {activeProblem.difficulty}
                  </span>
                  <span>Acceptance {activeProblem.acceptance}</span>
                </div>
              </div>

              {activeProblem.description.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}

              <h3>Examples</h3>
              {activeProblem.examples.map((item, index) => (
                <div className="example-card" key={item.input}>
                  <strong>Example {index + 1}:</strong>
                  <div className="example-block">
                    <span>Input:</span>
                    <pre>{item.input}</pre>
                  </div>
                  <div className="example-block">
                    <span>Output:</span>
                    <pre>{item.output}</pre>
                  </div>
                  <p>{item.explanation}</p>
                </div>
              ))}

              <h3>Constraints</h3>
              <ul className="constraint-list">
                {activeProblem.constraints.map((constraint) => (
                  <li key={constraint}>{constraint}</li>
                ))}
              </ul>

              <div className="tag-row">
                {activeProblem.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </div>
          ) : (
            <div className="submission-history">
              <h2>My Submissions</h2>
              {history.length ? (
                <table>
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Problem</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((row) => (
                      <tr key={row.id}>
                        <td className={statusClass(row.status)}>
                          {statusLabel(row.status)}
                        </td>
                        <td>{row.problem}</td>
                        <td>{row.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="empty-copy">No submissions yet. Run or submit your code.</p>
              )}
            </div>
          )}
        </section>

        <section className="solution-pane">
          <div className="editor-toolbar">
            <span className="language-pill">Python 3</span>
            <button
              className="reset-button"
              onClick={() => {
                setCode(activeProblem.starterCode);
                setNotice("Editor reset to starter code.");
              }}
            >
              Reset
            </button>
          </div>

          <div className="editor">
            <div className="line-numbers">
              {Array.from({ length: lineCount }, (_, index) => (
                <span key={index}>{index + 1}</span>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(event) => setCode(event.target.value)}
              spellCheck={false}
              aria-label="Python code editor"
            />
          </div>

          <div className="editor-actions">
            <button className="run-button" onClick={() => judge("run")} disabled={busy !== null}>
              {busy === "run" ? "Running..." : "Run"}
            </button>
            <button
              className="submit-button"
              onClick={() => judge("submit")}
              disabled={busy !== null}
            >
              {busy === "submit" ? "Submitting..." : "Submit"}
            </button>
          </div>

          <div className="judge-console">
            <div className="console-tabs">
              <button
                className={resultTab === "testcase" ? "active" : ""}
                onClick={() => setResultTab("testcase")}
              >
                Testcase
              </button>
              <button
                className={resultTab === "result" ? "active" : ""}
                onClick={() => setResultTab("result")}
              >
                Submission Result
              </button>
            </div>

            {notice ? <div className="console-notice">{notice}</div> : null}

            {resultTab === "testcase" ? (
              <div className="console-body">
                <div className="example-selector">
                  {activeProblem.examples.map((item, index) => (
                    <button
                      key={item.input}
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
                    <span>Expected</span>
                    <pre>{example.output}</pre>
                  </div>
                  <div>
                    <span>Actual</span>
                    <pre>
                      {matchingResult?.actual_stdout ||
                        firstResult?.actual_stdout ||
                        "Run your code to see output"}
                    </pre>
                  </div>
                </div>
              </div>
            ) : (
              <div className="console-body">
                {result ? (
                  <>
                    <div className={`result-summary ${statusClass(result.status)}`}>
                      <strong>{statusLabel(result.status)}</strong>
                      <span>
                        {result.results.length} test case
                        {result.results.length === 1 ? "" : "s"}
                      </span>
                    </div>
                    <table className="result-table">
                      <thead>
                        <tr>
                          <th>Test Case</th>
                          <th>Status</th>
                          <th>Exit</th>
                          <th>Runtime</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.results.map((item) => (
                          <tr key={item.id}>
                            <td>{item.test_case_id || "submission"}</td>
                            <td className={statusClass(item.status)}>
                              {statusLabel(item.status)}
                            </td>
                            <td>{item.exit_code ?? "-"}</td>
                            <td>{item.duration_ms} ms</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                ) : (
                  <p className="empty-copy">Submit your solution to see detailed results.</p>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
