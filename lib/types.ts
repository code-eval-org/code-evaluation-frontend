export type Difficulty = "Easy" | "Medium" | "Hard" | "Unrated";

export interface ApiProblem {
  id: string;
  title: string;
  description: string;
  time_limit_ms: number;
  memory_limit_mb: number;
  output_mode: string;
}

export interface ExampleCase {
  input: string;
  output: string;
  explanation: string;
}

export interface Problem {
  id: string;
  number: number;
  title: string;
  description: string[];
  time_limit_ms: number;
  memory_limit_mb: number;
  output_mode: string;
  difficulty: Difficulty;
  examples: ExampleCase[];
  constraints: string[];
  starterCode: string;
  tags: string[];
}

export interface TestResult {
  id: string;
  test_case_id: string | null;
  status: string;
  actual_stdout: string;
  stderr: string;
  exit_code: number | null;
  duration_ms: number;
}

export interface Submission {
  id: string;
  problem_id: string;
  status: string;
  created_at: string;
  finished_at: string | null;
  results: TestResult[];
}

export interface SubmissionCreatePayload {
  submission_id: string;
  problem_id: string;
  code: string;
}

export interface SampleRunCreatePayload {
  problem_id: string;
  code: string;
}

export interface SampleRun extends Submission {
  message: string | null;
}

export interface HistoryEntry {
  id: string;
  problemId: string;
  problemTitle: string;
  status: string;
  createdAt: string;
  code: string;
}

export type ServiceState = "checking" | "ready" | "degraded" | "offline";

export interface ServiceStatus {
  state: ServiceState;
  detail: string;
  checkedAt: number | null;
}
