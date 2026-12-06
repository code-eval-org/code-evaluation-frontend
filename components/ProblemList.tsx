"use client";

import { useMemo, useState } from "react";

import { difficultyClass } from "@/lib/problems";
import type { Problem } from "@/lib/types";

type DifficultyFilter = "All" | "Easy" | "Medium";

interface ProblemListProps {
  problems: Problem[];
  activeId: string | null;
  loading: boolean;
  onSelect: (problem: Problem) => void;
}

export function ProblemList({ problems, activeId, loading, onSelect }: ProblemListProps) {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("All");

  const visibleProblems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return problems.filter((problem) => {
      const matchesSearch =
        !query ||
        problem.title.toLowerCase().includes(query) ||
        problem.tags.some((tag) => tag.toLowerCase().includes(query));
      const matchesDifficulty =
        difficulty === "All" || problem.difficulty === difficulty;
      return matchesSearch && matchesDifficulty;
    });
  }, [difficulty, problems, search]);

  return (
    <aside className="problem-sidebar">
      <div className="sidebar-heading">
        <div>
          <span className="eyebrow">Practice</span>
          <h2>Problems</h2>
        </div>
        <span className="count-pill">{problems.length}</span>
      </div>

      <label className="search-box" aria-label="Search problems">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="m12.4 12.4 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by title or tag"
          spellCheck={false}
        />
      </label>

      <div className="difficulty-filters" aria-label="Filter by difficulty">
        {(["All", "Easy", "Medium"] as const).map((option) => (
          <button
            key={option}
            type="button"
            className={difficulty === option ? "filter-chip active" : "filter-chip"}
            onClick={() => setDifficulty(option)}
            aria-pressed={difficulty === option}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="problem-list" role="list">
        {loading ? (
          <ProblemListSkeleton />
        ) : visibleProblems.length ? (
          visibleProblems.map((problem) => (
            <button
              key={problem.id}
              type="button"
              className={`problem-list-item${problem.id === activeId ? " selected" : ""}`}
              onClick={() => onSelect(problem)}
              role="listitem"
            >
              <span className="problem-number">
                {String(problem.number).padStart(2, "0")}
              </span>
              <span className="problem-list-copy">
                <span className="problem-name">{problem.title}</span>
                <span className="problem-subline">
                  {problem.tags.slice(0, 2).join(" · ") || "Python"}
                </span>
              </span>
              <span className={`difficulty ${difficultyClass(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
            </button>
          ))
        ) : (
          <div className="sidebar-empty">
            <strong>No matches</strong>
            <span>Try a different title or difficulty.</span>
          </div>
        )}
      </div>

      <div className="sidebar-footer">
        <span className="sidebar-footer-dot" aria-hidden="true" />
        Live catalog from the submission API
      </div>
    </aside>
  );
}

function ProblemListSkeleton() {
  return (
    <div className="problem-skeletons" aria-label="Loading problems">
      {[0, 1, 2, 3].map((item) => (
        <div className="problem-skeleton" key={item}>
          <span />
          <div>
            <i />
            <i />
          </div>
        </div>
      ))}
    </div>
  );
}
