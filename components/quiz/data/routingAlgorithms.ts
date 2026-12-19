import { createQuestions } from "../utils/createQuestions";
import type { QuizTopic, RawQuestion } from "../types";

/* 8 easy, 9 medium, 8 hard. Append new entries to the end of the array. */
const RAW: RawQuestion[] = [
  /* ── Easy (8) ── */
  {
    difficulty: "easy",
    question: "What is the main purpose of routing?",
    options: [
      "To store data",
      "To find the path for data packets",
      "To create websites",
      "To encrypt files",
    ],
    answer: "B",
    explanation:
      "Routing is the process of choosing the path packets take from the source to the destination across one or more networks.",
  },
  {
    difficulty: "easy",
    question: "Which device performs routing?",
    options: ["Switch", "Hub", "Router", "Repeater"],
    answer: "C",
    explanation:
      "Routers work at the network layer and use routing tables to forward packets between networks. Switches forward frames inside a LAN, and hubs and repeaters only regenerate signals.",
  },
  {
    difficulty: "easy",
    question: "What is a routing table?",
    options: [
      "A table of user passwords",
      "A table containing routes to destinations",
      "A list of connected applications",
      "A storage table",
    ],
    answer: "B",
    explanation:
      "A routing table lists known destination networks along with the next hop, interface and metric used to reach each of them.",
  },
  {
    difficulty: "easy",
    question:
      "Which algorithm is commonly used to calculate the shortest path in a network?",
    options: [
      "Bubble Sort",
      "Dijkstra's Algorithm",
      "Binary Search",
      "Linear Search",
    ],
    answer: "B",
    explanation:
      "Dijkstra's algorithm finds the minimum-cost path from a source node to every other node in a weighted graph. Sorting and searching algorithms do not compute paths.",
  },
  {
    difficulty: "easy",
    question: "What does a network graph represent in routing?",
    options: [
      "Files and folders",
      "Routers and connections between them",
      "Computer programs",
      "User accounts",
    ],
    answer: "B",
    explanation:
      "In routing, routers are the nodes of the graph and the links between them are the edges, each with a cost.",
  },
  {
    difficulty: "easy",
    question: "What is a routing metric?",
    options: [
      "A measurement used to choose a route",
      "A type of cable",
      "A network password",
      "A programming language",
    ],
    answer: "A",
    explanation:
      "A metric is the value a routing protocol uses to compare routes, such as hop count, bandwidth, delay or cost. The route with the best metric is preferred.",
  },
  {
    difficulty: "easy",
    question: "Which algorithm is based on the distance-vector routing approach?",
    options: ["Bellman-Ford", "Dijkstra", "Prim's", "Kruskal's"],
    answer: "A",
    explanation:
      "Distance-vector routing is built on the Bellman-Ford algorithm. Dijkstra is used by link-state routing, and Prim's and Kruskal's build spanning trees.",
  },
  {
    difficulty: "easy",
    question: "What is the meaning of a shortest path in routing?",
    options: [
      "Path with the most routers",
      "Path with the minimum total cost",
      "Path with the maximum distance",
      "Path with the fewest IP addresses",
    ],
    answer: "B",
    explanation:
      "The shortest path is the one with the lowest total cost, where cost is whatever the metric measures. It is not always the path with the fewest hops.",
  },

  /* ── Medium (9) ── */
  {
    difficulty: "medium",
    question: "Which routing algorithm uses link-state information?",
    options: ["Bellman-Ford", "Dijkstra", "Linear Search", "Binary Search"],
    answer: "B",
    explanation:
      "Link-state routing gives every router a full map of the topology, and each router runs Dijkstra's algorithm on that map to compute its shortest paths.",
  },
  {
    difficulty: "medium",
    question: "Which routing protocol uses the distance-vector approach?",
    options: ["OSPF", "RIP", "HTTP", "FTP"],
    answer: "B",
    explanation:
      "RIP is a distance-vector protocol that uses hop count as its metric. OSPF is link-state, and HTTP and FTP are not routing protocols.",
  },
  {
    difficulty: "medium",
    question: "What does convergence mean in routing?",
    options: [
      "Routers stop working",
      "Routers reach a consistent view of network routes",
      "All packets are deleted",
      "Network cables are disconnected",
    ],
    answer: "B",
    explanation:
      "The network has converged when all routers have processed the latest topology changes and agree on consistent routes.",
  },
  {
    difficulty: "medium",
    question: "Which algorithm is used by OSPF to calculate shortest paths?",
    options: [
      "Dijkstra's Algorithm",
      "Bellman-Ford Algorithm",
      "Bubble Sort",
      "Floyd's Algorithm",
    ],
    answer: "A",
    explanation:
      "OSPF is a link-state protocol. Each router builds the same link-state database and runs Dijkstra's shortest path first (SPF) algorithm on it.",
  },
  {
    difficulty: "medium",
    question: "What is the main difference between static and dynamic routing?",
    options: [
      "Static routing updates automatically",
      "Dynamic routing updates routes based on network changes",
      "Static routing requires no configuration",
      "Dynamic routing does not use routers",
    ],
    answer: "B",
    explanation:
      "Static routes are configured by hand and stay fixed. Dynamic routing protocols exchange information and update routes automatically when the network changes.",
  },
  {
    difficulty: "medium",
    question: "In Dijkstra's algorithm, which node is selected next?",
    options: [
      "Node with the highest cost",
      "Unvisited node with the smallest tentative distance",
      "Random node",
      "Node with the most connections",
    ],
    answer: "B",
    explanation:
      "Dijkstra's algorithm always picks the unvisited node with the smallest tentative distance, finalises it, and then relaxes the edges leaving it.",
  },
  {
    difficulty: "medium",
    question: "What is the purpose of the Bellman-Ford algorithm?",
    options: [
      "To find shortest paths from a source node",
      "To encrypt packets",
      "To detect computer viruses",
      "To create network topologies",
    ],
    answer: "A",
    explanation:
      "Bellman-Ford computes the shortest paths from one source node to all other nodes, and it also handles negative edge weights.",
  },
  {
    difficulty: "medium",
    question:
      "Which routing protocol is commonly used within an autonomous system?",
    options: ["OSPF", "BGP", "SMTP", "FTP"],
    answer: "A",
    explanation:
      "OSPF is an interior gateway protocol used inside one autonomous system. BGP is used between autonomous systems, and SMTP and FTP are application protocols.",
  },
  {
    difficulty: "medium",
    question: "What is a link-state advertisement (LSA)?",
    options: [
      "A message containing link-state information",
      "A type of network cable",
      "A packet encryption method",
      "A physical network connection",
    ],
    answer: "A",
    explanation:
      "An LSA describes a router's links and their costs. Routers flood LSAs through the network so everyone builds the same topology database.",
  },

  /* ── Hard (8) ── */
  {
    difficulty: "hard",
    question:
      "Consider a network with the following link costs: A–B = 2, A–C = 5, B–C = 1. What is the shortest path cost from A to C?",
    options: ["5", "3", "2", "6"],
    answer: "B",
    explanation:
      "The direct link A–C costs 5, but A–B–C costs 2 + 1 = 3. The shortest path cost is 3.",
  },
  {
    difficulty: "hard",
    question:
      "Which algorithm can detect negative-weight cycles reachable from the source?",
    options: ["Dijkstra", "Bellman-Ford", "Prim's", "Kruskal's"],
    answer: "B",
    explanation:
      "Bellman-Ford relaxes every edge V - 1 times. If any edge can still be relaxed on one more pass, a negative-weight cycle is reachable from the source.",
  },
  {
    difficulty: "hard",
    question:
      "What is the time complexity of Dijkstra's algorithm using an adjacency list and a binary heap?",
    options: ["O(V²)", "O(V + E)", "O((V + E) log V)", "O(E²)"],
    answer: "C",
    explanation:
      "Each vertex is extracted from the heap once and each edge may trigger one heap update, each costing O(log V). The total is O((V + E) log V).",
  },
  {
    difficulty: "hard",
    question:
      "In distance-vector routing, what information does a router share with its neighbors?",
    options: [
      "Complete network topology",
      "Its distance estimates to destinations",
      "User passwords",
      "Physical cable details",
    ],
    answer: "B",
    explanation:
      "A distance-vector router shares only its table of distances (and directions) to destinations with its direct neighbours. It never learns the full topology.",
  },
  {
    difficulty: "hard",
    question: "Which problem can occur in distance-vector routing?",
    options: [
      "Deadlock",
      "Count-to-infinity problem",
      "Buffer overflow only",
      "Fragmentation",
    ],
    answer: "B",
    explanation:
      "After a link failure, routers can keep advertising routes through each other and slowly increase the metric toward infinity. This is the count-to-infinity problem.",
  },
  {
    difficulty: "hard",
    question: "What is the purpose of split horizon in distance-vector routing?",
    options: [
      "To increase packet size",
      "To prevent routing loops by avoiding advertising a route back through the interface from which it was learned",
      "To increase network speed",
      "To encrypt routing updates",
    ],
    answer: "B",
    explanation:
      "Split horizon stops a router from advertising a route back out of the interface it learned it from. That removes the simplest two-router loops behind count-to-infinity.",
  },
  {
    difficulty: "hard",
    question:
      "Given the following costs: A–B = 4, A–C = 2, C–B = 1, B–D = 5, C–D = 8. What is the shortest path cost from A to D?",
    options: ["7", "8", "10", "11"],
    answer: "B",
    explanation:
      "A–C–B–D costs 2 + 1 + 5 = 8. The alternatives are worse: A–B–D = 9 and A–C–D = 10. The shortest cost is 8.",
  },
  {
    difficulty: "hard",
    question: "Which statement about Dijkstra's algorithm is correct?",
    options: [
      "It works correctly with arbitrary negative edge weights",
      "It requires all edge weights to be non-negative for its standard implementation",
      "It is used only for sorting",
      "It cannot work on weighted graphs",
    ],
    answer: "B",
    explanation:
      "Dijkstra assumes a finalised node can never be improved later, which only holds when all edge weights are non-negative. With negative weights use Bellman-Ford.",
  },
];

export const routingAlgorithmsTopic: QuizTopic = {
  id: "routing-algorithms",
  name: "Routing Algorithms",
  description:
    "Shortest paths, Dijkstra, Bellman-Ford, distance-vector and link-state routing.",
  icon: "routing",
  href: "/routing-algorithms",
  questions: createQuestions("routing-algorithms", RAW),
};
