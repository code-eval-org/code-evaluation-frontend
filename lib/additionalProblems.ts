import type { Problem } from "@/lib/types";

export const additionalProblems: Problem[] = [
  {
    "id": "00000000-0000-0000-0000-000000000003",
    "number": 3,
    "title": "Balanced Brackets",
    "description": [
      "Read a string made of bracket characters and decide whether every opening bracket is closed by the matching bracket in the correct order.",
      "The line may be empty. Print YES when the brackets are balanced, otherwise print NO."
    ],
    "time_limit_ms": 5000,
    "memory_limit_mb": 256,
    "output_mode": "normalized",
    "difficulty": "Medium",
    "examples": [
      {
        "input": "()[]{}",
        "output": "YES",
        "explanation": "Every bracket is closed in the correct order."
      },
      {
        "input": "([)]",
        "output": "NO",
        "explanation": "The square bracket closes before the curved bracket is closed."
      },
      {
        "input": "{[]}",
        "output": "YES",
        "explanation": "The brackets are properly nested."
      }
    ],
    "constraints": [
      "0 <= |s| <= 100000",
      "s contains only the characters ()[]{}",
      "Read from stdin; write only YES or NO to stdout",
      "Python 3"
    ],
    "starterCode": "import sys\n\ns = sys.stdin.readline().rstrip(\"\\n\")\n\n# TODO: decide whether s is balanced.\nprint(\"NO\")\n",
    "tags": [
      "Python",
      "Stack",
      "Strings"
    ]
  },
  {
    "id": "00000000-0000-0000-0000-000000000004",
    "number": 4,
    "title": "Longest Increasing Subsequence",
    "description": [
      "Given a sequence of integers, find the length of its longest strictly increasing subsequence.",
      "A subsequence keeps the original order, and it is strictly increasing when every element is larger than the previous one."
    ],
    "time_limit_ms": 5000,
    "memory_limit_mb": 256,
    "output_mode": "normalized",
    "difficulty": "Medium",
    "examples": [
      {
        "input": "8\n10 9 2 5 3 7 101 18\n",
        "output": "4",
        "explanation": "The subsequence 2, 3, 7, 101 has length 4."
      },
      {
        "input": "6\n0 1 0 3 2 3\n",
        "output": "4",
        "explanation": "The subsequence 0, 1, 2, 3 has length 4."
      }
    ],
    "constraints": [
      "1 <= n <= 2000",
      "-1000000000 <= a[i] <= 1000000000",
      "Read from stdin; write only the answer to stdout",
      "Python 3"
    ],
    "starterCode": "import sys\n\ndata = list(map(int, sys.stdin.buffer.read().split()))\nn = data[0]\na = data[1 : 1 + n]\n\n# TODO: compute the longest strictly increasing subsequence length.\nprint(0)\n",
    "tags": [
      "Python",
      "Dynamic Programming",
      "Binary Search"
    ]
  },
  {
    "id": "00000000-0000-0000-0000-000000000005",
    "number": 5,
    "title": "Course Schedule",
    "description": [
      "There are n courses numbered 0 to n - 1 and m prerequisite rules. A rule a b means course a must be completed before course b.",
      "Determine whether every course can be completed without violating any prerequisite."
    ],
    "time_limit_ms": 5000,
    "memory_limit_mb": 256,
    "output_mode": "normalized",
    "difficulty": "Medium",
    "examples": [
      {
        "input": "4 3\n0 1\n1 2\n2 3\n",
        "output": "YES",
        "explanation": "Courses can be taken in the order 0, 1, 2, 3."
      },
      {
        "input": "3 3\n0 1\n1 2\n2 0\n",
        "output": "NO",
        "explanation": "The prerequisites form a cycle, so the courses cannot all be completed."
      }
    ],
    "constraints": [
      "1 <= n <= 100000",
      "0 <= m <= 200000",
      "0 <= a, b < n and a != b",
      "Duplicate prerequisite pairs may appear",
      "Read from stdin; write only YES or NO to stdout",
      "Python 3"
    ],
    "starterCode": "import sys\n\ndata = list(map(int, sys.stdin.buffer.read().split()))\nif not data:\n    raise SystemExit\n\nn, m = data[0], data[1]\nedges = [(data[i], data[i + 1]) for i in range(2, 2 + 2 * m, 2)]\n\n# TODO: detect whether the prerequisite graph has a cycle.\nprint(\"NO\")\n",
    "tags": [
      "Python",
      "Graphs",
      "Topological Sort"
    ]
  },
  {
    "id": "00000000-0000-0000-0000-000000000006",
    "number": 6,
    "title": "Edit Distance",
    "description": [
      "Given two strings a and b, find the minimum number of insertions, deletions, or replacements needed to transform a into b.",
      "Either string may be empty."
    ],
    "time_limit_ms": 5000,
    "memory_limit_mb": 256,
    "output_mode": "normalized",
    "difficulty": "Hard",
    "examples": [
      {
        "input": "kitten\nsitting\n",
        "output": "3",
        "explanation": "Replace k with s, replace e with i, and insert g."
      },
      {
        "input": "flaw\nlawn\n",
        "output": "2",
        "explanation": "Replace f with l and insert n."
      }
    ],
    "constraints": [
      "0 <= |a|, |b| <= 1000",
      "Both strings contain only lowercase English letters",
      "Read from stdin; write only the answer to stdout",
      "Python 3"
    ],
    "starterCode": "import sys\n\na = sys.stdin.readline().rstrip(\"\\n\")\nb = sys.stdin.readline().rstrip(\"\\n\")\n\n# TODO: compute the edit distance between a and b.\nprint(0)\n",
    "tags": [
      "Python",
      "Dynamic Programming",
      "Strings"
    ]
  },
  {
    "id": "00000000-0000-0000-0000-000000000007",
    "number": 7,
    "title": "Word Ladder",
    "description": [
      "Starting from begin, you may change exactly one letter per step. Every word after the starting word must appear in the dictionary.",
      "Find the length of the shortest sequence that reaches end, counting both endpoints. Print -1 if it is impossible, or 1 when begin equals end."
    ],
    "time_limit_ms": 5000,
    "memory_limit_mb": 256,
    "output_mode": "normalized",
    "difficulty": "Hard",
    "examples": [
      {
        "input": "hit\ncog\n6\nhot\ndot\ndog\nlot\nlog\ncog\n",
        "output": "5",
        "explanation": "The shortest sequence has 5 words."
      },
      {
        "input": "hit\ncog\n5\nhot\ndot\ndog\nlot\nlog\n",
        "output": "-1",
        "explanation": "The target word is not in the dictionary, so it cannot be used."
      }
    ],
    "constraints": [
      "1 <= |word| <= 10",
      "0 <= n <= 5000",
      "All words contain only lowercase English letters and have the same length",
      "The dictionary may contain duplicates",
      "Read from stdin; write only the answer to stdout",
      "Python 3"
    ],
    "starterCode": "import sys\n\nlines = sys.stdin.read().splitlines()\nbegin = lines[0].strip()\nend = lines[1].strip()\nn = int(lines[2].strip())\nwords = [line.strip() for line in lines[3 : 3 + n]]\n\n# TODO: find the shortest ladder length.\nprint(-1)\n",
    "tags": [
      "Python",
      "Graphs",
      "Breadth-First Search",
      "Strings"
    ]
  },
  {
    "id": "00000000-0000-0000-0000-000000000008",
    "number": 8,
    "title": "Minimum Spanning Tree",
    "description": [
      "You are given an undirected weighted graph with n nodes and m edges. Find the total weight of a minimum spanning tree.",
      "If the graph is disconnected, print -1."
    ],
    "time_limit_ms": 5000,
    "memory_limit_mb": 256,
    "output_mode": "normalized",
    "difficulty": "Hard",
    "examples": [
      {
        "input": "4 5\n0 1 1\n0 2 4\n1 2 2\n1 3 5\n2 3 3\n",
        "output": "6",
        "explanation": "Edges of weights 1, 2 and 3 connect all four nodes."
      },
      {
        "input": "3 3\n0 1 10\n1 2 5\n0 2 8\n",
        "output": "13",
        "explanation": "Edges of weights 5 and 8 connect all three nodes."
      }
    ],
    "constraints": [
      "1 <= n <= 100000",
      "0 <= m <= 200000",
      "0 <= u, v < n and u != v",
      "0 <= w <= 1000000000",
      "Parallel edges may appear",
      "Read from stdin; write only the answer to stdout",
      "Python 3"
    ],
    "starterCode": "import sys\n\ndata = list(map(int, sys.stdin.buffer.read().split()))\nn, m = data[0], data[1]\nedges = [(data[i], data[i + 1], data[i + 2]) for i in range(2, 2 + 3 * m, 3)]\n\n# TODO: compute the minimum spanning tree weight, or -1 if disconnected.\nprint(-1)\n",
    "tags": [
      "Python",
      "Graphs",
      "Greedy",
      "Union-Find"
    ]
  },
  {
    "id": "00000000-0000-0000-0000-000000000009",
    "number": 9,
    "title": "Maximum Flow",
    "description": [
      "You are given a directed network with capacities on its edges. Find the maximum amount of flow that can be sent from source s to sink t.",
      "Edges may be parallel, and every capacity is a non-negative integer."
    ],
    "time_limit_ms": 5000,
    "memory_limit_mb": 256,
    "output_mode": "normalized",
    "difficulty": "Hard",
    "examples": [
      {
        "input": "4 5 0 3\n0 1 3\n0 2 2\n1 2 5\n1 3 2\n2 3 3\n",
        "output": "5",
        "explanation": "Send 2 units through 0 -> 2 -> 3 and 3 units through 0 -> 1 -> 3."
      },
      {
        "input": "2 1 0 1\n0 1 7\n",
        "output": "7",
        "explanation": "The only edge has capacity 7."
      }
    ],
    "constraints": [
      "2 <= n <= 100",
      "0 <= m <= 1000",
      "0 <= s, t < n and s != t",
      "0 <= u, v < n, u != v",
      "0 <= c <= 1000000000",
      "Parallel edges may appear",
      "Read from stdin; write only the answer to stdout",
      "Python 3"
    ],
    "starterCode": "import sys\n\ndata = list(map(int, sys.stdin.buffer.read().split()))\nn, m, s, t = data[0], data[1], data[2], data[3]\nedges = [(data[i], data[i + 1], data[i + 2]) for i in range(4, 4 + 3 * m, 3)]\n\n# TODO: compute the maximum flow from s to t.\nprint(0)\n",
    "tags": [
      "Python",
      "Graphs",
      "Network Flow"
    ]
  },
  {
    "id": "00000000-0000-0000-0000-000000000010",
    "number": 10,
    "title": "N-Queens Count",
    "description": [
      "Count the number of ways to place n queens on an n x n chessboard so that no two queens share a row, column, or diagonal.",
      "Print the number of valid placements."
    ],
    "time_limit_ms": 5000,
    "memory_limit_mb": 256,
    "output_mode": "normalized",
    "difficulty": "Hard",
    "examples": [
      {
        "input": "4\n",
        "output": "2",
        "explanation": "There are exactly two valid placements on a 4 x 4 board."
      },
      {
        "input": "8\n",
        "output": "92",
        "explanation": "There are 92 valid placements on an 8 x 8 board."
      }
    ],
    "constraints": [
      "1 <= n <= 12",
      "Read from stdin; write only the answer to stdout",
      "Python 3"
    ],
    "starterCode": "import sys\n\nn = int(sys.stdin.readline())\n\n# TODO: count valid N-Queens placements.\nprint(0)\n",
    "tags": [
      "Python",
      "Backtracking",
      "Combinatorics"
    ]
  }
];
