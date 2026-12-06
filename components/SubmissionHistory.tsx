"use client";

import { formatRelativeTime, shortId } from "@/lib/format";
import type { HistoryEntry } from "@/lib/types";

import { StatusBadge } from "./StatusBadge";

interface SubmissionHistoryProps {
  entries: HistoryEntry[];
  activeSubmissionId: string | null;
  loadingId: string | null;
  onOpen: (entry: HistoryEntry) => void;
  onClear: () => void;
}

export function SubmissionHistory({
  entries,
  activeSubmissionId,
  loadingId,
  onOpen,
  onClear,
}: SubmissionHistoryProps) {
  return (
    <div className="history-panel">
      <div className="history-heading">
        <div>
          <span className="eyebrow">This browser</span>
          <h3>Recent submissions</h3>
        </div>
        {entries.length ? (
          <button className="text-button danger" type="button" onClick={onClear}>
            Clear
          </button>
        ) : null}
      </div>

      {entries.length ? (
        <div className="history-list">
          {entries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`history-row${entry.id === activeSubmissionId ? " active" : ""}`}
              onClick={() => onOpen(entry)}
              disabled={loadingId === entry.id}
            >
              <div className="history-row-top">
                <StatusBadge status={entry.status} subtle />
                <span>{formatRelativeTime(entry.createdAt)}</span>
              </div>
              <div className="history-row-bottom">
                <strong>{entry.problemTitle}</strong>
                <code>#{shortId(entry.id)}</code>
              </div>
              {loadingId === entry.id ? <span className="history-loading">Loading result…</span> : null}
            </button>
          ))}
        </div>
      ) : (
        <div className="history-empty">
          <span className="history-empty-icon" aria-hidden="true">
            ↺
          </span>
          <strong>No submissions yet</strong>
          <p>Your judged submissions will appear here, even after a refresh.</p>
        </div>
      )}
    </div>
  );
}
