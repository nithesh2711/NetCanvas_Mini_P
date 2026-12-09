export type OsiProtocol = {
  name: string;
  fullName: string;
  port: string | null;
  description: string;
};

export type OsiLayer = {
  number: number;
  name: string;
  pdu: string;
  color: string;
  tagline: string;
  functionSummary: string;
  responsibilities: string[];
  devices: string[];
  headerName: string;
  headerLabel: string | null;
  shortLabel: string | null;
  trailerLabel: string | null;
  headerSummary: string;
  encapsulationNote: string;
  decapsulationNote: string;
  protocols: OsiProtocol[];
};

export const OSI_LAYERS: OsiLayer[] = [
  {
    number: 1, name: "Physical", pdu: "Bits", color: "#fb7185",
    tagline: "Moves raw bits over the medium",
    functionSummary: "Transmits and receives an unstructured stream of bits as electrical, optical or radio signals over a physical medium.",
    responsibilities: ["Bit encoding and signalling", "Data rate and bit synchronisation", "Cabling, connectors and physical topology", "Simplex, half-duplex or full-duplex transmission", "Copper, fibre and wireless specifications"],
    devices: ["Cables and connectors", "Hubs", "Repeaters", "Modems", "NIC (signalling)"],
    headerName: "no header", headerLabel: null, shortLabel: null, trailerLabel: null,
    headerSummary: "The Physical layer adds no header. It converts the frame into a stream of bits.",
    encapsulationNote: "The Physical layer receives the finished frame and converts it into bits. The bits are encoded as electrical, light or radio signals and placed on the transmission medium.",
    decapsulationNote: "The Physical layer detects the signals and converts them back into a bit stream for the Data Link layer.",
    protocols: [
      { name: "Ethernet PHY", fullName: "10/100/1000BASE-T", port: null, description: "Defines bit signalling over twisted-pair copper cable." },
      { name: "Fibre optic", fullName: "e.g. 1000BASE-SX", port: null, description: "Sends bits as pulses of light through glass fibre." },
      { name: "IEEE 802.11 PHY", fullName: "Wi-Fi radio layer", port: null, description: "Modulates bits onto radio waves for wireless LANs." },
      { name: "DSL", fullName: "Digital Subscriber Line", port: null, description: "Carries digital data over telephone lines using high-frequency signals." },
    ],
  },
  {
    number: 2, name: "Data Link", pdu: "Frame", color: "#fbbf24",
    tagline: "Delivers frames on the local link",
    functionSummary: "Provides node-to-node delivery on the same network segment, using MAC addresses and detecting frame errors.",
    responsibilities: ["Framing", "Physical (MAC) addressing", "Error detection with FCS/CRC", "Media access control", "Local-link flow control"],
    devices: ["Switches", "Bridges", "Network interface cards", "Wireless access points"],
    headerName: "Ethernet frame header", headerLabel: "Eth Hdr", shortLabel: "H2", trailerLabel: "FCS",
    headerSummary: "Frame header (source/destination MAC, EtherType) plus an FCS trailer.",
    encapsulationNote: "The Data Link layer wraps the packet in a frame. The header carries source and destination MAC addresses; the trailer carries an FCS for corruption detection.",
    decapsulationNote: "The Data Link layer checks the destination MAC and FCS, removes the header and trailer, and passes the packet up.",
    protocols: [
      { name: "Ethernet", fullName: "IEEE 802.3", port: null, description: "Defines Ethernet frame format and MAC addressing." },
      { name: "Wi-Fi", fullName: "IEEE 802.11 MAC", port: null, description: "Controls how wireless stations share the radio channel using CSMA/CA." },
      { name: "ARP", fullName: "Address Resolution Protocol", port: null, description: "Maps an IPv4 address to a MAC address on the local network." },
      { name: "PPP", fullName: "Point-to-Point Protocol", port: null, description: "Provides framing, authentication and link configuration." },
      { name: "VLAN", fullName: "IEEE 802.1Q", port: null, description: "Tags Ethernet frames so one physical switch supports logical networks." },
    ],
  },
  {
    number: 3, name: "Network", pdu: "Packet", color: "#34d399",
    tagline: "Logical addressing and routing",
    functionSummary: "Moves packets between networks using logical IP addresses and chooses paths through routers.",
    responsibilities: ["Logical addressing", "Routing", "Packet forwarding", "Fragmentation and reassembly", "ICMP diagnostics"],
    devices: ["Routers", "Layer 3 switches", "Packet-filtering firewalls"],
    headerName: "IP header", headerLabel: "IP Hdr", shortLabel: "H3", trailerLabel: null,
    headerSummary: "IP header with source/destination IP addresses, TTL and protocol number.",
    encapsulationNote: "The Network layer adds an IP header containing source and destination IP addresses, TTL and protocol number.",
    decapsulationNote: "The Network layer validates the IP header and destination address, removes the header and passes the segment to Transport.",
    protocols: [
      { name: "IPv4", fullName: "Internet Protocol v4", port: null, description: "Uses 32-bit addresses to deliver packets across networks." },
      { name: "IPv6", fullName: "Internet Protocol v6", port: null, description: "Uses 128-bit addresses and simpler packet headers." },
      { name: "ICMP", fullName: "Internet Control Message Protocol", port: null, description: "Carries network errors and diagnostics such as ping." },
      { name: "OSPF", fullName: "Open Shortest Path First", port: null, description: "A link-state routing protocol used inside organisations." },
      { name: "IPsec", fullName: "IP Security", port: null, description: "Authenticates and encrypts IP packets for VPNs." },
    ],
  },
  {
    number: 4, name: "Transport", pdu: "Segment", color: "#a78bfa",
    tagline: "End-to-end delivery between applications",
    functionSummary: "Provides end-to-end communication between processes using ports, with optional reliability and ordering.",
    responsibilities: ["Segmentation and reassembly", "Port addressing", "Reliable TCP delivery", "Flow and congestion control", "Connection setup and teardown"],
    devices: ["Stateful firewalls", "Load balancers", "Hosts"],
    headerName: "TCP header", headerLabel: "TCP Hdr", shortLabel: "H4", trailerLabel: null,
    headerSummary: "TCP header with ports, sequence/acknowledgement numbers, flags, window and checksum.",
    encapsulationNote: "The Transport layer segments data and adds TCP ports, sequence numbers, flags and a checksum.",
    decapsulationNote: "The Transport layer verifies, reorders and reassembles data, then removes the TCP header and delivers it by destination port.",
    protocols: [
      { name: "TCP", fullName: "Transmission Control Protocol", port: "Ports 0–65535", description: "Reliable, connection-oriented transport with acknowledgements and congestion control." },
      { name: "UDP", fullName: "User Datagram Protocol", port: "Ports 0–65535", description: "Connectionless, lightweight transport for DNS, streaming and games." },
      { name: "SCTP", fullName: "Stream Control Transmission Protocol", port: "Ports 0–65535", description: "Reliable message-oriented transport with multi-streaming." },
    ],
  },
  {
    number: 5, name: "Session", pdu: "Data", color: "#818cf8",
    tagline: "Opens, manages and closes sessions",
    functionSummary: "Establishes, maintains, synchronises and terminates dialogues between applications.",
    responsibilities: ["Session establishment and termination", "Dialogue control", "Checkpointing", "Session recovery"],
    devices: ["Hosts", "Application gateways"],
    headerName: "Session header", headerLabel: "Sess Hdr", shortLabel: "H5", trailerLabel: null,
    headerSummary: "Session header with a session ID, checkpoint and dialogue state.",
    encapsulationNote: "The Session layer identifies the dialogue and adds a session ID and synchronisation checkpoints.",
    decapsulationNote: "The Session layer checks the session ID and checkpoints, then removes the session header.",
    protocols: [
      { name: "NetBIOS", fullName: "Network Basic Input/Output System", port: "137–139", description: "Provides LAN name, datagram and session services." },
      { name: "RPC", fullName: "Remote Procedure Call", port: "111 (portmapper)", description: "Lets a program call procedures on another host." },
      { name: "SIP", fullName: "Session Initiation Protocol", port: "5060", description: "Creates, modifies and ends voice and video sessions." },
      { name: "PPTP", fullName: "Point-to-Point Tunneling Protocol", port: "1723", description: "An older protocol for establishing VPN sessions." },
    ],
  },
  {
    number: 6, name: "Presentation", pdu: "Data", color: "#38bdf8",
    tagline: "Translates, compresses and encrypts",
    functionSummary: "Ensures data is in a format both sides understand: translating, compressing and encrypting it.",
    responsibilities: ["Character encoding", "Data translation", "Compression", "Encryption and decryption"],
    devices: ["Hosts", "Application gateways"],
    headerName: "Presentation header", headerLabel: "Pres Hdr", shortLabel: "H6", trailerLabel: null,
    headerSummary: "Presentation header describing encoding, compression and encryption.",
    encapsulationNote: "The Presentation layer encodes, optionally compresses and encrypts data, recording the format in a header.",
    decapsulationNote: "The Presentation layer decrypts and decompresses data and converts it into the application's format.",
    protocols: [
      { name: "TLS / SSL", fullName: "Transport Layer Security", port: "443 (with HTTPS)", description: "Encrypts and authenticates data in transit." },
      { name: "UTF-8 / ASCII", fullName: "Character encodings", port: null, description: "Maps characters to bytes so hosts interpret text identically." },
      { name: "JPEG / PNG / GIF", fullName: "Image formats", port: null, description: "Define image encoding and compression." },
      { name: "MPEG", fullName: "Moving Picture Experts Group", port: null, description: "Defines compression formats for audio and video." },
    ],
  },
  {
    number: 7, name: "Application", pdu: "Data", color: "#22d3ee",
    tagline: "Network services for applications",
    functionSummary: "Provides the interface between applications and the network for web, email, file transfer and name resolution.",
    responsibilities: ["Network services", "Resource sharing", "Identifying communication partners", "Application protocols"],
    devices: ["Hosts", "Application gateways", "Web application firewalls"],
    headerName: "Application header", headerLabel: "App Hdr", shortLabel: "H7", trailerLabel: null,
    headerSummary: "Application protocol header, for example an HTTP request line and headers.",
    encapsulationNote: "The application protocol wraps the user message with an application header such as method, resource path and content type.",
    decapsulationNote: "The Application layer reads the header and delivers the original message to the receiving application.",
    protocols: [
      { name: "HTTP / HTTPS", fullName: "Hypertext Transfer Protocol (Secure)", port: "80 / 443", description: "Request-response protocol used by browsers and APIs." },
      { name: "DNS", fullName: "Domain Name System", port: "53", description: "Maps human-readable names to IP addresses." },
      { name: "SMTP", fullName: "Simple Mail Transfer Protocol", port: "25 / 587", description: "Moves email between clients and servers." },
      { name: "FTP", fullName: "File Transfer Protocol", port: "21", description: "Transfers files using control and data connections." },
      { name: "SSH", fullName: "Secure Shell", port: "22", description: "Provides encrypted remote login and command execution." },
    ],
  },
];

export const getLayer = (number: number): OsiLayer =>
  OSI_LAYERS.find((layer) => layer.number === number) ?? OSI_LAYERS[0];

export const OSI_MNEMONIC = {
  topDown: "All People Seem To Need Data Processing",
  bottomUp: "Please Do Not Throw Sausage Pizza Away",
};
