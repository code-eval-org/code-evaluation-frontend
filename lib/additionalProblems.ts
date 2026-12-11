import type { Problem } from "@/lib/types";

export const additionalProblems: Problem[] = [
  {
    "id": "00000000-0000-0000-0000-000000000012",
    "number": 12,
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
    "id": "00000000-0000-0000-0000-000000000013",
    "number": 13,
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
    "id": "00000000-0000-0000-0000-000000000014",
    "number": 14,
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
    "id": "00000000-0000-0000-0000-000000000015",
    "number": 15,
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
    "id": "00000000-0000-0000-0000-000000000016",
    "number": 16,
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
    "id": "00000000-0000-0000-0000-000000000017",
    "number": 17,
    "title": "House Robber",
    "description": [
      "There are n houses in a row, and house i contains money[i] dollars. You may rob any set of houses, but robbing two adjacent houses triggers the alarm.",
      "Find the maximum amount of money you can rob without robbing two adjacent houses."
    ],
    "time_limit_ms": 5000,
    "memory_limit_mb": 256,
    "output_mode": "normalized",
    "difficulty": "Medium",
    "examples": [
      {
        "input": "5\n2 7 9 3 1\n",
        "output": "12",
        "explanation": "Rob houses 1, 3 and 5 for 2 + 9 + 1 = 12."
      },
      {
        "input": "4\n5 1 1 5\n",
        "output": "10",
        "explanation": "Rob houses 1 and 4 for 5 + 5 = 10."
      }
    ],
    "constraints": [
      "1 <= n <= 100000",
      "0 <= money[i] <= 1000000000",
      "Read from stdin; write only the answer to stdout",
      "Python 3"
    ],
    "starterCode": "import sys\n\ndata = list(map(int, sys.stdin.buffer.read().split()))\nn = data[0]\nmoney = data[1 : 1 + n]\n\n# TODO: compute the maximum non-adjacent sum.\nprint(0)\n",
    "tags": [
      "Python",
      "Dynamic Programming",
      "Greedy"
    ]
  },
  {
    "id": "00000000-0000-0000-0000-000000000018",
    "number": 18,
    "title": "Dijkstra Shortest Path",
    "description": [
      "You are given a directed weighted graph with non-negative edge weights. Find the shortest distance from source s to target t.",
      "If t is unreachable from s, print -1."
    ],
    "time_limit_ms": 5000,
    "memory_limit_mb": 256,
    "output_mode": "normalized",
    "difficulty": "Hard",
    "examples": [
      {
        "input": "5 6 0 4\n0 1 2\n0 2 4\n1 2 1\n1 3 7\n2 4 3\n3 4 1\n",
        "output": "6",
        "explanation": "The shortest path is 0 -> 1 -> 2 -> 4 with total weight 6."
      },
      {
        "input": "3 2 0 2\n0 1 5\n0 2 10\n",
        "output": "10",
        "explanation": "The direct edge 0 -> 2 has weight 10."
      }
    ],
    "constraints": [
      "1 <= n <= 100000",
      "0 <= m <= 200000",
      "0 <= s, t < n",
      "0 <= u, v < n, u != v",
      "0 <= w <= 1000000000",
      "Parallel edges may appear",
      "Read from stdin; write only the answer to stdout",
      "Python 3"
    ],
    "starterCode": "import sys\n\ndata = list(map(int, sys.stdin.buffer.read().split()))\nn, m, s, t = data[0], data[1], data[2], data[3]\nedges = [(data[i], data[i + 1], data[i + 2]) for i in range(4, 4 + 3 * m, 3)]\n\n# TODO: compute the shortest distance from s to t.\nprint(-1)\n",
    "tags": [
      "Python",
      "Graphs",
      "Shortest Path",
      "Heap"
    ]
  },
  {
    "id": "00000000-0000-0000-0000-000000000019",
    "number": 19,
    "title": "Longest Common Subsequence",
    "description": [
      "Given two strings a and b, find the length of their longest common subsequence.",
      "A subsequence keeps the original order, and it must appear in both strings."
    ],
    "time_limit_ms": 5000,
    "memory_limit_mb": 256,
    "output_mode": "normalized",
    "difficulty": "Hard",
    "examples": [
      {
        "input": "abcde\nace\n",
        "output": "3",
        "explanation": "The longest common subsequence is ace."
      },
      {
        "input": "abc\ndef\n",
        "output": "0",
        "explanation": "The two strings have no characters in common."
      }
    ],
    "constraints": [
      "0 <= |a|, |b| <= 1000",
      "Both strings contain only lowercase English letters",
      "Read from stdin; write only the answer to stdout",
      "Python 3"
    ],
    "starterCode": "import sys\n\na = sys.stdin.readline().rstrip(\"\\n\")\nb = sys.stdin.readline().rstrip(\"\\n\")\n\n# TODO: compute the longest common subsequence length.\nprint(0)\n",
    "tags": [
      "Python",
      "Dynamic Programming",
      "Strings"
    ]
  }
];
