const submissionLabels: Record<string, string> = {
  queued: "Queued",
  running: "Judging",
  passed: "Accepted",
  failed: "Wrong Answer",
  error: "Runtime Error",
  timed_out: "Time Limit Exceeded",
  oom_killed: "Memory Limit Exceeded",
};

const testLabels: Record<string, string> = {
  queued: "Queued",
  running: "Running",
  passed: "Passed",
  failed: "Wrong answer",
  error: "Runtime error",
  timed_out: "Time limit",
  oom_killed: "Memory limit",
};

export function statusLabel(status: string): string {
  return submissionLabels[status] ?? titleCase(status);
}

export function testStatusLabel(status: string): string {
  return testLabels[status] ?? titleCase(status);
}

export function statusTone(status: string): string {
  if (status === "passed") return "accepted";
  if (status === "failed") return "wrong";
  if (status === "timed_out") return "timeout";
  if (status === "oom_killed") return "oom";
  if (status === "error") return "error";
  if (status === "queued" || status === "running") return "pending";
  return "neutral";
}

export function isTerminalStatus(status: string): boolean {
  return ["passed", "failed", "error", "timed_out"].includes(status);
}

export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 1) return "0 ms";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(ms < 10_000 ? 2 : 1)} s`;
}

export function formatSeconds(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "0 s";
  const seconds = ms / 1000;
  return Number.isInteger(seconds) ? `${seconds} s` : `${seconds.toFixed(1)} s`;
}

export function formatRelativeTime(iso: string): string {
  const timestamp = Date.parse(iso);
  if (Number.isNaN(timestamp)) return "Unknown";

  const diff = Date.now() - timestamp;
  if (diff < 45_000) return "Just now";
  if (diff < 3_600_000) return `${Math.round(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.round(diff / 3_600_000)}h ago`;
  if (diff < 604_800_000) return `${Math.round(diff / 86_400_000)}d ago`;

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: new Date(timestamp).getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  }).format(timestamp);
}

export function formatDateTime(iso: string): string {
  const timestamp = Date.parse(iso);
  if (Number.isNaN(timestamp)) return "Unknown";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(timestamp);
}

export function shortId(id: string): string {
  return id.slice(0, 8);
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return count === 1 ? singular : plural;
}

function titleCase(value: string): string {
  if (!value) return "Unknown";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}
