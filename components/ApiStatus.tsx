"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import type { ServiceStatus } from "@/lib/types";

interface ApiStatusProps {
  apiBase: string;
  configuredBase: string;
  status: ServiceStatus;
  onApply: (value: string) => void;
  onRefresh: () => void;
}

const labels: Record<ServiceStatus["state"], string> = {
  checking: "Checking API",
  ready: "API ready",
  degraded: "API degraded",
  offline: "API offline",
};

export function ApiStatus({
  apiBase,
  configuredBase,
  status,
  onApply,
  onRefresh,
}: ApiStatusProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [draft, setDraft] = useState(apiBase);

  useEffect(() => {
    setDraft(apiBase);
  }, [apiBase]);

  function closeMenu() {
    detailsRef.current?.removeAttribute("open");
  }

  function applyEndpoint(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply(draft);
    closeMenu();
  }

  return (
    <details className="api-menu" ref={detailsRef}>
      <summary className={`service-pill state-${status.state}`}>
        <span className="service-dot" aria-hidden="true" />
        <span>{labels[status.state]}</span>
        <svg className="chevron" viewBox="0 0 12 12" aria-hidden="true">
          <path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </summary>

      <div className="api-popover">
        <div className="api-popover-heading">
          <div>
            <strong>Submission service</strong>
            <p>{status.detail}</p>
          </div>
          <button className="text-button" type="button" onClick={onRefresh}>
            Refresh
          </button>
        </div>

        <form onSubmit={applyEndpoint}>
          <label className="field-label" htmlFor="api-endpoint">
            API endpoint
          </label>
          <input
            id="api-endpoint"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Leave empty for same-origin routing"
            spellCheck={false}
            autoComplete="off"
          />
          <p className="field-hint">
            Local Compose usually uses <code>http://localhost:8000</code>. Leave empty behind
            HAProxy so requests go to <code>/api/v1</code> on the same origin.
          </p>
          <div className="popover-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={() => setDraft(configuredBase)}
            >
              Use default
            </button>
            <button className="primary-button compact" type="submit">
              Apply
            </button>
          </div>
        </form>
      </div>
    </details>
  );
}
