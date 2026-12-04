export interface ExampleCase {
  input: string;
  output: string;
  explanation: string;
}

export interface Problem {
  id: string;
  number: number;
  title: string;
  difficulty: "Easy" | "Medium";
  acceptance: string;
  description: string[];
  examples: ExampleCase[];
  constraints: string[];
  starterCode: string;
  tags: string[];
}

export const problems: Problem[] = [
  {
    id: "00000000-0000-0000-0000-000000000001",
    number: 1,
    title: "Double It",
    difficulty: "Easy",
    acceptance: "86.4%",
    description: [
      "Given an integer n, read it from standard input and print twice its value.",
      "Your program must read all input from stdin and write only the answer to stdout.",
    ],
    examples: [
      {
        input: "2\n",
        output: "4\n",
        explanation: "Twice of 2 is 4.",
      },
      {
        input: "9\n",
        output: "18\n",
        explanation: "Twice of 9 is 18.",
      },
    ],
    constraints: ["-1000 <= n <= 1000", "Python 3 only", "Time limit: 5 seconds"],
    starterCode: "n = int(input())\nprint(n * 2)\n",
    tags: ["Python", "Input/Output"],
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
    number: 2,
    title: "Sum Two Numbers",
    difficulty: "Easy",
    acceptance: "81.7%",
    description: [
      "Read two integers a and b from one line of standard input.",
      "Print their sum to standard output.",
    ],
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
    constraints: ["-1000 <= a, b <= 1000", "Python 3 only", "Time limit: 5 seconds"],
    starterCode: "a, b = map(int, input().split())\nprint(a + b)\n",
    tags: ["Python", "Math"],
  },
];
