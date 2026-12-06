import { statusLabel, statusTone, testStatusLabel } from "@/lib/format";

interface StatusBadgeProps {
  status: string;
  test?: boolean;
  subtle?: boolean;
}

export function StatusBadge({ status, test = false, subtle = false }: StatusBadgeProps) {
  const label = test ? testStatusLabel(status) : statusLabel(status);

  return (
    <span
      className={`status-badge tone-${statusTone(status)}${subtle ? " status-badge-subtle" : ""}`}
    >
      <span className="status-badge-dot" aria-hidden="true" />
      {label}
    </span>
  );
}
