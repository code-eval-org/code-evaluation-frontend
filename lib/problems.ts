import { additionalProblems } from "@/lib/additionalProblems";
import type { ApiProblem, Difficulty, ExampleCase, Problem } from "@/lib/types";

const genericStarterCode = `import sys

def main() -> None:
    data = sys.stdin.read().split()
    # Read the input, compute the answer, then print it.
    print(data)

if __name__ == "__main__":
    main()
`;

export const fallbackProblems: Problem[] = [
  {
    id: "00000000-0000-0000-0000-000000000001",
    number: 1,
    title: "Double It",
    description: [
      "Read one integer n from standard input and print its double, 2 * n.",
      "Your program must read all input from stdin and write only the answer to stdout.",
    ],
    time_limit_ms: 5000,
    memory_limit_mb: 256,
    output_mode: "normalized",
    difficulty: "Easy",
    examples: [
      {
        input: "2\n",
        output: "4\n",
        explanation: "Twice of 2 is 4.",
      },
      {
        input: "-3\n",
        output: "-6\n",
        explanation: "Twice of -3 is -6.",
      },
    ],
    constraints: [
      "-1000000000 <= n <= 1000000000",
      "Read from stdin; write only the answer to stdout",
      "Python 3",
    ],
    starterCode: "n = int(input())\nprint(n * 2)\n",
    tags: ["Python", "Input/Output", "Math"],
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
    number: 2,
    title: "Sum Two Numbers",
    description: [
      "Read two integers a and b from one line of standard input.",
      "Print their sum to standard output.",
    ],
    time_limit_ms: 5000,
    memory_limit_mb: 256,
    output_mode: "normalized",
    difficulty: "Easy",
    examples: [
      {
        input: "3 5\n",
        output: "8\n",
        explanation: "3 plus 5 equals 8.",
      },
      {
        input: "10 -4\n",
        output: "6\n",
        explanation: "10 plus -4 equals 6.",
      },
    ],
    constraints: [
      "-1000 <= a, b <= 1000",
      "Read from stdin; write only the answer to stdout",
      "Python 3",
    ],
    starterCode: "a, b = map(int, input().split())\nprint(a + b)\n",
    tags: ["Python", "Math", "Input/Output"],
  },
  ...additionalProblems,
];

const enrichmentById = new Map(fallbackProblems.map((problem) => [problem.id, problem]));

export function mergeProblems(apiProblems: ApiProblem[]): Problem[] {
  return apiProblems
    .map((problem, index) => mergeProblem(problem, index))
    .sort((left, right) => left.number - right.number);
}

function mergeProblem(apiProblem: ApiProblem, index: number): Problem {
  const local = enrichmentById.get(apiProblem.id);
  if (local) {
    return {
      ...local,
      id: apiProblem.id,
      title: apiProblem.title || local.title,
      time_limit_ms: apiProblem.time_limit_ms || local.time_limit_ms,
      memory_limit_mb: apiProblem.memory_limit_mb || local.memory_limit_mb,
      output_mode: apiProblem.output_mode || local.output_mode,
    };
  }

  return {
    id: apiProblem.id,
    number: index + 1,
    title: apiProblem.title,
    description: splitDescription(apiProblem.description),
    time_limit_ms: apiProblem.time_limit_ms,
    memory_limit_mb: apiProblem.memory_limit_mb,
    output_mode: apiProblem.output_mode,
    difficulty: "Unrated",
    examples: [],
    constraints: [
      `Time limit: ${formatLimit(apiProblem.time_limit_ms)}`,
      `Memory limit: ${apiProblem.memory_limit_mb} MB`,
      "Python 3",
    ],
    starterCode: genericStarterCode,
    tags: ["Python"],
  };
}

function splitDescription(description: string): string[] {
  const paragraphs = description
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return paragraphs.length ? paragraphs : ["No description was provided for this problem."];
}

function formatLimit(ms: number): string {
  const seconds = ms / 1000;
  return Number.isInteger(seconds) ? `${seconds} seconds` : `${seconds.toFixed(1)} seconds`;
}

export function difficultyClass(difficulty: Difficulty): string {
  return difficulty.toLowerCase();
}

export function exampleLabel(example: ExampleCase, index: number): string {
  return example.input.trim() || `Example ${index + 1}`;
}
