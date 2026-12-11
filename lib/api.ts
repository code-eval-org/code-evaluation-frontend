import type {
  ApiProblem,
  SampleRun,
  SampleRunCreatePayload,
  ServiceStatus,
  Submission,
  SubmissionCreatePayload,
} from "@/lib/types";

const REQUEST_TIMEOUT_MS = 12_000;
const SAMPLE_RUN_TIMEOUT_MS = 30_000;

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function normalizeApiBase(value: string): string {
  let base = value.trim().replace(/\/+$/, "");
  if (base.endsWith("/api/v1")) {
    base = base.slice(0, -"/api/v1".length).replace(/\/+$/, "");
  }
  return base;
}

function endpoint(base: string, path: string): string {
  return `${normalizeApiBase(base)}${path}`;
}

function createTimeout(timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return {
    signal: controller.signal,
    clear: () => clearTimeout(timer),
  };
}

async function request<T>(
  url: string,
  init: RequestInit = {},
  timeoutMs = REQUEST_TIMEOUT_MS,
): Promise<T> {
  const timeout = createTimeout(timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      cache: "no-store",
      signal: timeout.signal,
    });

    if (!response.ok) {
      throw await responseError(response);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("The API request timed out. Check the endpoint and try again.");
    }
    throw new ApiError(
      error instanceof Error
        ? `Could not reach the API: ${error.message}`
        : "Could not reach the API.",
    );
  } finally {
    timeout.clear();
  }
}

async function responseError(response: Response): Promise<ApiError> {
  const text = await response.text().catch(() => "");
  let message = text;

  if (text) {
    try {
      message = extractDetail(JSON.parse(text)) ?? text;
    } catch {
      message = text;
    }
  }

  if (!message) {
    message =
      response.status === 503
        ? "The submission service is unavailable. Try again shortly."
        : `Request failed with status ${response.status}.`;
  }

  return new ApiError(message, response.status);
}

function extractDetail(value: unknown): string | null {
  if (typeof value === "string") return value;

  if (Array.isArray(value)) {
    const parts = value
      .map((item) => extractDetail(item))
      .filter((item): item is string => Boolean(item));
    return parts.length ? parts.join("; ") : null;
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if ("detail" in record) {
      return extractDetail(record.detail);
    }
    if (typeof record.msg === "string") {
      return record.msg;
    }
  }

  return null;
}

export async function listProblems(base: string): Promise<ApiProblem[]> {
  const problems = await request<ApiProblem[]>(endpoint(base, "/api/v1/problems"));
  if (!Array.isArray(problems)) {
    throw new ApiError("The API returned an unexpected problem catalog.");
  }
  return problems;
}

export async function createSubmission(
  base: string,
  payload: SubmissionCreatePayload,
): Promise<Submission> {
  return request<Submission>(endpoint(base, "/api/v1/submissions"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function runSampleTests(
  base: string,
  payload: SampleRunCreatePayload,
): Promise<SampleRun> {
  return request<SampleRun>(
    endpoint(base, "/api/v1/sample-runs"),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    SAMPLE_RUN_TIMEOUT_MS,
  );
}

export async function getSubmission(base: string, submissionId: string): Promise<Submission> {
  return request<Submission>(
    endpoint(base, `/api/v1/submissions/${encodeURIComponent(submissionId)}`),
  );
}

export async function checkReadiness(base: string): Promise<ServiceStatus> {
  const timeout = createTimeout(5_000);
  const checkedAt = Date.now();

  try {
    const response = await fetch(endpoint(base, "/health/ready"), {
      cache: "no-store",
      signal: timeout.signal,
    });

    if (response.ok) {
      return { state: "ready", detail: "Submission service ready", checkedAt };
    }

    if (response.status === 503) {
      return {
        state: "degraded",
        detail: "API reachable, dependencies unavailable",
        checkedAt,
      };
    }

    return {
      state: "offline",
      detail: `API returned status ${response.status}`,
      checkedAt,
    };
  } catch (error) {
    return {
      state: "offline",
      detail:
        error instanceof DOMException && error.name === "AbortError"
          ? "API health check timed out"
          : "API unreachable",
      checkedAt,
    };
  } finally {
    timeout.clear();
  }
}
