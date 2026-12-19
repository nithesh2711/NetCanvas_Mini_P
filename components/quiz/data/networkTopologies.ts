import { createQuestions } from "../utils/createQuestions";
import type { QuizTopic, RawQuestion } from "../types";

/* 8 easy, 9 medium, 8 hard. Append new entries to the end of the array. */
const RAW: RawQuestion[] = [
  /* ── Easy (8) ── */
  {
    difficulty: "easy",
    question: "What is network topology?",
    options: [
      "Network security",
      "Arrangement of devices in a network",
      "Type of software",
      "Data encryption",
    ],
    answer: "B",
    explanation:
      "Network topology describes how devices and links in a network are arranged, either physically or logically.",
  },
  {
    difficulty: "easy",
    question:
      "Which topology connects all devices to a central hub or switch?",
    options: ["Bus", "Ring", "Star", "Mesh"],
    answer: "C",
    explanation:
      "In a star topology every device has its own link to a central hub or switch, which makes the layout look like a star.",
  },
  {
    difficulty: "easy",
    question: "Which topology uses a single backbone cable?",
    options: ["Bus", "Star", "Mesh", "Tree"],
    answer: "A",
    explanation:
      "A bus topology attaches all devices to one shared backbone cable.",
  },
  {
    difficulty: "easy",
    question: "In which topology are devices connected in a circular arrangement?",
    options: ["Star", "Ring", "Bus", "Tree"],
    answer: "B",
    explanation:
      "In a ring topology each device connects to exactly two neighbours, and the last connects back to the first to close the loop.",
  },
  {
    difficulty: "easy",
    question:
      "Which topology provides a dedicated connection between every pair of devices?",
    options: ["Bus", "Ring", "Mesh", "Star"],
    answer: "C",
    explanation:
      "A full mesh gives every pair of devices its own dedicated link, which maximises redundancy.",
  },
  {
    difficulty: "easy",
    question: "Which topology has a hierarchical structure?",
    options: ["Tree", "Ring", "Bus", "Point-to-point"],
    answer: "A",
    explanation:
      "A tree topology arranges devices in levels, with a root at the top and branches below it, much like an organisation chart.",
  },
  {
    difficulty: "easy",
    question:
      "Which device is commonly used as the central connecting device in star topology?",
    options: ["Printer", "Switch", "Scanner", "Modem only"],
    answer: "B",
    explanation:
      "Modern star networks use a switch at the centre. Older ones used hubs. Printers and scanners are end devices.",
  },
  {
    difficulty: "easy",
    question: "Which topology combines two or more different topologies?",
    options: ["Bus", "Ring", "Hybrid", "Mesh"],
    answer: "C",
    explanation:
      "A hybrid topology mixes two or more basic topologies, such as stars connected by a bus backbone, to suit a particular need.",
  },

  /* ── Medium (9) ── */
  {
    difficulty: "medium",
    question: "What happens if the central switch fails in a star topology?",
    options: [
      "Only one computer stops working",
      "The entire network connected through that switch may fail",
      "Network speed increases",
      "Nothing happens",
    ],
    answer: "B",
    explanation:
      "The central switch is a single point of failure. If it goes down, every device that depends on it loses connectivity.",
  },
  {
    difficulty: "medium",
    question:
      "Which topology requires the maximum number of connections for a fully connected network?",
    options: ["Bus", "Ring", "Star", "Full Mesh"],
    answer: "D",
    explanation:
      "A full mesh needs n(n - 1)/2 links, which grows much faster than the links needed by bus, ring or star.",
  },
  {
    difficulty: "medium",
    question: "What is a major disadvantage of bus topology?",
    options: [
      "Requires too many cables",
      "Failure of the backbone cable can affect the entire network",
      "Requires a central switch",
      "Cannot connect multiple devices",
    ],
    answer: "B",
    explanation:
      "All devices share the single backbone, so a break in it can split or bring down the whole network.",
  },
  {
    difficulty: "medium",
    question:
      "Which topology is generally easiest to install and manage in a small LAN?",
    options: ["Star", "Full Mesh", "Complex Hybrid", "Fully connected Ring"],
    answer: "A",
    explanation:
      "Star networks are simple to set up, devices can be added or removed without disturbing others, and faults are easy to isolate to one cable.",
  },
  {
    difficulty: "medium",
    question:
      "In a traditional token-ring network, how is data transmission controlled?",
    options: [
      "Using a token",
      "Using a central server only",
      "Using random passwords",
      "Using a backbone cable only",
    ],
    answer: "A",
    explanation:
      "A special token frame circulates around the ring, and only the device holding the token may transmit. This avoids collisions.",
  },
  {
    difficulty: "medium",
    question: "What is the main advantage of mesh topology?",
    options: [
      "Low cable requirement",
      "High reliability due to multiple paths",
      "No connections are required",
      "Uses only one cable",
    ],
    answer: "B",
    explanation:
      "Multiple links between devices mean traffic can be rerouted if one path fails, so mesh networks are highly reliable.",
  },
  {
    difficulty: "medium",
    question:
      "Which topology is most suitable for a network requiring multiple redundant paths?",
    options: ["Bus", "Mesh", "Star", "Linear"],
    answer: "B",
    explanation:
      "Mesh topologies provide several routes between devices, which is exactly what redundancy requires.",
  },
  {
    difficulty: "medium",
    question:
      "How many direct links are required in a fully connected mesh topology with 5 devices?",
    options: ["5", "10", "15", "20"],
    answer: "B",
    explanation:
      "Links = n(n - 1)/2 = 5 × 4 / 2 = 10.",
  },
  {
    difficulty: "medium",
    question:
      "Which topology is generally difficult to troubleshoot because of its hierarchical structure?",
    options: ["Tree", "Point-to-point", "Bus", "Simple Star"],
    answer: "A",
    explanation:
      "A tree has many layers and branches, and a failure high in the hierarchy cuts off everything below it. Locating the fault across the levels is harder than in a simple layout.",
  },

  /* ── Hard (8) ── */
  {
    difficulty: "hard",
    question:
      "What is the formula for calculating the number of links in a fully connected mesh topology with n devices?",
    options: ["n × 2", "n − 1", "n(n − 1)/2", "n²"],
    answer: "C",
    explanation:
      "Each of the n devices links to n - 1 others, and each link is counted twice, so the total is n(n - 1)/2.",
  },
  {
    difficulty: "hard",
    question:
      "How many links are required for a full mesh network containing 8 devices?",
    options: ["16", "28", "32", "56"],
    answer: "B",
    explanation:
      "Links = 8 × 7 / 2 = 28.",
  },
  {
    difficulty: "hard",
    question:
      "In a star topology containing 10 computers, how many direct connections are required between the computers and the central switch?",
    options: ["9", "10", "20", "45"],
    answer: "B",
    explanation:
      "Each computer has exactly one link to the switch, so 10 computers need 10 connections.",
  },
  {
    difficulty: "hard",
    question:
      "Which topology has the highest cable requirement among the following for the same number of devices?",
    options: ["Bus", "Star", "Ring", "Full Mesh"],
    answer: "D",
    explanation:
      "Bus, star and ring need roughly one link per device, but a full mesh needs n(n - 1)/2, which is far more cabling.",
  },
  {
    difficulty: "hard",
    question:
      "In a ring topology with 6 devices, how many direct links are normally required to form the ring?",
    options: ["5", "6", "12", "15"],
    answer: "B",
    explanation:
      "A ring connects each device to the next and the last back to the first, so the number of links equals the number of devices: 6.",
  },
  {
    difficulty: "hard",
    question:
      "Which topology can continue functioning even if one link fails, provided alternative paths exist?",
    options: [
      "Bus",
      "Mesh",
      "Simple point-to-point",
      "Single-backbone topology",
    ],
    answer: "B",
    explanation:
      "A mesh offers alternative routes, so traffic can be sent around a failed link. A bus, a single backbone or a point-to-point link has no such alternative.",
  },
  {
    difficulty: "hard",
    question:
      "A network uses a star topology. One computer's connecting cable is damaged. What is the most likely result?",
    options: [
      "Entire network fails",
      "Only that computer loses its connection",
      "All computers lose their IP addresses",
      "Central switch stops working",
    ],
    answer: "B",
    explanation:
      "Each device has its own link to the switch, so a damaged cable isolates only that computer while the others keep working.",
  },
  {
    difficulty: "hard",
    question: "Which statement best describes a hybrid topology?",
    options: [
      "It uses only one backbone cable",
      "It connects devices in a circular pattern only",
      "It combines different network topologies to meet network requirements",
      "It requires every device to connect directly to every other device",
    ],
    answer: "C",
    explanation:
      "A hybrid topology combines two or more different topologies, such as stars joined by a ring or bus, to meet specific needs for size, cost and reliability.",
  },
];

export const networkTopologiesTopic: QuizTopic = {
  id: "network-topologies",
  name: "Network Topologies",
  description:
    "Bus, star, ring, mesh, tree and hybrid layouts, including how to count links.",
  icon: "topology",
  href: "/network-topologies",
  questions: createQuestions("network-topologies", RAW),
};
