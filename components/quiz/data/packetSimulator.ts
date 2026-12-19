import { createQuestions } from "../utils/createQuestions";
import type { QuizTopic, RawQuestion } from "../types";

/* 8 easy, 9 medium, 8 hard. Append new entries to the end of the array. */
const RAW: RawQuestion[] = [
  /* ── Easy (8) ── */
  {
    difficulty: "easy",
    question: "What is a packet in computer networking?",
    options: [
      "A physical networking cable",
      "A small unit of data transmitted over a network",
      "A type of computer virus",
      "A storage device",
    ],
    answer: "B",
    explanation:
      "A packet is a small chunk of data made of a header and a payload. Networks split larger messages into packets and send each one independently.",
  },
  {
    difficulty: "easy",
    question:
      "Which device is responsible for forwarding packets between different networks?",
    options: ["Hub", "Keyboard", "Router", "Monitor"],
    answer: "C",
    explanation:
      "A router connects different networks and forwards packets between them using destination IP addresses. A hub only repeats signals inside a single network.",
  },
  {
    difficulty: "easy",
    question: "What does IP stand for?",
    options: [
      "Internet Protocol",
      "Internal Process",
      "Information Program",
      "Internet Provider",
    ],
    answer: "A",
    explanation:
      "IP stands for Internet Protocol. It provides the addressing and routing rules that let packets travel across networks.",
  },
  {
    difficulty: "easy",
    question: "Which address is used to identify a device on an IP network?",
    options: [
      "MAC address only",
      "IP address",
      "Email address",
      "Website URL",
    ],
    answer: "B",
    explanation:
      "An IP address identifies a device's network interface on an IP network. A MAC address only has meaning on the local link, and emails and URLs are application-level names.",
  },
  {
    difficulty: "easy",
    question: "What is the main purpose of a packet header?",
    options: [
      "To store images",
      "To contain control and addressing information",
      "To increase screen brightness",
      "To compress files",
    ],
    answer: "B",
    explanation:
      "The header carries the information the network needs to handle the packet, such as source and destination addresses, TTL and the protocol in use.",
  },
  {
    difficulty: "easy",
    question: "Which protocol is commonly used for reliable data transmission?",
    options: ["UDP", "IP", "TCP", "ARP"],
    answer: "C",
    explanation:
      "TCP is reliable: it uses acknowledgements, sequencing and retransmission so data arrives complete and in order. UDP and IP do not guarantee delivery.",
  },
  {
    difficulty: "easy",
    question: "What happens when a packet reaches its destination?",
    options: [
      "It is deleted immediately",
      "Its data is processed by the receiving device",
      "It changes into a cable",
      "It automatically becomes an IP address",
    ],
    answer: "B",
    explanation:
      "The destination device removes the headers and passes the payload up to the right protocol or application, which processes the data.",
  },
  {
    difficulty: "easy",
    question: "What is the full form of TTL in an IP packet?",
    options: [
      "Total Transfer Length",
      "Time To Live",
      "Transfer Time Limit",
      "Total Transmission Link",
    ],
    answer: "B",
    explanation:
      "TTL means Time To Live. It limits how long a packet can exist by counting the router hops it may still make, which stops packets looping forever.",
  },

  /* ── Medium (9) ── */
  {
    difficulty: "medium",
    question:
      "Which layer of the OSI model is responsible for logical addressing and routing?",
    options: [
      "Physical Layer",
      "Data Link Layer",
      "Network Layer",
      "Application Layer",
    ],
    answer: "C",
    explanation:
      "The Network Layer (Layer 3) handles logical addressing with IP addresses and chooses routes between networks.",
  },
  {
    difficulty: "medium",
    question:
      "What happens to the TTL value when a packet passes through a router?",
    options: [
      "It increases by one",
      "It decreases by one",
      "It remains unchanged",
      "It becomes zero immediately",
    ],
    answer: "B",
    explanation:
      "Every router decrements the TTL by one before forwarding the packet. This is how the hop limit is enforced.",
  },
  {
    difficulty: "medium",
    question:
      "Which protocol is used to report network errors such as destination unreachable?",
    options: ["FTP", "HTTP", "ICMP", "SMTP"],
    answer: "C",
    explanation:
      "ICMP carries error and diagnostic messages such as Destination Unreachable and Time Exceeded. Tools like ping and traceroute rely on it.",
  },
  {
    difficulty: "medium",
    question: "What is the purpose of a router's forwarding table?",
    options: [
      "To store passwords",
      "To determine where packets should be forwarded",
      "To encrypt all network traffic",
      "To store application files",
    ],
    answer: "B",
    explanation:
      "The forwarding table maps destination networks to a next hop and outgoing interface, so the router knows where to send each packet.",
  },
  {
    difficulty: "medium",
    question:
      "Which field in an IPv4 header specifies the upper-layer protocol?",
    options: ["TTL", "Protocol", "Header Checksum", "Identification"],
    answer: "B",
    explanation:
      "The Protocol field tells the receiver which upper-layer protocol the payload belongs to, for example 6 for TCP, 17 for UDP and 1 for ICMP.",
  },
  {
    difficulty: "medium",
    question: "What is packet fragmentation?",
    options: [
      "Combining multiple networks",
      "Dividing a packet into smaller fragments",
      "Deleting packet headers",
      "Encrypting packet data",
    ],
    answer: "B",
    explanation:
      "Fragmentation splits a packet into smaller pieces so it fits within the maximum transmission unit (MTU) of a link. The destination reassembles the pieces.",
  },
  {
    difficulty: "medium",
    question: "Which protocol provides connectionless data transmission?",
    options: ["TCP", "UDP", "FTP", "SSH"],
    answer: "B",
    explanation:
      "UDP is connectionless: it sends datagrams without setting up a connection and without guaranteeing delivery or order. TCP, FTP and SSH are connection-oriented.",
  },
  {
    difficulty: "medium",
    question: "What is the purpose of the destination IP address in a packet?",
    options: [
      "To identify the sending application",
      "To identify the intended receiving device",
      "To identify the cable type",
      "To determine packet size",
    ],
    answer: "B",
    explanation:
      "Routers read the destination IP address to decide where to forward the packet, and it identifies the device that should finally receive it.",
  },
  {
    difficulty: "medium",
    question:
      "What happens when a router receives a packet with an invalid header checksum?",
    options: [
      "It forwards the packet normally",
      "It increases the TTL",
      "It discards the packet",
      "It converts the packet into UDP",
    ],
    answer: "C",
    explanation:
      "A bad header checksum means the header was corrupted, so even the addresses cannot be trusted. The router discards the packet rather than forward it.",
  },

  /* ── Hard (8) ── */
  {
    difficulty: "hard",
    question:
      "A packet has a TTL value of 5. How many router hops can it pass through before its TTL expires?",
    options: ["3", "4", "5", "6"],
    answer: "C",
    explanation:
      "TTL is decremented by one at each router, so a TTL of 5 allows at most 5 hops. The router that reduces it to 0 discards the packet.",
  },
  {
    difficulty: "hard",
    question:
      "Which IPv4 header field helps identify fragments belonging to the same original packet?",
    options: ["TTL", "Identification", "Protocol", "Header Length"],
    answer: "B",
    explanation:
      "All fragments of one original packet carry the same Identification value, which lets the receiver group and reassemble them.",
  },
  {
    difficulty: "hard",
    question: "What does the DF flag indicate in IPv4?",
    options: [
      "Data Forwarding",
      "Don't Fragment",
      "Destination Found",
      "Data Fragmented",
    ],
    answer: "B",
    explanation:
      "DF means Don't Fragment. If a packet with DF set is too large for a link, the router drops it and normally sends back an ICMP message saying fragmentation is needed.",
  },
  {
    difficulty: "hard",
    question:
      "A packet has a total length of 1500 bytes and an IPv4 header of 20 bytes. What is its payload size?",
    options: ["1480 bytes", "1500 bytes", "1520 bytes", "1400 bytes"],
    answer: "A",
    explanation:
      "Total length includes the header, so payload = 1500 - 20 = 1480 bytes.",
  },
  {
    difficulty: "hard",
    question:
      "Which IPv4 header field specifies the offset of a fragment in the original packet?",
    options: ["TTL", "Fragment Offset", "Header Checksum", "Total Length"],
    answer: "B",
    explanation:
      "Fragment Offset gives the position of a fragment's data within the original packet, measured in units of 8 bytes, so fragments can be put back in order.",
  },
  {
    difficulty: "hard",
    question: "What happens if a packet's TTL reaches zero during transmission?",
    options: [
      "The packet is delivered",
      "The packet is retransmitted automatically",
      "The router discards it and typically sends an ICMP Time Exceeded message",
      "The packet changes its destination address",
    ],
    answer: "C",
    explanation:
      "When TTL hits zero the router drops the packet and usually sends an ICMP Time Exceeded message to the sender. Traceroute uses exactly this behaviour.",
  },
  {
    difficulty: "hard",
    question: "Which statement about packet switching is correct?",
    options: [
      "All packets must follow the same physical path",
      "Data is divided into packets that can travel through different routes",
      "It requires a dedicated circuit before transmission",
      "It does not use packet headers",
    ],
    answer: "B",
    explanation:
      "In packet switching, data is split into packets that are routed independently and may take different paths. Dedicated circuits belong to circuit switching.",
  },
  {
    difficulty: "hard",
    question:
      "A router receives a packet with a destination IP address that does not match any specific routing-table entry. What does it do if a default route exists?",
    options: [
      "Drops the packet immediately",
      "Sends it to the default next hop",
      "Changes the source IP address",
      "Sends it back to the source",
    ],
    answer: "B",
    explanation:
      "The default route is the fallback entry (0.0.0.0/0). Packets with no more specific match are sent to its next hop. Without one, the packet would be dropped.",
  },
];

export const packetSimulatorTopic: QuizTopic = {
  id: "packet-simulator",
  name: "Packet Simulator",
  description:
    "Packets, headers, TTL, fragmentation and how routers forward them.",
  icon: "packet",
  href: "/packet-simulator",
  questions: createQuestions("packet-simulator", RAW),
};
