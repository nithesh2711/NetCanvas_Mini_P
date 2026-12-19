import { createQuestions } from "../utils/createQuestions";
import type { QuizTopic, RawQuestion } from "../types";

/* 8 easy, 9 medium, 8 hard. Append new entries to the end of the array. */
const RAW: RawQuestion[] = [
  /* ── Easy (8) ── */
  {
    difficulty: "easy",
    question: "What is the full form of OSI?",
    options: [
      "Open System Internet",
      "Open Systems Interconnection",
      "Operating System Interface",
      "Online System Integration",
    ],
    answer: "B",
    explanation:
      "OSI stands for Open Systems Interconnection, a reference model that describes network communication in layers.",
  },
  {
    difficulty: "easy",
    question: "How many layers are present in the OSI model?",
    options: ["4", "5", "7", "8"],
    answer: "C",
    explanation:
      "The OSI model has seven layers. The TCP/IP model is the one with four (or five) layers.",
  },
  {
    difficulty: "easy",
    question: "Which is the lowest layer of the OSI model?",
    options: ["Network", "Physical", "Data Link", "Transport"],
    answer: "B",
    explanation:
      "The Physical layer is Layer 1, the lowest layer, and deals with the actual transmission medium.",
  },
  {
    difficulty: "easy",
    question: "Which is the topmost layer of the OSI model?",
    options: ["Application", "Session", "Presentation", "Transport"],
    answer: "A",
    explanation:
      "The Application layer is Layer 7, the top layer, closest to the end user.",
  },
  {
    difficulty: "easy",
    question:
      "Which layer is responsible for transmitting raw bits over a physical medium?",
    options: ["Network", "Physical", "Application", "Session"],
    answer: "B",
    explanation:
      "The Physical layer sends raw bits as electrical, optical or radio signals over the medium.",
  },
  {
    difficulty: "easy",
    question: "Which layer is responsible for routing packets?",
    options: ["Data Link", "Physical", "Network", "Presentation"],
    answer: "C",
    explanation:
      "The Network layer (Layer 3) uses logical addresses to route packets between networks.",
  },
  {
    difficulty: "easy",
    question:
      "Which layer is responsible for end-to-end communication and flow control?",
    options: ["Transport", "Physical", "Application", "Data Link"],
    answer: "A",
    explanation:
      "The Transport layer (Layer 4) provides end-to-end communication between processes, including flow control, segmentation and, with TCP, reliability.",
  },
  {
    difficulty: "easy",
    question:
      "Which layer provides services directly to end-user applications?",
    options: ["Network", "Application", "Physical", "Data Link"],
    answer: "B",
    explanation:
      "The Application layer provides network services such as web, email and file transfer directly to applications.",
  },

  /* ── Medium (9) ── */
  {
    difficulty: "medium",
    question:
      "Which OSI layer is responsible for data encryption and compression?",
    options: ["Session", "Presentation", "Network", "Physical"],
    answer: "B",
    explanation:
      "The Presentation layer (Layer 6) translates data formats and handles encryption and compression.",
  },
  {
    difficulty: "medium",
    question:
      "Which layer establishes, manages and terminates communication sessions?",
    options: ["Session", "Transport", "Physical", "Network"],
    answer: "A",
    explanation:
      "The Session layer (Layer 5) opens, maintains and closes dialogues between applications.",
  },
  {
    difficulty: "medium",
    question: "Which layer uses MAC addresses for communication?",
    options: ["Network", "Transport", "Data Link", "Application"],
    answer: "C",
    explanation:
      "The Data Link layer (Layer 2) uses MAC addresses to deliver frames between devices on the same local network.",
  },
  {
    difficulty: "medium",
    question: "What is the PDU (Protocol Data Unit) of the Network Layer?",
    options: ["Bits", "Frames", "Packets", "Segments"],
    answer: "C",
    explanation:
      "The Network layer's PDU is the packet (or datagram). Segments belong to Transport, frames to Data Link, and bits to Physical.",
  },
  {
    difficulty: "medium",
    question: "What is the PDU of the Data Link Layer?",
    options: ["Frames", "Packets", "Bits", "Segments"],
    answer: "A",
    explanation:
      "At the Data Link layer, data is packaged into frames with a header and trailer.",
  },
  {
    difficulty: "medium",
    question:
      "Which layer performs error detection using mechanisms such as CRC at the frame level?",
    options: ["Application", "Data Link", "Session", "Presentation"],
    answer: "B",
    explanation:
      "The Data Link layer adds a trailer with a CRC (the frame check sequence), so the receiver can detect corrupted frames.",
  },
  {
    difficulty: "medium",
    question:
      "Which layer is responsible for breaking application data into smaller units called segments in TCP?",
    options: ["Transport", "Network", "Physical", "Presentation"],
    answer: "A",
    explanation:
      "TCP runs at the Transport layer and splits the application's data stream into segments, numbering them for reassembly.",
  },
  {
    difficulty: "medium",
    question: "Which protocol operates at the Transport Layer?",
    options: ["IP", "TCP", "Ethernet", "ARP"],
    answer: "B",
    explanation:
      "TCP (and UDP) are Transport layer protocols. IP is Network layer, and Ethernet and ARP work at the Data Link layer (ARP is often described as sitting between Layers 2 and 3).",
  },
  {
    difficulty: "medium",
    question:
      "Which of the following is the correct order of OSI layers from top to bottom?",
    options: [
      "Application, Presentation, Session, Transport, Network, Data Link, Physical",
      "Physical, Network, Transport, Session, Application, Data Link, Presentation",
      "Application, Session, Network, Transport, Physical, Presentation, Data Link",
      "Transport, Application, Presentation, Network, Session, Data Link, Physical",
    ],
    answer: "A",
    explanation:
      "From Layer 7 down to Layer 1: Application, Presentation, Session, Transport, Network, Data Link, Physical. A mnemonic is \"All People Seem To Need Data Processing\".",
  },

  /* ── Hard (8) ── */
  {
    difficulty: "hard",
    question:
      "What is the process of adding headers (and trailers where applicable) to data as it moves down the OSI layers called?",
    options: ["Decapsulation", "Encapsulation", "Fragmentation", "Routing"],
    answer: "B",
    explanation:
      "Encapsulation wraps the data with a header (and sometimes a trailer) at each layer as it travels down the stack on the sending device.",
  },
  {
    difficulty: "hard",
    question:
      "What is the reverse process of encapsulation at the receiving end called?",
    options: ["Multiplexing", "Routing", "Decapsulation", "Encryption"],
    answer: "C",
    explanation:
      "Decapsulation strips the headers and trailers layer by layer as data travels up the stack on the receiving device.",
  },
  {
    difficulty: "hard",
    question:
      "Which layer is responsible for reliable data delivery, sequencing and retransmission in TCP?",
    options: ["Physical", "Transport", "Data Link", "Presentation"],
    answer: "B",
    explanation:
      "TCP at the Transport layer numbers segments, acknowledges them and retransmits any that are lost, giving reliable, ordered delivery.",
  },
  {
    difficulty: "hard",
    question: "A router primarily operates at which OSI layer?",
    options: ["Physical", "Data Link", "Network", "Application"],
    answer: "C",
    explanation:
      "Routers make forwarding decisions using IP addresses, which are Network layer (Layer 3) information.",
  },
  {
    difficulty: "hard",
    question:
      "Which of the following correctly matches the OSI layer with its PDU?",
    options: [
      "Physical – Frame",
      "Data Link – Packet",
      "Network – Packet",
      "Transport – Bit",
    ],
    answer: "C",
    explanation:
      "The correct pairs are Physical – bits, Data Link – frames, Network – packets and Transport – segments. Only Network – Packet is right.",
  },
  {
    difficulty: "hard",
    question:
      "If a network device receives a frame, which layer processes the frame header and trailer?",
    options: ["Physical", "Data Link", "Network", "Transport"],
    answer: "B",
    explanation:
      "Frames belong to the Data Link layer, which reads the header (MAC addresses) and checks the trailer (CRC) before passing the packet upward.",
  },
  {
    difficulty: "hard",
    question:
      "Which of the following is the correct order of data units during encapsulation?",
    options: [
      "Bits → Frames → Packets → Segments → Data",
      "Data → Segments → Packets → Frames → Bits",
      "Data → Packets → Frames → Segments → Bits",
      "Frames → Data → Segments → Packets → Bits",
    ],
    answer: "B",
    explanation:
      "Going down the stack, data becomes segments at Transport, packets at Network, frames at Data Link and finally bits at the Physical layer.",
  },
  {
    difficulty: "hard",
    question:
      "An application sends data using TCP over Ethernet. Which sequence of layers processes the data during transmission?",
    options: [
      "Application → Transport → Network → Data Link → Physical",
      "Physical → Network → Transport → Application → Data Link",
      "Application → Network → Physical → Transport → Data Link",
      "Transport → Application → Data Link → Network → Physical",
    ],
    answer: "A",
    explanation:
      "On the way out, data passes down the stack in order: Application, then Transport (TCP), Network (IP), Data Link (Ethernet) and finally Physical.",
  },
];

export const osiModelTopic: QuizTopic = {
  id: "osi-model",
  name: "OSI Model",
  description:
    "The seven layers, data units, encapsulation and where protocols and devices sit.",
  icon: "osi",
  href: "/osi-model",
  questions: createQuestions("osi-model", RAW),
};
